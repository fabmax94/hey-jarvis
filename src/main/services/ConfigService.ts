import Store from 'electron-store'

type VoiceProvider = 'groq' | 'openai'

interface ConfigStoreSchema {
  openaiApiKey: string
  groqApiKey: string
  voiceProvider: VoiceProvider
}

const configStore = new Store<ConfigStoreSchema>({
  name: 'config',
  defaults: {
    openaiApiKey: '',
    groqApiKey: '',
    voiceProvider: 'groq'
  }
})

export const ConfigService = {
  getOpenAiKey(): string {
    return configStore.get('openaiApiKey', '')
  },
  setOpenAiKey(key: string): void {
    configStore.set('openaiApiKey', key.trim())
  },

  getGroqKey(): string {
    return configStore.get('groqApiKey', '')
  },
  setGroqKey(key: string): void {
    configStore.set('groqApiKey', key.trim())
  },

  getVoiceProvider(): VoiceProvider {
    return configStore.get('voiceProvider', 'groq')
  },
  setVoiceProvider(provider: VoiceProvider): void {
    configStore.set('voiceProvider', provider)
  }
}
