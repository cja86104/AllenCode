// @ts-check
import { expect, test } from './plain.js';
import { openWithDoor } from './door.js';

// Immersive Web Experiences leads since its loop landed (2026-11-27).
const SLUGS = ['immersive-web-experiences', 'mvp-sprints', 'custom-saas-builds', 'custom-web-development', 'ui-ux-design', 'ai-integration', 'technical-audits'];

test('door a reaches the seven service chapters in order, then the shared close', async ({ page }) => {
  await openWithDoor(page, 'a');
  const expected = ['gate', ...SLUGS, 'how-i-work', 'builder', 'idea', 'brief'];
  const chapters = page.locator('[data-chapter]');
  await expect(chapters).toHaveCount(expected.length);
  const order = await chapters.evaluateAll((els) => els.map((el) => el.getAttribute('data-chapter')));
  expect(order).toEqual(expected);
});

test('on door a Immersive Web Experiences shows with its loop; the AI systems chapter waits for its approval and screen', async ({ page }) => {
  await openWithDoor(page, 'a');
  const immersive = page.locator('[data-chapter="immersive-web-experiences"]');
  await expect(immersive).toBeAttached();
  await expect(immersive.locator('video')).toHaveAttribute('src', '/media/services/immersive-web-experiences.mp4');
  await expect(page.locator('[data-chapter="intelligent-ai-systems"]')).toHaveCount(0);
});

test('service dialogs keep a visible pointer above their content', async ({page}) => {
  await openWithDoor(page,'a');
  const launches = page.locator('.inspect-launch');
  await expect(launches).toHaveCount(5);
  const dot = page.locator('[data-cursor-dot]');
  for (const launch of await launches.all()) {
    await launch.click();
    const modal = page.getByRole('dialog');
    await expect(dot).toHaveCSS('visibility','hidden');
    await expect(modal).toHaveCSS('cursor', /url.*6 6, auto/);
    const close = modal.locator('header button').first();
    await close.hover();
    await expect(close).toHaveCSS('cursor', /url.*12 12, pointer/);
    await close.click();
    await expect(dot).toHaveCSS('visibility','visible');
  }
});

