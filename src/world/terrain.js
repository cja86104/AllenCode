// @ts-check
import span from '../../tools/blender/span.json';
import points from '../../tools/blender/ridge.json';

// Sample the Blender grid along the road and across its flanks. Mirror the
// ends so the two ranges join continuously even as a new window is built.
/** @param {number} x @param {number} z @param {number} distance */
export function relief(x, z, distance, compact = false) {
  // The deck stays on the trunk. Drop the ground below it between abutments.
  const gorge = Math.min(1, (16 - Math.abs(z + 22)) / 6, (8 - Math.abs(x)) / 4);
  const drop = gorge > 0 ? -5 * gorge : 0;
  if (compact) distance *= 2.1;
  if (distance <= 5 || distance >= 44) return drop;
  const far = distance >= 24;
  const along = z * 0.56 + x * 0.32 + (far ? 19 : 0);
  const u = Math.abs(((along % 64 + 64) % 64) - 32);
  const v = Math.max(0, (distance - (far ? 24 : 8)) * (far ? 0.4 : 0.5));
  const i = Math.min(31, Math.floor(u));
  const j = Math.min(7, Math.floor(v));
  const a = j * 33 + i;
  /** @param {number} k */
  const row = (k) => points[k][1] + (points[k + 1][1] - points[k][1]) * (u - i);
  const h = row(a) + (row(a + 33) - row(a)) * (v - j);
  const valley = Math.max(0, 1 - Math.abs(distance - 9) / 4);
  return drop + (1 + drop / 5) * (h * (far ? 1.75 : 1.08) - 3.4 * valley);
}

// Sample the editable Blender curves once. Shared endpoints occur only once per spline.
const crossing = span.flatMap(({ kind, points: path }) => {
  const samples = [];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    const steps = Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1], b[2]-a[2]) / 0.4);
    for (let j = 0; j < steps; j++) {
      samples.push({ kind, point: a.map((v, axis) => v + (b[axis] - v) * j / steps) });
    }
  }
  samples.push({ kind, point: path[path.length - 1] });
  return samples;
});
export const SPAN_COUNT = crossing.length;

/** @param {{positions: Float32Array, offRoad: Float32Array}} mesh
 * @param {string[]} chars @param {typeof import('./shapes.js').emptyShape} allocate */
export function ridgeGlyphs(mesh, chars, allocate) {
  const { positions, offRoad } = mesh;
  const indices = [];
  for (let i = 0; i < offRoad.length; i++) {
    if (offRoad[i] > 4 && offRoad[i] < 44 && positions[i * 3] % 8 !== 0 && positions[i * 3 + 1] > 2.5) indices.push(i);
  }
  // Clip against the same stationary mesh window as the terrain, preserving character order.
  const end = positions.length - 3;
  const visible = crossing.filter(({ point: [x, , z] }) =>
    x >= positions[0] && x <= positions[end] && z >= positions[2] && z <= positions[end + 2]);
  const shape = allocate(indices.length + visible.length, 0.66);
  const sizes = new Float32Array(shape.glyphs.length).fill(shape.size);
  visible.forEach(({ kind, point }, i) => {
    const n = indices.length + i;
    shape.positions.set(point, n * 3);
    const [x, y, z] = point;
    shape.glyphs[n] = chars[Math.abs(Math.round(17*x + 31*y + 53*z)) % chars.length].charCodeAt(0);
    sizes[n] = [0.46, 0.37, 0.23, 0.27][kind];
    shape.colors.set(kind === 1 || kind === 3 ? [249/255, 115/255, 22/255, 0.96] :
      [0.76, 0.85, 0.96, kind === 0 ? 0.92 : 0.58], n * 4);
  });
  indices.forEach((i, n) => {
    const x = positions[3*i], y = positions[3*i+1], z = positions[3*i+2];
    shape.positions.set([x, y + 0.06, z], n * 3);
    shape.glyphs[n] = chars[Math.abs(x * 37 + z * 73) % chars.length].charCodeAt(0);
    const light = Math.min(0.9, y * 0.105);
    shape.colors.set(y > 6 ? [249/255, 115/255, 22/255, light] : [0.57, 0.69, 0.8, light], n*4);
  });
  return { name: 'terrain:divide', spanCount: visible.length, shape: { ...shape, sizes } };
}

// One world-space light direction for the sky, ridge faces, foliage and glass.
export const MOON = 'normalize(vec3(-0.42, 0.28, -1.0))';

