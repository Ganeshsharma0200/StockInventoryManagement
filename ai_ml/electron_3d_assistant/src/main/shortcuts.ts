import { app, BrowserWindow, globalShortcut } from 'electron'

/**
 * Registers global keyboard shortcuts for MadyAI.
 * These work even when the app window is not focused.
 *
 * Shortcuts:
 *   Ctrl+Space       → Toggle chat overlay in the renderer
 *   Ctrl+Shift+H     → Hide or show the avatar window
 *   Ctrl+Shift+M     → Toggle microphone mute
 */
export function registerShortcuts(mainWindow: BrowserWindow): void {
  // Helper: register with error logging
  function safeRegister(accelerator: string, callback: () => void): void {
    const success = globalShortcut.register(accelerator, callback)
    if (!success) {
      console.warn(`[Shortcuts] Failed to register ${accelerator} — may conflict with another app`)
    }
  }

  // Ctrl+Space — Toggle the chat interface
  safeRegister('CommandOrControl+Space', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('toggle-chat')
    }
  })

  // Ctrl+Shift+H — Hide or show the avatar window
  safeRegister('CommandOrControl+Shift+H', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isVisible()) {
        mainWindow.hide()
      } else {
        mainWindow.show()
        mainWindow.focus()
      }
    }
  })

  // Ctrl+Shift+M — Toggle microphone mute
  safeRegister('CommandOrControl+Shift+M', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('toggle-mute')
    }
  })

  // Clean up all shortcuts when the app quits
  app.on('will-quit', () => {
    globalShortcut.unregisterAll()
  })
}
