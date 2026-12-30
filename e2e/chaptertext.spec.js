// @ts-check
import { expect, test } from './plain.js';
import { openWithDoor } from './door.js';

/**
 * Door B's opening and the builder read at the same size as the other chapters (chapterType.js;
 * Chris, 2026-11-10: "both of these did not get the enlargement"), and their words still fit inside
 * the pinned frame on every common desktop screen. Immersive Web Experiences (2026-11-27), whose seven
 * scope items set in two columns, is checked on the two tightest screens that show them all, its words
 * also kept clear of the screen its code lands on; and on shorter screens (final review, 2026-11-27),
 * where its words take the compact form (no scope list; `wordsCompact`) and stay below the fixed
 * navigation (`NAV_FLOOR_PX`).
 */
const SCREENS = [
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
];

/** @typedef {{ width: number, height: number, compact?: boolean }} Screen */
/** @type {Array<{ name: string, door: 'a' | 'b', section: string, screens?: Screen[] }>} */
const CHAPTERS = [
  { name: "door B's opening", door: 'b', section: '[data-door-b-intro]' },
  { name: 'the builder', door: 'b', section: '[data-chapter="builder"]' },
  {
    name: 'Immersive Web Experiences',
    door: 'a',
    section: '[data-chapter="immersive-web-experiences"]',
    screens: [
      // With the path bar under the nav (Living Source Phase 3) the full list needs 40 px more frame: 808 px
      // at 1024 px wide, 740 px from 1152 px; the two screens that showed it all before take the compact form.
      { width: 1024, height: 808 },
      { width: 1280, height: 740 },
      { width: 1024, height: 768, compact: true },
      { width: 1280, height: 720, compact: true },
      { width: 1024, height: 700, compact: true },
      { width: 1024, height: 640, compact: true },
      { width: 1024, height: 600, compact: true },
      { width: 1280, height: 600, compact: true },
      { width: 1280, height: 590, compact: true },
    ],
  },
];

for (const chapter of CHAPTERS) {
  for (const screen of /** @type {Screen[]} */ (chapter.screens ?? SCREENS)) {
    const form = screen.compact ? ' (compact)' : '';
    test(`${chapter.name} at ${screen.width} x ${screen.height}${form}: chapter-size words, inside the pinned frame`, async ({ page }) => {
      await page.setViewportSize({ width: screen.width, height: screen.height });
      await openWithDoor(page, chapter.door);
      const section = page.locator(chapter.section);
      // The remembered door applies just after the page hydrates, so the chapter may not exist yet.
      await section.waitFor({ state: 'attached' });
      // The pinned frame is laid out from the measured window once the page has hydrated.
      await page.waitForLoadState('networkidle');
      // Scroll to the chapter's top until it is there (the scroll engine can still be settling).
      await expect
        .poll(() =>
          section.evaluate((el) => {
            const top = el.getBoundingClientRect().top;
            if (Math.abs(top) > 2) window.scrollTo({ top: top + window.scrollY, behavior: 'instant' });
            return Math.abs(el.getBoundingClientRect().top) <= 2;
          }),
        )
        .toBe(true);
      await expect(section.locator('[data-world-words] h2')).toBeVisible();
      const m = await section.evaluate((el) => {
        const title = /** @type {HTMLElement} */ (el.querySelector('h2'));
        const box = /** @type {HTMLElement} */ (title.parentElement).getBoundingClientRect();
        const target = el.querySelector('[data-world-target]')?.getBoundingClientRect();
        const items = el.querySelectorAll('li').length;
        const clear = !target || box.right <= target.left || target.right <= box.left || box.bottom <= target.top || target.bottom <= box.top;
        const nav = /** @type {HTMLElement} */ (document.querySelector('header')).getBoundingClientRect().bottom;
        const text = /** @type {HTMLElement} */ (title.parentElement).textContent ?? '';
        return { titlePx: parseFloat(getComputedStyle(title).fontSize), top: box.top, bottom: box.bottom, frame: window.innerHeight, items, clear, nav, text };
      });
      // The chapter title size from chapterType.js at this screen: clamp(48px, min(4.2vw, 7.5vh), 76px).
      const expected = Math.min(76, Math.max(48, Math.min(0.042 * screen.width, 0.075 * screen.height)));
      expect(m.titlePx).toBeCloseTo(expected, 0);
      expect(m.top).toBeGreaterThanOrEqual(0);
      expect(m.bottom).toBeLessThanOrEqual(m.frame);
      expect(m.clear, 'the words stay clear of the screen').toBe(true);
      if (chapter.door === 'a') {
        expect(m.top, 'the words stay below the fixed navigation').toBeGreaterThanOrEqual(m.nav);
        if (screen.compact) {
          expect(m.items, 'the compact form: no scope list (the full list stays on /services)').toBe(0);
          expect(m.text).toContain('Beyond websites. Into experiences.');
          expect(m.text).toContain('Timeline and deposit set per project, after scoping.');
        } else expect(m.items, 'every scope item shows').toBe(7);
      }
    });
  }
}

