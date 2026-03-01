import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { Reminder, ReminderInput, WindowType } from '@shared/types'

type RemoveListener = () => void

export interface AppConfig {
  openaiApiKey: string
  groqApiKey: string
  voiceProvider: 'groq' | 'openai'
}

const api = {
  reminders: {
    getAll: (): Promise<Reminder[]> => ipcRenderer.invoke('reminders:get-all'),
    create: (input: ReminderInput): Promise<Reminder> =>
      ipcRenderer.invoke('reminders:create', input),
    toggle: (id: string): Promise<Reminder | null> => ipcRenderer.invoke('reminders:toggle', id),
    delete: (id: string): Promise<void> => ipcRenderer.invoke('reminders:delete', id),

    onCreated: (callback: (reminder: Reminder) => void): RemoveListener => {
      const handler = (_: Electron.IpcRendererEvent, reminder: Reminder) => callback(reminder)
      ipcRenderer.on('reminders:created', handler)
      return () => ipcRenderer.removeListener('reminders:created', handler)
    },
    onUpdated: (callback: (reminder: Reminder) => void): RemoveListener => {
      const handler = (_: Electron.IpcRendererEvent, reminder: Reminder) => callback(reminder)
      ipcRenderer.on('reminders:updated', handler)
      return () => ipcRenderer.removeListener('reminders:updated', handler)
    },
    onDeleted: (callback: (id: string) => void): RemoveListener => {
      const handler = (_: Electron.IpcRendererEvent, id: string) => callback(id)
      ipcRenderer.on('reminders:deleted', handler)
      return () => ipcRenderer.removeListener('reminders:deleted', handler)
    }
  },

  window: {
    close: (type: WindowType): void => ipcRenderer.send('window:close', type),
    openQuickText: (): void => ipcRenderer.send('window:open-quick-text'),
    openQuickVoice: (): void => ipcRenderer.send('window:open-quick-voice')
  },

  clipboard: {
    getContent: (): Promise<{ type: 'text' | 'image'; content: string } | null> =>
      ipcRenderer.invoke('clipboard:get-content')
  },

  config: {
    get: (): Promise<AppConfig> => ipcRenderer.invoke('config:get'),
    set: (patch: Partial<AppConfig>): Promise<void> => ipcRenderer.invoke('config:set', patch)
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore
  window.electron = electronAPI
  // @ts-ignore
  window.api = api
}
