import { BrowserWindow, ipcMain } from 'electron'

/**
 * Sets up all IPC communication handlers between the renderer and main process.
 * These allow the renderer (via the preload bridge) to control the native window.
 */
export function setupIpcHandlers(mainWindow: BrowserWindow): void {
  // Toggle click-through mode on the window
  // When ignore=true with forward=true, mouse events pass through but
  // CSS :hover still works (needed for hit-testing the avatar)
  ipcMain.on('set-ignore-mouse-events', (_event, ignore: boolean, options?: { forward: boolean }) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (ignore && options) {
        mainWindow.setIgnoreMouseEvents(true, options)
      } else {
        mainWindow.setIgnoreMouseEvents(ignore)
      }
    }
  })

  // Move the window to an absolute screen position
  ipcMain.on('move-window', (_event, x: number, y: number) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setPosition(Math.round(x), Math.round(y))
    }
  })

  // Get the current window position (async invoke pattern)
  ipcMain.handle('get-window-position', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      const [x, y] = mainWindow.getPosition()
      return { x, y }
    }
    return null
  })

  // Set the window opacity (0.0 fully transparent → 1.0 fully opaque)
  ipcMain.on('set-opacity', (_event, opacity: number) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setOpacity(Math.max(0, Math.min(1, opacity)))
    }
  })

  // Minimize to system tray (hide the window)
  ipcMain.on('minimize-to-tray', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.hide()
    }
  })

  // Toggle always-on-top with screen-saver level to stay above fullscreen apps
  ipcMain.on('set-always-on-top', (_event, flag: boolean) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setAlwaysOnTop(flag, 'screen-saver')
    }
  })

  // Resize window by scale delta (arrow keys in renderer)
  // Grows upward — bottom edge stays fixed so avatar feet don't move
  ipcMain.on('resize-window', (_event, scaleDelta: number) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      const [w, h] = mainWindow.getSize()
      const [x, y] = mainWindow.getPosition()
      const newW = Math.max(200, Math.min(600, Math.round(w * (1 + scaleDelta))))
      const newH = Math.max(300, Math.min(900, Math.round(h * (1 + scaleDelta))))
      // Keep bottom edge fixed — shift Y up when growing
      const newY = y + (h - newH)
      // Keep horizontally centered at same point
      const newX = x + Math.round((w - newW) / 2)
      mainWindow.setResizable(true)
      mainWindow.setBounds({
        x: Math.max(0, newX),
        y: Math.max(0, newY),
        width: newW,
        height: newH
      })
      mainWindow.setResizable(false)
    }
  })
}
