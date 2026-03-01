import { useState } from 'react'
import type { Reminder } from '@shared/types'

interface ReminderItemProps {
  reminder: Reminder
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}

const TYPE_ICON: Record<string, JSX.Element> = {
  text: (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
      <path
        d="M1 2.5h8M1 5h6M1 7.5h4"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  ),
  voice: (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
      <rect x="3.5" y="1" width="3" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M1.5 5.5a3.5 3.5 0 007 0M5 9V7.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  ),
  clipboard: (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
      <rect x="2" y="2.5" width="6" height="7" rx="1.2" stroke="currentColor" strokeWidth="1.2" />
      <path d="M3.5 2.5V1.5a1.5 1.5 0 013 0v1" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function ReminderItem({ reminder, onToggle, onDelete }: ReminderItemProps): JSX.Element {
  const [hovered, setHovered] = useState(false)

  const date = new Date(reminder.createdAt)
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()
  const timeStr = isToday
    ? date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })

  return (
    <div
      className="animate-fade-in"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        padding: '9px 10px',
        borderRadius: 10,
        transition: 'background 0.12s ease, border-color 0.12s ease',
        background: hovered ? 'rgba(255,255,255,0.055)' : 'rgba(255,255,255,0.028)',
        border: `1px solid ${hovered ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.06)'}`,
        opacity: reminder.completed ? 0.52 : 1
      }}
    >
      {/* Checkbox */}
      <button
        onClick={() => onToggle(reminder.id)}
        style={{
          marginTop: 2,
          flexShrink: 0,
          width: 17,
          height: 17,
          borderRadius: '50%',
          border: `1.5px solid ${reminder.completed ? '#e94560' : 'rgba(255,255,255,0.22)'}`,
          background: reminder.completed ? '#e94560' : 'transparent',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.15s ease'
        }}
      >
        {reminder.completed && (
          <svg className="check-pop" width="8" height="6" viewBox="0 0 8 6" fill="none">
            <path
              d="M1 3l2 2 4-4"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {reminder.contentType === 'image' && reminder.imageData ? (
          <div style={{ marginBottom: 4 }}>
            <img
              src={reminder.imageData}
              alt="Imagem do lembrete"
              style={{ maxWidth: '100%', maxHeight: 88, borderRadius: 7, objectFit: 'contain' }}
            />
          </div>
        ) : (
          <p
            style={{
              fontSize: 13,
              lineHeight: 1.5,
              color: reminder.completed ? 'rgba(255,255,255,0.36)' : 'rgba(255,255,255,0.88)',
              textDecoration: reminder.completed ? 'line-through' : 'none',
              wordBreak: 'break-word',
              letterSpacing: '-0.1px'
            }}
          >
            {reminder.content}
          </p>
        )}

        {/* Metadata */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 4 }}>
          <span
            style={{ color: 'rgba(255,255,255,0.24)', display: 'flex', alignItems: 'center' }}
          >
            {TYPE_ICON[reminder.type]}
          </span>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.1px' }}>
            {timeStr}
          </span>
        </div>
      </div>

      {/* Delete button */}
      <button
        onClick={() => onDelete(reminder.id)}
        title="Excluir"
        style={{
          flexShrink: 0,
          width: 20,
          height: 20,
          borderRadius: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          border: 'none',
          background: 'transparent',
          color: hovered ? 'rgba(255,255,255,0.35)' : 'transparent',
          transition: 'color 0.12s ease',
          marginTop: 1
        }}
      >
        <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
          <path
            d="M1 1l7 7M8 1L1 8"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  )
}
