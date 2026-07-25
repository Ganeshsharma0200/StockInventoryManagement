from __future__ import annotations

import time
from typing import Any

import requests


PLACES_TEXT_SEARCH_URL = "https://places.googleapis.com/v1/places:searchText"
FIELD_MASK = ",".join(
    [
        "places.id",
        "places.displayName",
        "places.formattedAddress",
        "places.nationalPhoneNumber",
        "places.internationalPhoneNumber",
        "places.websiteUri",
        "places.rating",
        "places.googleMapsUri",
        "places.businessStatus",
        "nextPageToken",
    ]
)


def _display_name(place: dict[str, Any]) -> str:
    value = place.get("displayName") or {}
    if isinstance(value, dict):
        return value.get("text", "")
    return str(value)


def normalize_place(place: dict[str, Any]) -> dict[str, Any]:
    return {
        "place_id": place.get("id", ""),
        "business_name": _display_name(place),
        "address": place.get("formattedAddress", ""),
        "phone": place.get("nationalPhoneNumber") or place.get("internationalPhoneNumber", ""),
        "website": place.get("websiteUri", ""),
        "rating": place.get("rating", ""),
        "google_maps_url": place.get("googleMapsUri", ""),
        "business_status": place.get("businessStatus", ""),
    }


def search_places(
    api_key: str,
    query: str,
    *,
    limit: int = 20,
    region_code: str | None = None,
    language_code: str = "en",
    include_service_area_businesses: bool = True,
    timeout: int = 30,
) -> list[dict[str, Any]]:
    if not api_key:
        raise RuntimeError("GOOGLE_PLACES_API_KEY is missing. Add it to .env first.")

    headers = {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": api_key,
        "X-Goog-FieldMask": FIELD_MASK,
    }
    page_size = max(1, min(20, limit))
    base_payload: dict[str, Any] = {
        "textQuery": query,
        "pageSize": page_size,
        "languageCode": language_code,
        "includePureServiceAreaBusinesses": include_service_area_businesses,
    }
    if region_code:
        base_payload["regionCode"] = region_code

    results: list[dict[str, Any]] = []
    page_token: str | None = None

    while len(results) < limit:
        payload = dict(base_payload)
        if page_token:
            payload["pageToken"] = page_token

        response = requests.post(PLACES_TEXT_SEARCH_URL, headers=headers, json=payload, timeout=timeout)
        if response.status_code >= 400:
            raise RuntimeError(f"Places API error {response.status_code}: {response.text}")

        data = response.json()
        for place in data.get("places", []):
            results.append(normalize_place(place))
            if len(results) >= limit:
                break

        page_token = data.get("nextPageToken")
        if not page_token:
            break
        time.sleep(2)

    return results
