/**
 * MadyAI – Audio Service
 *
 * Handles microphone capture (recording), TTS audio playback, and volume
 * monitoring for voice-activity detection.
 */

export class AudioService {
  private audioContext: AudioContext | null = null;

  // Recording
  private mediaStream: MediaStream | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private inputAnalyser: AnalyserNode | null = null;
  private inputSource: MediaStreamAudioSourceNode | null = null;
  private inputDataArray: Uint8Array | null = null;

  // Playback
  private audioElement: HTMLAudioElement;
  private outputSource: MediaElementAudioSourceNode | null = null;

  // State
  public isMuted = false;
  private _isRecording = false;
  private vadThreshold = 0.08;

  constructor() {
    this.audioElement = new Audio();
    this.audioElement.crossOrigin = 'anonymous';
  }

  /* ---- Audio Context ---- */

  private ensureContext(): AudioContext {
    if (!this.audioContext || this.audioContext.state === 'closed') {
      this.audioContext = new AudioContext();
    }
    return this.audioContext;
  }

  /* ---- Recording ---- */

  async startRecording(): Promise<MediaStream> {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') await ctx.resume();

    this.mediaStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        sampleRate: 16000,
      },
    });

    // Analyser for volume monitoring
    this.inputSource = ctx.createMediaStreamSource(this.mediaStream);
    this.inputAnalyser = ctx.createAnalyser();
    this.inputAnalyser.fftSize = 256;
    this.inputSource.connect(this.inputAnalyser);
    this.inputDataArray = new Uint8Array(this.inputAnalyser.frequencyBinCount);

    // MediaRecorder
    this.recordedChunks = [];
    this.mediaRecorder = new MediaRecorder(this.mediaStream, {
      mimeType: 'audio/webm;codecs=opus',
    });
    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.recordedChunks.push(e.data);
    };
    this.mediaRecorder.start(250); // chunks every 250ms
    this._isRecording = true;

    return this.mediaStream;
  }

  async stopRecording(): Promise<Blob> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
        resolve(new Blob(this.recordedChunks, { type: 'audio/webm' }));
        return;
      }

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.recordedChunks, { type: 'audio/webm' });
        this.cleanupRecording();
        resolve(blob);
      };

      this.mediaRecorder.stop();
    });
  }

  private cleanupRecording(): void {
    this._isRecording = false;
    if (this.inputSource) {
      this.inputSource.disconnect();
      this.inputSource = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => t.stop());
      this.mediaStream = null;
    }
    this.mediaRecorder = null;
  }

  get isRecording(): boolean {
    return this._isRecording;
  }

  /* ---- Playback ---- */

  async playAudio(audioData: ArrayBuffer): Promise<void> {
    this.stopAudio();
    const blob = new Blob([audioData], { type: 'audio/mp3' });
    const url = URL.createObjectURL(blob);
    this.audioElement.src = url;
    this.audioElement.onended = () => URL.revokeObjectURL(url);

    // Connect to AudioContext so LipSync can tap in
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') await ctx.resume();

    if (!this.outputSource) {
      this.outputSource = ctx.createMediaElementSource(this.audioElement);
      this.outputSource.connect(ctx.destination);
    }

    await this.audioElement.play();
  }

  stopAudio(): void {
    if (!this.audioElement.paused) {
      this.audioElement.pause();
      this.audioElement.currentTime = 0;
    }
  }

  getAudioElement(): HTMLAudioElement {
    return this.audioElement;
  }

  /* ---- Volume / VAD ---- */

  getInputLevel(): number {
    if (!this.inputAnalyser || !this.inputDataArray) return 0;
    this.inputAnalyser.getByteTimeDomainData(this.inputDataArray);
    let sum = 0;
    for (let i = 0; i < this.inputDataArray.length; i++) {
      const v = (this.inputDataArray[i] - 128) / 128;
      sum += v * v;
    }
    return Math.sqrt(sum / this.inputDataArray.length);
  }

  isVoiceActive(): boolean {
    return this.getInputLevel() > this.vadThreshold;
  }

  /* ---- Mute ---- */

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.mediaStream) {
      this.mediaStream.getAudioTracks().forEach((t) => {
        t.enabled = !this.isMuted;
      });
    }
    return this.isMuted;
  }
}
