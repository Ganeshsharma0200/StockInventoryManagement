import {
  API_LEAD_SOURCE_IDS,
  COUNTRY_NAME_ALIASES,
  GEOAPIFY_CATEGORY_MAP,
  NICHES_TO_OSM_TAGS
} from "./constants.js";
import { getDomain, isValidBusinessWebsite, normalizeWebsite } from "./urlUtils.js";

const OVERPASS_ENDPOINT = "https://overpass-api.de/api/interpreter";
const GEOAPIFY_GEOCODE_ENDPOINT = "https://api.geoapify.com/v1/geocode/search";
const GEOAPIFY_PLACES_ENDPOINT = "https://api.geoapify.com/v2/places";
const YELP_SEARCH_ENDPOINT = "https://api.yelp.com/v3/businesses/search";
const FOURSQUARE_SEARCH_ENDPOINT = "https://api.foursquare.com/v3/places/search";

export async function findBusinesses({ source = "overpass", niche, market, limit = 25, settings = {} } = {}) {
  const cleanSource = String(source || "overpass");
  const cleanNiche = String(niche || "").trim();
  const safeLimit = clampLimit(limit);

  if (!cleanNiche) throw new Error("No niche selected.");
  if (!market?.city) throw new Error("No market selected.");
  if (!API_LEAD_SOURCE_IDS.includes(cleanSource)) {
    throw new Error("Unsupported source. Use Overpass, Geoapify, Yelp, or Foursquare for API-based lead search.");
  }

  let leads = [];

  if (cleanSource === "overpass") {
    leads = await findWithOverpass({ niche: cleanNiche, market, limit: safeLimit });
  } else if (cleanSource === "geoapify") {
    leads = await findWithGeoapify({
      niche: cleanNiche,
      market,
      limit: safeLimit,
      apiKey: settings.geoapifyApiKey,
      delayMs: settings.delayMs ?? settings.delayBetweenRequestsMs
    });
  } else if (cleanSource === "yelp") {
    leads = await findWithYelp({
      niche: cleanNiche,
      market,
      limit: safeLimit,
      apiKey: settings.yelpApiKey
    });
  } else if (cleanSource === "foursquare") {
    leads = await findWithFoursquare({
      niche: cleanNiche,
      market,
      limit: safeLimit,
      apiKey: settings.foursquareApiKey
    });
  }

  const normalized = removeDuplicateWebsites(leads)
    .filter((lead) => lead.businessName && isValidBusinessWebsite(lead.website))
    .slice(0, safeLimit);

  if (!normalized.length) {
    throw new Error("No businesses with websites found. Try another source or market.");
  }

  return normalized;
}

export async function findWithOverpass({ niche, market, limit }) {
  const criteria = getOsmCriteriaForNiche(niche);
  const query = buildOverpassQuery(criteria, market, limit);

  // Overpass usually works from browser fetch when the endpoint is available.
  const response = await safeFetch(OVERPASS_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
    body: new URLSearchParams({ data: query })
  }, "Overpass");

  const data = await response.json();
  return (data.elements || [])
    .map((element) => leadFromOsmElement(element, niche, market))
    .filter(Boolean)
    .slice(0, limit);
}

export async function findWithGeoapify({ niche, market, limit, apiKey, delayMs = 1500 }) {
  if (!apiKey) throw new Error("Geoapify API key missing. Add it in Settings.");

  const textSearchLeads = await searchGeoapifyByText({ niche, market, limit, apiKey });
  if (textSearchLeads.length >= limit) {
    return textSearchLeads.slice(0, limit);
  }

  await sleep(clampDelay(delayMs));
  const coordinates = await geocodeMarketWithGeoapify(market, apiKey);
  await sleep(clampDelay(delayMs));
  const category = getGeoapifyCategory(niche);
  const placesUrl = new URL(GEOAPIFY_PLACES_ENDPOINT);

  if (category) placesUrl.searchParams.set("categories", category);
  placesUrl.searchParams.set("filter", `circle:${coordinates.lon},${coordinates.lat},15000`);
  placesUrl.searchParams.set("bias", `proximity:${coordinates.lon},${coordinates.lat}`);
  placesUrl.searchParams.set("limit", String(Math.min(Math.max(limit * 2, limit), 100)));
  placesUrl.searchParams.set("apiKey", apiKey);

  // Geoapify may work directly from the extension depending on API/CORS policy.
  const response = await safeFetch(placesUrl, {}, "Geoapify");
  const data = await response.json();

  return (data.features || [])
    .map((feature) => leadFromGeoapify(feature, niche, market))
    .filter(Boolean)
    .slice(0, limit);
}

