import { Tray, Menu, nativeImage } from 'electron'
import { join } from 'path'
import { toggleMainWindow, showQuickTextWindow, showQuickVoiceWindow } from './windows'

let tray: Tray | null = null

export function createTray(): Tray {
  const iconPath = join(__dirname, '../../resources/trayIconTemplate.png')
  const icon = nativeImage.createFromPath(iconPath)
  icon.setTemplateImage(true)

  tray = new Tray(icon)
  tray.setToolTip('Hey Jarvis')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Abrir Hey Jarvis',
      click: () => {
        toggleMainWindow(tray?.getBounds())
      }
    },
    { type: 'separator' },
    {
      label: 'Novo Lembrete (Cmd+Shift+R)',
      click: () => {
        showQuickTextWindow()
      }
    },
    {
      label: 'Lembrete por Voz (Cmd+Shift+M)',
      click: () => {
        showQuickVoiceWindow()
      }
    },
    { type: 'separator' },
    {
      label: 'Sair',
      role: 'quit'
    }
  ])

  tray.on('click', () => {
    toggleMainWindow(tray?.getBounds())
  })

  tray.on('right-click', () => {
    tray?.popUpContextMenu(contextMenu)
  })

  return tray
}

export function getTray(): Tray | null {
  return tray
}
