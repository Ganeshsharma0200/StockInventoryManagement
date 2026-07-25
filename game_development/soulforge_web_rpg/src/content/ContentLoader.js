import { ContentTypes, validateContentItem } from './ContentSchemas.js';

const typeMap = {
  heroes: 'hero',
  weapons: 'weapon',
  passives: 'passive',
  enemies: 'enemy',
  bosses: 'boss',
  events: 'event',
  achievements: 'achievement',
};

export class ContentLoader {
  constructor({ basePath = './content', modPath = './mods', devMode = false } = {}) {
    this.basePath = basePath;
    this.modPath = modPath;
    this.devMode = devMode;
    this.registry = Object.fromEntries(ContentTypes.map((type) => [type, new Map()]));
    this.errors = [];
    this.lastLoadedAt = null;
  }

  async loadManifestList(path) {
    try {
      const response = await fetch(`${path}/manifest.json`, { cache: this.devMode ? 'no-store' : 'default' });
      if (!response.ok) return null;
      return response.json();
    } catch {
      return null;
    }
  }

  async loadJson(path) {
    const response = await fetch(path, { cache: this.devMode ? 'no-store' : 'default' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  register(type, item, source) {
    const validation = validateContentItem(typeMap[type], item);
    if (!validation.valid) {
      this.errors.push({ type, id: item.id || 'unknown', source, errors: validation.errors });
      return false;
    }
    this.registry[type].set(item.id, { ...item, source });
    return true;
  }

  async loadKnownFiles(type, files, root = this.basePath) {
    for (const file of files) {
      const path = `${root}/${type}/${file}`;
      try {
        this.register(type, await this.loadJson(path), path);
      } catch (error) {
        this.errors.push({ type, id: file, source: path, errors: [error.message] });
      }
    }
  }

  async loadDefaults() {
    this.errors = [];
    await Promise.all([
      this.loadKnownFiles('heroes', ['kael.json']),
      this.loadKnownFiles('weapons', ['kindlesplinter.json']),
      this.loadKnownFiles('passives', ['hourglass-canticle.json']),
      this.loadKnownFiles('enemies', ['cinder-nib.json']),
      this.loadKnownFiles('bosses', ['kiln-born-goliath.json']),
      this.loadKnownFiles('events', ['lumen-storm.json']),
      this.loadKnownFiles('achievements', ['first-steps.json']),
    ]);
    this.lastLoadedAt = Date.now();
    return this.getSnapshot();
  }

  async loadModPack(packId) {
    const manifest = await this.loadManifestList(`${this.modPath}/${packId}`);
    if (!manifest) return { loaded: false, reason: 'Missing manifest.' };
    if (!Array.isArray(manifest.content)) return { loaded: false, reason: 'Invalid content list.' };
    return { loaded: true, manifest };
  }

  getSnapshot() {
    return {
      registry: Object.fromEntries(
        Object.entries(this.registry).map(([type, map]) => [type, Object.fromEntries(map)]),
      ),
      errors: this.errors,
      lastLoadedAt: this.lastLoadedAt,
    };
  }

  startDevHotReload(intervalMs = 2000) {
    if (!this.devMode) return;
    window.setInterval(() => this.loadDefaults(), intervalMs);
  }
}
