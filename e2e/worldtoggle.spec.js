// @ts-check
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/**
 * The "Studio / World" switch in the footer, phone menu and desktop top bar starts on Studio (2D)
 * for a fresh visit. It turns the world on and off at once, kept for the visit, where the world can run.
 */

/** @param {import('@playwright/test').Page} page */
const footerToggle = (page) => page.locator('footer').getByRole('button', { name: 'Studio / World' });

test.describe('the 3D preference before hydration', () => {
  for (const [query, stored, on] of /** @type {const} */ ([
    ['', null, false],
    ['', '1', true],
    ['', '0', false],
    ['?world=1', '0', true],
    ['?world=0', '1', false],
  ])) {
    test(`inner page: query ${query || '(none)'}, stored ${stored}`, async ({ page }) => {
      if (stored !== null) await page.addInitScript((value) => sessionStorage.setItem('allencode:world', value), stored);
      // Stop the entry module so these assertions cover the pre-paint script, not React.
      await page.route(/\/assets\/index-[^/]*\.js$/, (route) => route.abort());
      await page.goto(`/products/underfire-ai${query}`);
      const markers = await page.locator('html').evaluate((html) => ({
        world: html.hasAttribute('data-likely-world'),
        stretch: html.hasAttribute('data-stretch-ahead'),
      }));
      expect(markers).toEqual({ world: on, stretch: on });
      if (on) await expect(page.locator('[data-path-bar]')).toBeHidden();
      else await expect(page.locator('[data-path-bar]')).toBeVisible();
    });
  }
});

test.describe('the Studio / World toggle', () => {
  test('starts in Studio, turns the world on for the visit, and turns it off again', async ({ page }) => {
    await page.goto('/about');
    await expect(footerToggle(page)).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('[data-path-bar]')).toBeVisible();
    await expect(page.locator('canvas[data-world]')).toHaveCount(0);
    await footerToggle(page).click();
    await expect(footerToggle(page)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('canvas[data-world][data-ready="true"]')).toHaveCount(1);
    await expect(page.locator('[data-world-stretch]')).toHaveCount(0);
    await expect(page.locator('canvas[data-world]')).toHaveAttribute('data-page','workbench');
    await footerToggle(page).click();
    await expect(footerToggle(page)).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('canvas[data-world]')).toHaveCount(0);
    await expect(page.locator('[data-world-stretch]')).toHaveCount(0);
    await expect(page.locator('[data-path-bar]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.hasAttribute('data-stretch-ahead'))).toBe(false);
    await page.goto('/services');
    await expect(footerToggle(page)).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('canvas[data-world]')).toHaveCount(0);
    await footerToggle(page).click();
    await expect(footerToggle(page)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('canvas[data-world][data-ready="true"]')).toHaveCount(1);
    await page.reload();
    await expect(footerToggle(page)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('canvas[data-world][data-ready="true"]')).toHaveCount(1);
  });

  test('wins over ?world=1 in the address', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('allencode:world', '0'));
    await page.goto('/about?world=1');
    await expect(page.locator('canvas[data-world][data-ready="true"]')).toHaveCount(1);
    await expect(footerToggle(page)).toHaveAttribute('aria-pressed', 'true');
    await footerToggle(page).click();
    await expect(page.locator('canvas[data-world]')).toHaveCount(0);
    await expect(page).not.toHaveURL(/world=1/);
    await expect(footerToggle(page)).toHaveAttribute('aria-pressed', 'false');
  });

  test('wins over ?world=0 without removing other address parameters', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('allencode:world', '1'));
    await page.goto('/about?world=0&meter=1');
    await expect(footerToggle(page)).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('canvas[data-world]')).toHaveCount(0);
    await footerToggle(page).click();
    await expect(page).toHaveURL(/\/about\?meter=1$/);
    await expect(footerToggle(page)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('canvas[data-world][data-ready="true"]')).toHaveCount(1);
  });

  test('is in the top bar too, and stays in step with the footer', async ({ page }) => {
    await page.goto('/about');
    const top = page.getByRole('navigation', { name: 'Primary' }).getByRole('button', { name: 'Studio / World' });
    await expect(top).toBeVisible();
    await expect(top).toHaveAttribute('aria-pressed', 'false');
    await top.click();
    await expect(page.locator('canvas[data-world][data-ready="true"]')).toHaveCount(1);
    await expect(top).toHaveAttribute('aria-pressed', 'true');
    await expect(footerToggle(page)).toHaveAttribute('aria-pressed', 'true');
    await footerToggle(page).click();
    await expect(top).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('canvas[data-world]')).toHaveCount(0);
  });

  test('is in the phone menu too', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
    const page = await context.newPage();
    await page.goto('/about');
    await page.getByRole('button', { name: 'Toggle menu' }).click();
    const toggle = page.getByRole('navigation', { name: 'Mobile' }).getByRole('button', { name: 'Studio / World' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('canvas[data-world]')).toHaveCount(0);
    await toggle.tap();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('canvas[data-world][data-ready="true"]')).toHaveCount(1);
    await toggle.tap();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('canvas[data-world]')).toHaveCount(0);
    await context.close();
  });

  test('is not offered where the world cannot run (reduced motion)', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/about');
    await expect(page.locator('canvas[data-world]')).toHaveCount(0);
    await expect(page.locator('footer')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Studio / World' })).toHaveCount(0);
    await context.close();
  });

  test('passes axe in the footer', async ({ page }) => {
    await page.goto('/about');
    await expect(footerToggle(page)).toBeVisible();
    const results = await new AxeBuilder({ page }).include('footer').analyze();
    expect(results.violations).toEqual([]);
  });
});
