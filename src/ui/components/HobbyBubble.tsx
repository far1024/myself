import { useState } from 'react';
import type { BubblePayload } from '@/bridge/events';

interface HobbyBubbleProps {
  payload: BubblePayload;
  onClose: () => void;
}

const HOBBY_IMAGES: Record<string, string[]> = {
  'hobby-music': ['/assets/hobbies/music/1.jpg', '/assets/hobbies/music/2.jpg', '/assets/hobbies/music/3.jpg'],
  'hobby-games': ['/assets/hobbies/games/1.png', '/assets/hobbies/games/2.png', '/assets/hobbies/games/3.png'],
  'hobby-personality': ['/assets/hobbies/personality/infj.png', '/assets/hobbies/personality/scorpio.png', '/assets/hobbies/personality/strategist.png'],
};

/** Fan layout: 3 images spread in a fan shape with rotation */
const FAN_ANGLES = [-15, 0, 15]; // degrees
const FAN_OFFSETS_X = [-60, 0, 60]; // px horizontal spread
const FAN_OFFSETS_Y = [10, 0, 10]; // px vertical arc

export function HobbyBubble({ payload, onClose }: HobbyBubbleProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const images = payload.type in HOBBY_IMAGES ? HOBBY_IMAGES[payload.type] : [];

  return (
    <div
      className="hud-interactive pixel-text"
      style={{
        background: '#1a1a2e',
        border: '2px solid #4ade80',
        padding: '24px 40px',
        position: 'relative',
        display: 'flex',
        justifyContent: 'center',
        minWidth: 280,
        minHeight: 160,
      }}
    >
      <button
        onClick={onClose}
        style={{ position: 'absolute', top: 4, right: 8, background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: 16 }}
      >
        ×
      </button>
      <div style={{ position: 'relative', width: 220, height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {images.map((src, i) => {
          const isHovered = hoveredIndex === i;
          const angle = FAN_ANGLES[i] ?? 0;
          const offsetX = FAN_OFFSETS_X[i] ?? 0;
          const offsetY = FAN_OFFSETS_Y[i] ?? 0;

          return (
            <img
              key={i}
              src={src}
              alt={`hobby-${i}`}
              width={100}
              height={100}
              className="hud-interactive"
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                objectFit: 'cover',
                borderRadius: 4,
                border: '2px solid #555',
                transform: `translate(-50%, -50%) translate(${offsetX}px, ${offsetY}px) rotate(${angle}deg)${isHovered ? ' scale(1.2)' : ''}`,
                zIndex: isHovered ? 20 : i + 1,
                transition: 'transform 0.2s ease, z-index 0s',
                cursor: 'pointer',
                boxShadow: isHovered ? '0 4px 12px rgba(0,0,0,0.5)' : '0 2px 4px rgba(0,0,0,0.3)',
              }}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            />
          );
        })}
      </div>
    </div>
  );
}
