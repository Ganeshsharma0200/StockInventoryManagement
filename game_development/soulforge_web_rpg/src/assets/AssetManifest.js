export const AssetManifest = Object.freeze({
  characters: {
    kael: {
      idle: { id: 'character.kael.idle', path: '/assets/characters/kael/idle.png', frameWidth: 96, frameHeight: 64, fps: 6, loop: true },
      walk: { id: 'character.kael.walk', path: '/assets/characters/kael/walk.png', frameWidth: 96, frameHeight: 64, fps: 10, loop: true },
      attack: { id: 'character.kael.attack', path: '/assets/characters/kael/attack.png', frameWidth: 96, frameHeight: 64, fps: 12, loop: false },
      hurt: { id: 'character.kael.hurt', path: '/assets/characters/kael/hurt.png', frameWidth: 96, frameHeight: 64, fps: 8, loop: false },
      death: { id: 'character.kael.death', path: '/assets/characters/kael/death.png', frameWidth: 96, frameHeight: 64, fps: 8, loop: false },
      dash: { id: 'character.kael.dash', path: '/assets/characters/kael/dash.png', frameWidth: 96, frameHeight: 64, fps: 14, loop: false },
      cast: { id: 'character.kael.cast', path: '/assets/characters/kael/cast.png', frameWidth: 96, frameHeight: 64, fps: 10, loop: false },
      victory: { id: 'character.kael.victory', path: '/assets/characters/kael/victory.png', frameWidth: 96, frameHeight: 64, fps: 6, loop: true },
      portrait: { id: 'character.kael.portrait', path: '/assets/characters/kael/portrait.png' },
      icon: { id: 'character.kael.icon', path: '/assets/characters/kael/icon.png' },
    },
  },
  enemies: {
    ashling: { id: 'enemy.ashling', path: '/assets/enemies/ash_imp.png', frameWidth: 96, frameHeight: 64, fps: 8, loop: true },
    emberLeech: { id: 'enemy.emberLeech', path: '/assets/enemies/cinder_parasite.png', frameWidth: 96, frameHeight: 64, fps: 8, loop: true },
    voidCrawler: { id: 'enemy.voidCrawler', path: '/assets/enemies/shadow_skitter.png', frameWidth: 32, frameHeight: 32, fps: 10, loop: true },
    hollowSentinel: { id: 'enemy.hollowSentinel', path: '/assets/enemies/fallen_knight.png', frameWidth: 96, frameHeight: 64, fps: 6, loop: true },
    elite: { id: 'enemy.elite', path: '/assets/enemies/ashbound_champion.png', frameWidth: 96, frameHeight: 64, fps: 7, loop: true },
  },
  bosses: {
    ashTitan: { id: 'boss.ashTitan', path: '/assets/bosses/ash_king.png', frameWidth: 96, frameHeight: 64, fps: 5, loop: true },
    voidColossus: { id: 'boss.voidColossus', path: '/assets/bosses/void_monarch.png', frameWidth: 96, frameHeight: 64, fps: 5, loop: true },
    emberDevourer: { id: 'boss.emberDevourer', path: '/assets/bosses/ember_devourer.png', frameWidth: 96, frameHeight: 64, fps: 7, loop: true },
  },
  weapons: {
    emberShard: { id: 'weapon.emberShard', path: '/assets/weapons/ember_shard.png' },
    runeOrbit: { id: 'weapon.runeOrbit', path: '/assets/weapons/soul_runes.png' },
    forgePulse: { id: 'weapon.forgePulse', path: '/assets/weapons/anvil_shockwave.png', frameWidth: 32, frameHeight: 48, fps: 14, loop: true },
    voidSpear: { id: 'weapon.voidSpear', path: '/assets/weapons/void_lance.png' },
    celestialSparks: { id: 'weapon.celestialSparks', path: '/assets/weapons/starfire_rain.png', frameWidth: 32, frameHeight: 48, fps: 12, loop: true },
    infernoBarrage: { id: 'weapon.infernoBarrage', path: '/assets/weapons/evolved/inferno_barrage.png' },
    celestialRings: { id: 'weapon.celestialRings', path: '/assets/weapons/evolved/eternal_rune_circle.png' },
    divineForgewave: { id: 'weapon.divineForgewave', path: '/assets/weapons/evolved/titan_forge_pulse.png', frameWidth: 32, frameHeight: 48, fps: 14, loop: true },
    abyssLances: { id: 'weapon.abyssLances', path: '/assets/weapons/evolved/abyss_spear.png' },
    starfallConvergence: { id: 'weapon.starfallConvergence', path: '/assets/weapons/evolved/heavenfall_storm.png', frameWidth: 32, frameHeight: 48, fps: 14, loop: true },
  },
  environment: {
    ashlandsTiles: { id: 'environment.ashlands.tiles', path: '/assets/environment/ashlands/tiles.png' },
    ashlandsDecorations: { id: 'environment.ashlands.decorations', path: '/assets/environment/ashlands/decorations.png' },
    ruinedKingdomTiles: { id: 'environment.ruinedKingdom.tiles', path: '/assets/environment/ruined_kingdom/tiles.png' },
    ruinedKingdomDecorations: { id: 'environment.ruinedKingdom.decorations', path: '/assets/environment/ruined_kingdom/decorations.png' },
    voidScarTiles: { id: 'environment.voidScar.tiles', path: '/assets/environment/void_scar/tiles.png' },
    voidScarDecorations: { id: 'environment.voidScar.decorations', path: '/assets/environment/void_scar/decorations.png' },
    frozenEmberfieldTiles: { id: 'environment.frozenEmberfield.tiles', path: '/assets/environment/frozen_emberfield/tiles.png' },
    frozenEmberfieldDecorations: { id: 'environment.frozenEmberfield.decorations', path: '/assets/environment/frozen_emberfield/decorations.png' },
  },
  ui: {
    mainMenuVideo: { id: 'ui.mainMenuVideo', path: '/assets/ui/main_menu_video.mp4', loop: true, muted: true, optional: true },
    button: { id: 'ui.button', path: '/assets/ui/button.png', optional: true },
    buttonHover: { id: 'ui.buttonHover', path: '/assets/ui/button_hover.png', optional: true },
    panel: { id: 'ui.panel', path: '/assets/ui/panel.png', optional: true },
    hpBar: { id: 'ui.hpBar', path: '/assets/ui/hp_bar.png', optional: true },
    xpBar: { id: 'ui.xpBar', path: '/assets/ui/xp_bar.png', optional: true },
    heatBar: { id: 'ui.heatBar', path: '/assets/ui/heat_bar.png', optional: true },
    chestPanel: { id: 'ui.chestPanel', path: '/assets/ui/chest_panel.png', optional: true },
    levelUpCard: { id: 'ui.levelUpCard', path: '/assets/ui/level_up_card.png', optional: true },
    bossWarning: { id: 'ui.bossWarning', path: '/assets/ui/boss_warning.png', optional: true },
    achievementPopup: { id: 'ui.achievementPopup', path: '/assets/ui/achievement_popup.png', optional: true },
  },
  icons: {
    currency: { id: 'icon.currency', path: '/assets/icons/currency.png' },
    xpFragment: { id: 'icon.xpFragment', path: '/assets/icons/xp_fragment.png' },
    chest: { id: 'icon.chest', path: '/assets/icons/chest.png', frameWidth: 16, frameHeight: 16, fps: 4, loop: true },
  },
  music: {
    mainMenu: { id: 'music.mainMenu', path: '/assets/audio/music/main_menu.mp3', loop: true, optional: true },
    ashlands: { id: 'music.ashlands', path: '/assets/audio/music/ashlands_loop.mp3', loop: true, optional: true },
    boss: { id: 'music.boss', path: '/assets/audio/music/boss_theme.mp3', loop: true, optional: true },
    gameOver: { id: 'music.gameOver', path: '/assets/audio/music/game_over.mp3', loop: false, optional: true },
    victory: { id: 'music.victory', path: '/assets/audio/music/victory.mp3', loop: false, optional: true },
  },
  sfx: {
    shoot: { id: 'sfx.shoot', path: '/assets/audio/sfx/player_shoot.wav', optional: true },
    hit: { id: 'sfx.hit', path: '/assets/audio/sfx/enemy_hit.wav', optional: true },
    death: { id: 'sfx.death', path: '/assets/audio/sfx/enemy_death.wav', optional: true },
    xp: { id: 'sfx.xp', path: '/assets/audio/sfx/xp_pickup.wav', optional: true },
    coin: { id: 'sfx.coin', path: '/assets/audio/sfx/coin_pickup.wav', optional: true },
    levelUp: { id: 'sfx.levelUp', path: '/assets/audio/sfx/level_up.wav', optional: true },
    chest: { id: 'sfx.chest', path: '/assets/audio/sfx/chest_open.wav', optional: true },
    evolution: { id: 'sfx.evolution', path: '/assets/audio/sfx/evolution.wav', optional: true },
    damage: { id: 'sfx.damage', path: '/assets/audio/sfx/player_damage.wav', optional: true },
    bossSpawn: { id: 'sfx.bossSpawn', path: '/assets/audio/sfx/boss_spawn.wav', optional: true },
    bossDeath: { id: 'sfx.bossDeath', path: '/assets/audio/sfx/boss_death.wav', optional: true },
    gameOver: { id: 'sfx.gameOver', path: '/assets/audio/sfx/game_over.wav', optional: true },
    uiClick: { id: 'sfx.uiClick', path: '/assets/audio/sfx/ui_click.wav', optional: true },
    uiHover: { id: 'sfx.uiHover', path: '/assets/audio/sfx/ui_hover.wav', optional: true },
  },
});

export function flattenAssetManifest() {
  const assets = [];
  const visit = (node) => {
    for (const value of Object.values(node)) {
      if (value && typeof value === 'object' && 'id' in value && 'path' in value) {
        assets.push(value);
      } else if (value && typeof value === 'object') {
        visit(value);
      }
    }
  };
  visit(AssetManifest);
  return assets;
}
