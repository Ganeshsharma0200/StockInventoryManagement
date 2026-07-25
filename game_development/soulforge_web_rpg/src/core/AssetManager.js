import { createProceduralSprites } from '../assets/ProceduralSprites.js';
import { flattenAssetManifest } from '../assets/AssetManifest.js';

const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];
const AUDIO_EXTENSIONS = ['.mp3', '.wav', '.ogg', '.m4a'];
const VIDEO_EXTENSIONS = ['.mp4', '.webm'];

function getExtension(path) {
  const cleanPath = path.split('?')[0].toLowerCase();
  return cleanPath.slice(cleanPath.lastIndexOf('.'));
}

export class AssetManager {
  constructor() {
    this.sprites = createProceduralSprites();
    this.images = new Map();
    this.audio = new Map();
    this.videos = new Map();
    this.definitions = new Map();
    this.missingWarnings = new Set();
    this.total = 0;
    this.loaded = 0;
    this.failed = 0;
    this.ready = false;
    this.loadPromise = null;
  }

  loadAll() {
    if (this.loadPromise) return this.loadPromise;
    const assets = flattenAssetManifest();
    this.total = assets.length;
    this.loadPromise = Promise.allSettled(assets.map((asset) => this.loadAsset(asset))).then(() => {
      this.ready = true;
      return this.getProgress();
    });
    return this.loadPromise;
  }

  async loadAsset(asset) {
    this.definitions.set(asset.id, asset);
    const extension = getExtension(asset.path);
    try {
      if (IMAGE_EXTENSIONS.includes(extension)) {
        await this.loadImage(asset);
      } else if (AUDIO_EXTENSIONS.includes(extension)) {
        await this.loadAudio(asset);
      } else if (VIDEO_EXTENSIONS.includes(extension)) {
        await this.loadVideo(asset);
      }
      this.loaded += 1;
    } catch {
      this.failed += 1;
      this.warnMissing(asset);
    }
  }

  loadImage(asset) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        this.images.set(asset.id, image);
        resolve(image);
      };
      image.onerror = reject;
      image.src = asset.path;
    });
  }

  loadAudio(asset) {
    return new Promise((resolve, reject) => {
      const audio = new Audio();
      let settled = false;
      const completeLoad = () => {
        if (settled) return;
        settled = true;
        this.audio.set(asset.id, audio);
        resolve(audio);
      };
      audio.preload = 'auto';
      audio.onloadedmetadata = completeLoad;
      audio.oncanplay = completeLoad;
      audio.oncanplaythrough = completeLoad;
      audio.onerror = reject;
      audio.src = asset.path;
      audio.load();
    });
  }

  loadVideo(asset) {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.preload = 'auto';
      video.loop = asset.loop ?? true;
      video.muted = asset.muted ?? true;
      video.playsInline = true;
      video.crossOrigin = 'anonymous';
      const completeLoad = () => {
        this.videos.set(asset.id, video);
        resolve(video);
      };
      video.onloadedmetadata = completeLoad;
      video.onloadeddata = completeLoad;
      video.onerror = reject;
      video.src = asset.path;
      video.load();
    });
  }

  warnMissing(asset) {
    if (asset.optional) return;
    if (this.missingWarnings.has(asset.id)) return;
    this.missingWarnings.add(asset.id);
    console.warn(`[AssetManager] Missing asset "${asset.id}" at ${asset.path}. Using fallback if available.`);
  }

  getSprite(id) {
    return this.sprites[id];
  }

  getImage(id) {
    return this.images.get(id) || null;
  }

  getAudio(id) {
    return this.audio.get(id) || null;
  }

  getVideo(id) {
    return this.videos.get(id) || null;
  }

  getDefinition(id) {
    return this.definitions.get(id) || null;
  }

  getProgress() {
    return {
      total: this.total,
      loaded: this.loaded,
      failed: this.failed,
      ready: this.ready,
      ratio: this.total === 0 ? 1 : (this.loaded + this.failed) / this.total,
    };
  }
}
