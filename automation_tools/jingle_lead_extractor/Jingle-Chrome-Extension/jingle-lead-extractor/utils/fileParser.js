export function parseNicheFile(text) {
  const rows = splitLines(text)
    .map((line) => parseCsvLine(line)[0] || line)
    .map((value) => value.trim())
    .filter(Boolean);

  return removeDuplicates(rows);
}

export function parseMarketFile(text) {
  const markets = splitLines(text)
    .map(parseCsvLine)
    .map(columnsToMarket)
    .filter((market) => market.city);

  const seen = new Set();
  return markets.filter((market) => {
    const key = `${market.city}|${market.country}`.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function removeDuplicates(array) {
  const seen = new Set();
  return array.filter((item) => {
    const key = String(item || "").trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function selectDailyCombination(niches, markets) {
  if (!niches?.length || !markets?.length) return null;

  const today = new Date();
  const localMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const daysSinceEpoch = Math.floor(localMidnight.getTime() / 86400000);
  const nicheIndex = daysSinceEpoch % niches.length;
  const marketIndex = Math.floor(daysSinceEpoch / niches.length) % markets.length;

  return {
    date: toLocalDateString(today),
    niche: niches[nicheIndex],
    market: markets[marketIndex]
  };
}

export function buildSearchQuery(niche, market) {
  const cleanNiche = String(niche || "").trim();
  const city = String(market?.city || "").trim();
  const country = String(market?.country || "").trim();

  if (!cleanNiche) return "";
  if (!city && !country) return cleanNiche;
  return `${cleanNiche} in ${[city, country].filter(Boolean).join(", ")}`;
}

function columnsToMarket(columns) {
  const first = (columns[0] || "").trim();
  const second = (columns[1] || "").trim();

  if (!second && first) {
    return {
      country: "",
      city: first,
      label: first
    };
  }

  const firstLooksCountry = looksLikeCountry(first);
  const secondLooksCountry = looksLikeCountry(second);
  const country = secondLooksCountry && !firstLooksCountry ? second : first;
  const city = secondLooksCountry && !firstLooksCountry ? first : second;

  return {
    country,
    city,
    label: country ? `${city}, ${country}` : city
  };
}

function looksLikeCountry(value) {
  const normalized = String(value || "").trim().toLowerCase();
  const knownCountries = new Set([
    "usa",
    "us",
    "u.s.",
    "u.s.a.",
    "united states",
    "united states of america",
    "canada",
    "united kingdom",
    "uk",
    "u.k.",
    "england",
    "australia",
    "new zealand",
    "india",
    "germany",
    "france",
    "spain",
    "italy",
    "ireland",
    "singapore",
    "uae",
    "united arab emirates"
  ]);

  return knownCountries.has(normalized);
}

function splitLines(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseCsvLine(line) {
  const columns = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === '"' && next === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      columns.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  columns.push(current);
  return columns.map((column) => column.trim());
}

function toLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
