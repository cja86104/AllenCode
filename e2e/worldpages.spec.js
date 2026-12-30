// @ts-check
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { canvas, scrollTo } from './world.js';

/**
 * Code World W5a: with the world switched on, each inner page opens on a stretch of road whose lead
 * code lands as the page's headline; the canvas stays mounted from page to page.
 */

const STRETCHES = /** @type {const} */ ([
  ['/products/underfire-ai', 'product:underfire-ai'],

  ['/products/founders-helm', 'product:founders-helm'],
  // W7 (Chris, 2026-11-17: "Their own word road"): checkout success, and the 404 page for any unknown address.
  ['/checkout-success', 'thank-you'],
  ['/nope', 'lost'],
]);

/** @param {import('@playwright/test').Page} page @param {string} path */
async function openStretch(page, path) {
  await page.goto(`${path}?world=1`);
  await canvas(page).and(page.locator('[data-ready="true"]')).waitFor();
  await page.locator('[data-world-stretch]').waitFor({ state: 'attached' });
}

/** The stretch's span in scroll pixels. @param {import('@playwright/test').Page} page */
async function stretchSpan(page) {
  return page.evaluate(() => {
    const el = /** @type {HTMLElement} */ (document.querySelector('[data-world-stretch]'));
    const from = el.getBoundingClientRect().top + window.scrollY;
    return { from, to: from + el.getBoundingClientRect().height };
  });
}

/**
 * How visible the page's own content is (the page after the stretch, its headline in it), as the
 * product of every opacity from the headline up.
 * @param {import('@playwright/test').Page} page
 */
const headlineOpacity = (page) =>
  page.locator('main h1').first().evaluate((el) => {
    let shown = 1;
    for (let node = /** @type {Element | null} */ (el); node; node = node.parentElement) shown *= Number(getComputedStyle(node).opacity);
    return shown;
  });

test('Templates opens in the studio and follows filtered models',async ({page})=>{
  await page.goto('/templates?world=1');
  await expect(canvas(page)).toHaveAttribute('data-page','studio');
  await expect(canvas(page)).toHaveAttribute('data-room-template','ignite');
  await expect(page.locator('[data-world-stretch]')).toHaveCount(0);
  await expect(page.locator('main h1')).toBeInViewport();
  const filters=page.getByRole('group',{name:'Filter templates'});
  await filters.getByRole('button',{name:'Restaurant'}).click();
  await expect(canvas(page)).toHaveAttribute('data-room-template','copper-thistle');
  await expect(page.locator('article[data-template]')).toHaveCount(1);
  await filters.getByRole('button',{name:'Events'}).click();
  await expect(canvas(page)).toHaveAttribute('data-room-template','vow');
  await page.locator('[data-template="gather"]').evaluate(el=>el.scrollIntoView({block:'center'}));
  await expect(canvas(page)).toHaveAttribute('data-room-template','gather');
});

