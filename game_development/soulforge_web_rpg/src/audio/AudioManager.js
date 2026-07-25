import { GameConfig } from '../config/GameConfig.js';

const SOUND_MAP = {
  shoot: [420, 0.035, 'triangle'],
  hit: [180, 0.045, 'square'],
  death: [90, 0.12, 'sawtooth'],
  xp: [720, 0.045, 'sine'],
  coin: [920, 0.055, 'sine'],
  levelUp: [560, 0.22, 'triangle'],
  chest: [300, 0.24, 'sawtooth'],
  evolution: [180, 0.45, 'triangle'],
  damage: [120, 0.16, 'sawtooth'],
  bossSpawn: [95, 0.25, 'sawtooth'],
  bossDeath: [70, 0.42, 'sawtooth'],
  gameOver: [60, 0.5, 'sine'],
  uiClick: [500, 0.04, 'square'],
  uiHover: [620, 0.025, 'sine'],
};

const SFX_ASSET_IDS = {
  shoot: 'sfx.shoot',
  hit: 'sfx.hit',
  death: 'sfx.death',
  xp: 'sfx.xp',
  coin: 'sfx.coin',
  levelUp: 'sfx.levelUp',
  chest: 'sfx.chest',
  evolution: 'sfx.evolution',
  damage: 'sfx.damage',
  bossSpawn: 'sfx.bossSpawn',
  bossDeath: 'sfx.bossDeath',
  gameOver: 'sfx.gameOver',
  uiClick: 'sfx.uiClick',
  uiHover: 'sfx.uiHover',
};

const MUSIC_ASSET_IDS = {
  mainMenu: 'music.mainMenu',
  ashlands: 'music.ashlands',
  boss: 'music.boss',
  gameOver: 'music.gameOver',
  victory: 'music.victory',
};

export class AudioManager {
  constructor(saveSystem, assetManager = null) {
    this.saveSystem = saveSystem;
    this.assetManager = assetManager;
    this.muted = Boolean(saveSystem.data.settings.muted);
    this.masterVolume = saveSystem.data.settings.audioVolume ?? GameConfig.audio.masterVolume;
    this.musicVolume = saveSystem.data.settings.musicVolume ?? 0.55;
    if (this.musicVolume <= 0) {
      this.musicVolume = 0.55;
      this.saveSystem.data.settings.musicVolume = this.musicVolume;
      this.saveSystem.save();
    }
    this.sfxVolume = saveSystem.data.settings.effectsVolume ?? 1;
    this.context = null;
    this.currentMusic = null;
    this.currentMusicId = null;
    this.fadeTimer = null;
  }

  ensureContext() {
    if (!this.context) this.context = new AudioContext();
    if (this.context.state === 'suspended') this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    this.saveSystem.data.settings.muted = this.muted;
    if (this.currentMusic) this.currentMusic.muted = this.muted;
    this.saveSystem.save();
  }

  setVolumes({ master, music, sfx } = {}) {
    if (typeof master === 'number') this.masterVolume = master;
    if (typeof music === 'number') this.musicVolume = music;
    if (typeof sfx === 'number') this.sfxVolume = sfx;
    this.saveSystem.data.settings.audioVolume = this.masterVolume;
    this.saveSystem.data.settings.musicVolume = this.musicVolume;
    this.saveSystem.data.settings.effectsVolume = this.sfxVolume;
    if (this.currentMusic) this.currentMusic.volume = this.getMusicVolume();
    this.saveSystem.save();
  }

  getMusicVolume() {
    return this.muted ? 0 : this.masterVolume * this.musicVolume;
  }

  getSfxVolume() {
    return this.muted ? 0 : this.masterVolume * this.sfxVolume;
  }

  playMusic(id, { fadeSeconds = 0.8, restart = false } = {}) {
    if (this.currentMusicId === id && !restart) return;
    const assetId = MUSIC_ASSET_IDS[id] || id;
    const source = this.assetManager?.getAudio(assetId);
    if (!source) {
      if (this.currentMusicId && this.currentMusicId !== id) {
        this.stopMusic({ fadeSeconds: 0.35 });
      }
      return;
    }

    const next = source.cloneNode(true);
    next.loop = this.assetManager?.getDefinition(assetId)?.loop ?? true;
    next.muted = this.muted;
    next.volume = 0;
    next.play().catch(() => {
      if (this.currentMusic === next) {
        this.currentMusic = null;
        this.currentMusicId = null;
      }
    });

    const previous = this.currentMusic;
    this.currentMusic = next;
    this.currentMusicId = id;
    this.fadeMusic(previous, next, fadeSeconds);
  }

  stopMusic({ fadeSeconds = 0.4 } = {}) {
    if (!this.currentMusic) return;
    const previous = this.currentMusic;
    this.currentMusic = null;
    this.currentMusicId = null;
    this.fadeMusic(previous, null, fadeSeconds);
  }

  fadeMusic(previous, next, fadeSeconds) {
    if (this.fadeTimer) window.clearInterval(this.fadeTimer);
    const duration = Math.max(0.01, fadeSeconds);
    const start = performance.now();
    const targetVolume = this.getMusicVolume();
    this.fadeTimer = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / (duration * 1000));
      if (previous) previous.volume = Math.max(0, (1 - t) * targetVolume);
      if (next) next.volume = t * targetVolume;
      if (t >= 1) {
        if (previous) {
          previous.pause();
          previous.currentTime = 0;
        }
        window.clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }, 40);
  }

  play(id) {
    if (this.muted) return;
    const assetId = SFX_ASSET_IDS[id];
    const audio = assetId ? this.assetManager?.getAudio(assetId) : null;
    if (audio) {
      const instance = audio.cloneNode(true);
      instance.volume = this.getSfxVolume();
      instance.play().catch(() => this.playGenerated(id));
      return;
    }
    this.playGenerated(id);
  }

  playGenerated(id) {
    if (!SOUND_MAP[id]) return;
    this.ensureContext();
    const [frequency, duration, type] = SOUND_MAP[id];
    const now = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, frequency * 0.55), now + duration);
    gain.gain.setValueAtTime(this.getSfxVolume(), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }
}
