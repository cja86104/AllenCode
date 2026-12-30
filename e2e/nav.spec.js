// @ts-check
import { expect, test } from './plain.js';

test.describe('touch navigation', () => {
  test.use({ hasTouch: true, viewport: { width: 667, height: 375 } });

  test('the landscape menu scrolls without moving the page and dismisses cleanly', async ({ page }) => {
    await page.goto('/about');
    const toggle = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.getByRole('navigation', { name: 'Mobile' });
    await expect(toggle).toHaveCSS('width', '44px');
    await expect(toggle).toHaveCSS('height', '44px');
    await toggle.tap();
    const action = menu.getByRole('link', { name: 'Start a Project' });
    await action.scrollIntoViewIfNeeded();
    await expect(action).toBeInViewport({ ratio: 0.99 });
    expect(await menu.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await action.focus();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();
    await page.setViewportSize({ width: 375, height: 812 });
    await toggle.tap();
    await expect(menu).toBeVisible();
    await page.touchscreen.tap(10, 785);
    await expect(menu).toBeHidden();
    await toggle.tap();
    await menu.getByRole('link', { name: 'Services' }).tap();
    await expect(page).toHaveURL(/\/services$/);
    await expect(menu).toBeHidden();
  });
});

/**
 * The primary action at every width (2026-11-26): in the full bar from 1280px, beside the menu button
 * from 640px to below 1280px, and in the menu on phones. Exactly one is shown in the bar at a time.
 */
for (const { width, inBar } of [
  { width: 375, inBar: false },
  { width: 768, inBar: true },
  { width: 1024, inBar: true },
  { width: 1280, inBar: true },
]) {
  test(`at ${width}px the primary action is ${inBar ? 'in the bar, once' : 'in the menu'}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/about');
    const header = page.getByRole('banner');
    const shown = header.getByRole('link', { name: 'Start a Project' });
    await expect(shown).toHaveCount(inBar ? 1 : 0);
    if (inBar) {
      await expect(shown).toBeVisible();
      await expect(shown).toHaveAttribute('href', '/contact');
      // It fits: the bar holds the logo, the action and the menu button on one line.
      // The logo's row, not the path bar's row under it (Living Source Phase 3).
      const box = await header.locator(':scope > div:not([data-path-bar])').boundingBox();
      expect(box?.height ?? 0).toBeLessThan(80);
    } else {
      await header.getByRole('button', { name: 'Toggle menu' }).click();
      await expect(page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Start a Project' })).toBeVisible();
    }
  });
}
