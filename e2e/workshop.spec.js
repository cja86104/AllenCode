// @ts-check
import {expect,test} from './plain.js';
import {openWithDoor} from './door.js';

for (const door of /** @type {const} */ (['a','b'])) {
  for (const width of [390,1360]) {
    test('Workshop backgrounds and idea handoff on '+door+' at '+width+'px',async ({page})=>{
      await page.setViewportSize({width,height:820});
      if (width===390) await page.emulateMedia({reducedMotion:'reduce'});
      await openWithDoor(page,door);
      const active = page.locator('.studio-plate[data-active=true]');
      const message = 'A photo gallery with a booking calendar';
      for (const slug of [...(door==='a'?['how-i-work']:[]),'builder','idea','brief','idea']) {
        const chapter = page.locator('[data-chapter="'+slug+'"]');
        await chapter.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        if (slug==='how-i-work') {
          await expect(page.locator('.studio-metal')).toHaveAttribute('data-inlays','true');
          continue;
        }
        await expect(active).toHaveAttribute('data-plate',slug);
        await expect.poll(()=>active.locator('use').evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThan(0);
        if (slug==='idea' && !page.url().includes('idea=')) {
          await chapter.locator('textarea').fill(message);
          await chapter.getByRole('button',{name:'Sketch it'}).click();
          await expect(page.locator('[data-sketch-blocks]')).toContainText('Photo gallery');
        }
        if (slug==='brief') {
          await expect(chapter.locator('textarea')).toHaveValue(message);
          await chapter.locator('textarea').focus();
          await expect(active).toHaveCSS('opacity','0.4');
        }
      }
    });
  }
}
