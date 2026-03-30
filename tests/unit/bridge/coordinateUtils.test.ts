import { describe, it, expect } from 'vitest';
import { worldToScreen } from '@/bridge/coordinateUtils';

describe('worldToScreen', () => {
  const createCamera = (overrides: Partial<{ scrollX: number; scrollY: number; zoom: number }> = {}) => ({
    scrollX: overrides.scrollX ?? 0,
    scrollY: overrides.scrollY ?? 0,
    zoom: overrides.zoom ?? 1,
  });

  it.each([
    { worldX: 0, worldY: 0, scrollX: 0, zoom: 1, expectedX: 0, expectedY: 0 },
    { worldX: 960, worldY: 540, scrollX: 0, zoom: 1, expectedX: 960, expectedY: 540 },
    { worldX: 1000, worldY: 500, scrollX: 500, zoom: 1, expectedX: 500, expectedY: 500 },
    { worldX: 500, worldY: 250, scrollX: 0, zoom: 2, expectedX: 1000, expectedY: 500 },
  ])(
    'worldToScreen($worldX, $worldY, scroll=$scrollX, zoom=$zoom) => ($expectedX, $expectedY)',
    ({ worldX, worldY, scrollX, zoom, expectedX, expectedY }) => {
      const camera = createCamera({ scrollX, zoom });
      const result = worldToScreen(worldX, worldY, camera as any);
      expect(result.screenX).toBeCloseTo(expectedX);
      expect(result.screenY).toBeCloseTo(expectedY);
    }
  );
});
