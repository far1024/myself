import { useState, useCallback } from 'react';
import { useGameEvent } from './useGameEvents';

interface BubblePosition {
  screenX: number;
  screenY: number;
}

export function useBubblePosition(
  worldX: number,
  worldY: number,
): BubblePosition {
  const [pos, setPos] = useState<BubblePosition>({ screenX: worldX, screenY: worldY });

  useGameEvent<{ worldX: number; worldY: number }>('player:position', useCallback(() => {
    // Recompute screen position on each player move
    // Camera scroll is tracked via Phaser's camera — for now use a simple approximation
    // Real implementation will use camera.scrollX from a shared store or event
    // For now, use direct world coords (works when camera is at 0)
    setPos({ screenX: worldX, screenY: worldY });
  }, [worldX, worldY]));

  return pos;
}
