import { ElectronAPI } from '@electron-toolkit/preload'
import type { Reminder, ReminderInput, WindowType } from '../shared/types'

type RemoveListener = () => void

export interface AppConfig {
  openaiApiKey: string
  groqApiKey: string
  voiceProvider: 'groq' | 'openai'
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      reminders: {
        getAll: () => Promise<Reminder[]>
        create: (input: ReminderInput) => Promise<Reminder>
        toggle: (id: string) => Promise<Reminder | null>
        delete: (id: string) => Promise<void>
        onCreated: (callback: (reminder: Reminder) => void) => RemoveListener
        onUpdated: (callback: (reminder: Reminder) => void) => RemoveListener
        onDeleted: (callback: (id: string) => void) => RemoveListener
      }
      window: {
        close: (type: WindowType) => void
        openQuickText: () => void
        openQuickVoice: () => void
      }
      clipboard: {
        getContent: () => Promise<{ type: 'text' | 'image'; content: string } | null>
      }
      config: {
        get: () => Promise<AppConfig>
        set: (patch: Partial<AppConfig>) => Promise<void>
      }
    }
  }
}
