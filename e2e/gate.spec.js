// @ts-check
import { expect, test } from './plain.js';


const HOME = '/';
const DOOR_A = "I'm building a product or business";
const DOOR_B = 'I want a site for me or my family';

test('mobile Studio opening stays anchored while scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto(HOME);
  const type = page.locator('.source-type');
  await expect(type).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const top = () => type.evaluate(el => el.getBoundingClientRect().top);
  const start = await top();
  await expect(page.locator('.source-phrase').first()).toHaveCSS('color', 'rgb(249, 115, 22)');
  await expect(page.locator('footer p.font-serif-display')).toHaveCSS('color', 'rgb(249, 115, 22)');
  const print = page.locator('.source-print');
  await print.dispatchEvent('pointerdown', { pointerType: 'touch', clientX: 90, clientY: 300 });
  await expect(print).not.toHaveAttribute('data-inspect', '');
  await print.dispatchEvent('pointercancel', { pointerType: 'touch' });
  for (const y of [60, 300, 600]) {
    await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), y);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(y);
    expect(Math.abs(await top() - start)).toBeLessThan(1);
  }
  await expect(page.locator('.source-phrase').last()).toHaveCSS('opacity', '1');
  await expect(print).not.toHaveAttribute('data-inspect', '');
});

test('the approved line and headline are real text in the DOM', async ({ page }) => {
  await page.goto(HOME);
  await expect(page.getByText('It all starts with an empty file…')).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome to Allen Code Co. What would you like to build today?' })).toHaveCount(1);
});

test('choosing a door persists across reload', async ({ page }) => {
  await page.goto(HOME);
  await page.getByRole('button', { name: DOOR_B }).click();
  await expect(page.getByRole('button', { name: DOOR_B })).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.getByRole('button', { name: DOOR_B })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: DOOR_A })).toHaveAttribute('aria-pressed', 'false');
});

test('with storage blocked the fork still works and reappears on reload', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      configurable: true,
      get() {
        throw new Error('storage blocked');
      },
    });
  });
  await page.goto(HOME);
  await page.getByRole('button', { name: DOOR_A }).click();
  await expect(page.getByRole('button', { name: DOOR_A })).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.getByRole('button', { name: DOOR_A })).toHaveAttribute('aria-pressed', 'false');
});

test('the split follows hover and keyboard focus without choosing a path', async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 820 });
  await page.goto(HOME);
  const a = page.getByRole('button', { name: DOOR_A });
  const b = page.getByRole('button', { name: DOOR_B });
  const difference = async () => (await a.evaluate(el => el.clientWidth)) - (await b.evaluate(el => el.clientWidth));
  await b.hover();
  await expect.poll(difference).toBeLessThan(-80);
  await b.focus();
  await page.keyboard.press('Shift+Tab');
  await expect(a).toBeFocused();
  await expect.poll(difference).toBeGreaterThan(80);
  for (const path of [a,b]) {
    await expect(path).toHaveAttribute('aria-pressed','false');
    await expect(path.locator('.fork-arrow')).toHaveText('↗');
  }
});

test('the fork buttons are reachable by keyboard', async ({ page }) => {
  await page.goto(HOME);
  let reached = false;
  for (let i = 0; i < 40 && !reached; i += 1) {
    await page.keyboard.press('Tab');
    reached = await page.evaluate(() => document.activeElement?.getAttribute('data-door-card') === 'a');
  }
  expect(reached).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: DOOR_A })).toHaveAttribute('aria-pressed', 'true');
});

test('with reduced motion the gate shows the code beside the headline and no canvas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(HOME);
  const beside = page.locator('[data-chapter="gate"] [data-code-beside]');
  await expect(beside).toBeVisible();
  await expect(beside.locator('pre')).toContainText('ReactDOM.createRoot');
  await expect(beside).toContainText('Welcome to Allen Code Co.');
  await expect(page.locator('canvas')).toHaveCount(0);
});

test('the source lens follows the pointer and clears on exit', async ({ page }) => {
  await page.goto(HOME);
  const print = page.locator('.source-print');
  const ink = print.locator('.source-phrase').first().locator('[aria-hidden=true]');
  await expect(ink).toHaveCSS('opacity', '0');
  await print.hover();
  await expect(ink).toHaveCSS('opacity', '1');
  expect(await ink.evaluate(el => decodeURIComponent(getComputedStyle(el).backgroundImage))).toContain('ReactDOM.createRoot');
  await page.mouse.move(0, 0);
  await expect(ink).toHaveCSS('opacity', '0');
});

test('after a lost context the restored field leaves the source typography intact', async ({ page }) => {
  await page.goto(HOME);
  await page.locator('canvas[data-field="webgl"][data-ready="true"]').waitFor();
  await page.evaluate(() => window.scrollTo({top:innerHeight*.85,behavior:'instant'}));
  const result = page.locator('.source-phrase').last();
  await expect(result).toHaveCSS('opacity','1');
  await page.locator('canvas[data-field="webgl"]').evaluate((el) => {
    el.setAttribute('data-before-loss', '');
    const ext = /** @type {HTMLCanvasElement} */ (el).getContext('webgl2')?.getExtension('WEBGL_lose_context');
    ext?.loseContext();
    setTimeout(() => ext?.restoreContext(), 100);
  });
  await expect(page.locator('canvas[data-field="webgl"][data-ready="true"]:not([data-before-loss])')).toHaveCount(1);
  await expect(result).toHaveCSS('opacity','1');
  await expect(result).toBeInViewport();
});

for (const width of [320,390,1440]) {
  test(`both source headlines fit and lead to the fork at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: width === 320 ? 568 : 844});
    await page.goto(HOME);
    const phrases = page.locator('.source-phrase');
    for (const i of [0,1]) {
      await page.evaluate(n => window.scrollTo({top:innerHeight*n,behavior:'instant'}),i);
      const phrase = phrases.nth(i);
      await expect(phrase).toHaveCSS('opacity','1');
      await expect(phrase).toContainText(i ? 'creation' : 'curiosity');
      expect(await phrase.evaluate(el => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight)).toBe(true);
    }
    await page.getByRole('link', {name:'Scroll to enter'}).click();
    await expect(page.getByRole('button', {name:DOOR_A})).toBeInViewport();
    if (width < 801) {
      for (const path of [DOOR_A, DOOR_B]) {
        const card = page.getByRole('button', {name:path});
        expect(await card.evaluate(el => el.clientWidth / (el.parentElement?.clientWidth || 1))).toBe(1);
      }
    }
  });
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`at ${viewport.width}px the scroll cue is on screen when the page opens`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(HOME);
    const cue = page.getByText('Scroll to enter');
    await expect(cue).toBeVisible();
    const box = await cue.boundingBox();
    expect(box).not.toBeNull();
    expect((box?.y ?? viewport.height) + (box?.height ?? 0)).toBeLessThanOrEqual(viewport.height);
  });
}
