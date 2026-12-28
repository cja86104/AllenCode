// @ts-check
import { expect, it } from 'vitest';
import { beacon } from '../src/world/beacon.js';
import { routeFor } from '../src/world/route.js';

for (const door of /** @type {const} */ (['a','b'])) {
  it(`keeps the beacon beyond the final sketch on road ${door}`, () => {
    const road = routeFor(door).road;
    if (!road) throw new Error('Missing road');
    const {layout} = road;
    const sketch = layout.landmarks.find(l => l.kind === 'sketch');
    if (!sketch) throw new Error('Missing sketch');
    const [{data,x,z}] = beacon(layout);
    expect(data.every(Number.isFinite)).toBe(true);
    expect(data.length/24).toBe(3*64*8+20);
    expect(x).toBeCloseTo(layout.path[layout.path.length-1][0]);
    expect(z).toBeCloseTo(sketch.center[2]-16);
    let lowest = Infinity, nearest = -Infinity;
    for (let i=0; i<data.length; i+=8) {
      lowest = Math.min(lowest,data[i+1]);
      nearest = Math.max(nearest,data[i+2]);
    }
    expect(lowest).toBeGreaterThan(2);
    expect(nearest).toBeLessThan(sketch.center[2]-10);
    expect(beacon({...layout,other:[]})).toEqual([]);
  });
}
