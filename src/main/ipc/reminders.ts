import { ipcMain } from 'electron'
import { ReminderService } from '../services/ReminderService'
import type { ReminderInput } from '@shared/types'

export function registerRemindersIpc(): void {
  ipcMain.handle('reminders:get-all', () => {
    return ReminderService.getAll()
  })

  ipcMain.handle('reminders:create', (_, input: ReminderInput) => {
    return ReminderService.create(input)
  })

  ipcMain.handle('reminders:toggle', (_, id: string) => {
    return ReminderService.toggle(id)
  })

  ipcMain.handle('reminders:delete', (_, id: string) => {
    ReminderService.delete(id)
  })
}
