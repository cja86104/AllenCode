// @ts-check
import { expect, test } from './plain.js';

/** Pages reached from the primary nav, with a word their headline contains. */
const NAV_PAGES = [
  { link: 'Products', path: '/products', heading: /Inside the products/ },
  { link: 'Services', path: '/services', heading: /Custom work/ },
  { link: 'Templates', path: '/templates', heading: /Start with a direction/ },
  { link: 'About', path: '/about', heading: /Chris Allen/ },
  { link: 'Contact', path: '/contact', heading: /Tell me what you're building/ },
];

test('every route still loads by link from the nav, and the logo leads home', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Primary' });
  for (const { link, path, heading } of NAV_PAGES) {
    await nav.getByRole('link', { name: link }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
  }
  await page.getByRole('link', { name: 'AllenCode Co.' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1, name: /Welcome to Allen Code Co/ })).toHaveCount(1);
});

for (const width of [390, 1360]) {
  test('Studio founder story and contact at '+width+'px', async ({page})=>{
    await page.setViewportSize({width,height:820});
    if (width===390) await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/about');
    const story = page.locator('main [data-about]');
    await expect(story.getByRole('heading',{level:1})).toHaveText('Chris Allen');
    await expect(story.getByRole('img',{name:/Chris Allen/})).toBeInViewport();
    await expect(story.locator('ol li')).toHaveCount(5);
    await expect(story.getByRole('link',{name:'Explore services'})).toHaveAttribute('href','/services');
    await expect(story.getByRole('link',{name:'chris@allencodeco.com'})).toHaveAttribute('href','mailto:chris@allencodeco.com');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await story.getByRole('link',{name:'Work with us'}).click();
    await expect(page).toHaveURL(/\/contact$/);
  });
}

test('a product card opens its showcase, and the showcase leads back', async ({ page }) => {
  await page.goto('/products');
  await expect(page.locator('main video, main [data-typing-file]')).toHaveCount(0);
  await page.evaluate(()=>{
    document.addEventListener('animationstart',event=>{
      if (event.pseudoElement==='::view-transition-group(product-print)') document.documentElement.dataset.printExpanded='yes';
    });
  });
  await page.locator('[data-product-card="underfire-ai"] img').click();
  await expect(page).toHaveURL(/\/products\/underfire-ai$/);
  await expect(page.getByRole('heading', { level: 1, name: 'UnderFire AI' })).toBeVisible();
  await expect(page.locator('main video')).toHaveCount(0);
  await expect(page.locator('.product-portrait')).toHaveAttribute('data-product-still','underfire-ai');
  await expect(page.locator('html')).toHaveAttribute('data-print-expanded','yes');
  await page.getByRole('link', { name: 'All products', exact:true }).click();
  await expect(page).toHaveURL(/\/products$/);
});

test('phone showcases link directly to the other products', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/products/underfire-ai');
  await expect(page.locator('main header')).toContainText('Practice job interviews');
  const more = page.getByRole('navigation', { name: 'More products' });
  await expect(more.getByRole('link')).toHaveCount(3);
  await expect(more.locator('[href="/products/underfire-ai"]')).toHaveCount(0);
  await more.getByRole('link', { name: /Founders Helm/ }).click();
  await expect(page.locator('main header')).toContainText('10 tools in one workspace');
  await expect(more.locator('[href="/products/founders-helm"]')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('links move pages with a view transition where the browser has one', async ({ page }) => {
  await page.addInitScript(() => {
    const original = document.startViewTransition;
    if (typeof original !== 'function') return;
    const counter = /** @type {Window & { __transitions?: number }} */ (window);
    counter.__transitions = 0;
    // Counts each call and passes it through untouched.
    document.startViewTransition = new Proxy(original, {
      apply(target, thisArg, args) {
        counter.__transitions = (counter.__transitions ?? 0) + 1;
        return Reflect.apply(target, thisArg ?? document, args);
      },
    });
  });
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect.poll(() => page.evaluate(() => /** @type {Window & { __transitions?: number }} */ (window).__transitions ?? 0)).toBeGreaterThan(0);
});

test('with startViewTransition removed, navigation still updates the address and the content', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(document, 'startViewTransition', { value: undefined, configurable: true });
  });
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Services' }).click();
  await expect(page).toHaveURL(/\/services$/);
  await expect(page.getByRole('heading', { level: 1, name: /Custom work/ })).toBeVisible();
});

