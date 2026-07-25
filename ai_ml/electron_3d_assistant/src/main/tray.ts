import { app, BrowserWindow, Menu, Tray, nativeImage } from 'electron'

let tray: Tray | null = null

/**
 * Creates the system tray icon and context menu for MadyAI.
 * Provides avatar state control, visibility toggling, and click-through management.
 */
export function createTray(mainWindow: BrowserWindow): Tray {
  // Create a simple 16x16 tray icon from a data URL (purple circle as placeholder)
  const iconDataURL =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA' +
    'RElEQVQ4T2NkoBAwUqifgWoGjBowasCoAQOYBkjF/wdS8Z+BVPyfgVT8n4FU/J+BVPyf' +
    'gVT8n2EA04CqBjCMpmJKUzEAYzcUEcFPmwEAAAAASUVORK5CYII='
  const icon = nativeImage.createFromDataURL(iconDataURL)

  tray = new Tray(icon)
  tray.setToolTip('MadyAI - Personal AI Companion')

  // Track current avatar state and click-through mode
  let currentState = 'IDLE'
  let clickThroughEnabled = true

  // Helper: safely send to window (guards against destroyed window)
  function safeSend(channel: string, ...args: unknown[]): void {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send(channel, ...args)
    }
  }

  function buildContextMenu(): Menu {
    return Menu.buildFromTemplate([
      {
        label: 'MadyAI v1.0',
        enabled: false
      },
      { type: 'separator' },
      // --- Avatar State Radio Group ---
      {
        label: 'IDLE',
        type: 'radio',
        checked: currentState === 'IDLE',
        click: () => {
          currentState = 'IDLE'
          safeSend('avatar-state-changed', 'IDLE')
        }
      },
      {
        label: 'TALK',
        type: 'radio',
        checked: currentState === 'TALK',
        click: () => {
          currentState = 'TALK'
          safeSend('avatar-state-changed', 'TALK')
        }
      },
      {
        label: 'THINK',
        type: 'radio',
        checked: currentState === 'THINK',
        click: () => {
          currentState = 'THINK'
          safeSend('avatar-state-changed', 'THINK')
        }
      },
      {
        label: 'SLEEP',
        type: 'radio',
        checked: currentState === 'SLEEP',
        click: () => {
          currentState = 'SLEEP'
          safeSend('avatar-state-changed', 'SLEEP')
        }
      },
      { type: 'separator' },
      // --- Window Controls ---
      {
        label: 'Show/Hide',
        click: () => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            if (mainWindow.isVisible()) {
              mainWindow.hide()
            } else {
              mainWindow.show()
              mainWindow.focus()
            }
          }
        }
      },
      {
        label: 'Click-Through',
        type: 'checkbox',
        checked: clickThroughEnabled,
        click: (menuItem) => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            clickThroughEnabled = menuItem.checked
            if (clickThroughEnabled) {
              mainWindow.setIgnoreMouseEvents(true, { forward: true })
            } else {
              mainWindow.setIgnoreMouseEvents(false)
            }
          }
        }
      },
      {
        label: 'Move Avatar',
        click: () => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            // Temporarily disable click-through so the user can drag the window
            clickThroughEnabled = false
            mainWindow.setIgnoreMouseEvents(false)
            mainWindow.focus()
            // Rebuild the context menu to reflect the changed state
            tray!.setContextMenu(buildContextMenu())
          }
        }
      },
      { type: 'separator' },
      {
        label: 'QUIT',
        click: () => {
          (app as any).isQuitting = true
          app.quit()
        }
      }
    ])
  }

  tray.setContextMenu(buildContextMenu())

  // Single click on tray icon toggles window visibility
  tray.on('click', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isVisible()) {
        mainWindow.hide()
      } else {
        mainWindow.show()
        mainWindow.focus()
      }
    }
  })

  return tray
}
