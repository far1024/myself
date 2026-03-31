import { test, expect } from '@playwright/test';

test.describe('visual regression', () => {
  test('loading screen has expected layout @visual', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.loading-screen')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('.loading-title')).toBeVisible();
    await expect(page.locator('.loading-bar-outer')).toBeVisible();
  });
});
