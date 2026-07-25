export class ModManager {
  constructor(contentLoader) {
    this.contentLoader = contentLoader;
    this.enabledPacks = [];
    this.errors = [];
  }

  async enablePack(packId) {
    const result = await this.contentLoader.loadModPack(packId);
    if (!result.loaded) {
      this.errors.push({ packId, reason: result.reason });
      return false;
    }
    this.enabledPacks.push(result.manifest);
    return true;
  }

  disablePack(packId) {
    this.enabledPacks = this.enabledPacks.filter((pack) => pack.id !== packId);
  }

  getStatus() {
    return {
      enabledPacks: this.enabledPacks,
      errors: this.errors,
    };
  }
}
