/**
 * MadyAI Renderer Constants
 */

export enum AvatarState {
  IDLE = 'idle',
  TALK = 'talk',
  THINK = 'think',
  LISTEN = 'listen',
  SEARCH = 'search',
  HAPPY = 'happy',
  SAD = 'sad',
  ANGRY = 'angry',
  SLEEP = 'sleep',
  WORKING = 'working',
  ERROR = 'error',
}

export const WS_URL = 'ws://localhost:8000/ws/chat';

export const DEFAULT_AVATAR_STATE: AvatarState = AvatarState.IDLE;

/** Minimum interval between auto-blinks (ms) */
export const BLINK_MIN_INTERVAL = 3000;

/** Maximum interval between auto-blinks (ms) */
export const BLINK_MAX_INTERVAL = 7000;

/** Maximum WebSocket reconnect delay (ms) */
export const RECONNECT_MAX_DELAY = 30000;

/** Initial WebSocket reconnect delay (ms) */
export const RECONNECT_INITIAL_DELAY = 1000;

/** Application version */
export const VERSION = '1.0.0';

/** LipSync FFT size */
export const LIPSYNC_FFT_SIZE = 256;

/** Camera defaults */
export const CAMERA_FOV = 25;
export const CAMERA_NEAR = 0.1;
export const CAMERA_FAR = 50;
export const CAMERA_POSITION: [number, number, number] = [0, 0.75, 5];
export const CAMERA_LOOKAT: [number, number, number] = [0, 0.75, 0];

/** Light defaults */
export const DIR_LIGHT_INTENSITY = 1.0;
export const AMBIENT_LIGHT_INTENSITY = 0.6;

/** Animation transition duration (seconds) */
export const STATE_TRANSITION_DURATION = 0.5;
