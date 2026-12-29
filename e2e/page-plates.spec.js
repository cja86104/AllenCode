// @ts-check
import {expect,test} from './plain.js';
import {products} from '../src/data/products.js';

for (const width of [390,1360]) {
  test('Studio engraving blend and Back at '+width+'px',async ({page})=>{
    await page.setViewportSize({width,height:820});
    if (width===390) await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/about');
    const active = page.locator('[data-page-plate]');
    await expect(active).toHaveCSS('opacity','0.5');
    const print = page.locator('.studio-plate:has(use[href$="#workshop-print"])');
    await print.evaluate(el=>{
      el.setAttribute('data-original','true');
      document.addEventListener('animationstart',event=>{
        if (event.animationName==='studio-cut') document.documentElement.dataset.cut='yes';
      });
    });
    if (width===390) await page.getByRole('button',{name:'Toggle menu'}).click();
    await page.locator('header nav a[href="/contact"]:visible').first().click();
    await expect(active).toHaveAttribute('data-page-plate','workshop-letter');
    await expect(active).toHaveCSS('opacity','0.5');
    await expect(print).toHaveCSS('opacity','0');
    if (width===390) {
      await expect(page.locator('html')).not.toHaveAttribute('data-cut','yes');
    } else {
      await expect(page.locator('html')).toHaveAttribute('data-cut','yes');
    }
    await page.goBack();
    await expect(active).toHaveAttribute('data-page-plate','workshop-print');
    await expect(active).toHaveAttribute('data-original','true');
    await expect(active).toHaveCSS('opacity','0.5');
  });

  test('Studio direct links and contact focus at '+width+'px',async ({page})=>{
    await page.setViewportSize({width,height:820});
    if (width===390) await page.emulateMedia({reducedMotion:'reduce'});
    const plate = page.locator('[data-page-plate]');
    for (const [path,id] of [
      ['/services','service-immersive'],['/templates','template-hearth'],
      ['/about','workshop-print'],['/products','workshop-plan'],
      ...products.map(({slug})=>['/products/'+slug,'product-'+slug]),
      ['/contact?template=hearth','workshop-letter'],
    ]) {
      await page.goto(path);
      await expect(plate).toHaveAttribute('data-page-plate',id);
      await expect(plate).toHaveCSS('opacity','0.5');
      await expect.poll(()=>plate.locator('use').evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThan(0);
    }
    const message = page.locator('main form textarea');
    await message.focus();
    await expect(plate).toHaveCSS('opacity','0.23');
    await message.blur();
    await expect(plate).toHaveCSS('opacity','0.5');
  });
}
