
interface ModalOverlayProps {
  onClose: () => void;
}

export function ModalOverlay({ onClose }: ModalOverlayProps) {
  return (
    <div
      className="hud-interactive"
      onClick={onClose}
      style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50,
      }}
    >
      <div
        className="pixel-text"
        onClick={e => e.stopPropagation()}
        style={{
          background: '#1a1a2e',
          border: '2px solid #4ade80',
          padding: '32px 48px',
          color: '#fff',
          fontSize: 24,
          textAlign: 'center',
        }}
      >
        <div style={{ marginBottom: 16, color: '#4ade80' }}>方向思考</div>
        <div style={{ fontSize: 16, color: '#aaa' }}>敬请期待</div>
        <button
          className="hud-interactive"
          onClick={onClose}
          style={{
            marginTop: 24,
            background: '#4ade80',
            color: '#000',
            border: 'none',
            padding: '8px 24px',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: 16,
          }}
        >
          关闭
        </button>
      </div>
    </div>
  );
}
