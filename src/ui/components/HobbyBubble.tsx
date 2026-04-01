import { useState } from 'react';
import type { BubblePayload } from '@/bridge/events';

interface HobbyBubbleProps {
  payload: BubblePayload;
  onClose: () => void;
}

const HOBBY_IMAGES: Record<string, string[]> = {
  'hobby-music': ['/assets/hobbies/music/1.png', '/assets/hobbies/music/2.png', '/assets/hobbies/music/3.png'],
  'hobby-games': ['/assets/hobbies/games/1.png', '/assets/hobbies/games/2.png', '/assets/hobbies/games/3.png'],
  'hobby-cooking': ['/assets/hobbies/cooking/1.png', '/assets/hobbies/cooking/2.png', '/assets/hobbies/cooking/3.png'],
  'hobby-personality': ['/assets/hobbies/personality/infj.png', '/assets/hobbies/personality/scorpio.png', '/assets/hobbies/personality/strategist.png'],
};

export function HobbyBubble({ payload, onClose }: HobbyBubbleProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const images = payload.type in HOBBY_IMAGES ? HOBBY_IMAGES[payload.type] : [];

  return (
    <div
      className="hud-interactive pixel-text"
      style={{
        background: '#1a1a2e',
        border: '2px solid #4ade80',
        padding: '16px',
        position: 'relative',
        display: 'flex',
      }}
    >
      <button
        onClick={onClose}
        style={{ position: 'absolute', top: 4, right: 8, background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: 16 }}
      >
        ×
      </button>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {images.map((src, i) => (
          <img
            key={i}
            src={src}
            alt={`hobby-${i}`}
            width={80}
            height={80}
            className="hud-pixel-img hud-interactive"
            style={{
              imageRendering: 'pixelated',
              marginLeft: i > 0 ? -20 : 0,
              zIndex: hoveredIndex === i ? 10 : i,
              transform: hoveredIndex === i ? 'scale(1.05)' : 'scale(1)',
              transition: 'transform 0.15s ease, z-index 0s',
              cursor: 'pointer',
            }}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
          />
        ))}
      </div>
    </div>
  );
}
