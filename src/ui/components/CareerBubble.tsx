import type { BubblePayload } from '@/bridge/events';

interface CareerBubbleProps {
  payload: BubblePayload;
  onClose: () => void;
}

function renderContent(payload: BubblePayload) {
  if (payload.type === 'career-realestate') {
    return <div style={{ fontSize: 24, whiteSpace: 'pre-wrap', textAlign: 'center' }}>{payload.text}</div>;
  }
  if (payload.type === 'career-maze') {
    return <div style={{ fontSize: 21, whiteSpace: 'pre-wrap', textAlign: 'center' }}>{payload.text}</div>;
  }
  if (payload.type === 'career-stair') {
    return <div style={{ fontSize: 21, whiteSpace: 'pre-wrap', textAlign: 'center' }}>{payload.text}</div>;
  }
  if (payload.type === 'career-signpost') {
    return <div style={{ fontSize: 21, whiteSpace: 'pre-wrap', textAlign: 'center' }}>{payload.text}</div>;
  }
  return <div style={{ fontSize: 21, color: '#aaa' }}>{(payload as { text?: string }).text ?? payload.type}</div>;
}

export function CareerBubble({ payload, onClose }: CareerBubbleProps) {
  return (
    <div
      className="hud-interactive pixel-text"
      style={{
        backgroundImage: 'url(/assets/ui/career-bubble-frame.png)',
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
        padding: '30px 42px 42px 42px',
        minWidth: 300,
        maxWidth: 480,
        color: '#333',
        position: 'relative',
        imageRendering: 'pixelated',
      }}
    >
      {renderContent(payload)}
    </div>
  );
}
