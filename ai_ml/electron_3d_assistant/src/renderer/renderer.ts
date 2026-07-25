/**
 * MadyAI Renderer Entry Point
 *
 * Bootstraps the 3D avatar scene, chat panel, WebSocket connection,
 * and wires everything together.
 */

// ── Styles ────────────────────────────────────────────────────────────
import './styles/main.css';
import './styles/chat.css';
import './styles/animations.css';

// ── Modules ───────────────────────────────────────────────────────────
import { AvatarManager } from './avatar/AvatarManager';
import { AnimationEngine } from './avatar/AnimationEngine';
import { LipSync } from './avatar/LipSync';
import { ChatPanel } from './chat/ChatPanel';
import { WebSocketService } from './services/WebSocketService';
import { AudioService } from './services/AudioService';
import { StateManager } from './services/StateManager';
import { AvatarState, VERSION } from './utils/constants';

// ── Type declaration for the preload-exposed API ──────────────────────
interface ElectronAPI {
  setIgnoreMouseEvents(ignore: boolean, options?: { forward: boolean }): void;
  moveWindow(x: number, y: number): void;
  getWindowPosition(): Promise<{ x: number; y: number } | null>;
  setOpacity(opacity: number): void;
  minimizeToTray(): void;
  setAlwaysOnTop(flag: boolean): void;
  resizeWindow(scaleDelta: number): void;
  onAvatarStateChanged(callback: (state: string) => void): void;
  onToggleChat(callback: () => void): void;
  onToggleMute(callback: () => void): void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

// ── DOM References ────────────────────────────────────────────────────
const avatarContainer = document.getElementById('avatar-container')!;
const chatContainer = document.getElementById('chat-container')!;

// ── Core Systems ──────────────────────────────────────────────────────
const stateManager = new StateManager();
const avatarManager = new AvatarManager(avatarContainer);
const lipSync = new LipSync();
// AnimationEngine internally creates IdleAnimations and hooks into the render loop
const animationEngine = new AnimationEngine(avatarManager, lipSync);
const chatPanel = new ChatPanel(chatContainer);
const wsService = new WebSocketService();
const audioService = new AudioService();

// ── Status Indicator (logged to console, no UI element) ──────────────
function updateStatusIndicator(_state: string, _connected: boolean): void {
  // Status shown via system tray, no on-screen indicator
}

// ── Avatar State Management ───────────────────────────────────────────
function setAvatarState(state: string): void {
  const s = state.toLowerCase() as AvatarState;
  stateManager.setState('avatarState', s);
  animationEngine.setState(s);
  updateStatusIndicator(state, wsService.isConnected());
  console.log(`[MadyAI] Avatar state → ${state}`);
}

// ── WebSocket Events ──────────────────────────────────────────────────
wsService.onConnect(() => {
  console.log('[MadyAI] Connected to backend');
  updateStatusIndicator(
    stateManager.getState('avatarState') || 'idle',
    true
  );
});

wsService.onDisconnect(() => {
  console.log('[MadyAI] Disconnected from backend');
  updateStatusIndicator(
    stateManager.getState('avatarState') || 'idle',
    false
  );
});

wsService.onMessage((msg: any) => {
  switch (msg.type) {
    case 'chunk':
      // Streaming LLM response
      if (!chatPanel.isOpen) chatPanel.open();
      chatPanel.hideTypingIndicator();
      chatPanel.appendStreamChunk(msg.data.content);
      break;

    case 'done':
      // LLM response complete
      chatPanel.endStreaming();
      chatPanel.setInputEnabled(true);

      // Set emotion-based avatar state
      const emotion = msg.data.emotion || 'neutral';
      if (emotion === 'happy') setAvatarState('happy');
      else if (emotion === 'sad') setAvatarState('sad');
      else setAvatarState('idle');
      break;

    case 'state':
      // Backend requested state change
      setAvatarState(msg.data.state);
      break;

    case 'error':
      console.error('[MadyAI] Backend error:', msg.data.message);
      chatPanel.hideTypingIndicator();
      chatPanel.addMessage('assistant', `⚠️ Error: ${msg.data.message}`);
      chatPanel.setInputEnabled(true);
      setAvatarState('error');
      setTimeout(() => setAvatarState('idle'), 3000);
      break;
  }
});

// ── Chat Panel Events ─────────────────────────────────────────────────
chatPanel.onSendMessage((text: string) => {
  if (!wsService.isConnected()) {
    chatPanel.addMessage('assistant', '⚠️ Backend se connection nahi hai. Server start karo: `python backend/main.py`');
    return;
  }

  // Send to backend
  wsService.sendChat(text);
  chatPanel.setInputEnabled(false);
  chatPanel.showTypingIndicator();
  setAvatarState('think');
});

chatPanel.onMicToggle(async (isRecording: boolean) => {
  if (isRecording) {
    await audioService.startRecording();
    setAvatarState('listen');
  } else {
    audioService.stopRecording();
    setAvatarState('idle');
  }
  stateManager.setState('isRecording', isRecording);
});

// ── Click-Through Hit Testing ─────────────────────────────────────────
document.addEventListener('mousemove', (event) => {
  const target = event.target as HTMLElement;

  const isOverInteractive =
    target.closest('#chat-container.visible') !== null ||
    target.closest('#chat-panel.open') !== null ||
    target.closest('canvas') !== null ||
    target.closest('button') !== null ||
    target.closest('textarea') !== null;

  if (isOverInteractive) {
    window.electronAPI.setIgnoreMouseEvents(false);
  } else {
    window.electronAPI.setIgnoreMouseEvents(true, { forward: true });
  }
});

// ── Drag (horizontal only — left/right, clamped to screen) ────────────
let isDragging = false;
let dragStartX = 0;
let windowStartX = 0;
let windowFixedY = 0;

document.addEventListener('mousedown', async (e) => {
  const target = e.target as HTMLElement;
  if (target.tagName === 'CANVAS' || target.closest('#avatar-container')) {
    if (target.closest('#chat-panel') || target.closest('.chat-panel')) return;
    isDragging = true;
    dragStartX = e.screenX;
    const pos = await window.electronAPI.getWindowPosition();
    if (pos) {
      windowStartX = pos.x;
      windowFixedY = pos.y;
    }
    e.preventDefault();
  }
});

document.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  const deltaX = e.screenX - dragStartX;
  let newX = windowStartX + deltaX;

