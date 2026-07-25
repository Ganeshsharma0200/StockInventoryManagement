export class LeaderboardSystem {
  constructor(saveSystem) {
    this.saveSystem = saveSystem;
    this.saveSystem.data.records ||= {
      bestSurvivalTime: 0,
      highestHeat: 0,
      highestLevel: 1,
      mostBossKills: 0,
      fastestEvolution: null,
      highestWave: 0,
    };
  }

  recordRun(runStats, player) {
    const records = this.saveSystem.data.records;
    records.bestSurvivalTime = Math.max(records.bestSurvivalTime, runStats.survivalTime);
    records.highestHeat = Math.max(records.highestHeat, runStats.highestHeat || 0);
    records.highestLevel = Math.max(records.highestLevel, player.level);
    records.mostBossKills = Math.max(records.mostBossKills, runStats.bossesDefeated);
    if (runStats.firstEvolutionTime && (!records.fastestEvolution || runStats.firstEvolutionTime < records.fastestEvolution)) {
      records.fastestEvolution = runStats.firstEvolutionTime;
    }
    this.saveSystem.save();
  }
}
