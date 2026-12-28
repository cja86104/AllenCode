// @ts-check
import { expect, it } from 'vitest';
import { weatherAt } from '../src/world/terrain.js';

it('shares a bounded storm pulse across the business landscape and dims it during reading', () => {
  const peaks = [];
  for (let ms = 0; ms < 180000; ms += 20) {
    const [light, direction, warm] = weatherAt(ms, false, false);
    if (light > .7 && ms - (peaks.at(-1) ?? -10000) > 1000) peaks.push(ms);
    if (light < 0 || light > 1 || Math.abs(direction) > .36 || warm !== 0) throw Error('Invalid storm state');
    if (weatherAt(ms,true,false)[0] !== 0) throw Error('Unexpected lightning on the family route');
  }
  expect(peaks.length).toBeGreaterThan(8);
  for (const [i,ms] of peaks.entries()) {
    if (i) expect(ms-peaks[i-1]).toBeGreaterThan(10000);
    expect(weatherAt(ms,false,true)[0]).toBeLessThan(.25);
    expect(weatherAt(ms+3000,false,false)[0]).toBeLessThan(.001);
  }
  expect(weatherAt(0,true,false)[2]).toBe(1);
});