  // Clamp to screen boundaries
  const winWidth = window.outerWidth;
  const screenWidth = window.screen.availWidth;
  const minX = 0;
  const maxX = screenWidth - winWidth;
  newX = Math.max(minX, Math.min(maxX, newX));

  window.electronAPI.moveWindow(newX, windowFixedY);
});

document.addEventListener('mouseup', () => {
  isDragging = false;
});

// ── Arrow Key Resize (Up = bigger, Down = smaller) ────────────────────
let lastResizeTime = 0;
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    const now = Date.now();
    if (now - lastResizeTime < 100) return;  // Throttle 100ms
    lastResizeTime = now;
    const scale = e.key === 'ArrowUp' ? 0.01 : -0.01;
    window.electronAPI.resizeWindow(scale);
    e.preventDefault();
  }
});

// ── IPC Event Wiring (from main process via preload) ──────────────────
window.electronAPI.onAvatarStateChanged((state: string) => {
  setAvatarState(state);
});

window.electronAPI.onToggleChat(() => {
  chatPanel.toggle();
});

window.electronAPI.onToggleMute(() => {
  audioService.toggleMute();
  stateManager.setState('isMuted', audioService.isMuted);
  console.log(`[MadyAI] Mic ${audioService.isMuted ? 'muted' : 'unmuted'}`);
});


// ── Animation file mappings ───────────────────────────────────────────
const ANIMATION_FILES: Array<{ name: string; file: string }> = [
  { name: 'idle',         file: '/models/Idle.fbx' },
  { name: 'talking',      file: '/models/Talking.fbx' },
  { name: 'thinking',     file: '/models/Thinking.fbx' },
  { name: 'clapping',     file: '/models/Clapping.fbx' },
  { name: 'sitting_idle', file: '/models/Sitting Idle.fbx' },
  { name: 'walking',      file: '/models/Walking.fbx' },
  { name: 'waving',       file: '/models/Waving.fbx' },
];

// ── Initialize ────────────────────────────────────────────────────────
async function init(): Promise<void> {
  console.log(`[MadyAI] v${VERSION} — Renderer initializing...`);

  // Set initial state
  setAvatarState('idle');

  // Connect WebSocket to backend
  wsService.connect();

  // Load VRM avatar model
  try {
    await avatarManager.loadModel('/models/avatar.vrm');
    console.log('[MadyAI] ✅ VRM avatar loaded!');

    // Initialize VRM-specific features
    animationEngine.initVRM();

    // FBX animations disabled for VRM — Mixamo quaternions don't map
    // correctly to VRM bone coordinate system. Using procedural animations
    // (blink, breathing, head movement, gestures) which work perfectly.
    console.log('[MadyAI] Using procedural animations (blink, breathing, gestures)');
  } catch (err) {
    console.error('[MadyAI] Avatar load failed:', err);
    console.log('[MadyAI] Running in chat-only mode (no avatar)');
    console.log('[MadyAI] Place avatar.vrm in resources/models/ and restart');
  }

  console.log('[MadyAI] ✅ MadyAI Ready!');
}

// Boot
init();

