export class PrestigeSystem {
  constructor(saveSystem) {
    this.saveSystem = saveSystem;
    this.saveSystem.data.prestige ||= {
      unlocked: false,
      level: 0,
      emberSigils: 0,
      ascension: 0,
      mutators: [],
      endlessRecords: { highestWave: 0, highestHeat: 0, longestSurvival: 0 },
    };
  }

  evaluateUnlocks(statistics) {
    if ((statistics.longestRun || 0) >= 1200) {
      this.saveSystem.data.prestige.unlocked = true;
      this.saveSystem.save();
    }
  }
}
