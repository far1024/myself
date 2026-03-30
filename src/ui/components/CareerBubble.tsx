import type { BubblePayload } from '@/bridge/events';

interface CareerBubbleProps {
  payload: BubblePayload;
  onClose: () => void;
}

function renderContent(payload: BubblePayload) {
  if (payload.type === 'career-stair') {
    const sizeClass = payload.productSizeHint === 'large' ? '24px' : '18px';
    return (
      <div>
        <div style={{ fontSize: 13, color: '#aaa', marginBottom: 4 }}>{payload.year}</div>
        <div style={{ fontSize: sizeClass, fontWeight: 'bold', marginBottom: 4 }}>{payload.product}</div>
        <div style={{ fontSize: 14, color: '#4ade80' }}>{payload.revenue}</div>
      </div>
    );
  }
  if (payload.type === 'career-maze') {
    return <div style={{ fontSize: 16 }}>行业: {payload.industry}</div>;
  }
  if (payload.type === 'career-realestate') {
    return <div style={{ fontSize: 16 }}>房地产开发经历</div>;
  }
  return <div style={{ fontSize: 14, color: '#aaa' }}>{(payload as { text?: string }).text ?? payload.type}</div>;
}

export function CareerBubble({ payload, onClose }: CareerBubbleProps) {
  return (
    <div
      className="hud-interactive pixel-text"
      style={{
        background: '#1a1a2e',
        border: '2px solid #4ade80',
        padding: '12px 16px',
        minWidth: 180,
        maxWidth: 280,
        color: '#fff',
        position: 'relative',
        imageRendering: 'pixelated',
      }}
    >
      <button
        onClick={onClose}
        style={{ position: 'absolute', top: 4, right: 8, background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: 16 }}
      >
        ×
      </button>
      {renderContent(payload)}
    </div>
  );
}
