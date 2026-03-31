import { test, expect } from '@playwright/test';

test('player can move with keyboard after loading', async ({ page }) => {
  await page.goto('/');
  // Wait for loading to complete (HUD should be visible)
  await expect(page.locator('#hud-layer')).toBeVisible({ timeout: 15000 });

  // Take screenshot before movement
  const before = await page.screenshot();

  // Press D to move right
  await page.keyboard.down('d');
  await page.waitForTimeout(500);
  await page.keyboard.up('d');

  // Take screenshot after movement
  const after = await page.screenshot();

  // Screenshots should differ (player moved)
  expect(before).not.toEqual(after);
});

test('scene nav buttons are visible after loading', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#hud-layer')).toBeVisible({ timeout: 15000 });
  // Scene nav buttons should appear
  await expect(page.locator('button').first()).toBeVisible({ timeout: 5000 });
});
