import { GameConfig } from '../config/GameConfig.js';
import { Version } from '../config/Version.js';

const UPGRADE_IDS = [
  'reinforcedSoul',
  'empoweredEmbers',
  'swiftWanderer',
  'soulAttraction',
  'arcaneWisdom',
  'prosperityRune',
];

export const PermanentUpgradeDefinitions = {
  reinforcedSoul: { name: 'Reinforced Soul', description: '+5 Max HP per level.' },
  empoweredEmbers: { name: 'Empowered Embers', description: '+5% weapon damage per level.' },
  swiftWanderer: { name: 'Swift Wanderer', description: '+3% move speed per level.' },
  soulAttraction: { name: 'Soul Attraction', description: '+5% pickup radius per level.' },
  arcaneWisdom: { name: 'Arcane Wisdom', description: '+5% XP gain per level.' },
  prosperityRune: { name: 'Prosperity Rune', description: '+5 starting run coins per level.' },
};

export class SaveSystem {
  constructor() {
    this.data = this.load();
  }

  getDefaultSave() {
    return {
      version: GameConfig.save.version,
      buildVersion: Version.number,
      coins: 0,
      upgradeLevels: Object.fromEntries(UPGRADE_IDS.map((id) => [id, 0])),
      statistics: {
        totalRuns: 0,
        totalKills: 0,
        bossesDefeated: 0,
        totalCurrencyEarned: 0,
        totalLevelsGained: 0,
        totalEvolutions: 0,
        longestRun: 0,
        highestHeat: 0,
        totalPlaytime: 0,
        totalChestsOpened: 0,
        highestLevel: 1,
      },
      settings: {
        muted: false,
        graphics: 'medium',
        targetFps: 60,
        joystickSize: 92,
        joystickOpacity: 0.55,
        screenShake: true,
        vibration: true,
        uiScale: 1,
        colorblind: false,
        audioVolume: GameConfig.audio.masterVolume,
        effectsVolume: 1,
        musicVolume: 0.55,
      },
      achievements: {},
      daily: null,
      records: null,
      heroes: null,
      prestige: null,
    };
  }

  load() {
    try {
      const raw = localStorage.getItem(GameConfig.save.key);
      if (!raw) {
        return this.getDefaultSave();
      }

      const defaults = this.getDefaultSave();
      const parsed = JSON.parse(raw);
      const settings = { ...defaults.settings, ...(parsed.settings || {}) };
      if (settings.musicVolume <= 0) settings.musicVolume = defaults.settings.musicVolume;
      if ((settings.audioVolume ?? 0) <= 0.2) settings.audioVolume = defaults.settings.audioVolume;
      return {
        ...defaults,
        ...parsed,
        upgradeLevels: { ...defaults.upgradeLevels, ...(parsed.upgradeLevels || {}) },
        statistics: { ...defaults.statistics, ...(parsed.statistics || {}) },
        settings,
      };
    } catch {
      return this.getDefaultSave();
    }
  }

  save() {
    localStorage.setItem(GameConfig.save.key, JSON.stringify(this.data));
  }

  reset() {
    this.data = this.getDefaultSave();
    this.save();
  }

  getUpgradeCost(id) {
    const level = this.data.upgradeLevels[id] || 0;
    return Math.floor(GameConfig.permanentUpgrades.baseCost * Math.pow(GameConfig.permanentUpgrades.costGrowth, level));
  }

  buyUpgrade(id) {
    const level = this.data.upgradeLevels[id] || 0;
    if (level >= GameConfig.permanentUpgrades.maxLevel) {
      return false;
    }

    const cost = this.getUpgradeCost(id);
    if (this.data.coins < cost) {
      return false;
    }

    this.data.coins -= cost;
    this.data.upgradeLevels[id] = level + 1;
    this.save();
    return true;
  }

  depositRun(runStats) {
    this.data.coins += runStats.coinsEarned;
    this.data.statistics.totalRuns += 1;
    this.data.statistics.totalKills += runStats.killCount;
    this.data.statistics.bossesDefeated += runStats.bossesDefeated;
    this.save();
  }
}
