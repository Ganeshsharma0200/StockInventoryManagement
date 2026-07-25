/**
 * MadyAI – Centralized State Manager
 *
 * Simple event-emitter based state container with localStorage persistence
 * for user preferences.
 */

import { AvatarState, DEFAULT_AVATAR_STATE } from '../utils/constants';

export interface AppState {
  avatarState: AvatarState;
  chatOpen: boolean;
  isConnected: boolean;
  isMuted: boolean;
  isRecording: boolean;
  messages: Array<{ role: string; content: string; timestamp: Date }>;
}

type StateKey = keyof AppState;
type Listener = (value: any, key: string) => void;

const STORAGE_KEY = 'madyai_prefs';

export class StateManager {
  private state: AppState;
  private listeners: Map<string, Set<Listener>> = new Map();

  constructor() {
    const saved = this.loadPreferences();

    this.state = {
      avatarState: DEFAULT_AVATAR_STATE,
      chatOpen: false,
      isConnected: false,
      isMuted: saved.isMuted ?? false,
      isRecording: false,
      messages: [],
    };
  }

  /* ---- State Access ---- */

  getState<K extends StateKey>(key: K): AppState[K] {
    return this.state[key];
  }

  setState<K extends StateKey>(key: K, value: AppState[K]): void {
    const prev = this.state[key];
    if (prev === value) return;
    (this.state as any)[key] = value;
    this.emit(key, value);
    this.persistPreferences();
  }

  getFullState(): Readonly<AppState> {
    return { ...this.state };
  }

  /* ---- Events ---- */

  on(event: string, callback: Listener): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  off(event: string, callback: Listener): void {
    this.listeners.get(event)?.delete(callback);
  }

  private emit(event: string, value: any): void {
    this.listeners.get(event)?.forEach((cb) => {
      try {
        cb(value, event);
      } catch (err) {
        console.error(`[StateManager] listener error on "${event}":`, err);
      }
    });
    // Also emit a wildcard '*' so global listeners can react.
    if (event !== '*') {
      this.listeners.get('*')?.forEach((cb) => {
        try {
          cb(value, event);
        } catch (err) {
          console.error(`[StateManager] wildcard listener error:`, err);
        }
      });
    }
  }

  /* ---- Persistence ---- */

  private persistPreferences(): void {
    try {
      const prefs = {
        isMuted: this.state.isMuted,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // localStorage may be unavailable – that's fine.
    }
  }

  private loadPreferences(): Partial<AppState> {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return {};
  }
}