for (const width of [320, 390, 768]) {
  test(`Templates in the World at ${width}px: the opening and the closing section are each one padded panel`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/templates?world=1');
    await expect(canvas(page)).toHaveAttribute('data-ready', 'true');
    const m = await page.locator('[data-studio]').evaluate((studio) => {
      /** @param {Element | null} el */
      const box = (el) => /** @type {Element} */ (el).getBoundingClientRect();
      const [browse, closing] = studio.querySelectorAll(':scope > section');
      const header = studio.querySelector('header');
      const parts = [header, ...browse.querySelectorAll(':scope > div:not([data-designs])')];
      /** @param {Element | null} panel */
      const inset = (panel) => {
        const p = box(panel);
        const words = [.../** @type {Element} */ (panel).querySelectorAll('h1, h2, p, a, button')].map(box).filter((r) => r.width > 0);
        return Math.min(...words.map((r) => Math.min(r.left - p.left, p.right - r.right)));
      };
      return {
        gaps: parts.slice(1).map((part, i) => Math.abs(box(part).top - box(parts[i]).bottom)),
        lefts: parts.map((part) => Math.round(box(part).left)),
        widths: parts.map((part) => Math.round(box(part).width)),
        card: { left: Math.round(box(studio.querySelector('[data-template]')).left), width: Math.round(box(studio.querySelector('[data-template]')).width) },
        colors: [...parts, closing].map((part) => getComputedStyle(/** @type {Element} */ (part)).backgroundColor),
        insets: [...parts, closing].map(inset),
        closing: { top: box(/** @type {Element} */ (closing.querySelector('p'))).top - box(closing).top, bottom: box(closing).bottom - box(closing.querySelector('a')).bottom },
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    for (const gap of m.gaps) expect(gap, 'the room never shows between the parts of the opening').toBeLessThanOrEqual(1);
    expect(new Set(m.lefts).size, 'one left edge').toBe(1);
    expect(new Set(m.widths).size, 'one width').toBe(1);
    if (width < 768) expect({ left: m.lefts[0], width: m.widths[0] }, 'lined up with the cards').toEqual(m.card);
    expect(new Set(m.colors).size, 'one surface').toBe(1);
    for (const inset of m.insets) expect(inset, 'words keep off the edges').toBeGreaterThanOrEqual(16);
    expect(m.closing.top).toBeGreaterThanOrEqual(20);
    expect(m.closing.bottom).toBeGreaterThanOrEqual(20);
    expect(m.overflow).toBeLessThanOrEqual(0);
  });
}

test('Templates uses tap to play and pause on touch screens',async ({browser})=>{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  try {
    await page.goto('/templates?world=1');
    await expect(canvas(page)).toHaveAttribute('data-room-template','ignite');
    await page.getByRole('button',{name:'Restaurant',exact:true}).tap();
    const preview=page.locator('article[data-template="copper-thistle"] button');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAccessibleName(/Hover or tap/);
    await preview.tap();
    await expect(preview).toHaveAttribute('aria-pressed','true');
    await preview.tap();
    await expect(preview).toHaveAttribute('aria-pressed','false');
  } finally {
    await page.close();
  }
});

test('Products opens in the showroom and tracks every exhibit',async ({page})=>{
  await page.goto('/products?world=1');
  await expect(canvas(page)).toHaveAttribute('data-ready','true');
  await expect(canvas(page)).toHaveAttribute('data-page','showroom');
  await expect(page.locator('main h1')).toBeInViewport();
  await expect(page.locator('[data-world-stretch],[data-card-media]')).toHaveCount(0);
  for(const slug of ['my-teachers-toolbox','underfire-ai','founders-helm','crew-advisors']){
    const article=page.locator('article[data-product-card="'+slug+'"]');
    await article.evaluate(el=>el.scrollIntoView({block:'center'}));
    await expect(canvas(page)).toHaveAttribute('data-room-product',slug);
    if(slug==='underfire-ai') await expect(article).toContainText('Practice job interviews');
    if(slug==='founders-helm') await expect(article).toContainText('10 tools in one workspace');
    if(slug==='crew-advisors') await expect(article).toContainText('Build an AI advisory board');
    await expect(article.getByRole('link',{name:'Open the showcase'})).toHaveAttribute('href','/products/'+slug);
  }
  await page.locator('[data-product-card="crew-advisors"] a').first().click();
  await expect(canvas(page)).toHaveAttribute('data-page','stretch:product:crew-advisors');
});

test('Contact opens the signal dish and keeps the prefilled brief through keyboard navigation', async ({page})=>{
  await page.goto('/contact?world=1&template=hearth&idea=Our%20family');
  await expect(canvas(page)).toHaveAttribute('data-page','signal');
  await expect(canvas(page)).toHaveAttribute('data-signal-stage','ready');
  await expect(page.locator('[data-world-stretch]')).toHaveCount(0);
  await expect(page.locator('#contact-type')).toHaveValue('Website from a template');
  await page.locator('#contact-name').focus();
  for(const stage of ['name','email','type','message']){
    if(stage !== 'name') await page.keyboard.press('Tab');
    await expect(canvas(page)).toHaveAttribute('data-signal-stage',stage);
  }
  await expect(page.locator('#contact-message')).toHaveValue(/^Our family[\s\S]+Hearth/);
  await expect(page.locator('main a[href="mailto:chris@allencodeco.com"]')).toBeVisible();
  await expect(page.locator('main a[href="https://cal.com/allencodeco"]')).toBeVisible();
});

test('About turns from the kitchen to the studio without an entrance road', async ({page})=>{
  await page.goto('/about?world=1');
  await expect(canvas(page)).toHaveAttribute('data-ready','true');
  await expect(canvas(page)).toHaveAttribute('data-page','workbench');
  await expect(page.locator('[data-world-stretch]')).toHaveCount(0);
  await expect(canvas(page)).toHaveAttribute('data-career','kitchens');
  await page.locator('li[data-career]').last().evaluate(el=>el.scrollIntoView({block:'center'}));
  await expect(canvas(page)).toHaveAttribute('data-career','today');
  await expect(page.locator('[data-about] a[href="/contact"]')).toBeAttached();
});

test('Services opens inside the room and follows the service in view', async ({page}) => {
  await page.goto('/services?world=1');
  await expect(canvas(page)).toHaveAttribute('data-ready','true');
  await expect(canvas(page)).toHaveAttribute('data-page','engineering');
  await expect(page.locator('[data-world-stretch]')).toHaveCount(0);
  await expect(page.locator('main h1')).toBeInViewport();
  await expect(canvas(page)).toHaveAttribute('data-room-service','immersive-web-experiences');
  for(const slug of ['ai-integration','ui-ux-design']){
    const article=page.locator('article[data-service="'+slug+'"]');
    await article.evaluate(el=>el.scrollIntoView({block:'center'}));
    await expect(canvas(page)).toHaveAttribute('data-room-service',slug);
    await expect(article.getByRole('link')).toHaveAttribute('href','/contact');
  }
});

test.describe('each inner page’s stretch (Code World W5a)', () => {
  for (const [path, id] of STRETCHES) {
    test(`${path}: drives the stretch, then its code lands as the headline`, async ({ page }) => {
      await openStretch(page, path);
      await expect(canvas(page)).toHaveAttribute('data-page', `stretch:${id}`);
      await expect(canvas(page)).toHaveAttribute('data-stretch-progress', '0.00');
      await expect.poll(() => headlineOpacity(page)).toBe(0);
      const span = await stretchSpan(page);
      await scrollTo(page, span.from + (span.to - span.from) * 0.85);
      await expect(canvas(page)).toHaveAttribute('data-flight', `stretch:${id}`);
      // The page waits for its headline's landing: it does not rise over the world meanwhile.
      expect(await page.locator('[data-world-stretch] + *').evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(0);
      await scrollTo(page, span.to);
      await expect(canvas(page)).toHaveAttribute('data-stretch-progress', '1.00');
      await expect.poll(() => headlineOpacity(page)).toBe(1);
      // Past the stretch the world fades out and the page is today's: half a screen on, or by the
      // bottom of a page too short for that.
      const bottom = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
      await scrollTo(page, Math.min(span.to + (await page.evaluate(() => window.innerHeight)), bottom));
      await expect(canvas(page)).toHaveCSS('opacity', '0');
    });
  }

  test('the canvas stays mounted from page to page, and back home the journey returns', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openStretch(page, '/products/underfire-ai');
    await canvas(page).evaluate((el) => {
      /** @type {HTMLElement} */ (el).dataset.mark = 'kept';
    });
    await page.locator('footer a[href="/products/founders-helm"]').click();
    await expect(canvas(page)).toHaveAttribute('data-page', 'stretch:product:founders-helm');
    await expect(canvas(page)).toHaveAttribute('data-mark', 'kept');
    await page.getByRole('link', { name: /allen\s*code/i }).first().click();
    await expect(canvas(page)).toHaveAttribute('data-page', 'home');
    await expect(canvas(page)).toHaveAttribute('data-mark', 'kept');
    await expect(canvas(page)).toHaveAttribute('data-section', 'gate');
  });

  test('leaving mid-stretch leaves no hidden headline behind', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openStretch(page, '/products/underfire-ai');
    const span = await stretchSpan(page);
    await scrollTo(page, span.from + (span.to - span.from) * 0.8);
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Services' }).click();
    await expect(canvas(page)).toHaveAttribute('data-page', 'engineering');
    await expect.poll(() => headlineOpacity(page)).toBe(1);
    // The world is switched off for the next page: the headline must read.
    await page.goto('/services?world=0');
    await expect.poll(() => headlineOpacity(page)).toBe(1);
    await expect(page.locator('[data-world-stretch]')).toHaveCount(0);
  });

  test('a keyboard visitor tabbing into the page mid-stretch sees what has focus', async ({ page }) => {
    // The product page's first link is its way back, at the top of its header.
    await openStretch(page, '/products/underfire-ai');
    const span = await stretchSpan(page);
    await scrollTo(page, span.from + (span.to - span.from) * 0.3);
    await page.locator('[data-world-stretch] + * a').first().focus();
    await expect.poll(() => page.locator('[data-world-stretch] + *').evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  });

  test('with the world off, a page shows the field, as today', async ({ page }) => {
    await page.goto('/checkout-success?world=0');
    await expect(page.locator('canvas[data-field]')).toBeAttached();
    await expect(page.locator('canvas[data-world]')).toHaveCount(0);
    await expect(page.locator('[data-world-stretch]')).toHaveCount(0);
  });

  test('switched off, no page has a stretch, and every headline reads', async ({ page }) => {
    for (const [path] of [...STRETCHES, ['/contact'], ['/about'], ['/services'], ['/products'], ['/templates']]) {
      await page.goto(`${path}?world=0`);
      await expect(page.locator('main h1').first()).toBeVisible();
      await expect(page.locator('[data-world-stretch]')).toHaveCount(0);
      await expect(page.locator('canvas[data-world]')).toHaveCount(0);
    }
  });

  test('reduced motion: no stretch, even with the switch', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/products?world=1');
    await expect(page.locator('main h1').first()).toBeVisible();
    await expect(page.locator('[data-world-stretch]')).toHaveCount(0);
    await context.close();
  });

  test('no accessibility violations on a stretch, at its start and once landed', async ({ page }) => {
    await openStretch(page, '/products/underfire-ai');
    const at = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations;
    expect(await at()).toEqual([]);
    const span = await stretchSpan(page);
    await scrollTo(page, span.to);
    expect(await at()).toEqual([]);
  });
});