for (const width of [390, 1360]) {
  test(`Studio materials follow service chapters at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:820});
    await openWithDoor(page,'a');
    const active = page.locator('.studio-plate[data-active="true"]');
    for (const slug of [...SLUGS,'ai-integration','how-i-work']) {
      await page.locator('[data-chapter="'+slug+'"]').evaluate(el=>{
        const rect = el.getBoundingClientRect();
        window.scrollTo({top:scrollY+rect.top+(rect.height-innerHeight)/2,behavior:'instant'});
      });
      if (slug==='how-i-work') {
        await expect(active).toHaveCount(0);
        await expect(page.locator('.studio-metal')).not.toHaveAttribute('data-service-surface');
      } else {
        await expect(active).toHaveAttribute('data-plate',slug);
        await expect.poll(()=>active.locator('use').evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThan(0);
      }
    }
  });

  test(`Bakery customer flow at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:820});
    await openWithDoor(page,'a');
    const launch = page.getByRole('button',{name:'Shape the flow'});
    await launch.click();
    const study = page.getByRole('dialog',{name:'One bakery, three visits'});
    for (const [goal,first,action] of [
      ['Order a cake','Cake gallery','Choose a cake style'],
      ['Book a class','Class calendar','Find an open date'],
      ['Pick up bread','Bread menu','Choose a loaf'],
    ]) {
      const pick = study.getByRole('button',{name:goal});
      await pick.click();
      await expect(pick).toHaveAttribute('aria-pressed','true');
      await expect(study.locator('svg text').nth(2)).toHaveText(first);
      await expect(study.locator('h4')).toHaveText(action);
    }
    expect(await study.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
    await study.getByRole('button',{name:'Close design study'}).click();
    await expect(launch).toBeFocused();
  });

  test(`Responsive story at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:820});
    await openWithDoor(page,'a');
    const launch = page.getByRole('button',{name:'Resize the story'});
    await launch.click();
    const study = page.getByRole('dialog',{name:'One story, every screen'});
    const slider = study.getByRole('slider');
    await expect(slider).toHaveValue('390');
    const columns = () => study.locator('article').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
    await expect.poll(columns).toBe(1);
    await study.getByRole('button',{name:'Tablet'}).click();
    await expect.poll(columns).toBe(2);
    await expect(study.locator('img')).toHaveCSS('order','0');
    await study.getByRole('button',{name:'Desktop'}).click();
    await expect(study.locator('img')).toHaveCSS('order','1');
    await slider.press('End');
    await expect(slider).toHaveValue('1440');
    expect(await study.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
    await slider.press('Home');
    await expect.poll(columns).toBe(1);
    await study.getByRole('button',{name:'Close layout'}).click();
    await expect(launch).toBeFocused();
  });

  test(`Founders Helm dial at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:820});
    await openWithDoor(page,'a');
    const launch = page.getByRole('button',{name:'Explore 10 tools'});
    await launch.click();
    const study = page.getByRole('dialog',{name:'Founders Helm'});
    const buttons = study.getByRole('group').getByRole('button');
    await expect(buttons).toHaveCount(10);
    for (const button of await buttons.all()) {
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed','true');
      await expect(study.locator('h3')).toHaveText(await button.getAttribute('title') ?? '');
    }
    await study.getByRole('button',{name:'Next tool'}).click();
    await expect(study.locator('h3')).toHaveText('CRM & Contacts');
    await study.getByRole('button',{name:'Previous tool'}).click();
    await expect(study.locator('h3')).toHaveText('Feedback & Command Center');
    await expect(study.getByRole('link')).toHaveAttribute('href','https://foundershelm.com');
    expect(await study.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(launch).toBeFocused();
  });

  test(`MVP sprint comparison and product tour at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height:820});
    await openWithDoor(page, 'a');
    const launch = page.getByRole('button', {name:'See the sprint'});
    await launch.click();
    const study = page.getByRole('dialog', {name:'UnderFire AI'});
    const divider = study.getByRole('slider');
    await divider.press('Home');
    await expect(divider).toHaveAttribute('aria-valuetext','0% wireframe, 100% landing page');
    await divider.press('End');
    await expect(study.locator('img')).toHaveCSS('clip-path', /100%/);
    await study.getByRole('button', {name:/Product tour/}).click();
    await expect(study.locator('video')).toHaveAttribute('src','/media/products/underfire-ai.mp4');
    await expect(study.getByRole('link')).toHaveAttribute('href','https://underfireai.com');
    await study.getByRole('button', {name:/Compare designs/}).click();
    await expect(divider).toHaveValue('100');
    await study.getByRole('button', {name:'Close sprint'}).click();
    await expect(launch).toBeFocused();
    await expect(study).toBeHidden();
  });

  test(`opening inspector separates and restores the live artwork at ${width}px`, async ({ page }) => {
    await page.setViewportSize({width, height: 820});
    await openWithDoor(page, 'a');
    const launch = page.getByRole('button', {name:'Explore layers'});
    await launch.click();
    const dialog = page.getByRole('dialog', {name:'Inside the opening'});
    const separation = dialog.getByRole('slider', {name:'Separate layers'});
    await separation.press('End');
    await expect(dialog.locator('.source-print')).not.toHaveCSS('transform','matrix(1, 0, 0, 1, 0, 0)');
    await dialog.getByRole('slider', {name:'Headline transition'}).press('End');
    await expect(dialog.locator('.source-phrase').last()).toHaveCSS('opacity','1');
    await dialog.getByRole('button', {name:'Orbit'}).click();
    await expect(dialog.locator('.source-orbit')).toBeHidden();
    await dialog.getByRole('button', {name:'Reset opening'}).click();
    await expect(separation).toHaveValue('0');
    await expect(dialog.locator('.source-orbit')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(launch).toBeFocused();
  });
}

test('door b does not show the service chapters', async ({ page }) => {
  await openWithDoor(page, 'b');
  await expect(page.locator('[data-chapter="mvp-sprints"]')).toHaveCount(0);
});

test('no service price appears anywhere on the page', async ({ page }) => {
  await openWithDoor(page, 'a');
  await expect(page.locator('[data-chapter="technical-audits"]')).toBeVisible();
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\$\s?\d/);
});

test('the audit chapter checks its lines as the visitor scrolls', async ({ page }) => {
  await openWithDoor(page, 'a');
  // The field and its scroll engine start after the first paint; scroll once they are running.
  await expect(page.locator('canvas[data-field="webgl"]')).toHaveAttribute('data-ready', 'true');
  const audit = page.locator('[data-chapter="technical-audits"]');
  const top = await audit.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const span = await audit.evaluate((el) => el.getBoundingClientRect().height - window.innerHeight);
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(top));
  await expect(audit.locator('[data-checked]')).toHaveCount(0);
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(top + span * 0.5));
  await expect.poll(() => audit.locator('[data-checked]').count()).toBeGreaterThan(5);
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(top + span));
  await expect(audit.locator('[data-checked]')).toHaveCount(23);
});

test('with reduced motion the audit chapter shows its code without the checking', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openWithDoor(page, 'a');
  const audit = page.locator('[data-chapter="technical-audits"]');
  await expect(audit.locator('[data-audit-line]')).toHaveCount(23);
  await expect(audit.locator('[data-checked]')).toHaveCount(0);
});

test('a chapter with a screen carries its code onto that screen as the visitor scrolls (C’s stack, Living Source Phase 4)', async ({ page }) => {
  await openWithDoor(page, 'a');
  await expect(page.locator('canvas[data-field="webgl"]')).toHaveAttribute('data-ready', 'true');
  const mvp = page.locator('[data-chapter="mvp-sprints"]');
  await expect(mvp.getByRole('img', { name: /UnderFire AI landing page/ })).toBeAttached();
  const source = mvp.locator('[data-plane="source"]');
  const flight = mvp.locator('[data-plane="flight"]');
  const result = mvp.locator('[data-plane="result"]');
  const top = await mvp.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const span = await mvp.evaluate((el) => el.getBoundingClientRect().height - window.innerHeight);

  await page.evaluate((y) => window.scrollTo(0, y), Math.round(top));
  await expect(source).toHaveCSS('opacity', '1');
  await expect(flight).toHaveCSS('opacity', '0');

  // Mid-flight the source has let its characters go; they are on their way across the middle plane.
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(top + span * 0.5));
  await expect(source).toHaveCSS('opacity', '0');
  await expect(flight).toHaveCSS('opacity', '1');
  const travel = Number(await flight.evaluate((el) => el.style.getPropertyValue('--t')));
  expect(travel).toBeGreaterThan(0.3);
  expect(travel).toBeLessThan(1);

  await page.evaluate((y) => window.scrollTo(0, y), Math.round(top + span));
  await expect(result).toHaveCSS('opacity', '1');
  await expect(flight).toHaveCSS('opacity', '0');
});

test('how I work commits its three rules one at a time as the visitor scrolls', async ({ page }) => {
  await openWithDoor(page, 'a');
  const chapter = page.locator('[data-chapter="how-i-work"]');
  await expect(chapter).toBeAttached();
  /** @param {number} f */
  const scrollTo = (f) =>
    chapter.evaluate((el, f) => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top + (el.getBoundingClientRect().height - window.innerHeight) * f);
    }, f);
  const shipped = () => chapter.locator('[data-shipped="true"]').count();
  await scrollTo(0);
  await expect.poll(shipped).toBe(0);
  await scrollTo(0.45);
  await expect.poll(shipped).toBe(1);
  await scrollTo(1);
  await expect.poll(shipped).toBe(3);
  await expect(chapter.getByRole('heading', { level: 3, name: 'Acquisition-ready from day one' })).toBeVisible();
});

test('with reduced motion how I work shows all three rules shipped', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openWithDoor(page, 'a');
  await expect(page.locator('[data-chapter="how-i-work"] [data-shipped="true"]')).toHaveCount(3);
});
