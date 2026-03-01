import { useState, useEffect } from 'react'
import type { AppConfig } from '@renderer/../../preload/index.d'

export function SettingsView(): JSX.Element {
  const [config, setConfig] = useState<AppConfig>({
    openaiApiKey: '',
    groqApiKey: '',
    voiceProvider: 'groq'
  })
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showKey, setShowKey] = useState(false)

  useEffect(() => {
    window.api.config.get().then((c) => {
      setConfig(c)
      setLoading(false)
    })
  }, [])

  async function handleSave(): Promise<void> {
    await window.api.config.set(config)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (loading) return <div style={{ flex: 1 }} />

  const activeKey = config.voiceProvider === 'groq' ? config.groqApiKey : config.openaiApiKey

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      {/* Header */}
      <div
        style={{
          padding: '13px 14px 12px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          flexShrink: 0
        }}
      >
        <h1
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: 'rgba(255,255,255,0.88)',
            letterSpacing: '-0.3px'
          }}
        >
          Configurações
        </h1>
      </div>

      {/* Content */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          padding: '16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 20
        }}
      >
        {/* Voice section */}
        <section>
          <SectionLabel>Lembrete por Voz</SectionLabel>

          <div
            style={{
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.07)',
              overflow: 'hidden',
              background: 'rgba(255,255,255,0.02)'
            }}
          >
            {/* Provider selector */}
            <div
              style={{
                padding: '12px 14px',
                borderBottom: '1px solid rgba(255,255,255,0.05)'
              }}
            >
              <p
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: 'rgba(255,255,255,0.30)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.7px',
                  marginBottom: 10
                }}
              >
                Provedor de transcrição
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                {(['groq', 'openai'] as const).map((p) => {
                  const isSelected = config.voiceProvider === p
                  return (
                    <button
                      key={p}
                      onClick={() => setConfig((c) => ({ ...c, voiceProvider: p }))}
                      style={{
                        flex: 1,
                        padding: '10px 8px',
                        borderRadius: 10,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        border: isSelected
                          ? '1px solid rgba(233,69,96,0.38)'
                          : '1px solid rgba(255,255,255,0.07)',
                        background: isSelected ? 'rgba(233,69,96,0.13)' : 'rgba(255,255,255,0.03)',
                        color: isSelected ? '#e94560' : 'rgba(255,255,255,0.38)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 4
                      }}
                    >
                      <span style={{ fontSize: 18 }}>{p === 'groq' ? '⚡' : '🤖'}</span>
                      <span>{p === 'groq' ? 'Groq' : 'OpenAI'}</span>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 500,
                          color:
                            p === 'groq' ? 'rgba(34,197,94,0.8)' : 'rgba(255,255,255,0.22)'
                        }}
                      >
                        {p === 'groq' ? 'gratuito' : 'pago'}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Groq info banner */}
            {config.voiceProvider === 'groq' && (
              <div
                style={{
                  margin: '12px 14px 0',
                  borderRadius: 8,
                  padding: '9px 12px',
                  background: 'rgba(34,197,94,0.06)',
                  border: '1px solid rgba(34,197,94,0.14)'
                }}
              >
                <p
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'rgba(34,197,94,0.85)',
                    marginBottom: 3
                  }}
                >
                  Groq é gratuito
                </p>
                <p style={{ fontSize: 11, color: 'rgba(34,197,94,0.52)', lineHeight: 1.6 }}>
                  2h de áudio/dia sem cartão de crédito.
                  <br />
                  Acesse console.groq.com → API Keys.
                </p>
              </div>
            )}

            {/* API key input */}
            <div style={{ padding: '12px 14px' }}>
              <p
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: 'rgba(255,255,255,0.30)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.7px',
                  marginBottom: 8
                }}
              >
                {config.voiceProvider === 'groq' ? 'Groq API Key' : 'OpenAI API Key'}
              </p>

              <div style={{ position: 'relative' }}>
                <input
                  type={showKey ? 'text' : 'password'}
                  value={activeKey}
                  onChange={(e) =>
                    setConfig((c) =>
                      config.voiceProvider === 'groq'
                        ? { ...c, groqApiKey: e.target.value }
                        : { ...c, openaiApiKey: e.target.value }
                    )
                  }
                  placeholder={config.voiceProvider === 'groq' ? 'gsk_...' : 'sk-...'}
                  onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                  style={{
                    width: '100%',
                    padding: '9px 36px 9px 12px',
                    borderRadius: 8,
                    border: '1px solid rgba(255,255,255,0.09)',
                    background: 'rgba(0,0,0,0.3)',
                    color: 'rgba(255,255,255,0.82)',
                    fontSize: 12,
                    outline: 'none',
                    caretColor: '#e94560',
                    fontFamily: 'monospace',
                    letterSpacing: showKey ? 'normal' : '2px'
                  }}
                />
                <button
                  onClick={() => setShowKey((v) => !v)}
                  title={showKey ? 'Ocultar' : 'Mostrar'}
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'rgba(255,255,255,0.28)',
                    padding: 4,
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  {showKey ? (
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path
                        d="M1 7s2-4 6-4 6 4 6 4-2 4-6 4-6-4-6-4z"
                        stroke="currentColor"
                        strokeWidth="1.2"
                      />
                      <circle cx="7" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.2" />
                      <path d="M2 2l10 10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path
                        d="M1 7s2-4 6-4 6 4 6 4-2 4-6 4-6-4-6-4z"
                        stroke="currentColor"
                        strokeWidth="1.2"
                      />
                      <circle cx="7" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.2" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Save button */}
            <div style={{ padding: '0 14px 14px' }}>
              <button
                onClick={handleSave}
                style={{
                  width: '100%',
                  padding: '9px',
                  borderRadius: 9,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  border: saved ? '1px solid rgba(34,197,94,0.30)' : 'none',
                  background: saved
                    ? 'rgba(34,197,94,0.12)'
                    : 'linear-gradient(135deg, #e94560, #c73652)',
                  color: saved ? '#22c55e' : 'white',
                  letterSpacing: '-0.1px',
                  boxShadow: saved ? 'none' : '0 2px 8px rgba(233,69,96,0.28)'
                }}
              >
                {saved ? '✓ Configurações salvas' : 'Salvar configurações'}
              </button>
            </div>
          </div>
        </section>

        {/* Shortcuts section */}
        <section>
          <SectionLabel>Atalhos de Teclado</SectionLabel>

          <div
            style={{
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.07)',
              background: 'rgba(255,255,255,0.02)',
              overflow: 'hidden'
            }}
          >
            {[
              { keys: '⌘⇧J', desc: 'Abrir / fechar painel' },
              { keys: '⌘⇧R', desc: 'Novo lembrete (texto)' },
              { keys: '⌘⇧M', desc: 'Novo lembrete (voz)' },
              { keys: '⌘⇧B', desc: 'Capturar área de transferência' }
            ].map(({ keys, desc }, i, arr) => (
              <div
                key={keys}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderBottom: i < arr.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none'
                }}
              >
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.52)' }}>{desc}</span>
                <kbd
                  style={{
                    fontSize: 11,
                    fontFamily: 'monospace',
                    fontWeight: 600,
                    color: 'rgba(255,255,255,0.45)',
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.10)',
                    borderRadius: 6,
                    padding: '2px 8px',
                    letterSpacing: '0.4px'
                  }}
                >
                  {keys}
                </kbd>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

function SectionLabel({ children }: { children: string }) {
  return (
    <p
      style={{
        fontSize: 10,
        fontWeight: 700,
        color: 'rgba(255,255,255,0.28)',
        textTransform: 'uppercase',
        letterSpacing: '0.8px',
        marginBottom: 8
      }}
    >
      {children}
    </p>
  )
}
