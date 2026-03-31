import { test, expect } from '@playwright/test';

test('should show loading screen then enter game', async ({ page }) => {
  await page.goto('/');
  // Canvas should be present (Phaser renders to it)
  await expect(page.locator('canvas')).toBeVisible({ timeout: 10000 });
  // HUD layer should be present in DOM
  await expect(page.locator('#hud-layer')).toBeVisible({ timeout: 10000 });
});

test('loading screen shows progress bar', async ({ page }) => {
  await page.goto('/');
  // Loading bar should appear briefly
  await expect(page.locator('.loading-screen')).toBeVisible({ timeout: 5000 });
});
