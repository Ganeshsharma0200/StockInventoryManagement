import { HeroDefinitions } from '../data/Heroes.js';

export class HeroManager {
  constructor(saveSystem) {
    this.saveSystem = saveSystem;
    this.ensure();
  }

  ensure() {
    this.saveSystem.data.heroes ||= {
      selected: 'kael',
      unlocked: { kael: true },
      progress: {},
    };
    for (const id of Object.keys(HeroDefinitions)) {
      this.saveSystem.data.heroes.progress[id] ||= { gamesPlayed: 0, bestRun: 0, totalKills: 0 };
    }
  }

  get selectedHero() {
    return HeroDefinitions[this.saveSystem.data.heroes.selected] || HeroDefinitions.kael;
  }

  select(id) {
    if (!this.isUnlocked(id)) return false;
    this.saveSystem.data.heroes.selected = id;
    this.saveSystem.save();
    return true;
  }

  isUnlocked(id) {
    return Boolean(this.saveSystem.data.heroes.unlocked[id]);
  }

  evaluateUnlocks(statistics) {
    for (const hero of Object.values(HeroDefinitions)) {
      if (this.isUnlocked(hero.id) || hero.unlockedByDefault) {
        this.saveSystem.data.heroes.unlocked[hero.id] = true;
        continue;
      }
      const value = statistics[hero.unlock.type] || 0;
      if (value >= hero.unlock.value) this.saveSystem.data.heroes.unlocked[hero.id] = true;
    }
    this.saveSystem.save();
  }

  recordRun(heroId, runStats) {
    const progress = this.saveSystem.data.heroes.progress[heroId];
    progress.gamesPlayed += 1;
    progress.bestRun = Math.max(progress.bestRun, runStats.survivalTime);
    progress.totalKills += runStats.killCount;
    this.saveSystem.save();
  }
}
