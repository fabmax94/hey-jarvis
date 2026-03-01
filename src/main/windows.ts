import { BrowserWindow, screen, shell, systemPreferences } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import type { WindowType } from '@shared/types'

const windows = new Map<WindowType, BrowserWindow>()

function getPreloadPath(): string {
  return join(__dirname, '../preload/index.js')
}

export function createMainWindow(): BrowserWindow {
  const existing = windows.get('main')
  if (existing && !existing.isDestroyed()) return existing

  const win = new BrowserWindow({
    width: 420,
    height: 660,
    show: false,
    frame: false,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: false,
    transparent: true,
    hasShadow: true,
    vibrancy: 'under-window',
    visualEffectState: 'active',
    titleBarStyle: 'hidden',
    roundedCorners: true,
    webPreferences: {
      preload: getPreloadPath(),
      sandbox: false,
      contextIsolation: true
    }
  })

  win.on('blur', () => {
    if (!win.webContents.isDevToolsOpened()) {
      win.hide()
    }
  })

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }

  windows.set('main', win)
  return win
}

export function createQuickTextWindow(): BrowserWindow {
  const existing = windows.get('quick-text')
  if (existing && !existing.isDestroyed()) return existing

  const win = new BrowserWindow({
    width: 500,
    height: 130,
    show: false,
    frame: false,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    transparent: true,
    hasShadow: true,
    vibrancy: 'under-window',
    visualEffectState: 'active',
    roundedCorners: true,
    webPreferences: {
      preload: getPreloadPath(),
      sandbox: false,
      contextIsolation: true
    }
  })

  // Destroy on close so state resets on next open
  win.on('blur', () => {
    win.destroy()
  })

  win.on('closed', () => {
    windows.delete('quick-text')
  })

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/quick-text.html`)
  } else {
    win.loadFile(join(__dirname, '../renderer/quick-text.html'))
  }

  windows.set('quick-text', win)
  return win
}

export function createQuickVoiceWindow(): BrowserWindow {
  const existing = windows.get('quick-voice')
  if (existing && !existing.isDestroyed()) return existing

  const win = new BrowserWindow({
    width: 320,
    height: 220,
    show: false,
    frame: false,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    transparent: true,
    hasShadow: true,
    vibrancy: 'under-window',
    visualEffectState: 'active',
    roundedCorners: true,
    webPreferences: {
      preload: getPreloadPath(),
      sandbox: false,
      contextIsolation: true
    }
  })

  // Grant microphone permission for speech recognition (both check and request)
  win.webContents.session.setPermissionRequestHandler((_, permission, callback) => {
    const allowed = permission === 'media' || permission === 'microphone'
    callback(allowed)
  })

  win.webContents.session.setPermissionCheckHandler((_, permission) => {
    return permission === 'media' || permission === 'microphone'
  })

  // Destroy on close so state resets on next open
  win.on('blur', () => {
    win.destroy()
  })

  win.on('closed', () => {
    windows.delete('quick-voice')
  })

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/quick-voice.html`)
  } else {
    win.loadFile(join(__dirname, '../renderer/quick-voice.html'))
  }

  windows.set('quick-voice', win)
  return win
}

export function centerWindowOnScreen(win: BrowserWindow): void {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize
  const { width, height } = win.getBounds()
  win.setPosition(
    Math.floor((screenWidth - width) / 2),
    Math.floor((screenHeight - height) / 2)
  )
}

export function positionWindowNearTray(win: BrowserWindow, trayBounds?: Electron.Rectangle): void {
  const { width: screenWidth } = screen.getPrimaryDisplay().workAreaSize
  const { width, height } = win.getBounds()

  if (trayBounds) {
    const x = Math.round(trayBounds.x + trayBounds.width / 2 - width / 2)
    const y = Math.round(trayBounds.y + trayBounds.height + 4)
    win.setPosition(Math.max(0, Math.min(x, screenWidth - width)), Math.max(0, y))
  } else {
    win.setPosition(Math.floor((screenWidth - width) / 2), 40)
  }
}

export function toggleMainWindow(trayBounds?: Electron.Rectangle): void {
  let win = windows.get('main')

  if (!win || win.isDestroyed()) {
    win = createMainWindow()
  }

  if (win.isVisible()) {
    win.hide()
  } else {
    positionWindowNearTray(win, trayBounds)
    win.show()
    win.focus()
  }
}

export function showQuickTextWindow(): void {
  let win = windows.get('quick-text')
  if (!win || win.isDestroyed()) {
    win = createQuickTextWindow()
  }
  centerWindowOnScreen(win)
  win.show()
  win.focus()
}

export async function showQuickVoiceWindow(): Promise<void> {
  // Request macOS system microphone permission before opening window
  if (process.platform === 'darwin') {
    const status = systemPreferences.getMediaAccessStatus('microphone')
    if (status === 'not-determined') {
      await systemPreferences.askForMediaAccess('microphone')
    }
  }

  let win = windows.get('quick-voice')
  if (!win || win.isDestroyed()) {
    win = createQuickVoiceWindow()
  }
  centerWindowOnScreen(win)
  win.show()
  win.focus()
}

export function hideWindow(type: WindowType): void {
  const win = windows.get(type)
  if (win && !win.isDestroyed()) {
    // Modals are destroyed (not just hidden) so they reset on next open
    if (type === 'quick-text' || type === 'quick-voice') {
      win.destroy()
    } else {
      win.hide()
    }
  }
}
