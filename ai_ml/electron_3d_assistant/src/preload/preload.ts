import { contextBridge, ipcRenderer } from 'electron'

/**
 * Preload script — exposes a safe, typed API to the renderer process.
 * All communication between renderer and main goes through these methods,
 * keeping contextIsolation intact and nodeIntegration off.
 */
contextBridge.exposeInMainWorld('electronAPI', {
  // ── Window Control ──────────────────────────────────────────────────

  /**
   * Toggle click-through mode on the main window.
   * When ignore=true with forward=true, mouse events pass through the window
   * but CSS :hover and pointer-event detection still work.
   */
  setIgnoreMouseEvents: (ignore: boolean, options?: { forward: boolean }): void => {
    ipcRenderer.send('set-ignore-mouse-events', ignore, options)
  },

  /**
   * Move the window to an absolute screen position.
   */
  moveWindow: (x: number, y: number): void => {
    ipcRenderer.send('move-window', x, y)
  },

  /**
   * Get the current window position (async).
   */
  getWindowPosition: (): Promise<{ x: number; y: number } | null> => {
    return ipcRenderer.invoke('get-window-position')
  },

  /**
   * Set window opacity (0.0 = fully transparent, 1.0 = fully opaque).
   */
  setOpacity: (opacity: number): void => {
    ipcRenderer.send('set-opacity', opacity)
  },

  /**
   * Hide the window to the system tray.
   */
  minimizeToTray: (): void => {
    ipcRenderer.send('minimize-to-tray')
  },

  /**
   * Toggle always-on-top behavior.
   */
  setAlwaysOnTop: (flag: boolean): void => {
    ipcRenderer.send('set-always-on-top', flag)
  },

  // ── Event Listeners (Main → Renderer) ──────────────────────────────

  /**
   * Listen for avatar state changes dispatched from the tray menu.
   * States: 'IDLE' | 'TALK' | 'THINK' | 'SLEEP'
   */
  onAvatarStateChanged: (callback: (state: string) => void): void => {
    ipcRenderer.removeAllListeners('avatar-state-changed')
    ipcRenderer.on('avatar-state-changed', (_event, state: string) => {
      callback(state)
    })
  },

  /**
   * Listen for the toggle-chat hotkey (Ctrl+Space).
   */
  onToggleChat: (callback: () => void): void => {
    ipcRenderer.removeAllListeners('toggle-chat')
    ipcRenderer.on('toggle-chat', () => {
      callback()
    })
  },

  /**
   * Listen for the toggle-mute hotkey (Ctrl+Shift+M).
   */
  onToggleMute: (callback: () => void): void => {
    ipcRenderer.removeAllListeners('toggle-mute')
    ipcRenderer.on('toggle-mute', () => {
      callback()
    })
  },

  /**
   * Resize the window by a scale factor delta.
   */
  resizeWindow: (scaleDelta: number): void => {
    ipcRenderer.send('resize-window', scaleDelta)
  }
})
