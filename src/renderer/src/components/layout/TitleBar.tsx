export function TitleBar(): JSX.Element {
  return (
    <div
      className="drag-region"
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '36px 14px 10px 14px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        flexShrink: 0,
        gap: 9
      }}
    >
      <div
        style={{
          width: 22,
          height: 22,
          borderRadius: 7,
          background: 'linear-gradient(145deg, #e94560 0%, #b02e47 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 10,
          fontWeight: 800,
          color: 'white',
          letterSpacing: '-0.2px',
          boxShadow: '0 1px 8px rgba(233,69,96,0.45), inset 0 1px 0 rgba(255,255,255,0.15)',
          flexShrink: 0
        }}
      >
        J
      </div>
      <span
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: 'rgba(255,255,255,0.78)',
          letterSpacing: '-0.3px'
        }}
      >
        Hey Jarvis
      </span>
    </div>
  )
}
