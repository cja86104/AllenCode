// @ts-check
import { expect, it } from 'vitest';
import { districts, readingCityChapter } from '../src/world/city.js';
import { routeFor } from '../src/world/route.js';
import { groundRoads, groundAt } from '../src/world/ground.js';

for (const compact of [false, true]) {
  it(`keeps the ${compact ? 'phone' : 'desktop'} skyline clear of roads, spurs and the meeting`, () => {
    const road = routeFor('a').road;
    if (!road) throw new Error('Missing business road');
    const { layout } = road;
    const roads = groundRoads(layout);
    const buildings = districts(layout, compact);
    expect(buildings).toHaveLength((layout.along.filter(d => d < layout.junction).length - 1) * 6);
    let clearance = Infinity;
    for (const { data } of buildings) {
      expect(data.length % 24).toBe(0);
      expect(data.every(Number.isFinite)).toBe(true);
      const seen = new Set();
      for (let i = 0; i < data.length; i += 8) {
        const x = data[i], z = data[i+2];
        const key = [x,z].join();
        if (seen.has(key)) continue;
        seen.add(key);
        clearance = Math.min(clearance, groundAt(roads, x, z).offRoad);
      }
    }
    expect(clearance).toBeGreaterThan(1);
  });
}

it('dims the skyline as chapter text enters and leaves the viewport', () => {
  const sections = [{ kind: 'rest', from: 1000.4, to: 1700.6 }];
  expect(readingCityChapter(sections, 1000, 700)).toBe(true);
  expect(readingCityChapter(sections, 2000, 700)).toBe(true);
  expect(readingCityChapter(sections, 2600, 700)).toBe(false);
});
