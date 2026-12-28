// @ts-check
import models from '../../tools/blender/grove.json';
import { roadAt } from './roadPath.js';

const trees = [models.Fir, models.Aspen, models.Oak];

/** Plant staggered groups between landmarks. Sample the same hills and spurs as the ground mesh.
 * @param {ReturnType<typeof import('./roadLayout.js').layoutRoad>} layout
 * @param {boolean} compact
 * @param {(x:number,z:number)=>{height:number,offRoad:number}} sample */
export function grove(layout, compact, sample) {
  /** @type {{ x:number, z:number, data:number[] }[]} */
  const sites = [];
  for (let i = 1; i < layout.along.length && layout.along[i] < layout.junction; i++) {
    const start = layout.along[i-1], length = layout.along[i] - start;
    for (const side of [-1, 1]) {
      for (let j = 0; j < (compact ? 5 : 8); j++) {
        const seed = 16*i + (side > 0 ? 8 : 0) + j;
        const t = .18 + (j % 5)*.15 + .04*side + (j >= 5 ? .13 : 0);
        const { point, heading: [dx,dz] } = roadAt(layout, start + length*t);
        const offset = side * (compact ? 5.35 + (seed % 4)*.19 : 7.5 + (seed*7 % 5)*.55 + (j >= 5 ? 6 : 0));
        const x = point[0] - dz*offset, z = point[1] + dx*offset;
        const { height, offRoad } = sample(x,z);
        if (offRoad < 3.6 || sites.some(s => Math.hypot(s.x-x,s.z-z) < 3.5)) continue;
        const scale = (.86 + (seed*13 % 17)*.045) * (compact ? .96 : 1);
        const c = Math.cos(seed), s = Math.sin(seed);
        const data = [];
        // Share the skyline buffer. Negative seeds below the gateway range identify trees.
        for (const [part, mesh] of trees[seed % 3].entries()) {
          for (const k of mesh.indices) {
            const [a,b,d] = mesh.points[k];
            const u = (a*c-d*s)*scale, v = (a*s+d*c)*scale;
            data.push(x+u, height-.38+b*scale, z+v, u, b*scale, v, part, -10-seed);
          }
        }
        sites.push({ x,z,data });
      }
    }
  }
  return sites;
}
