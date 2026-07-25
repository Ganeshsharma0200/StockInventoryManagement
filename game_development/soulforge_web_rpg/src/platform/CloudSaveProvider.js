export class CloudSaveProvider {
  constructor(localSaveSystem) {
    this.localSaveSystem = localSaveSystem;
    this.backend = 'localStorage';
  }

  async load() {
    return this.localSaveSystem.load();
  }

  async save() {
    this.localSaveSystem.save();
    return { backend: this.backend, ok: true };
  }

  async sync() {
    return { backend: this.backend, synced: false, reason: 'Cloud backend not configured.' };
  }
}