test('template previews stay paused until hovered and pause again when the pointer leaves', async ({ page }) => {
  await page.goto('/templates');
  await page.mouse.move(5, 5);
  const card = page.locator('[data-template]').first();
  const video = card.locator('video');
  const control = card.getByRole('button', { name: /Hover or tap to play/ });
  await control.scrollIntoViewIfNeeded();
  await expect(control).toBeVisible();
  expect(await video.evaluate((el) => /** @type {HTMLVideoElement} */ (el).paused)).toBe(true);
  await control.hover();
  await expect.poll(() => video.evaluate((el) => /** @type {HTMLVideoElement} */ (el).paused), { timeout: 8000 }).toBe(false);
  await expect(card.getByRole('button', { name: /Playing · tap to pause/ })).toBeVisible();
  await page.mouse.move(5, 5);
  await expect.poll(() => video.evaluate((el) => /** @type {HTMLVideoElement} */ (el).paused)).toBe(true);
});

test('product pages keep their own pricing (Chris, 2026-11-09); services show no price', async ({ page }) => {
  await page.goto('/products/my-teachers-toolbox');
  await expect(page.getByRole('heading', { level: 2, name: 'Simple, honest pricing' })).toBeVisible();
  await page.goto('/services');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/\$\s?\d/);
});

for (const [path, chunk] of /** @type {const} */ ([['/', 'Home'], ['/templates', 'Templates']])) {
  test(`${path}: a page whose code cannot load shows a way to reload, not a crash screen`, async ({ page }) => {
    await page.route(new RegExp(`/assets/${chunk}-[^/]*\\.js$`), (route) => route.abort());
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: "This page didn't load." })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reload the page' })).toBeVisible();
    await expect(page.getByText('Unexpected Application Error')).toHaveCount(0);
  });
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('asking about a template far down the page opens the brief at the top, filled in', async ({ page }) => {
    await page.goto('/templates');
    const last = page.locator('[data-template]').last();
    await last.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(2000);
    const id = await last.getAttribute('data-template');
    await last.getByRole('link', { name: /Ask about this template/ }).tap();
    await expect(page).toHaveURL(new RegExp(`/contact\\?template=${id}$`));
    // At the top at once: a smooth scroll that a phone cuts short is what left visitors at the bottom.
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 300 }).toBeLessThan(5);
    await expect(page.getByRole('heading', { level: 1, name: /Tell me what you're building/ })).toBeInViewport();
    await expect(page.getByLabel('What are you building?')).toHaveValue(/template\.$/);
  });

  test('every template preview waits for a tap, plays, and pauses on the next tap', async ({ page }) => {
    // Fourteen separate real video starts, each with its own playback assertion.
    test.setTimeout(120000);
    await page.goto('/templates');
    const cards = page.locator('[data-template]');
    const count = await cards.count();
    expect(count).toBeGreaterThan(10);
    for (let i = 0; i < count; i += 1) {
      const card = cards.nth(i);
      const video = card.locator('video');
      const play = card.getByRole('button', { name: /Hover or tap to play/ });
      await play.scrollIntoViewIfNeeded();
      expect(await video.evaluate((el) => /** @type {HTMLVideoElement} */ (el).paused)).toBe(true);
      await play.tap();
      await expect.poll(() => video.evaluate((el) => /** @type {HTMLVideoElement} */ (el).paused), { timeout: 6000 }).toBe(false);
      const pause = card.getByRole('button', { name: /Playing · tap to pause/ });
      await expect(pause).toHaveAttribute('aria-pressed', 'true');
      await pause.tap();
      await expect.poll(() => video.evaluate((el) => /** @type {HTMLVideoElement} */ (el).paused)).toBe(true);
      await expect(play).toHaveAttribute('aria-pressed', 'false');
    }
  });
});