export const RIDGE_SHADER = `  float slope = smoothstep(4.0, 6.0, vOffRoad) * smoothstep(0.0, 5.0, vY) * fog * uShown;
  float crest = smoothstep(4.0, 8.0, vY);
  vec3 rock = mix(vec3(0.26,0.41,0.58), vec3(0.976,0.451,0.086), crest);
  float contours = 1.0 - smoothstep(0.0, max(fwidth(vY), 0.015), abs(fract(vY * 0.75) - 0.5));
  vec3 point = vec3(vXZ.x,vY,vXZ.y);
  vec3 normal = normalize(cross(dFdx(point),dFdy(point)));
  float silver = max(0.0,dot(normal,${MOON}));
  rock = mix(rock,vec3(.51,.75,.96),silver*.74);
  float ridge = slope * (0.085 + 0.21 * silver + 0.46 * line + 0.22 * contours);
  color += rock * ridge;`;

/** The span occupies the tail of the terrain buffer, even after a partial cut.
 * @param {Array<{name: string}>} parts @param {Array<{start: number, count: number}>} ranges */
export function spanRange(parts, ranges) {
  const i = parts.findIndex((p) => p.name === 'terrain:divide');
  const part = parts[i];
  if (!part || !('spanCount' in part) || typeof part.spanCount !== 'number' || !part.spanCount) return null;
  return { start: ranges[i].start + ranges[i].count - part.spanCount, count: part.spanCount };
}

/** Fractal value noise, for the mist's drift (shared by the ground's shader and the band's). */
export const MIST_NOISE = `float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 w = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), w.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), w.x), w.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i += 1) {
    v += a * vnoise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}
`;
export const MIST = Object.freeze({
  color: Object.freeze([0.5, 0.66, 0.8]),
  ground: 0.26,
  clearAbove: 3.8,
  band: 0.11,
  deep: 0.05,
  tint: 0.55,
  drift: Object.freeze([0.00005, 0.00002]),
});

/**
 * The mist's band along the horizon, behind the ground: from the camera's ray through each pixel, how
 * far the ground is along it (taken as flat) and so how deep in the fog, with the band itself just
 * above and below the horizon. The ground's own shader adds the mist on the ground: drifting, thickest
 * on the low ground and gone over the crests, clear just in front of the camera, fading out past the
 * fog's far edge.
 */
export const BAND_SHADERS = {
  vertex: `#version 300 es
out vec2 vNdc;
void main() {
  vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
  vNdc = corners[gl_VertexID];
  gl_Position = vec4(vNdc, 0.0, 1.0);
}
`,
  fragment: `#version 300 es
precision highp float;
in vec2 vNdc;
uniform vec3 uEye;
uniform vec3 uForward;
uniform vec3 uRight;
uniform vec3 uUp;
uniform float uTan;
uniform float uAspect;
uniform float uTime;
uniform float uShown;
uniform float uFogNear;
uniform float uFogFar;
out vec4 outColor;

${MIST_NOISE}void main() {
  vec3 dir = normalize(uForward + vNdc.x * uTan * uAspect * uRight + vNdc.y * uTan * uUp);
  float dist = dir.y < -0.0005 ? min(uEye.y / -dir.y, 400.0) : 400.0;
  float deep = smoothstep(uFogNear, uFogFar * 1.4, dist);
  float band = exp(-abs(dir.y) * 16.0);
  // A continuous projection avoids the angular seam straight ahead.
  vec2 cloud = vec2(dir.x * 3.0 + dir.z, dir.y * 18.0 + dir.z * 2.0);
  float moving = 0.55 + 0.45 * fbm(cloud + vec2(uTime * 0.00002,0.0));
  float a = (band * ${MIST.band.toFixed(3)} + deep * ${MIST.deep.toFixed(3)}) * moving * uShown;
  float sky = smoothstep(-.18,.08,dir.y)*uShown;
  float facing = max(0.,dot(dir,${MOON}));
  float halo = pow(facing,12.)*.22 + pow(facing,96.)*.34;
  float veil = sky * moving * (.11 + halo);
  vec3 dusk = mix(vec3(.15,.36,.59),vec3(.036,.085,.22),smoothstep(.03,.55,dir.y));
  vec3 skyLight = mix(dusk,vec3(.46,.69,.93),halo*1.45)*veil;
  outColor = vec4(vec3(${MIST.color.map((c) => c.toFixed(3)).join(', ')}) * a + skyLight, a+veil);
}
`,
};



/** @param {number} z */
export function restingBridge(z) {
  return z <= -2 && z >= -16;
}

/** Fade the last cables before the route controls appear. @param {number} z */
export function bridgeLight(z) {
  const t = Math.min(1, Math.max(0, z < -16 ? (-16-z)/7 : (z+2)/5));
  return 1 - (z < -16 ? 1 : 0.56) * t*t*(3-2*t);
}
