export const AchievementDefinitions = {
  firstSteps: { name: 'First Steps', description: 'Survive 1 minute.', target: 60 },
  soulCollector: { name: 'Soul Collector', description: 'Reach level 10.', target: 10 },
  relicHunter: { name: 'Relic Hunter', description: 'Open 10 Relic Chests.', target: 10 },
  titanSlayer: { name: 'Goliath Breaker', description: 'Defeat a boss.', target: 1 },
  endlessWanderer: { name: 'Endless Wanderer', description: 'Survive 10 minutes.', target: 600 },
  evolutionMaster: { name: 'Rekindling Master', description: 'Evolve a weapon.', target: 1 },
  wealthOfAges: { name: 'Wealth of Ages', description: 'Collect 1000 Ember Coins.', target: 1000 },
  lastSpark: { name: 'Last Spark', description: 'Die while near 1 HP.', target: 1 },
  masterForgemind: { name: 'Master Soulsmith', description: 'Purchase all permanent upgrades.', target: 1 },
};

export class AchievementSystem {
  constructor(saveSystem) {
    this.saveSystem = saveSystem;
    this.ensure();
  }

  ensure() {
    this.saveSystem.data.achievements ||= {};
    for (const id of Object.keys(AchievementDefinitions)) {
      this.saveSystem.data.achievements[id] ||= { unlocked: false, unlockedAt: null, progress: 0 };
    }
  }

  setProgress(id, progress) {
    this.ensure();
    const achievement = this.saveSystem.data.achievements[id];
    if (achievement.unlocked) return false;
    achievement.progress = Math.max(achievement.progress || 0, progress);
    if (achievement.progress >= AchievementDefinitions[id].target) {
      achievement.unlocked = true;
      achievement.unlockedAt = new Date().toISOString();
      this.saveSystem.save();
      return true;
    }
    this.saveSystem.save();
    return false;
  }

  evaluateRun(runStats, player, saveData) {
    this.setProgress('firstSteps', runStats.survivalTime);
    this.setProgress('soulCollector', player.level);
    this.setProgress('relicHunter', saveData.statistics.totalChestsOpened || 0);
    this.setProgress('titanSlayer', runStats.bossesDefeated);
    this.setProgress('endlessWanderer', runStats.survivalTime);
    this.setProgress('evolutionMaster', runStats.evolutionsObtained);
    this.setProgress('wealthOfAges', saveData.statistics.totalCurrencyEarned || 0);
    this.setProgress('lastSpark', player.currentHealth <= 1 ? 1 : 0);
    this.setProgress('masterForgemind', this.hasAllPermanentUpgrades(saveData) ? 1 : 0);
  }

  hasAllPermanentUpgrades(saveData) {
    return Object.values(saveData.upgradeLevels || {}).every((level) => level >= 10);
  }
}
