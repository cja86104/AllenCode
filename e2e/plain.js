// @ts-check
import { expect, test as base } from '@playwright/test';

/**
 * The plain site's browser tests: each page starts with the visit's choice explicitly set to plain,
 * exactly as switching the 3D version off does. Fresh-visit defaults are covered separately.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      try {
        window.sessionStorage.setItem('allencode:world', '0');
      } catch {
        // Storage blocked: the test would see the 3D world; nothing to set.
      }
    });
    await use(page);
  },
});

export { expect };
