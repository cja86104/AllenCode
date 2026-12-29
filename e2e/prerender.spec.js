// @ts-check
import { expect, test } from './plain.js';

const SITE = 'https://www.allencodeco.com';

/** Every sitemap page, its own title and words from its own content (Phase 9). */
const PAGES = [
  { path: '/', title: 'Allen Code Co. — Built by curiosity. Proven through creation.', text: 'Welcome to Allen Code Co.' },
  { path: '/products', title: 'Products — Allen Code Co.', text: 'Inside the products.' },
  { path: '/products/my-teachers-toolbox', title: 'My Teachers Toolbox — Allen Code Co.', text: 'My Teachers Toolbox' },
  { path: '/products/underfire-ai', title: 'UnderFire AI — Allen Code Co.', text: 'UnderFire AI' },
  { path: '/products/founders-helm', title: 'Founders Helm — Allen Code Co.', text: 'Founders Helm' },
  { path: '/products/crew-advisors', title: 'Crew Advisors — Allen Code Co.', text: 'Crew Advisors' },
  { path: '/services', title: 'Services — Allen Code Co.', text: 'Custom work, scoped upfront.' },
  { path: '/templates', title: 'Templates — Allen Code Co.', text: 'Evergreen' },
  { path: '/about', title: 'About — Allen Code Co.', text: 'Chris Allen' },
  { path: '/contact', title: 'Contact — Allen Code Co.', text: "Tell me what you're building." },
];

/** React's production errors for a page that does not hydrate as it was built, and its dev wording. */
const HYDRATION_ERROR = /Minified React error #(418|423|425)|hydrat|did not match/i;

test.describe('with JavaScript off, every page is its own prebuilt HTML', () => {
  test.use({ javaScriptEnabled: false });

  for (const { path, title, text } of PAGES) {
    test(`${path} has its own head and content`, async ({ page }) => {
      await page.goto(path);
      const url = `${SITE}${path}`;
      await expect(page).toHaveTitle(title);
      if (path==='/products' || path.startsWith('/products/')) {
        await expect(page.locator('head link[rel="stylesheet"][href*="/ProductPages-"]')).toHaveCount(1);
      }
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{40,}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', url);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', url);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${SITE}/og-allencodeco.png`);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      // The site-wide Organization, once; the page's own data (2026-11-26) in its own block.
      const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]:not([data-page-ld])').textContent()) ?? '{}');
      expect(jsonLd['@type']).toBe('Organization');
      const own = page.locator('script[type="application/ld+json"][data-page-ld]');
      if (path === '/') {
        await expect(own).toHaveCount(0);
      } else {
        const graph = JSON.parse((await own.textContent()) ?? '{}')['@graph'];
        const kinds = graph.map((/** @type {{ '@type': string }} */ node) => node['@type']);
        expect(kinds).toContain('BreadcrumbList');
        expect(kinds).not.toContain('Organization');
        if (path === '/services') expect(kinds).toContain('ItemList');
        if (path === '/about') expect(kinds).toContain('Person');
        if (path.startsWith('/products/')) expect(kinds).toContain('SoftwareApplication');
        expect(JSON.stringify(graph)).not.toMatch(/"(price|offers|aggregateRating)"/);
      }
      await expect(page.locator('main h1')).toHaveCount(1);
      await expect(page.locator('main')).toContainText(text);
      await expect(page.locator('noscript main')).toHaveCount(0);
    });
  }
});

test.describe('with JavaScript on, the browser takes over without a mismatch', () => {
  const ADDRESSES = [...PAGES.map((p) => p.path), '/nope', '/products/not-a-product', '/checkout-success?session_id=x'];

  for (const address of ADDRESSES) {
    test(`${address} hydrates or renders with no error`, async ({ page }) => {
      /** @type {string[]} */
      const errors = [];
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(address);
      await page.waitForLoadState('networkidle');
      await expect(page.locator('main h1')).toHaveCount(1);
      expect(errors.filter((text) => HYDRATION_ERROR.test(text))).toEqual([]);
    });
  }
});

test('moving between pages keeps one page block, the current page’s (2026-11-26)', async ({ page }) => {
  await page.goto('/services');
  await page.waitForLoadState('networkidle');
  const own = page.locator('head script[data-page-ld]');
  await expect(own).toHaveCount(1);
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(own).toHaveCount(1);
  await expect.poll(async () => JSON.parse((await own.textContent()) ?? '{}')['@graph'].map((/** @type {{ '@type': string }} */ n) => n['@type'])).toEqual(['Person', 'BreadcrumbList']);
  await page.locator('header').getByRole('link', { name: /Allen\s*Code\s*Co\./ }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(own).toHaveCount(0);
});

test('an address with no page gets the shell, never the prebuilt home, and shows the 404 page', async ({ page, request }) => {
  const body = await (await request.get('/nope')).text();
  expect(body).toContain('<div id="root"></div>');
  expect(body).not.toContain('Welcome to Allen Code Co.');
  await page.goto('/nope');
  await expect(page.getByRole('heading', { level: 1, name: 'Nothing to see here.' })).toBeVisible();
  await expect(page).toHaveTitle('Page not found — Allen Code Co.');
});

test('a prebuilt page arrives with its content, and its old addresses redirect to the clean one', async ({ request }) => {
  const about = await request.get('/about');
  expect(about.status()).toBe(200);
  expect(await about.text()).toContain('<title>About — Allen Code Co.</title>');
  for (const old of ['/about/', '/about.html']) {
    const response = await request.get(old, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers()['location']).toBe('/about');
  }
});

test('no prebuilt page carries a NUL byte (found on the live /products/underfire-ai, Task 9.4)', async ({ request }) => {
  for (const { path } of PAGES) {
    const body = await (await request.get(path)).body();
    expect(body.includes(0), path).toBe(false);
  }
});