export async function findWithYelp({ niche, market, limit, apiKey }) {
  if (!apiKey) throw new Error("Yelp API key missing. Add it in Settings.");

  const url = new URL(YELP_SEARCH_ENDPOINT);
  url.searchParams.set("term", niche);
  url.searchParams.set("location", market.country ? `${market.city}, ${market.country}` : market.city);
  url.searchParams.set("limit", String(Math.min(limit, 50)));

  // Yelp commonly blocks direct browser calls with CORS. A future local helper proxy can call this same URL.
  const response = await safeFetch(url, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json"
    }
  }, "Yelp");

  const data = await response.json();
  return (data.businesses || [])
    .map((business) => leadFromYelp(business, niche, market))
    .filter(Boolean)
    .slice(0, limit);
}

export async function findWithFoursquare({ niche, market, limit, apiKey }) {
  if (!apiKey) throw new Error("Foursquare API key missing. Add it in Settings.");

  const url = new URL(FOURSQUARE_SEARCH_ENDPOINT);
  url.searchParams.set("query", niche);
  url.searchParams.set("near", market.country ? `${market.city}, ${market.country}` : market.city);
  url.searchParams.set("limit", String(Math.min(limit, 50)));
  url.searchParams.set("fields", "fsq_id,name,website,location,categories");

  // Foursquare may work directly from the extension depending on API/CORS policy.
  const response = await safeFetch(url, {
    headers: {
      Accept: "application/json",
      Authorization: apiKey,
      "X-Places-Api-Version": "1970-01-01"
    }
  }, "Foursquare");

  const data = await response.json();
  return (data.results || [])
    .map((place) => leadFromFoursquare(place, niche, market))
    .filter(Boolean)
    .slice(0, limit);
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getOsmCriteriaForNiche(niche) {
  const criteria = NICHES_TO_OSM_TAGS[niche.toLowerCase()];
  if (!criteria?.length) {
    throw new Error("No OSM tag mapping found for this niche. Try Geoapify/Yelp/Foursquare or add mapping.");
  }
  return criteria;
}

function buildOverpassQuery(criteria, market, limit) {
  const city = escapeOverpassValue(market.city);
  const country = escapeOverpassValue(getOverpassCountryName(market.country));
  const resultLimit = Math.min(Math.max(limit * 4, 50), 200);
  const areaBlock = country
    ? `area["name"="${country}"]["boundary"="administrative"]->.countryArea;
(
  area(area.countryArea)["name"="${city}"]["boundary"="administrative"];
  area(area.countryArea)["name:en"="${city}"]["boundary"="administrative"];
)->.searchArea;`
    : `(
  area["name"="${city}"]["boundary"="administrative"];
  area["name:en"="${city}"]["boundary"="administrative"];
)->.searchArea;`;

  const selectors = criteria
    .map((criterion) => ["node", "way", "relation"].map((type) => buildOverpassSelector(type, criterion)).join("\n"))
    .join("\n");

  return `
[out:json][timeout:25];
${areaBlock}
(
${selectors}
);
out center ${resultLimit};
`.trim();
}

function buildOverpassSelector(type, criterion) {
  const filters = getCriterionTags(criterion)
    .map((tag) => `["${escapeOverpassValue(tag.key)}"="${escapeOverpassValue(tag.value)}"]`)
    .join("");
  return `  ${type}${filters}(area.searchArea);`;
}

function getCriterionTags(criterion) {
  return Array.isArray(criterion.tags) ? criterion.tags : [criterion];
}

async function geocodeMarketWithGeoapify(market, apiKey) {
  const searchText = market.country ? `${market.city}, ${market.country}` : market.city;
  const url = new URL(GEOAPIFY_GEOCODE_ENDPOINT);
  url.searchParams.set("text", searchText);
  url.searchParams.set("limit", "1");
  url.searchParams.set("apiKey", apiKey);

  const response = await safeFetch(url, {}, "Geoapify");
  const data = await response.json();
  const props = data.features?.[0]?.properties;
  const lon = props?.lon;
  const lat = props?.lat;

  if (lon == null || lat == null) {
    throw new Error("Geoapify could not locate the selected market.");
  }

  return { lon, lat };
}

async function searchGeoapifyByText({ niche, market, limit, apiKey }) {
  const searchText = `${niche} in ${market.city}${market.country ? `, ${market.country}` : ""}`;
  const url = new URL(GEOAPIFY_GEOCODE_ENDPOINT);
  url.searchParams.set("text", searchText);
  url.searchParams.set("limit", String(Math.min(Math.max(limit * 2, limit), 100)));
  url.searchParams.set("apiKey", apiKey);

  const response = await safeFetch(url, {}, "Geoapify");
  const data = await response.json();
  return (data.features || [])
    .map((feature) => leadFromGeoapify(feature, niche, market))
    .filter(Boolean)
    .slice(0, limit);
}

function leadFromOsmElement(element, niche, market) {
  const tags = element.tags || {};
  const businessName = cleanName(tags.name || tags["name:en"]);
  const website = firstWebsite([
    tags.website,
    tags["contact:website"],
    tags.url,
    tags["contact:url"],
    tags["official_website"]
  ]);

  return createLead({ businessName, website, source: "overpass", niche, market });
}

function leadFromGeoapify(feature, niche, market) {
  const props = feature.properties || {};
  const raw = props.datasource?.raw || {};
  const businessName = cleanName(props.name || raw.name);
  const website = firstWebsite([
    props.website,
    props.contact?.website,
    raw.website,
    raw["contact:website"],
    raw.url,
    raw["contact:url"]
  ]);

  return createLead({ businessName, website, source: "geoapify", niche, market });
}

function leadFromYelp(business, niche, market) {
  const businessName = cleanName(business.name);

  // Yelp search usually returns a Yelp profile URL in `url`, not the official business site.
  // Do not use Yelp profile URLs as business websites and do not guess the official website.
  const website = firstWebsite([
    business.website,
    business.attributes?.website,
    business.business_url
  ]);

  return createLead({ businessName, website, source: "yelp", niche, market });
}

function leadFromFoursquare(place, niche, market) {
  const businessName = cleanName(place.name);
  const website = firstWebsite([place.website, place.url]);
  return createLead({ businessName, website, source: "foursquare", niche, market });
}

function createLead({ businessName, website, source, niche, market }) {
  const normalizedWebsite = normalizeWebsite(website);

  if (!businessName || !isValidBusinessWebsite(normalizedWebsite)) {
    return null;
  }

  return {
    businessName,
    website: normalizedWebsite,
    emails: [],
    primaryEmail: "",
    source,
    niche,
    market: market.label || [market.city, market.country].filter(Boolean).join(", "),
    city: market.city || "",
    country: market.country || "",
    status: "Website Found",
    createdAt: new Date().toISOString()
  };
}

function firstWebsite(values) {
  for (const value of values) {
    const normalized = normalizeWebsite(value);
    if (isValidBusinessWebsite(normalized)) return normalized;
  }
  return "";
}

function removeDuplicateWebsites(leads) {
  const seen = new Set();
  return leads.filter((lead) => {
    const key = getDomain(lead.website);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function safeFetch(url, options, sourceName) {
  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      throw new Error(`${sourceName} API request failed (${response.status}).`);
    }
    return response;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(`${sourceName} request failed. This source may require the local helper server.`);
    }
    throw error;
  }
}

function getGeoapifyCategory(niche) {
  return GEOAPIFY_CATEGORY_MAP[niche.toLowerCase()] || "";
}

function getOverpassCountryName(country = "") {
  const trimmed = String(country || "").trim();
  return COUNTRY_NAME_ALIASES[trimmed.toLowerCase()] || trimmed;
}

function cleanName(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function clampLimit(limit) {
  const number = Number(limit);
  if (!Number.isFinite(number)) return 25;
  return Math.min(250, Math.max(1, Math.floor(number)));
}

function clampDelay(delayMs) {
  const number = Number(delayMs);
  if (!Number.isFinite(number)) return 1500;
  return Math.min(60000, Math.max(0, Math.floor(number)));
}

function escapeOverpassValue(value) {
  return String(value || "").replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}
