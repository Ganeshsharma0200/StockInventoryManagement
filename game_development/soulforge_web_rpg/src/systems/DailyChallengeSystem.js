const DAILY_POOL = [
  { type: 'level', label: 'Reach Level 15', target: 15, reward: 45 },
  { type: 'survive', label: 'Survive 8 Minutes', target: 480, reward: 55 },
  { type: 'bosses', label: 'Defeat 3 Bosses', target: 3, reward: 70 },
  { type: 'chests', label: 'Open 5 Relic Chests', target: 5, reward: 60 },
];

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function hashDate(key) {
  return [...key].reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

export class DailyChallengeSystem {
  constructor(saveSystem) {
    this.saveSystem = saveSystem;
    this.ensure();
  }

  ensure() {
    const key = todayKey();
    if (this.saveSystem.data.daily?.date === key) return;
    const challenge = DAILY_POOL[hashDate(key) % DAILY_POOL.length];
    this.saveSystem.data.daily = { date: key, completed: false, progress: 0, ...challenge };
    this.saveSystem.save();
  }

  evaluateRun(runStats, player) {
    this.ensure();
    const daily = this.saveSystem.data.daily;
    if (daily.completed) return false;
    const progressByType = {
      level: player.level,
      survive: runStats.survivalTime,
      bosses: runStats.bossesDefeated,
      chests: runStats.chestsOpened,
    };
    daily.progress = Math.max(daily.progress, progressByType[daily.type] || 0);
    if (daily.progress >= daily.target) {
      daily.completed = true;
      this.saveSystem.data.coins += daily.reward;
      this.saveSystem.save();
      return true;
    }
    this.saveSystem.save();
    return false;
  }
}
