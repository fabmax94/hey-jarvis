import Store from 'electron-store'
import { randomUUID } from 'crypto'
import { BrowserWindow } from 'electron'
import type { Reminder, ReminderInput } from '@shared/types'

interface StoreSchema {
  reminders: Reminder[]
}

const store = new Store<StoreSchema>({
  defaults: {
    reminders: []
  }
})

function notifyAllWindows(channel: string, payload: unknown): void {
  BrowserWindow.getAllWindows().forEach((win) => {
    if (!win.isDestroyed()) {
      win.webContents.send(channel, payload)
    }
  })
}

export const ReminderService = {
  getAll(): Reminder[] {
    return store.get('reminders', [])
  },

  create(input: ReminderInput): Reminder {
    const reminders = store.get('reminders', [])
    const now = new Date().toISOString()

    const reminder: Reminder = {
      id: randomUUID(),
      content: input.content,
      type: input.type,
      contentType: input.contentType,
      imageData: input.imageData,
      completed: false,
      createdAt: now,
      updatedAt: now
    }

    store.set('reminders', [reminder, ...reminders])
    notifyAllWindows('reminders:created', reminder)
    return reminder
  },

  toggle(id: string): Reminder | null {
    const reminders = store.get('reminders', [])
    const index = reminders.findIndex((r) => r.id === id)

    if (index === -1) return null

    reminders[index] = {
      ...reminders[index],
      completed: !reminders[index].completed,
      updatedAt: new Date().toISOString()
    }

    store.set('reminders', reminders)
    notifyAllWindows('reminders:updated', reminders[index])
    return reminders[index]
  },

  delete(id: string): void {
    const reminders = store.get('reminders', [])
    store.set(
      'reminders',
      reminders.filter((r) => r.id !== id)
    )
    notifyAllWindows('reminders:deleted', id)
  }
}
