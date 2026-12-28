// @ts-check
import { emptyShape, inkOf, PALE } from '../../src/world/shapes.js';
import ambient from '../../src/content/excerpts/ambient.js';
import points from './ridge.json';

/** Place a Blender ridge at the side of the opening road. */
export function ridgePart() {
  const chars = inkOf(ambient.code);
  const shape = emptyShape(points.length, 0.46);
  points.forEach(([x, y, z], i) => {
    shape.positions.set([18 + z, y, -24 - x], i * 3);
    shape.glyphs[i] = chars[i % chars.length].charCodeAt(0);
    const light = Math.min(1, 0.2 + y * 0.08);
    shape.colors.set(y > 6 ? [249 / 255, 115 / 255, 22 / 255, light] : [...PALE, light], i * 4);
  });
  return { name: 'terrain:divide', shape };
}
