from __future__ import annotations

from dataclasses import dataclass
from typing import Any

import requests

from .places import search_places


OVERPASS_URL = "https://overpass-api.de/api/interpreter"
NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"


@dataclass
class BusinessLead:
    business_name: str
    website: str
    source: str


def collect_businesses(
    *,
    source: str,
    niche: str,
    city: str,
    country: str,
    region_code: str,
    limit: int,
    query: str = "",
    google_places_api_key: str = "",
) -> list[BusinessLead]:
    selected = source.lower()
    if selected == "auto":
        selected = "google" if google_places_api_key else "overpass"

    if selected == "google":
        if not google_places_api_key:
            raise RuntimeError("GOOGLE_PLACES_API_KEY is required for --source google.")
        return _google_places_leads(
            google_places_api_key=google_places_api_key,
            niche=niche,
            city=city,
            country=country,
            region_code=region_code,
            limit=limit,
            query=query,
        )

    if selected == "overpass":
        return _overpass_leads(niche=niche, city=city, country=country, limit=limit)

    raise RuntimeError(f"Unknown source '{source}'. Use auto, google, or overpass.")


def _google_places_leads(
    *,
    google_places_api_key: str,
    niche: str,
    city: str,
    country: str,
    region_code: str,
    limit: int,
    query: str = "",
) -> list[BusinessLead]:
    search_query = query or f"{niche} in {city}, {country}"
    places = search_places(google_places_api_key, search_query, limit=limit, region_code=region_code or None)
    leads: list[BusinessLead] = []
    for place in places:
        website = str(place.get("website") or "").strip()
        if not website:
            continue
        leads.append(
            BusinessLead(
                business_name=str(place.get("business_name") or "").strip(),
                website=website,
                source="Google Places",
            )
        )
    return _dedupe_leads(leads)[:limit]


def _overpass_leads(*, niche: str, city: str, country: str, limit: int) -> list[BusinessLead]:
    bbox = _geocode_bbox(city=city, country=country)
    filters = _overpass_filters(niche)
    query = _build_overpass_query(filters, bbox=bbox, limit=max(limit * 3, limit))
    response = requests.post(
        OVERPASS_URL,
        data={"data": query},
        headers={"User-Agent": "JingleLeadAutomation/0.1 (website email extraction)"},
        timeout=60,
    )
    if response.status_code >= 400:
        raise RuntimeError(f"Overpass API error {response.status_code}: {response.text[:500]}")

    leads: list[BusinessLead] = []
    for element in response.json().get("elements", []):
        tags = element.get("tags") or {}
        name = str(tags.get("name") or "").strip()
        website = _first_present(
            tags,
            "website",
            "contact:website",
            "brand:website",
            "url",
            "contact:url",
        )
        if not name or not website:
            continue
        leads.append(BusinessLead(business_name=name, website=website, source="Overpass/OpenStreetMap"))
    return _dedupe_leads(leads)[:limit]


def _geocode_bbox(*, city: str, country: str) -> tuple[float, float, float, float]:
    response = requests.get(
        NOMINATIM_URL,
        params={"q": f"{city}, {country}", "format": "jsonv2", "limit": 1},
        headers={"User-Agent": "JingleLeadAutomation/0.1 (market geocoding)"},
        timeout=30,
    )
    if response.status_code >= 400:
        raise RuntimeError(f"Nominatim error {response.status_code}: {response.text[:500]}")
    results = response.json()
    if not results:
        raise RuntimeError(f"Could not geocode market: {city}, {country}")
    south, north, west, east = [float(value) for value in results[0]["boundingbox"]]
    return south, west, north, east


def _build_overpass_query(filters: list[str], *, bbox: tuple[float, float, float, float], limit: int) -> str:
    bbox_text = ",".join(str(value) for value in bbox)
    clauses: list[str] = []
    for filter_text in filters:
        clauses.append(f"node{filter_text}({bbox_text});")
        clauses.append(f"way{filter_text}({bbox_text});")
        clauses.append(f"relation{filter_text}({bbox_text});")
    joined = "\n  ".join(clauses)
    return f"""
[out:json][timeout:45];
(
  {joined}
);
out tags center {limit};
""".strip()


def _overpass_filters(niche: str) -> list[str]:
    key = niche.lower()
    if "coffee" in key or "cafe" in key:
        return ['["amenity"="cafe"]', '["shop"="coffee"]']
    if "pizza" in key:
        return ['["cuisine"~"pizza",i]', '["name"~"pizza",i]']
    if "plumb" in key:
        return ['["craft"="plumber"]', '["name"~"plumb|plumbing",i]']
    if "fast food" in key:
        return ['["amenity"="fast_food"]']
    if "hvac" in key or "heating" in key or "cooling" in key:
        return ['["craft"~"hvac|heating|air_conditioning",i]', '["name"~"hvac|heating|cooling|air conditioning",i]']
    if "pest" in key:
        return ['["name"~"pest|exterminator|termite",i]']
    if "dental" in key or "dentist" in key:
        return ['["amenity"="dentist"]', '["healthcare"="dentist"]']
    if "gym" in key or "fitness" in key:
        return ['["leisure"="fitness_centre"]', '["sport"="fitness"]']
    if "bakery" in key or "cake" in key:
        return ['["shop"="bakery"]', '["name"~"bakery|cakes|cupcake",i]']
    if "auto repair" in key or "mechanic" in key:
        return ['["shop"="car_repair"]', '["craft"="mechanic"]']
    if "real estate" in key:
        return ['["office"="estate_agent"]']
    if "pharmac" in key:
        return ['["amenity"="pharmacy"]', '["shop"="chemist"]']
    if "hair" in key or "salon" in key or "barber" in key:
        return ['["shop"~"hairdresser|beauty",i]']
    if "jewelry" in key or "jewellery" in key:
        return ['["shop"~"jewelry|jewellery",i]']
    if "supermarket" in key or "grocery" in key:
        return ['["shop"~"supermarket|grocery",i]']
    return ['["name"~".",i]']


def _first_present(tags: dict[str, Any], *keys: str) -> str:
    for key in keys:
        value = str(tags.get(key) or "").strip()
        if value:
            return value
    return ""


def _dedupe_leads(leads: list[BusinessLead]) -> list[BusinessLead]:
    seen: set[str] = set()
    deduped: list[BusinessLead] = []
    for lead in leads:
        key = lead.website.lower().rstrip("/")
        if not key or key in seen:
            continue
        deduped.append(lead)
        seen.add(key)
    return deduped
