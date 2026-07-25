import { app, screen } from 'electron'
import { join } from 'path'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs'

interface WindowPosition {
  x: number
  y: number
  width: number
  height: number
}

/**
 * Manages window position persistence across app restarts.
 * Stores position data as a simple JSON file in the user's app data directory.
 */
export class WindowManager {
  private configPath: string

  constructor() {
    // Store config in Electron's userData directory (e.g. %APPDATA%/madyai)
    const userDataPath = app.getPath('userData')
    if (!existsSync(userDataPath)) {
      mkdirSync(userDataPath, { recursive: true })
    }
    this.configPath = join(userDataPath, 'window-position.json')
  }

  /**
   * Save the current window position and dimensions to disk.
   */
  savePosition(x: number, y: number, width: number, height: number): void {
    const position: WindowPosition = { x, y, width, height }
    try {
      writeFileSync(this.configPath, JSON.stringify(position, null, 2), 'utf-8')
    } catch (err) {
      console.error('[WindowManager] Failed to save position:', err)
    }
  }

  /**
   * Restore the previously saved window position.
   * Returns null if no saved position exists or if the saved position
   * is no longer valid (e.g. display was disconnected).
   */
  restorePosition(): WindowPosition | null {
    try {
      if (!existsSync(this.configPath)) {
        return null
      }

      const data = readFileSync(this.configPath, 'utf-8')
      const position: WindowPosition = JSON.parse(data)

      // Validate the saved position is still on a connected display
      if (this.isPositionOnScreen(position)) {
        return position
      }

      console.warn('[WindowManager] Saved position is off-screen, using default.')
      return null
    } catch (err) {
      console.error('[WindowManager] Failed to restore position:', err)
      return null
    }
  }

  /**
   * Calculate snapped coordinates for predefined screen positions.
   * Useful for snapping the avatar to corners or edges.
   */
  getSnapPosition(
    display: Electron.Display,
    position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center',
    windowWidth: number = 500,
    windowHeight: number = 800,
    margin: number = 20
  ): { x: number; y: number } {
    const { x: workX, y: workY, width: workW, height: workH } = display.workArea

    switch (position) {
      case 'top-left':
        return { x: workX + margin, y: workY + margin }
      case 'top-right':
        return { x: workX + workW - windowWidth - margin, y: workY + margin }
      case 'bottom-left':
        return { x: workX + margin, y: workY + workH - windowHeight - margin }
      case 'bottom-right':
        return {
          x: workX + workW - windowWidth - margin,
          y: workY + workH - windowHeight - margin
        }
      case 'center':
        return {
          x: workX + Math.round((workW - windowWidth) / 2),
          y: workY + Math.round((workH - windowHeight) / 2)
        }
      default:
        return {
          x: workX + workW - windowWidth - margin,
          y: workY + workH - windowHeight - margin
        }
    }
  }

  /**
   * Check if a position is visible on any connected display.
   * Prevents restoring windows to disconnected monitors.
   */
  private isPositionOnScreen(position: WindowPosition): boolean {
    const displays = screen.getAllDisplays()
    return displays.some((display) => {
      const { x, y, width, height } = display.bounds
      // Check if at least part of the window is on this display
      return (
        position.x < x + width &&
        position.x + position.width > x &&
        position.y < y + height &&
        position.y + position.height > y
      )
    })
  }
}
