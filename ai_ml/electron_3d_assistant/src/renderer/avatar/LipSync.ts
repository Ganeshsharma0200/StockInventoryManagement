/**
 * MadyAI – Lip Sync
 *
 * Uses Web Audio API to analyse incoming audio (TTS playback or mic stream)
 * and derive simple viseme weights for driving mouth shapes.
 */

import { LIPSYNC_FFT_SIZE } from '../utils/constants';

export interface VisemeWeights {
  /** Mouth open / "ah" */
  aa: number;
  /** Rounded lips / "oh" */
  oh: number;
  /** Wide / spread lips / "ih" */
  ih: number;
  /** Smile / "ee" */
  ee: number;
}

export class LipSync {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private source: AudioNode | null = null;
  private freqData: Uint8Array | null = null;
  private _active = false;

  constructor() {}

  /* ---- Context ---- */

  private ensureContext(): AudioContext {
    if (!this.audioContext || this.audioContext.state === 'closed') {
      this.audioContext = new AudioContext();
    }
    return this.audioContext;
  }

  private createAnalyser(): AnalyserNode {
    const ctx = this.ensureContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = LIPSYNC_FFT_SIZE;
    analyser.smoothingTimeConstant = 0.6;
    this.freqData = new Uint8Array(analyser.frequencyBinCount);
    this.analyser = analyser;
    return analyser;
  }

  /* ---- Connection ---- */

  /**
   * Connect to an <audio> element (e.g. TTS playback).
   * NOTE: A MediaElementAudioSource can only be created once per element.
   */
  connectToAudio(audioElement: HTMLAudioElement): void {
    this.disconnect();
    const ctx = this.ensureContext();
    const analyser = this.createAnalyser();

    try {
      const source = ctx.createMediaElementSource(audioElement);
      source.connect(analyser);
      analyser.connect(ctx.destination);
      this.source = source;
    } catch {
      // If the element is already connected to an AudioContext, just tap the analyser.
      console.warn('[LipSync] Audio element may already be connected. Skipping source creation.');
    }

    this._active = true;
  }

  /**
   * Connect to a MediaStream (e.g. microphone).
   */
  connectToStream(stream: MediaStream): void {
    this.disconnect();
    const ctx = this.ensureContext();
    const analyser = this.createAnalyser();

    const source = ctx.createMediaStreamSource(stream);
    source.connect(analyser);
    // Do NOT connect to destination – we don't want to hear our own mic.
    this.source = source;
    this._active = true;
  }

  /* ---- Analysis ---- */

  /**
   * Get current viseme weights from frequency analysis.
   */
  getVisemes(): VisemeWeights {
    if (!this.analyser || !this.freqData) {
      return { aa: 0, oh: 0, ih: 0, ee: 0 };
    }

    this.analyser.getByteFrequencyData(this.freqData);

    // Noise floor check: if overall energy is too low, return silence
    let totalEnergy = 0;
    for (let i = 0; i < this.freqData.length; i++) {
      totalEnergy += this.freqData[i];
    }
    const avgEnergy = totalEnergy / this.freqData.length;
    if (avgEnergy < 10) {
      return { aa: 0, oh: 0, ih: 0, ee: 0 };
    }

    // Low freq (bins 0–8)  → mouth open  (aa)
    // Mid freq (bins 8–32) → rounded     (oh)
    // High-mid (bins 24–48) → smile      (ee)
    // High freq (bins 32–64) → spread    (ih)
    const low = this.averageBins(0, 8);
    const mid = this.averageBins(8, 32);
    const highMid = this.averageBins(24, 48);
    const high = this.averageBins(32, 64);

    // Normalize to 0–1 (byte values 0–255)
    return {
      aa: Math.min(low / 180, 1),
      oh: Math.min(mid / 200, 1),
      ih: Math.min(high / 220, 1),
      ee: Math.min(highMid / 210, 1),
    };
  }

  /**
   * Overall volume level 0–1.
   */
  getVolume(): number {
    if (!this.analyser || !this.freqData) return 0;
    this.analyser.getByteFrequencyData(this.freqData);
    let sum = 0;
    for (let i = 0; i < this.freqData.length; i++) {
      sum += this.freqData[i];
    }
    return Math.min((sum / this.freqData.length) / 160, 1);
  }

  isActive(): boolean {
    return this._active;
  }

  /* ---- Cleanup ---- */

  disconnect(): void {
    if (this.source) {
      try {
        this.source.disconnect();
      } catch {
        // already disconnected
      }
      this.source = null;
    }
    if (this.analyser) {
      try {
        this.analyser.disconnect();
      } catch {
        // already disconnected
      }
      this.analyser = null;
    }
    this.freqData = null;
    this._active = false;
  }

  /* ---- Helpers ---- */

  private averageBins(start: number, end: number): number {
    if (!this.freqData) return 0;
    const clampEnd = Math.min(end, this.freqData.length);
    let sum = 0;
    for (let i = start; i < clampEnd; i++) {
      sum += this.freqData[i];
    }
    return sum / (clampEnd - start);
  }
}
