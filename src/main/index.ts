import { app, ipcMain, clipboard } from 'electron'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import { createTray } from './tray'
import { createMainWindow, showQuickTextWindow, showQuickVoiceWindow, hideWindow } from './windows'
import { registerGlobalShortcuts, unregisterGlobalShortcuts } from './shortcuts'
import { registerAllIpcHandlers } from './ipc'
import type { WindowType } from '@shared/types'

app.setName('Hey Jarvis')

// Allow SpeechRecognition and getUserMedia on localhost (dev server is HTTP, not HTTPS)
app.commandLine.appendSwitch(
  'unsafely-treat-insecure-origin-as-secure',
  'http://localhost:5173,http://localhost:5174'
)
app.commandLine.appendSwitch('enable-speech-input')

// Keep running in background - hide dock icon on macOS
if (process.platform === 'darwin') {
  app.dock.hide()
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.fabio.hey-jarvis')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  registerAllIpcHandlers()
  registerWindowIpc()

  createTray()
  createMainWindow()
  registerGlobalShortcuts()

  app.on('activate', () => {
    // macOS: handle dock click (dock is hidden, but just in case)
  })
})

// Keep app alive even when all windows are closed
app.on('window-all-closed', () => {
  // Intentionally do nothing - app stays in system tray
})

app.on('will-quit', () => {
  unregisterGlobalShortcuts()
})

function registerWindowIpc(): void {
  ipcMain.on('window:close', (_, type: WindowType) => {
    hideWindow(type)
  })

  ipcMain.on('window:open-quick-text', () => {
    showQuickTextWindow()
  })

  ipcMain.on('window:open-quick-voice', () => {
    showQuickVoiceWindow().catch(console.error)
  })

  ipcMain.handle('clipboard:get-content', () => {
    const image = clipboard.readImage()
    const text = clipboard.readText()

    if (!image.isEmpty()) {
      return { type: 'image', content: image.toDataURL() }
    } else if (text.trim()) {
      return { type: 'text', content: text.trim() }
    }

    return null
  })
}
