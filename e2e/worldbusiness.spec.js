// @ts-check
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { canvas, inChapter, near, open, restRect, scrollTo, spanOf, takeBusiness } from './world.js';

// The home road presents details on demand, directly at each Blender facade.

// The services first, Immersive Web Experiences leading (2026-11-27), then "our work/" and the
// products (Chris, 2026-11-16).
const ROAD = [
  'immersive-web-experiences',
  'mvp-sprints',
  'custom-saas-builds',
  'custom-web-development',
  'ui-ux-design',
  'ai-integration',
  'technical-audits',
  'my-teachers-toolbox',
  'underfire-ai',
  'founders-helm',
  'crew-advisors',
  'how-i-work',
];
const PRODUCTS = ['my-teachers-toolbox', 'underfire-ai', 'founders-helm'];
const SERVICES = ['immersive-web-experiences', 'mvp-sprints', 'custom-saas-builds', 'custom-web-development', 'ui-ux-design', 'ai-integration'];

test.describe('the world starts as today does (Code World R4)', () => {
  test('the bridge opens without editor text, a cursor or a gate flight', async ({ page }) => {
    await open(page);
    const gate = await spanOf(page, '[data-world-segment="gate"]');
    const journey = await spanOf(page, '[data-world-journey]');
    for (const y of [0, gate.to * 0.25, gate.to * 0.75, gate.to, journey.from + 50]) {
      await scrollTo(page, y);
      await expect(page.locator('[data-chapter="gate"] :is([data-editor-frame],[data-editor-code],.gate-cursor)')).toHaveCount(0);
      await expect(canvas(page)).not.toHaveAttribute('data-flight', /^gate:/);
      if (y === gate.to) await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('opacity', '1');
    }
  });

  test('taking business/ lays today’s chapters along the road, services first', async ({ page }) => {
    await open(page);
    await takeBusiness(page);
    const ids = await page.locator('[data-world-stop]').evaluateAll((els) => els.map((el) => /** @type {HTMLElement} */ (el).dataset.worldStop));
    // Then where the roads meet (W4).
    expect(ids).toEqual([...ROAD, 'workshop', 'your-idea']);
  });
});

