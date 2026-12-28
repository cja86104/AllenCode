// @ts-check
import { expect, it } from 'vitest';
import { grove } from '../src/world/grove.js';
import { groundAt, groundRoads } from '../src/world/ground.js';
import { routeFor } from '../src/world/route.js';

for (const compact of [false,true]) {
  it(`roots the ${compact ? 'compact' : 'wide'} grove on the hills beyond the road and spurs`, () => {
    const road = routeFor('b').road;
    if (!road) throw new Error('Missing family road');
    const { layout } = road;
    const roads = groundRoads(layout);
    roads.terrain = compact ? 'compact' : 'wide';
    const sites = grove(layout, compact, (x,z) => groundAt(roads,x,z));
    expect(sites.length).toBeGreaterThan(30);
    const heights = [];
    for (const {x,z,data} of sites) {
      const {height,offRoad} = groundAt(roads,x,z);
      heights.push(height);
      expect(offRoad).toBeGreaterThanOrEqual(3.6);
      expect(data.every(Number.isFinite)).toBe(true);
      expect(data.length % 24).toBe(0);
      expect(data[1]).toBeCloseTo(height-.38);
      expect(data[7]).toBeLessThan(-9);
    }
    expect(Math.max(...heights)-Math.min(...heights)).toBeGreaterThan(2);
  });
}
