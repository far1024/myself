import { useState, useCallback } from 'react';
import { worldToScreen } from '@/bridge/coordinateUtils';
import { useGameEvent } from './useGameEvents';

// Track the latest camera state received from Phaser
let _cameraScrollX = 0;
let _cameraScrollY = 0;
let _cameraZoom = 1;

/** Call this from Phaser when camera scroll changes */
export function updateCameraState(scrollX: number, scrollY: number, zoom: number): void {
  _cameraScrollX = scrollX;
  _cameraScrollY = scrollY;
  _cameraZoom = zoom;
}

interface ScreenPosition {
  screenX: number;
  screenY: number;
}

export function useBubblePosition(worldX: number, worldY: number): ScreenPosition {
  const computePos = useCallback(() => {
    return worldToScreen(worldX, worldY, {
      scrollX: _cameraScrollX,
      scrollY: _cameraScrollY,
      zoom: _cameraZoom,
      x: 0,
      y: 0,
    });
  }, [worldX, worldY]);

  const [pos, setPos] = useState<ScreenPosition>(computePos);

  useGameEvent<{ worldX: number; worldY: number }>('player:position', useCallback(() => {
    setPos(computePos());
  }, [computePos]));

  return pos;
}
