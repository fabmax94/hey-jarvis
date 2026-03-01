import { registerRemindersIpc } from './reminders'
import { registerConfigIpc } from './config'

export function registerAllIpcHandlers(): void {
  registerRemindersIpc()
  registerConfigIpc()
}
