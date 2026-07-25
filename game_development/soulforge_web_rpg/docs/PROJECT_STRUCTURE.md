# Soulforge: Last Ember Project Structure

This project is now organized around only the files the game actually loads.

## Main Files

- `index.html` - Browser entry page.
- `styles.css` - Responsive canvas shell and page styling.
- `src/main.js` - Starts the game.

## Source Code

- `src/config/` - Game constants, version flags, balancing.
- `src/core/` - Game loop, input, camera, asset loading, math helpers.
- `src/entities/` - Player, enemies, bosses, projectiles, pickups, chests, text.
- `src/systems/` - UI, combat, waves, saves, achievements, progression.
- `src/data/` - Data-driven weapons, passives, heroes, biomes, upgrades.
- `src/world/` - Terrain and decoration rendering.
- `src/effects/` - Particles.
- `src/audio/` - Music and sound manager.
- `src/mobile/` - Touch controls and haptics.
- `src/monetization/` - Future catalog hooks.
- `src/analytics/` - Privacy-friendly analytics abstraction.
- `src/content/` - JSON content loader/validation.
- `src/network/` - Future account/cloud abstractions.
- `src/platform/` - Steam/store readiness data.

## Runtime Assets

Only assets inside `assets/` are loaded by the game.

- `assets/characters/kael/` - Player animation sheets.
- `assets/enemies/` - Enemy sprite sheets.
- `assets/bosses/` - Boss sprite sheets.
- `assets/weapons/` - Weapon/projectile sprites.
- `assets/weapons/evolved/` - Evolved weapon sprites.
- `assets/environment/` - Biome tiles and decoration sheets.
- `assets/icons/` - Chest, currency, and XP icons.
- `assets/ui/main_menu_video.mp4` - Muted menu background video.
- `assets/audio/music/main_menu.mp3` - Menu background music.
- `assets/audio/sfx/` - Optional future sound effects.

## External Content

- `content/` - Designer-created JSON content packs.
- `mods/` - Community content packs.

Raw downloaded asset packs are no longer required after selected files are copied into `assets/`.
