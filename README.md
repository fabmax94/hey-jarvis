# Hey Jarvis

Assistente de desktop para macOS, rodando em background com ícone na barra de menu. Construído com Electron, React e TypeScript.

## Funcionalidades

### 📝 Lembretes
Crie lembretes de três formas diferentes:

| Atalho | Ação |
|--------|------|
| `⌘⇧R` | Abre caixa de texto para digitar um lembrete |
| `⌘⇧M` | Abre gravador de voz — transcreve automaticamente via Whisper |
| `⌘⇧B` | Captura o conteúdo da área de transferência (texto ou imagem) |
| `⌘⇧J` | Abre / fecha o painel principal |

- Marque lembretes como concluídos com um clique
- Filtre por **Pendentes**, **Concluídos** ou **Todos**
- Exclusão individual por item

### 🎤 Transcrição de voz
- **Groq** (padrão) — gratuito, sem cartão de crédito, 2h/dia. Chave em [console.groq.com](https://console.groq.com)
- **OpenAI Whisper** — alternativa paga

## Stack

- **Electron 34** + **electron-vite 3**
- **React 18** + **TypeScript 5**
- **Tailwind CSS 4**
- **electron-store 8** para persistência local

## Instalação e execução

```bash
# Instalar dependências
npm install

# Rodar em modo de desenvolvimento
npm run dev

# Gerar build de produção
npm run build

# Empacotar como .dmg para macOS
npm run package
```

## Configuração

Ao abrir pela primeira vez, acesse **Configurações** (ícone de engrenagem na sidebar) e insira sua chave de API para usar lembretes por voz.

**Groq (recomendado — gratuito):**
1. Crie uma conta em [console.groq.com](https://console.groq.com)
2. Gere uma API Key (começa com `gsk_`)
3. Cole na tela de Configurações

## Estrutura do projeto

```
src/
├── main/                   # Processo principal (Electron)
│   ├── ipc/                # Handlers IPC (reminders, config)
│   ├── services/           # ReminderService, ConfigService
│   ├── index.ts            # Entry point + registro de atalhos
│   ├── tray.ts             # Ícone da barra de menu
│   └── windows.ts          # Criação e gestão de janelas
├── preload/
│   └── index.ts            # Bridge contextBridge → renderer
├── renderer/               # UI (React)
│   └── src/
│       ├── features/
│       │   ├── reminders/  # Lista, QuickText, QuickVoice
│       │   └── settings/   # Tela de configurações
│       └── components/     # TitleBar, Sidebar
└── shared/
    └── types/              # Tipos compartilhados entre processos
```

## Licença

Privado.
