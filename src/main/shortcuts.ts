import { globalShortcut, clipboard } from 'electron'
import { SHORTCUTS } from '@shared/types'
import { toggleMainWindow, showQuickTextWindow, showQuickVoiceWindow } from './windows'
import { getTray } from './tray'
import { ReminderService } from './services/ReminderService'

export function registerGlobalShortcuts(): void {
  globalShortcut.register(SHORTCUTS.TOGGLE_MAIN, () => {
    const tray = getTray()
    toggleMainWindow(tray?.getBounds())
  })

  globalShortcut.register(SHORTCUTS.QUICK_TEXT, () => {
    showQuickTextWindow()
  })

  globalShortcut.register(SHORTCUTS.QUICK_VOICE, () => {
    showQuickVoiceWindow().catch(console.error)
  })

  globalShortcut.register(SHORTCUTS.CLIPBOARD_CAPTURE, () => {
    handleClipboardCapture()
  })
}

export function unregisterGlobalShortcuts(): void {
  globalShortcut.unregisterAll()
}

function handleClipboardCapture(): void {
  const image = clipboard.readImage()
  const text = clipboard.readText()

  if (!image.isEmpty()) {
    ReminderService.create({
      content: 'Imagem da área de transferência',
      type: 'clipboard',
      contentType: 'image',
      imageData: image.toDataURL()
    })
  } else if (text.trim()) {
    ReminderService.create({
      content: text.trim(),
      type: 'clipboard',
      contentType: 'text'
    })
  }
}
