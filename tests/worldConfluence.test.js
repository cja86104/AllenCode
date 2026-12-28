// @ts-check
import { expect, it } from 'vitest';
import { canopy } from '../src/world/confluence.js';
import { routeFor } from '../src/world/route.js';
import { groundAt, groundRoads } from '../src/world/ground.js';

for (const door of /** @type {const} */ (['a','b'])) {
  it(`joins both halves above the road and clears the paths from ${door}`, () => {
    const road = routeFor(door).road;
    if (!road) throw new Error('Missing road');
    const ribs = canopy(road.layout);
    const roads = groundRoads(road.layout);
    expect(ribs).toHaveLength(6);
    for (const {data} of ribs) {
      expect(data.every(Number.isFinite)).toBe(true);
      expect(data.length % 24).toBe(0);
      let clearance = Infinity;
      for (let i=0; i<data.length; i+=8) {
        if (data[i+1] < 3) clearance = Math.min(clearance,groundAt(roads,data[i],data[i+2]).offRoad);
      }
      expect(clearance).toBeGreaterThan(1);
      expect(Number.isFinite(clearance)).toBe(true);
    }
    for (let i=0; i<3; i++) {
      const end = (/** @type {number[]} */ data) => data.slice(-8,-5);
      expect(end(ribs[i].data)).toEqual(end(ribs[i+3].data));
    }
  });
}
