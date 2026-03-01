import type { Tool } from '@shared/types'

function IconReminders({ active }: { active: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
      <rect
        x="2.5"
        y="3.5"
        width="12"
        height="11"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.4"
        fill={active ? 'rgba(233,69,96,0.10)' : 'none'}
      />
      <path
        d="M5.5 7.5h6M5.5 10.5h4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function IconSettings({ active }: { active: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
      <circle
        cx="8.5"
        cy="8.5"
        r="2.3"
        stroke="currentColor"
        strokeWidth="1.4"
        fill={active ? 'rgba(233,69,96,0.10)' : 'none'}
      />
      <path
        d="M8.5 1.5v2M8.5 13.5v2M1.5 8.5h2M13.5 8.5h2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M3.57 3.57l1.41 1.41M11.02 11.02l1.41 1.41M11.43 5.57l-1.41 1.41M5.98 11.02L4.57 12.43"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

const ICONS: Record<string, (props: { active: boolean }) => JSX.Element> = {
  reminders: IconReminders,
  settings: IconSettings
}

interface SidebarProps {
  tools: Tool[]
  activeTool: string
  onToolSelect: (id: string) => void
}

export function Sidebar({ tools, activeTool, onToolSelect }: SidebarProps): JSX.Element {
  return (
    <aside
      style={{
        width: 52,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '12px 0',
        gap: 4,
        borderRight: '1px solid rgba(255,255,255,0.05)',
        background: 'rgba(0,0,0,0.15)'
      }}
    >
      {tools.map((tool) => {
        const isActive = activeTool === tool.id
        const IconComponent = ICONS[tool.id]

        return (
          <button
            key={tool.id}
            onClick={() => onToolSelect(tool.id)}
            title={tool.name}
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              border: 'none',
              background: isActive ? 'rgba(233,69,96,0.14)' : 'transparent',
              color: isActive ? '#e94560' : 'rgba(255,255,255,0.32)',
              outline: isActive ? '1.5px solid rgba(233,69,96,0.28)' : '1.5px solid transparent',
              outlineOffset: '-1px'
            }}
          >
            {IconComponent ? (
              <IconComponent active={isActive} />
            ) : (
              <span style={{ fontSize: 15 }}>{tool.icon}</span>
            )}
          </button>
        )
      })}
    </aside>
  )
}
