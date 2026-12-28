// @ts-check
import models from '../../tools/blender/places.json';

/** @typedef {ReturnType<typeof import('./roadLayout.js').layoutRoad>} Layout */
const faces = [[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3],[0,2,3,1],[4,5,7,6]];
/** @type {Record<string,number>} */
const sites = {hearth:3, evergreen:4, keepsake:3, vow:5, gather:4, folio:5, 'copper-thistle':3, workshop:6, 'your-idea':7};

// RGB444 keeps the accent in one existing vertex slot. Build uses that slot for floor height.
/** @type {Record<string,number>} */
const accents = {
  'immersive-web-experiences':0x6cf, 'mvp-sprints':0xfb5, 'custom-saas-builds':0x5ed,
  'custom-web-development':0x89f, 'ui-ux-design':0xf9b, 'ai-integration':0xb9f,
  'technical-audits':0x9df, 'my-teachers-toolbox':0xff9, 'underfire-ai':0xf63,
  'founders-helm':0x5af, 'crew-advisors':0x8ec, workshop:0xfa4,
  hearth:0xf94, evergreen:0x7e9, keepsake:0xfba, vow:0xfed,
  gather:0xfd6, folio:0xcaf, 'copper-thistle':0xe85,
};

/** Aim at the windows instead of the old screen plane at the foot of the steps.
 * @param {Layout} layout @param {Layout['landmarks'][number]} landmark */
export function facade(layout,landmark) {
  const index = layout.landmarks.indexOf(landmark);
  const [x,,z] = landmark.center;
  const [fx,,fz] = landmark.facing;
  const [rx,rz] = layout.spurs[index].path[0];
  const kind = sites[landmark.stopId] ?? index%3;
  const side = Math.sign((x-rx)*fz-(z-rz)*fx);
  const offset = side*(kind < 3 ? 1.12 : .9);
  const center = /** @type {[number,number,number]} */ ([x+offset*fz,kind < 3 ? 3.24 : 1.98,z-offset*fx]);
  return {...landmark,center,width:6.4,height:4};
}

/** Orient each Blender collection relative to the path, with the front steps facing the approach.
 * @param {Layout} layout @param {boolean} [compact] */
export function places(layout,compact=false) {
  return layout.landmarks.map(({center:[x,,z],facing:[fx,,fz],stopId},index) => {
    const [rx,rz] = layout.spurs[index].path[0];
    const side = Math.sign((x-rx)*fz-(z-rz)*fx);
    const kind = sites[stopId] ?? index%3;
    const data = [];
    for (const m of models[kind]) {
      const vertices = [];
      for (let k=0;k<8;k++) {
        const a = k&1 ? 1 : -1, b = k&2 ? 1 : -1, c = k&4 ? 1 : -1;
        const u = side*(m[1]*a+m[2]*b+m[3]*c+m[4]);
        const d = m[5]*a+m[6]*b+m[7]*c+m[8];
        const h = m[9]*a+m[10]*b+m[11]*c+m[12];
        vertices.push([x+u*fz-d*fx,h,z-u*fx-d*fz]);
      }
      for (const [face,[a,b,c,d]] of faces.entries()) {
        for (const k of side>0 ? [a,b,c,a,c,d] : [a,c,b,a,d,c]) {
          data.push(...vertices[k],face,m[0],kind,kind===7 ? m[12] : accents[stopId],-9);
        }
      }
    }
    // Ground footprint in front of the facade. Local coordinates are in world units.
    if (kind !== 7) {
      const heading = Math.atan2(fx,fz);
      for (const [u,d] of [[-8,0],[-8,11],[8,11],[-8,0],[8,11],[8,0]]) {
        data.push(x+u*fz+d*fx,.012,z-u*fx+d*fz,u,d,heading,accents[stopId],-8.75);
      }
    }
    // Keep the interactive build clear. Each pair of triangles shares one drift phase.
    if (kind !== 7) {
      const ember = ['hearth','underfire-ai','workshop','copper-thistle'].includes(stopId);
      const falling = ['vow','keepsake','folio'].includes(stopId);
      const mode = ember ? 1 : falling ? -1 : 0;
      for (let i=0;i<(compact ? 9 : 18);i++) {
        const angle = i*2.399963+index;
        const u = Math.cos(angle)*(2.7+.35*(i%4));
        const d = 2.45+Math.sin(angle)*1.25;
        const phase = (i*.618034+index*.37)%1;
        for (const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]) {
          data.push(x+u*fz+d*fx,phase,z-u*fx+d*fz,a,b,mode,accents[stopId],-9.5);
        }
      }
    }
    return {x,z,data};
  });
}

/** Scatter the original excerpt and landed colours through the volume of each building.
 * @param {Layout} layout @param {ReturnType<typeof import('./shapes.js').buildRoadWorld>} parts */
export function placeInk(layout,parts) {
  for (const {name,shape} of parts) {
    if (!name.startsWith('landmark:') && !name.startsWith('landed:')) continue;
    const l = layout.landmarks.find(p=>p.stopId===name.split(':')[1]);
    if (!l) continue;
    const [x,,z] = l.center;
    const [fx,,fz] = l.facing;
    for (let i=0; i<shape.glyphs.length; i++) {
      const theta = i*2.399963;
      const u = 1.85*Math.cos(theta);
      const d = 2.3*Math.sin(theta);
      shape.positions.set([x+u*fz+d*fx,.2+4.6*((i*137)%997)/997,z-u*fx+d*fz],i*3);
      shape.colors[4*i+3] *= .26;
    }
  }
  return parts;
}
