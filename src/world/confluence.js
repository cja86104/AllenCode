// @ts-check
import ribs from '../../tools/blender/confluence.json';
import { roadAt } from './roadPath.js';

/** Sweep diamond profiles along the Blender curves in the shared road's -Z frame.
 * @param {ReturnType<typeof import('./roadLayout.js').layoutRoad>} layout */
export function canopy(layout) {
  if (!layout.other.length) return [];
  const {point:[x,z],height} = roadAt(layout, layout.junction);
  return ribs.map(({radius,points}, index) => {
    const data = [];
    const rings = points.map(([u,h,v],i) => {
      const a = points[Math.max(i-1,0)], b = points[Math.min(i+1,points.length-1)];
      const dx = b[0]-a[0], dy = b[1]-a[1];
      const r = radius / Math.hypot(dx,dy);
      return [[dy*r,-dx*r,0],[0,0,-radius],[-dy*r,dx*r,0],[0,0,radius]]
        .map(([du,dh,dv]) => [x+u+du,height+h+dh,z+v+dv]);
    });
    for (let i=1; i<rings.length; i++) {
      for (let j=0; j<4; j++) {
        for (const [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
          const k = i-1+t;
          data.push(...rings[k][(j+s)%4], s, k/(rings.length-1), j, index%3, index<3 ? -5 : -6);
        }
      }
    }
    return {x,z,data};
  });
}
