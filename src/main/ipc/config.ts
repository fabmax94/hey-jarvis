import { ipcMain } from 'electron'
import { ConfigService } from '../services/ConfigService'

export function registerConfigIpc(): void {
  ipcMain.handle('config:get', () => ({
    openaiApiKey: ConfigService.getOpenAiKey(),
    groqApiKey: ConfigService.getGroqKey(),
    voiceProvider: ConfigService.getVoiceProvider()
  }))

  ipcMain.handle('config:set', (_, patch: Record<string, string>) => {
    if ('openaiApiKey' in patch) ConfigService.setOpenAiKey(patch.openaiApiKey)
    if ('groqApiKey' in patch) ConfigService.setGroqKey(patch.groqApiKey)
    if ('voiceProvider' in patch)
      ConfigService.setVoiceProvider(patch.voiceProvider as 'groq' | 'openai')
  })
}
