export class StatisticsSystem {
  constructor(saveSystem) {
    this.saveSystem = saveSystem;
    this.ensure();
  }

  ensure() {
    const stats = this.saveSystem.data.statistics;
    stats.totalCurrencyEarned ||= 0;
    stats.totalLevelsGained ||= 0;
    stats.totalEvolutions ||= 0;
    stats.longestRun ||= 0;
    stats.highestHeat ||= 0;
    stats.totalPlaytime ||= 0;
    stats.totalChestsOpened ||= 0;
    stats.highestLevel ||= 1;
  }

  recordRun(runStats, player) {
    const stats = this.saveSystem.data.statistics;
    stats.totalCurrencyEarned += runStats.coinsEarned;
    stats.totalLevelsGained += Math.max(0, player.level - 1);
    stats.totalEvolutions += runStats.evolutionsObtained;
    stats.longestRun = Math.max(stats.longestRun, runStats.survivalTime);
    stats.highestHeat = Math.max(stats.highestHeat, runStats.highestHeat || 0);
    stats.totalPlaytime += runStats.survivalTime;
    stats.highestLevel = Math.max(stats.highestLevel, player.level);
    this.saveSystem.save();
  }
}
