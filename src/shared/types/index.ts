export interface Reminder {
  id: string
  content: string
  type: 'text' | 'voice' | 'clipboard'
  contentType: 'text' | 'image'
  imageData?: string
  completed: boolean
  createdAt: string
  updatedAt: string
}

export type ReminderInput = {
  content: string
  type: Reminder['type']
  contentType: Reminder['contentType']
  imageData?: string
}

export type WindowType = 'main' | 'quick-text' | 'quick-voice' | 'clipboard-capture'

export interface ClipboardContent {
  type: 'text' | 'image'
  content: string
}

export interface Tool {
  id: string
  name: string
  icon: string
  path: string
}

export const TOOLS: Tool[] = [
  {
    id: 'reminders',
    name: 'Lembretes',
    icon: '📝',
    path: '/reminders'
  },
  {
    id: 'settings',
    name: 'Configurações',
    icon: '⚙️',
    path: '/settings'
  }
]

export const SHORTCUTS = {
  QUICK_TEXT: 'CommandOrControl+Shift+R',
  QUICK_VOICE: 'CommandOrControl+Shift+M',
  CLIPBOARD_CAPTURE: 'CommandOrControl+Shift+B',
  TOGGLE_MAIN: 'CommandOrControl+Shift+J'
} as const
