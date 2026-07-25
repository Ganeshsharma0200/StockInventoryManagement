export class AccountManager {
  constructor(cloudSaveProvider) {
    this.cloudSaveProvider = cloudSaveProvider;
    this.session = { mode: 'guest', user: null, online: navigator.onLine };
    window.addEventListener('online', () => { this.session.online = true; });
    window.addEventListener('offline', () => { this.session.online = false; });
  }

  async login(provider, credentials = {}) {
    if (provider === 'guest') {
      this.session = { mode: 'guest', user: null, online: navigator.onLine };
      return this.session;
    }
    return {
      mode: 'offline',
      user: null,
      online: navigator.onLine,
      pendingProvider: provider,
      credentialsHint: Object.keys(credentials),
      reason: 'Auth backend not configured.',
    };
  }

  async syncAll({ achievements, statistics, leaderboards }) {
    if (!this.session.online) return { synced: false, reason: 'Offline mode.' };
    const save = await this.cloudSaveProvider.sync();
    return {
      synced: false,
      save,
      achievements: Boolean(achievements),
      statistics: Boolean(statistics),
      leaderboards: Boolean(leaderboards),
      reason: 'Remote services not configured.',
    };
  }

  getSecurityChecklist() {
    return [
      'Never trust client authority for paid entitlements.',
      'Use platform OAuth SDKs directly for Google and Steam login.',
      'Encrypt transport with HTTPS only.',
      'Use server-side validation for leaderboards and achievements.',
      'Keep guest mode fully playable and sync later after account linking.',
    ];
  }
}