test.describe('business buildings', () => {
  /** @param {import('@playwright/test').Page} page @param {string} id @param {string} href */
  async function checkDetails(page,id,href) {
    await inChapter(page,id,.5);
    const section = page.locator('[data-building="'+id+'"]');
    const trigger = section.locator('button[data-world-target]');
    const panel = section.locator('dialog');
    await expect(canvas(page)).toHaveAttribute('data-section','rest:'+id);
    await expect(canvas(page)).not.toHaveAttribute('data-flight',/.+/);
    await expect(section.locator('video, img, pre, [data-editor-code]')).toHaveCount(0);
    await expect(panel).toBeHidden();
    await expect(trigger).toBeVisible();
    const box = await trigger.boundingBox();
    if (!box) throw Error('missing building target');
    expect(near(box,await restRect(page))).toBe(true);
    await trigger.click();
    await expect(panel).toBeVisible();
    await expect(page.locator('[data-cursor-dot]')).toHaveCSS('visibility','hidden');
    await expect(panel.locator('article')).toHaveCSS('cursor',/url.*6 6, auto/);
    await expect(panel.locator('.building-close')).toHaveCSS('cursor',/url.*12 12, pointer/);
    await expect(panel.locator('a[href="'+href+'"]')).toHaveCSS('cursor',/url.*12 12, pointer/);
    await expect(panel.locator('a[href="'+href+'"]')).toBeVisible();
    if (id==='ai-integration') {
      await expect(panel).toContainText('AI Integration & OpenRouter Routing');
      await expect(panel.locator('li')).toHaveCount(4);
      await expect(panel).toContainText(/Timeline: 1.3 weeks/);
    }
    await panel.getByRole('button',{name:'Close details'}).click();
    await expect(panel).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(page.locator('[data-cursor-dot]')).toHaveCSS('visibility','visible');
  }
  test('each product opens its own details and product route', async ({page})=>{
    test.setTimeout(90000);
    await open(page);
    await takeBusiness(page);
    for(const id of PRODUCTS) await checkDetails(page,id,'/products/'+id);
  });

  test('every service opens its real scope and services link',async ({page})=>{
    test.setTimeout(90000);
    await open(page);
    await takeBusiness(page);
    const welcome = page.locator('[data-template-welcome="a"]');
    await welcome.scrollIntoViewIfNeeded();
    await expect(welcome.getByRole('heading')).toBeInViewport();
    await expect(welcome).toContainText('my services and products');
    await expect(welcome.getByRole('link')).toHaveAttribute('href','mailto:chris@allencodeco.com');
    for(const id of SERVICES) await checkDetails(page,id,'/services');
    await expect(welcome).not.toBeInViewport();
  });

  test('Crew Advisors opens from its building without an editor',async ({page})=>{
    await open(page);
    await takeBusiness(page);
    await checkDetails(page,'crew-advisors','/products/crew-advisors');
  });

  test('the audit opens on demand and How I work still ships commits',async ({page})=>{
    test.setTimeout(60000);
    await open(page);
    await takeBusiness(page);
    await checkDetails(page,'technical-audits','/services');
    const shipped = () => page.locator('[data-world-stop="how-i-work"] [data-shipped="true"]').count();
    await inChapter(page, 'how-i-work', 0.05);
    const before = await shipped();
    await inChapter(page, 'how-i-work', 0.95);
    expect(await shipped()).toBeGreaterThan(before);
  });

  test('moving between buildings leaves no screens behind',async ({page})=>{
    await open(page);
    await takeBusiness(page);
    for(const id of ['my-teachers-toolbox','underfire-ai','my-teachers-toolbox']){
      await inChapter(page,id,.5);
      await expect(page.locator('[data-arrived]')).toHaveCount(1);
      await expect(page.locator('[data-building="'+id+'"] [data-arrived]')).toBeVisible();
      await expect(page.locator('[data-building] :is(video,img,pre)')).toHaveCount(0);
    }
  });

  test('returning at Founders Helm opens its details directly',async ({page})=>{
    await page.addInitScript(()=>window.sessionStorage.setItem('allencode:door','a'));
    await open(page);
    await checkDetails(page,'founders-helm','/products/founders-helm');
  });

  test('turning the phone keeps the title on its landmark',async ({page})=>{
    await open(page);
    await takeBusiness(page);
    await inChapter(page, 'underfire-ai', 0.97);
    await page.setViewportSize({ width: 393, height: 852 });
    await page.waitForTimeout(600);
    await inChapter(page, 'underfire-ai', 0.97);
    const target = page.locator('[data-world-stop="underfire-ai"] [data-world-target]');
    await expect
      .poll(async () => {
        const box = await target.boundingBox();
        return box ? near(box, await restRect(page)) : false;
      })
      .toBe(true);
  });

  test('switching to family in the nav mid-road leaves the business road behind for the family road', async ({ page }) => {
    await open(page);
    await takeBusiness(page);
    await inChapter(page, 'underfire-ai', 0.5);
    await page.getByRole('group', { name: 'Show the site for' }).first().getByRole('button', { name: 'Templates/Custom' }).click();
    // The family road has its own stops since W3; none of the business road's is left.
    await expect(page.locator('[data-world-stop="underfire-ai"]')).toHaveCount(0);
    await expect(page.locator('[data-world-stop="hearth"]')).toBeAttached();
    await expect(canvas(page)).toHaveAttribute('data-road', 'b');
    await expect(canvas(page)).not.toHaveAttribute('data-flight', /^underfire-ai:/);
  });

  test('the building and road stay free of the reading scrim',async ({page})=>{
    await open(page);
    await takeBusiness(page);
    const scrim = page.locator('[data-world-scrim]');
    await inChapter(page, 'underfire-ai', 0.5);
    await expect(scrim).toHaveCSS('opacity','0');
    const rest = await spanOf(page, '[data-world-stop="founders-helm"]');
    await scrollTo(page, rest.from - 400);
    await expect(canvas(page)).toHaveAttribute('data-section', 'road');
    await expect(scrim).toHaveCSS('opacity', '0');
  });
});

test('reduced motion with the switch: today’s page, no world', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => window.sessionStorage.setItem('allencode:door', 'a'));
  await page.goto('/?world=1');
  await expect(page.locator('[data-chapter="mvp-sprints"]')).toBeAttached();
  await expect(page.locator('[data-product="underfire-ai"]')).toBeAttached();
  await expect(page.locator('canvas[data-world]')).toHaveCount(0);
  await expect(page.locator('[data-world-stop]')).toHaveCount(0);
});

test('no accessibility violations at the gate, at a product chapter and at How I work', async ({ page }) => {
  test.setTimeout(60000);
  await open(page);
  const check = async () => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  };
  await check();
  await takeBusiness(page);
  await inChapter(page, 'underfire-ai', 0.97);
  await check();
  await inChapter(page, 'how-i-work', 0.5);
  await check();
});
