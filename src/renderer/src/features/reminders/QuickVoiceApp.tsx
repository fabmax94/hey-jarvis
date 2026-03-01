import { useState, useEffect, useRef } from 'react'

type RecordingState = 'checking' | 'no-key' | 'recording' | 'transcribing' | 'done' | 'error'

const PROVIDERS = {
  groq: {
    url: 'https://api.groq.com/openai/v1/audio/transcriptions',
    model: 'whisper-large-v3-turbo'
  },
  openai: {
    url: 'https://api.openai.com/v1/audio/transcriptions',
    model: 'whisper-1'
  }
}

async function transcribeBlob(
  blob: Blob,
  apiKey: string,
  provider: 'groq' | 'openai'
): Promise<string> {
  const { url, model } = PROVIDERS[provider]

  const formData = new FormData()
  formData.append('file', blob, 'audio.webm')
  formData.append('model', model)
  formData.append('language', 'pt')

  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
    body: formData
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`API ${response.status}: ${text}`)
  }

  const data = (await response.json()) as { text: string }
  return data.text.trim()
}

export function QuickVoiceApp(): JSX.Element {
  const [state, setState] = useState<RecordingState>('checking')
  const [transcript, setTranscript] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)

  useEffect(() => {
    checkAndStart()
    return () => stopStream()
  }, [])

  async function checkAndStart(): Promise<void> {
    const cfg = await window.api.config.get()
    const key = cfg.voiceProvider === 'groq' ? cfg.groqApiKey : cfg.openaiApiKey
    if (!key) {
      setState('no-key')
      return
    }
    startRecording()
  }

  function stopStream(): void {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }

  async function startRecording(): Promise<void> {
    chunksRef.current = []

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        setState('transcribing')

        try {
          const cfg = await window.api.config.get()
          const apiKey = cfg.voiceProvider === 'groq' ? cfg.groqApiKey : cfg.openaiApiKey
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
          const text = await transcribeBlob(blob, apiKey, cfg.voiceProvider)
          setTranscript(text)
          setState('done')
        } catch (err) {
          setState('error')
          setErrorMsg(String(err).replace('Error: ', ''))
        }
      }

      mediaRecorder.start()
      setState('recording')
    } catch {
      setState('error')
      setErrorMsg('Não foi possível acessar o microfone. Verifique as permissões.')
    }
  }

  function handleStop(): void {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
  }

  function handleRetry(): void {
    stopStream()
    setTranscript('')
    setErrorMsg('')
    startRecording()
  }

  async function handleSave(): Promise<void> {
    if (!transcript.trim()) return
    await window.api.reminders.create({
      content: transcript.trim(),
      type: 'voice',
      contentType: 'text'
    })
    window.api.window.close('quick-voice')
  }

  function handleCancel(): void {
    stopStream()
    window.api.window.close('quick-voice')
  }

  const STATE_CONFIG: Record<RecordingState, { label: string; color: string }> = {
    checking: { label: 'Preparando...', color: 'rgba(255,255,255,0.35)' },
    'no-key': { label: 'API Key não configurada', color: '#f59e0b' },
    recording: { label: 'Gravando — clique para parar', color: '#e94560' },
    transcribing: { label: 'Transcrevendo...', color: '#f59e0b' },
    done: { label: 'Transcrição concluída', color: '#22c55e' },
    error: { label: errorMsg || 'Erro ao gravar', color: '#ef4444' }
  }

  const { label, color } = STATE_CONFIG[state]
  const isRecording = state === 'recording'

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        height: '100%',
        background: '#0e0e16',
        borderRadius: 12,
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Ambient glow behind mic */}
      <div
        style={{
          position: 'absolute',
          top: '30%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 160,
          height: 160,
          borderRadius: '50%',
          background: isRecording
            ? 'radial-gradient(circle, rgba(233,69,96,0.12) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 70%)',
          pointerEvents: 'none',
          transition: 'background 0.4s ease'
        }}
      />

      {/* Header */}
      <div
        className="drag-region"
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 14px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          flexShrink: 0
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
          Lembrete por Voz
        </span>
      </div>

      {/* Center content */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          width: '100%',
          padding: '0 16px',
          position: 'relative'
        }}
      >
        {/* Mic button */}
        <button
          onClick={isRecording ? handleStop : undefined}
          disabled={!isRecording}
          style={{
            position: 'relative',
            width: 60,
            height: 60,
            borderRadius: '50%',
            border: `2px solid ${color}`,
            background: isRecording ? 'rgba(233,69,96,0.14)' : 'rgba(255,255,255,0.05)',
            cursor: isRecording ? 'pointer' : 'default',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease'
          }}
        >
          {/* Pulse ring */}
          {isRecording && (
            <div
              className="animate-pulse-ring"
              style={{
                position: 'absolute',
                inset: -8,
                borderRadius: '50%',
                border: '1.5px solid rgba(233,69,96,0.3)',
                pointerEvents: 'none'
              }}
            />
          )}

          {/* Icon */}
          {state === 'transcribing' ? (
            <svg
              className="animate-shimmer"
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
            >
              <circle cx="11" cy="11" r="9" stroke={color} strokeWidth="1.5" strokeDasharray="4 2" />
              <path
                d="M8 11h2l1-3 2 6 1-3h2"
                stroke={color}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : state === 'done' ? (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path
                d="M5 11l4 4 8-8"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : state === 'error' || state === 'no-key' ? (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path
                d="M11 7v5M11 15v1"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="11" cy="11" r="9" stroke={color} strokeWidth="1.5" />
            </svg>
          ) : (
            <svg width="20" height="22" viewBox="0 0 20 22" fill="none">
              <rect
                x="6"
                y="1"
                width="8"
                height="13"
                rx="4"
                stroke={color}
                strokeWidth="1.5"
                fill={isRecording ? 'rgba(233,69,96,0.15)' : 'none'}
              />
              <path
                d="M2 10a8 8 0 0016 0M10 20v-2"
                stroke={color}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>

        {/* Status label */}
        <p
          style={{
            fontSize: 12,
            fontWeight: 500,
            color,
            textAlign: 'center',
            letterSpacing: '-0.1px'
          }}
        >
          {label}
        </p>

        {/* No-key hint */}
        {state === 'no-key' && (
          <p
            style={{
              fontSize: 11,
              color: 'rgba(255,255,255,0.28)',
              textAlign: 'center',
              lineHeight: 1.7
            }}
          >
            Configure a chave em Configurações.
            <br />
            Groq é gratuito em console.groq.com
          </p>
        )}

        {/* Transcript preview */}
        {transcript && (
          <div
            style={{
              width: '100%',
              padding: '9px 11px',
              borderRadius: 9,
              background: 'rgba(255,255,255,0.04)',
              border: `1px solid ${color}28`,
              borderLeft: `2px solid ${color}`,
              maxHeight: 64,
              overflow: 'hidden'
            }}
          >
            <p
              style={{
                fontSize: 12,
                color: 'rgba(255,255,255,0.78)',
                lineHeight: 1.5,
                letterSpacing: '-0.1px'
              }}
            >
              "{transcript}"
            </p>
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div
        className="no-drag"
        style={{
          display: 'flex',
          gap: 8,
          width: '100%',
          padding: '10px 14px 14px'
        }}
      >
        {state === 'done' && (
          <>
            <button
              onClick={handleRetry}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 500,
                cursor: 'pointer',
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(255,255,255,0.05)',
                color: 'rgba(255,255,255,0.45)'
              }}
            >
              Regravar
            </button>
            <button
              onClick={handleSave}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                border: 'none',
                background: 'linear-gradient(135deg, #e94560, #c73652)',
                color: 'white',
                boxShadow: '0 2px 8px rgba(233,69,96,0.35)'
              }}
            >
              Salvar
            </button>
          </>
        )}

        {(state === 'error' || state === 'no-key') && (
          <button
            onClick={handleCancel}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: 8,
              fontSize: 12,
              cursor: 'pointer',
              border: '1px solid rgba(255,255,255,0.08)',
              background: 'rgba(255,255,255,0.05)',
              color: 'rgba(255,255,255,0.45)'
            }}
          >
            Fechar
          </button>
        )}

        {state === 'error' && (
          <button
            onClick={handleRetry}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              border: 'none',
              background: 'linear-gradient(135deg, #e94560, #c73652)',
              color: 'white'
            }}
          >
            Tentar novamente
          </button>
        )}

        {(state === 'recording' || state === 'transcribing' || state === 'checking') && (
          <button
            onClick={isRecording ? handleStop : handleCancel}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: isRecording ? 600 : 500,
              cursor: 'pointer',
              border: isRecording
                ? '1px solid rgba(233,69,96,0.28)'
                : '1px solid rgba(255,255,255,0.08)',
              background: isRecording ? 'rgba(233,69,96,0.12)' : 'rgba(255,255,255,0.05)',
              color: isRecording ? '#e94560' : 'rgba(255,255,255,0.40)'
            }}
          >
            {isRecording ? '⏹ Parar gravação' : 'Cancelar'}
          </button>
        )}
      </div>
    </div>
  )
}
