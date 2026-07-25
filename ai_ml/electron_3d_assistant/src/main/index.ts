import { app, BrowserWindow, screen } from 'electron'
import { join } from 'path'
import { createTray } from './tray'
import { registerShortcuts } from './shortcuts'
import { setupIpcHandlers } from './ipc-handlers'
import { WindowManager } from './window-manager'

// Keep a global reference of the window to prevent garbage collection
let mainWindow: BrowserWindow | null = null
const windowManager = new WindowManager()

function createWindow(): BrowserWindow {
  // Get primary display work area (excludes taskbar)
  const primaryDisplay = screen.getPrimaryDisplay()
  const workArea = primaryDisplay.workArea

  // Try to restore saved position, or default to bottom-right
  const savedPosition = windowManager.restorePosition()

  const DEFAULT_WIDTH = 350
  const DEFAULT_HEIGHT = 550

  const windowWidth = savedPosition?.width ?? DEFAULT_WIDTH
  const windowHeight = savedPosition?.height ?? DEFAULT_HEIGHT
  // Default: bottom-right corner with margin from edges and taskbar
  const windowX = savedPosition?.x ?? (workArea.x + workArea.width - windowWidth - 10)
  const windowY = savedPosition?.y ?? (workArea.y + workArea.height - windowHeight)

  const win = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    x: windowX,
    y: windowY,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    hasShadow: false,
    skipTaskbar: true,
    thickFrame: false,
    resizable: false,
    maximizable: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  })

  // Ensure the window stays on top of everything, including fullscreen apps
  win.setAlwaysOnTop(true, 'screen-saver')

  // Enable click-through by default so the avatar doesn't block interaction
  // forward: true means mouse events are still forwarded for hover detection
  win.setIgnoreMouseEvents(true, { forward: true })

  // BLOCK all native mouse resize
  win.on('will-resize', (e) => {
    e.preventDefault()
  })

  // Close-to-tray: prevent actual quit, just hide the window
  win.on('close', (e) => {
    if (!(app as any).isQuitting) {
      e.preventDefault()
      win.hide()
    }
  })

  // Save position when the window is moved
  win.on('moved', () => {
    const [x, y] = win.getPosition()
    const [width, height] = win.getSize()
    windowManager.savePosition(x, y, width, height)
  })

  // Save size after programmatic resize
  win.on('resized', () => {
    const [x, y] = win.getPosition()
    const [width, height] = win.getSize()
    windowManager.savePosition(x, y, width, height)
  })

  // Load the renderer
  if (process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }

  // Log renderer console messages to main process stdout
  win.webContents.on('console-message', (_event, _level, message) => {
    console.log(`[Renderer] ${message}`)
  })

  return win
}

// App lifecycle
app.whenReady().then(() => {
  mainWindow = createWindow()

  // Initialize system tray
  createTray(mainWindow)

  // Register global keyboard shortcuts
  registerShortcuts(mainWindow)

  // Setup IPC communication handlers
  setupIpcHandlers(mainWindow)

  // macOS: re-create window when dock icon is clicked (not typical for Windows but safe)
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createWindow()
    } else {
      mainWindow?.show()
    }
  })
})

// Prevent app from quitting when all windows are closed (close-to-tray behavior)
app.on('window-all-closed', () => {
  // On Windows/Linux, don't quit — the tray icon keeps the app alive
  if (process.platform === 'darwin') {
    // On macOS this is standard behavior
  }
  // Do nothing — the tray keeps the app running
})

// Clean up before quitting
app.on('before-quit', () => {
  (app as any).isQuitting = true
})

// Export the main window reference for other modules
export { mainWindow }
