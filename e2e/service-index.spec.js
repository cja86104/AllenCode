// @ts-check
import {test,expect} from './plain.js';
import {services} from '../src/data/services.js';

for (const width of [390,1360]) {
  test('Studio service index and brief at '+width+'px',async ({page})=>{
    await page.setViewportSize({width,height:820});
    if (width===390) await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/services');
    await expect(page.locator('head link[rel="stylesheet"][href*="Services-"]')).toHaveCount(1);
    for (const service of services) {
      const row = page.locator('#'+service.slug);
      await expect(row.getByRole('link')).toHaveAttribute('href','/contact?service='+service.slug);
    }
    const nav = page.getByRole('navigation',{name:'Service index'});
    const picker = page.getByRole('combobox',{name:'Jump to a service'});
    const slug = width===390?'ui-ux-design':'ai-integration';
    if (width===390) await picker.selectOption(slug);
    else await nav.locator('[href="#'+slug+'"]').click();
    const row = page.locator('#'+slug);
    await expect(row).toBeFocused();
    await expect.poll(()=>row.evaluate(el=>Math.abs(el.getBoundingClientRect().top-parseFloat(getComputedStyle(el).scrollMarginTop)))).toBeLessThan(4);
    if (width===390) await expect(picker).toHaveValue(slug);
    else await expect(nav.locator('[aria-current]')).toHaveAttribute('href','#'+slug);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await row.getByRole('link').click();
    await expect(page.locator('main select')).toHaveValue(width===390?'Something else':'AI Integration');
    await expect(page.locator('main textarea')).toHaveValue(width===390?/UI \/ UX Design/:/OpenRouter Routing/);
  });
}
