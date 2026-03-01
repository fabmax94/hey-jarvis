import { useState } from 'react'
import { TOOLS } from '@shared/types'
import { RemindersView } from './features/reminders/RemindersView'
import { SettingsView } from './features/settings/SettingsView'
import { Sidebar } from './components/layout/Sidebar'
import { TitleBar } from './components/layout/TitleBar'

type ActiveTool = (typeof TOOLS)[number]['id']

export default function App(): JSX.Element {
  const [activeTool, setActiveTool] = useState<ActiveTool>('reminders')

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: '#0e0e16',
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      {/* Subtle ambient gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 15% 0%, rgba(233,69,96,0.06) 0%, transparent 55%), radial-gradient(ellipse at 85% 100%, rgba(80,80,180,0.04) 0%, transparent 50%)',
          pointerEvents: 'none',
          borderRadius: 12,
          zIndex: 0
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          height: '100%'
        }}
      >
        <TitleBar />
        <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
          <Sidebar tools={TOOLS} activeTool={activeTool} onToolSelect={setActiveTool} />
          <main
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              minHeight: 0
            }}
          >
            {activeTool === 'reminders' && <RemindersView />}
            {activeTool === 'settings' && <SettingsView />}
          </main>
        </div>
      </div>
    </div>
  )
}
