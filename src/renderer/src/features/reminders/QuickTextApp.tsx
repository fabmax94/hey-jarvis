import { useState, useRef, useEffect } from 'react'

export function QuickTextApp(): JSX.Element {
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  async function handleSave(): Promise<void> {
    if (!text.trim()) return
    setSaving(true)
    try {
      await window.api.reminders.create({
        content: text.trim(),
        type: 'text',
        contentType: 'text'
      })
      window.api.window.close('quick-text')
    } catch {
      setSaving(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent): void {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSave()
    }
    if (e.key === 'Escape') {
      window.api.window.close('quick-text')
    }
  }

  const canSave = text.trim().length > 0 && !saving

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: '#0e0e16',
        borderRadius: 12,
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Ambient glow */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 60,
          background:
            'radial-gradient(ellipse at 30% 0%, rgba(233,69,96,0.07) 0%, transparent 70%)',
          pointerEvents: 'none'
        }}
      />

      {/* Header */}
      <div
        className="drag-region"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 14px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          flexShrink: 0,
          position: 'relative'
        }}
      >
        <div
          style={{
            width: 20,
            height: 20,
            borderRadius: 6,
            background: 'linear-gradient(145deg, #e94560, #b02e47)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 9,
            fontWeight: 800,
            color: 'white',
            boxShadow: '0 1px 6px rgba(233,69,96,0.4)'
          }}
        >
          J
        </div>
        <span
          className="no-drag"
          style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.60)' }}
        >
          Novo Lembrete
        </span>
        <span
          className="no-drag"
          style={{ fontSize: 10, color: 'rgba(255,255,255,0.18)', marginLeft: 'auto' }}
        >
          ↵ salvar · esc cancelar
        </span>
      </div>

      {/* Text area */}
      <textarea
        ref={inputRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="O que você precisa lembrar?"
        disabled={saving}
        className="no-drag"
        style={{
          flex: 1,
          resize: 'none',
          background: 'transparent',
          border: 'none',
          outline: 'none',
          padding: '14px 14px 10px',
          fontSize: 13,
          color: 'rgba(255,255,255,0.88)',
          caretColor: '#e94560',
          lineHeight: 1.6,
          letterSpacing: '-0.1px'
        }}
      />

      {/* Footer */}
      <div
        className="no-drag"
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 7,
          padding: '8px 12px 12px',
          borderTop: '1px solid rgba(255,255,255,0.04)'
        }}
      >
        <button
          onClick={() => window.api.window.close('quick-text')}
          style={{
            padding: '6px 13px',
            borderRadius: 7,
            fontSize: 12,
            fontWeight: 500,
            cursor: 'pointer',
            border: '1px solid rgba(255,255,255,0.07)',
            background: 'rgba(255,255,255,0.04)',
            color: 'rgba(255,255,255,0.40)',
            transition: 'all 0.15s'
          }}
        >
          Cancelar
        </button>
        <button
          onClick={handleSave}
          disabled={!canSave}
          style={{
            padding: '6px 16px',
            borderRadius: 7,
            fontSize: 12,
            fontWeight: 600,
            cursor: canSave ? 'pointer' : 'not-allowed',
            border: 'none',
            background: canSave
              ? 'linear-gradient(135deg, #e94560, #c73652)'
              : 'rgba(233,69,96,0.15)',
            color: canSave ? 'white' : 'rgba(255,255,255,0.25)',
            transition: 'all 0.15s',
            boxShadow: canSave ? '0 2px 8px rgba(233,69,96,0.35)' : 'none'
          }}
        >
          {saving ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
    </div>
  )
}