/**
 * On a desktop every pinned Studio chapter sits in the middle of the room under the header (Chris, 2026-12-30: "the
 * landing page items are sitting too high"): its words, and its landed screen with the steps under it. The
 * template chapter centres above its "See every template" link. The opening's words are centred the same way.
 */
for (const screen of [
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 953 },
]) {
  test(`pinned Studio chapters are centred under the header at ${screen.width} x ${screen.height}`, async ({ page }) => {
    await page.setViewportSize(screen);
    for (const door of /** @type {const} */ (['a', 'b'])) {
      await openWithDoor(page, door);
      await page.locator('[data-chapter="brief"]').waitFor({ state: 'attached' });
      await page.waitForLoadState('networkidle');
      const chapters = page.locator('[data-layer-chapter]:has(> .pin-frame)');
      await expect(chapters).not.toHaveCount(0);
      await expect(page.locator('[data-layer-chapter]:has(> .pin-frame) [data-layer-stage]')).toHaveCount(await chapters.count());
      for (let i = 0; i < (await chapters.count()); i += 1) {
        const m = await chapters.nth(i).evaluate((el) => {
          const frame = /** @type {HTMLElement} */ (el.querySelector('.pin-frame')).getBoundingClientRect();
          const header = /** @type {HTMLElement} */ (document.querySelector('header')).getBoundingClientRect().height;
          /** @param {string} part */
          const box = (part) => {
            const r = /** @type {HTMLElement} */ (el.querySelector(part)).getBoundingClientRect();
            return { above: r.top - frame.top - header, below: frame.bottom - r.bottom };
          };
          const link = [...el.querySelectorAll('a')].find((a) => a.textContent?.startsWith('See every template'));
          return {
            name: el.getAttribute('data-chapter') ?? el.getAttribute('data-product') ?? 'door b',
            foot: link ? frame.bottom - link.getBoundingClientRect().top : 0,
            words: box('[data-world-words]'),
            stage: box('[data-layer-stage]'),
          };
        });
        for (const part of [m.words, m.stage]) {
          expect(part.above, `${m.name}: below the header`).toBeGreaterThanOrEqual(-0.5);
          expect(part.below, `${m.name}: inside the frame`).toBeGreaterThanOrEqual(0);
        }
        expect(Math.abs(m.stage.above - m.stage.below), `${m.name}: screen centred`).toBeLessThanOrEqual(8);
        // Words too tall for the room start at the header instead of rising under it.
        if (m.words.above > 1) {
          expect(Math.abs(m.words.above - (m.words.below - m.foot)), `${m.name}: words centred`).toBeLessThanOrEqual(24);
        }
        expect(m.words.below, `${m.name}: words clear of the link`).toBeGreaterThanOrEqual(m.foot);
      }
    }
  });
}

