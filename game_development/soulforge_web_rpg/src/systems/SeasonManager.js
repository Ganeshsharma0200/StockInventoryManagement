const SeasonDefinitions = [
  {
    id: 'hollowtide',
    name: 'Hollowtide Festival',
    startsAt: '2026-10-15T00:00:00.000Z',
    endsAt: '2026-11-05T00:00:00.000Z',
    rewards: ['hollowtide-ui-theme', 'candle-crown-skin'],
    enemies: ['lanternHusk'],
    cosmetics: ['pumpkin-kiln-aura'],
    weeklyChallenges: ['open-15-caskets', 'defeat-5-goliaths'],
  },
  {
    id: 'frostvow',
    name: 'Frostvow Vigil',
    startsAt: '2026-12-15T00:00:00.000Z',
    endsAt: '2027-01-06T00:00:00.000Z',
    rewards: ['frostvow-title-card', 'bluefire-projectile-skin'],
    enemies: ['iceboundHusk'],
    cosmetics: ['snowglass-trail'],
    weeklyChallenges: ['survive-30-minutes-total', 'collect-500-kilnmarks'],
  },
];

export class SeasonManager {
  constructor(saveSystem, nowProvider = () => new Date()) {
    this.saveSystem = saveSystem;
    this.nowProvider = nowProvider;
    this.saveSystem.data.seasons ||= {};
  }

  getActiveSeason() {
    const now = this.nowProvider().getTime();
    return SeasonDefinitions.find((season) => (
      new Date(season.startsAt).getTime() <= now && now < new Date(season.endsAt).getTime()
    )) || null;
  }

  ensureProgress(seasonId) {
    this.saveSystem.data.seasons[seasonId] ||= {
      dailyClaimedAt: null,
      weeklyProgress: {},
      achievements: {},
      cosmeticsUnlocked: [],
    };
    return this.saveSystem.data.seasons[seasonId];
  }

  claimDailyReward() {
    const season = this.getActiveSeason();
    if (!season) return { claimed: false, reason: 'No active season.' };
    const progress = this.ensureProgress(season.id);
    const today = this.nowProvider().toISOString().slice(0, 10);
    if (progress.dailyClaimedAt === today) return { claimed: false, reason: 'Already claimed today.' };
    progress.dailyClaimedAt = today;
    this.saveSystem.data.coins += 25;
    this.saveSystem.save();
    return { claimed: true, reward: 25, season };
  }
}

export { SeasonDefinitions };
