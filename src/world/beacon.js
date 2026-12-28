// @ts-check
import model from '../../tools/blender/beacon.json';
import { roadAt } from './roadPath.js';

/** The last road is straight down -Z. Keep the sculpture beyond the sketch and above the mist.
 * @param {ReturnType<typeof import('./roadLayout.js').layoutRoad>} layout */
export function beacon(layout) {
  if (!layout.other.length || !layout.landmarks.some(l => l.kind === 'sketch')) return [];
  const {point:[x,z]} = roadAt(layout,layout.along[layout.along.length-1]+16);
  const center = [x,6.4,z];
  const data = [];
  // Reconstruct Blender's unit circles in their exported bases, with a diamond cross section.
  for (const [id,{axes:[a,b,c],width,origin}] of model.loops.entries()) {
    const segments = 64;
    for (let i=0; i<segments; i++) {
      for (let j=0; j<4; j++) {
        for (const [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
          const u = (i+s)/segments, angle = u*Math.PI*2, v = (j+t)*Math.PI/2;
          for (let k=0; k<3; k++) {
            const radial = a[k]*Math.cos(angle)+b[k]*Math.sin(angle);
            data.push(center[k]+origin[k]+radial*(1+width*Math.cos(v))+c[k]*width*Math.sin(v));
          }
          data.push(u,j,id,0,-7);
        }
      }
    }
  }
  for (const [face,indices] of model.faces.entries()) {
    for (const index of indices) {
      const [u,h,v] = model.points[index];
      data.push(x+u,center[1]+h,z+v,face/20,0,0,1,-8);
    }
  }
  return [{x,z,data}];
}