for (const screen of [
  { width: 375, height: 553 },
  { width: 390, height: 664 },
  { width: 390, height: 740 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
]) {
  test(`pinned Studio chapters fit a phone's frame at ${screen.width} x ${screen.height}, at every template`, async ({ page }) => {
    await page.setViewportSize(screen);
    for (const door of /** @type {const} */ (['a', 'b'])) {
      await openWithDoor(page, door);
      await page.locator('[data-chapter="brief"]').waitFor({ state: 'attached' });
      await page.waitForLoadState('networkidle');
      const chapters = page.locator('[data-layer-chapter]:has(> .pin-frame)');
      await expect(page.locator('[data-layer-chapter]:has(> .pin-frame) [data-layer-stage]')).toHaveCount(await chapters.count());
      for (let i = 0; i < (await chapters.count()); i += 1) {
        const chapter = chapters.nth(i);
        const ids = ((await chapter.getAttribute('data-template-order')) ?? '').split(' ');
        for (let k = 0; k < ids.length; k += 1) {
          if (ids[k]) {
            await chapter.evaluate((el, share) => {
              const r = el.getBoundingClientRect();
              window.scrollTo({ top: r.top + window.scrollY + share * (r.height - window.innerHeight), behavior: 'instant' });
            }, (k + 0.05) / ids.length);
            await expect(chapter.locator(`[data-door-b-template="${ids[k]}"] [data-layer-stage]`)).toBeVisible();
          }
          const m = await chapter.evaluate((el) => {
            /** @param {string} part */
            const box = (part) => /** @type {HTMLElement} */ (el.querySelector(part)).getBoundingClientRect();
            const link = [...el.querySelectorAll('a')].find((a) => a.textContent?.startsWith('See every template'));
            const header = /** @type {HTMLElement} */ (document.querySelector('header')).getBoundingClientRect().height;
            return {
              above: box('[data-world-words]').top - box('.pin-frame').top - header,
              between: box('[data-layer-stage]').top - box('[data-world-words]').bottom,
              below: (link?.getBoundingClientRect().top ?? box('.pin-frame').bottom) - box('[data-layer-stage]').bottom,
              cut: [...el.querySelectorAll('[aria-label="Steps"] button')].filter((button) => button.scrollWidth > button.clientWidth + 1).length,
            };
          });
          const name = ids[k] || ((await chapter.getAttribute('data-chapter')) ?? (await chapter.getAttribute('data-product')) ?? 'door b');
          expect(m.above, `${name}: below the header`).toBeGreaterThanOrEqual(0);
          expect(m.between, `${name}: the words clear the picture`).toBeGreaterThanOrEqual(12);
          expect(Math.abs(m.above - m.below), `${name}: ${m.above} above, ${m.below} below`).toBeLessThanOrEqual(24);
          expect(m.cut, `${name}: every step's words fit their button`).toBe(0);
        }
      }
    }
  });
}

for (const screen of [
  { width: 390, height: 844 },
  { width: 1366, height: 650 },
  { width: 1536, height: 730 },
  { width: 1920, height: 953 },
]) {
  test(`the opening is centred under the header at ${screen.width} x ${screen.height}`, async ({ page }) => {
    await page.setViewportSize(screen);
    await page.goto('/');
    await expect(page.locator('.source-print')).toBeVisible();
    const m = await page.locator('.source-print').evaluate((el) => {
      const header = /** @type {HTMLElement} */ (document.querySelector('header')).getBoundingClientRect().bottom;
      const print = el.getBoundingClientRect();
      const type = /** @type {HTMLElement} */ (el.querySelector('.source-type')).getBoundingClientRect();
      return { above: print.top - header, below: window.innerHeight - print.bottom, words: (type.top + type.bottom) / 2 - (header + window.innerHeight) / 2 };
    });
    expect(Math.abs(m.above - m.below), 'the frame').toBeLessThanOrEqual(8);
    expect(Math.abs(m.words), 'the words').toBeLessThanOrEqual(10);
  });
}

/**
 * With the path bar under the nav (Living Source Phase 3, from 768 px wide), every service chapter's words,
 * door B's opening and the gate stay below the header's real bottom, pinned and, for the gate, static.
 */
for (const screen of [
  { width: 1280, height: 720 },
  { width: 768, height: 1024 },
]) {
  test(`with the path bar at ${screen.width} x ${screen.height}: every chapter's words stay below it`, async ({ page }) => {
    await page.setViewportSize(screen);
    for (const door of /** @type {const} */ (['a', 'b'])) {
      await openWithDoor(page, door);
      await page.locator('[data-chapter="brief"]').waitFor({ state: 'attached' });
      await page.waitForLoadState('networkidle');
      // Every pinned chapter of the door (a pinned frame is its section's own child); static sections scroll
      // past the header and are left out.
      const sections = '[data-chapter]:not([data-chapter="gate"]):has(> .pin-frame), [data-product]:has(> .pin-frame), [data-door-b-intro]:has(> .pin-frame), [data-template-chapter]:has(> .pin-frame)';
      const count = await page.locator(sections).count();
      expect(count, `door ${door}: chapters to check`).toBeGreaterThan(0);
      for (let i = 0; i < count; i += 1) {
        const section = page.locator(sections).nth(i);
        await expect
          .poll(() =>
            section.evaluate((el) => {
              const top = el.getBoundingClientRect().top;
              if (Math.abs(top) > 2) window.scrollTo({ top: top + window.scrollY, behavior: 'instant' });
              return Math.abs(el.getBoundingClientRect().top) <= 2;
            }),
          )
          .toBe(true);
        const m = await section.evaluate((el) => {
          const words = el.querySelector('[data-world-words]') ?? el.querySelector('h2')?.parentElement;
          const header = /** @type {HTMLElement} */ (document.querySelector('header')).getBoundingClientRect().bottom;
          const name = el.getAttribute('data-chapter') ?? el.getAttribute('data-product') ?? (el.hasAttribute('data-door-b-intro') ? 'door-b-intro' : 'templates');
          return { name, top: words?.getBoundingClientRect().top ?? -1, header };
        });
        expect(m.top, `${m.name}: below the header`).toBeGreaterThanOrEqual(m.header);
      }
    }
  });
}

test('with the path bar and reduced motion, the gate’s words start below the header', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const screen of [
    { width: 1280, height: 720 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize(screen);
    await page.goto('/');
    const gate = page.locator('[data-chapter="gate"]');
    await gate.waitFor({ state: 'attached' });
    const m = await gate.evaluate((el) => ({
      top: (el.querySelector('p') ?? el).getBoundingClientRect().top,
      header: /** @type {HTMLElement} */ (document.querySelector('header')).getBoundingClientRect().bottom,
    }));
    expect(m.top, `${screen.width} x ${screen.height}`).toBeGreaterThanOrEqual(m.header);
  }
});
