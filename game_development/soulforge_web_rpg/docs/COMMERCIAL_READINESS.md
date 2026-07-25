# Commercial Readiness Plan

## Content Loading Flow

1. Built-in JSON content lives under `/content/<type>/`.
2. `ContentLoader` fetches known JSON files, validates them with `ContentSchemas`, and stores valid items in a registry.
3. Broken files are skipped and reported through `loader.errors`.
4. In development mode, `startDevHotReload()` reloads content on an interval without restarting the page.
5. Runtime game data remains available as fallback if JSON content is unavailable.

## Mod Architecture

Community packs live under `/mods/<pack-id>/manifest.json`.
The `ModManager` enables packs only after their manifest loads and validates. Invalid packs are ignored, not executed.
Future pack folders can include heroes, weapons, passives, events, cosmetics, and UI themes.

## Seasonal Architecture

`SeasonManager` checks date windows, stores progress under `save.data.seasons`, supports daily claims, weekly challenge progress, seasonal achievements, and limited cosmetics.

## Account And Sync Architecture

`AccountManager` supports guest-first play and leaves email, Google, and Steam login behind provider abstractions.
`CloudSaveProvider` wraps the current localStorage backend and defines the future Steam Cloud / mobile cloud sync seam.

## Revenue Design

Allowed monetization: cosmetics, hero skins, UI themes, companions, expansion packs, and optional rewarded ads on mobile.
Prohibited monetization: power, XP, stat purchases, or paid competitive advantages.

## Steam Launch Checklist

- Map local achievements to Steam API IDs.
- Map local save JSON to Steam Cloud file.
- Add controller navigation for menus.
- Verify Steam Deck readability at 1280x800.
- Prepare capsule art and trailer beats.
- Use demo playtest results to drive wishlist conversion before Early Access.
