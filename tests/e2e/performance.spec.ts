import { test, expect } from '@playwright/test';

test('FPS should be >= 55 during idle @performance', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#hud-layer')).toBeVisible({ timeout: 15000 });

  // Measure FPS by counting animation frames over 5 seconds
  const fps = await page.evaluate(async () => {
    return new Promise<number>((resolve) => {
      let frames = 0;
      let start: number | null = null;

      function countFrame(ts: number) {
        if (!start) start = ts;
        frames++;
        if (ts - start < 5000) {
          requestAnimationFrame(countFrame);
        } else {
          resolve(frames / 5);
        }
      }
      requestAnimationFrame(countFrame);
    });
  });

  expect(fps).toBeGreaterThanOrEqual(55);
});

test('memory usage should be reasonable @performance', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#hud-layer')).toBeVisible({ timeout: 15000 });

  const heapBytes = await page.evaluate(() => {
    const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
    return mem ? mem.usedJSHeapSize : 0;
  });
  // JSHeapUsedSize in bytes — should be < 300MB
  expect(heapBytes).toBeLessThan(300 * 1024 * 1024);
});
