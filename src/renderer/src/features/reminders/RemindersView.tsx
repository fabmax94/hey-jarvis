import { useReminders } from './store/useReminders'
import { ReminderItem } from './components/ReminderItem'

export function RemindersView(): JSX.Element {
  const { reminders, filter, setFilter, loading, counts, toggleReminder, deleteReminder } =
    useReminders()

  const filterTabs = [
    { key: 'pending' as const, label: 'Pendentes', count: counts.pending },
    { key: 'completed' as const, label: 'Concluídos', count: counts.completed },
    { key: 'all' as const, label: 'Todos', count: counts.all }
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      {/* Header */}
      <div
        style={{
          padding: '13px 14px 11px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          flexShrink: 0
        }}
      >
        {/* Title row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 10
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: 'rgba(255,255,255,0.88)',
                letterSpacing: '-0.3px'
              }}
            >
              Lembretes
            </h1>
            {counts.pending > 0 && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: '#e94560',
                  background: 'rgba(233,69,96,0.12)',
                  border: '1px solid rgba(233,69,96,0.22)',
                  borderRadius: 20,
                  padding: '1px 7px',
                  letterSpacing: '0.1px'
                }}
              >
                {counts.pending}
              </span>
            )}
          </div>

          <button
            onClick={() => window.api.window.openQuickText()}
            title="Novo lembrete (⌘⇧R)"
            style={{
              width: 26,
              height: 26,
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(233,69,96,0.13)',
              border: '1px solid rgba(233,69,96,0.25)',
              color: '#e94560',
              cursor: 'pointer',
              fontSize: 17,
              fontWeight: 300,
              transition: 'all 0.15s ease',
              lineHeight: 1
            }}
          >
            +
          </button>
        </div>

        {/* Filter tabs — segmented control */}
        <div
          style={{
            display: 'flex',
            background: 'rgba(0,0,0,0.3)',
            borderRadius: 9,
            padding: 3,
            gap: 2
          }}
        >
          {filterTabs.map((tab) => {
            const isActive = filter === tab.key
            return (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                style={{
                  flex: 1,
                  padding: '5px 4px',
                  borderRadius: 7,
                  fontSize: 11,
                  fontWeight: isActive ? 600 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  border: 'none',
                  background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent',
                  color: isActive ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.36)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 5
                }}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span
                    style={{
                      fontSize: 9,
                      fontWeight: 700,
                      color: isActive ? '#e94560' : 'rgba(255,255,255,0.28)',
                      background: isActive ? 'rgba(233,69,96,0.16)' : 'rgba(255,255,255,0.06)',
                      borderRadius: 10,
                      padding: '0 5px',
                      minWidth: 14,
                      textAlign: 'center',
                      lineHeight: '14px',
                      display: 'inline-block'
                    }}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* List */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          padding: '10px 10px',
          display: 'flex',
          flexDirection: 'column',
          gap: 5
        }}
      >
        {loading ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1
            }}
          >
            <span
              className="animate-shimmer"
              style={{ fontSize: 12, color: 'rgba(255,255,255,0.22)' }}
            >
              Carregando...
            </span>
          </div>
        ) : reminders.length === 0 ? (
          <EmptyState filter={filter} />
        ) : (
          reminders.map((reminder) => (
            <ReminderItem
              key={reminder.id}
              reminder={reminder}
              onToggle={toggleReminder}
              onDelete={deleteReminder}
            />
          ))
        )}
      </div>
    </div>
  )
}

function EmptyState({ filter }: { filter: 'pending' | 'completed' | 'all' }) {
  const messages = {
    pending: { icon: '✓', title: 'Tudo em dia!', sub: 'Nenhum lembrete pendente.' },
    completed: { icon: '🎉', title: 'Ainda nada', sub: 'Nenhum lembrete concluído.' },
    all: { icon: '📋', title: 'Lista vazia', sub: 'Crie seu primeiro lembrete.' }
  }
  const { icon, title, sub } = messages[filter]

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        gap: 8,
        padding: '0 20px'
      }}
    >
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 13,
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.07)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 18,
          marginBottom: 2
        }}
      >
        {icon}
      </div>
      <p
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: 'rgba(255,255,255,0.50)',
          letterSpacing: '-0.2px'
        }}
      >
        {title}
      </p>
      <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.26)', textAlign: 'center' }}>{sub}</p>
      {filter !== 'completed' && (
        <div
          style={{
            marginTop: 6,
            fontSize: 10,
            color: 'rgba(255,255,255,0.18)',
            textAlign: 'center',
            lineHeight: 2,
            background: 'rgba(255,255,255,0.025)',
            border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: 9,
            padding: '7px 14px'
          }}
        >
          <span>⌘⇧R texto</span>
          <span style={{ margin: '0 8px', opacity: 0.5 }}>·</span>
          <span>⌘⇧M voz</span>
          <span style={{ margin: '0 8px', opacity: 0.5 }}>·</span>
          <span>⌘⇧B clipboard</span>
        </div>
      )}
    </div>
  )
}
