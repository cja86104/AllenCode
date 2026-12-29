// @ts-check
import span from '../../tools/blender/span.json';
import points from '../../tools/blender/ridge.json';

// Ease out of the bridge valley between the fork and the ends of both branches.
/** @param {number} z */
function beyondFork(z) {
  const t = Math.min(1, Math.max(0, (-z - 40) / 15));
  return t * t * (3 - 2 * t);
}

// Sample the Blender grid along the road and across its flanks. Mirror the
// ends so the two ranges join continuously even as a new window is built.
/** @param {number} x @param {number} z @param {number} distance */
export function relief(x, z, distance, compact = false) {
  // The deck stays on the trunk. Drop the ground below it between abutments.
  const gorge = Math.min(1, (16 - Math.abs(z + 22)) / 6, (8 - Math.abs(x)) / 4);
  const drop = gorge > 0 ? -5 * gorge : 0;
  // Keep the same 16-unit setback on every tier. Fit both ranges into the
  // remaining distance before the fog, without moving the bridge or its banks.
  const blend = beyondFork(z);
  const opening = compact ? distance * 2.1 : distance;
  distance = opening * (1 - blend) + (5 + (distance - 16) * 39 / 28) * blend;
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
  // Omit only the near pylon outline. The suspension cables and far arch keep their samples.
  if (kind === 0 && path[0][2] === -14) return [];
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
    // Glyphs render above the scene, so keep distant ridge lettering faint.
    const light = Math.min(0.9, y * 0.105) * (1 - .8 * beyondFork(z));
    shape.colors.set(y > 6 ? [249/255, 115/255, 22/255, light] : [0.57, 0.69, 0.8, light], n*4);
  });
  return { name: 'terrain:divide', spanCount: visible.length, shape: { ...shape, sizes } };
}

// One world-space light direction for the sky, ridge faces, foliage and glass.
export const MOON = 'normalize(vec3(-0.31, 0.27, -1.0))';

// One shared clock for the cloud illumination, ridge faces and glass.
/** @param {number} ms @param {boolean} family @param {boolean} reading */
export function weatherAt(ms,family,reading) {
  const time = ms/1000;
  const cycle = Math.floor(time/17);
  const seed = Math.sin(cycle*67.13+.4);
  const t = time-cycle*17-5-3*seed;
  /** @param {number} x */
  const pulse = x => Math.exp(-Math.abs(x)*(x<0?10:3.7));
  const glow = family ? 0 : pulse(t) + (seed > 0 ? .42*pulse(t-.61) : 0);
  return [glow*(reading ? .22 : .86), .36*Math.cos(cycle*8.21+.9), family ? 1 : 0];
}

export const RIDGE_SHADER = `  float slope = smoothstep(4.0, 6.0, vOffRoad) * smoothstep(0.0, 5.0, vY) * fog * uShown;
  float crest = smoothstep(4.0, 8.0, vY);
  vec3 rock = mix(vec3(0.26,0.41,0.58), vec3(0.976,0.451,0.086), crest);
  float contours = 1.0 - smoothstep(0.0, max(fwidth(vY), 0.015), abs(fract(vY * 0.75) - 0.5));
  vec3 point = vec3(vXZ.x,vY,vXZ.y);
  vec3 normal = normalize(cross(dFdx(point),dFdy(point)));
  float silver = max(0.0,dot(normal,${MOON}));
  rock = mix(rock,vec3(.51,.75,.96),silver*.74);
  float ridge = smoothstep(uClearance * 1.8 - 8., uClearance * 1.8, vDepth) * slope * (0.085 + 0.21 * silver + 0.46 * line + 0.22 * contours);
  color += (rock + uFlash*vec3(.22,.32,.44)*(.4+silver)) * ridge;`;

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
uniform vec3 uWeather;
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
  vec3 skyLight = vec3(0.);
  if(sky>0.){
    float calm = uWeather.z;
    float clock = uTime*.001;
    vec2 p = vec2(dir.x+.32*dir.z,dir.y+.09*dir.z);
    // Broad high banks and finer low scud drift independently across the moon.
    vec2 wind = vec2(clock*.027,clock*.003);
    float bank = fbm(p*vec2(3.7,9.)+wind+vec2(4.2,7.1));
    vec2 low = p*vec2(7.,19.)-wind*1.68+vec2(bank*.74,2.3);
    float scud = .56*vnoise(low)+.28*vnoise(2.03*low)+.16*vnoise(4.12*low);
    float density = .59*bank+.41*scud-.045*calm;
    float cover = smoothstep(.31,.64,density);
    float edge = 4.*cover*(1.-cover);
    float r = length(dir-${MOON});
    float halo = exp(-r*6.);
    float disc = 1.-smoothstep(.027,.031,r);
    vec3 moonlight = mix(vec3(.62,.79,1.),vec3(1.,.87,.69),calm);
    vec3 night = mix(vec3(.073,.139,.21),vec3(.012,.026,.064),smoothstep(.02,.49,dir.y));
    vec3 clouds = mix(vec3(.074,.124,.18),vec3(.032,.049,.078),cover);
    clouds += moonlight*(.036+.14*halo)*edge*(.45+scud);
    skyLight = mix(night,clouds,cover);
    skyLight += moonlight*(halo*.29+disc*.57)*(1.-.96*cover);
    vec2 delta = (dir.xy-vec2(uWeather.y,.18))*vec2(3.6,7.);
    float core = exp(-dot(delta,delta))*uWeather.x;
    skyLight += vec3(.41,.63,.91)*core*(.14+.5*edge+.36*bank)*smoothstep(.18,.48,density);
  }
  outColor = vec4(vec3(${MIST.color.map((c) => c.toFixed(3)).join(', ')}) * a + skyLight*sky, min(1.,a+sky));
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

/** The ground's grid lines, mist, ridge lighting and cursor ripples.
 * @param {number} GROUND_CELL @param {number} RIPPLE_MAX @param {number} RIPPLE_LIFE */
export function groundShaders(GROUND_CELL, RIPPLE_MAX, RIPPLE_LIFE) {
  return {
  vertex: `#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 1) in float aOffRoad;
uniform mat4 uViewProjection;
out vec2 vXZ;
out float vDepth;
out float vOffRoad;
out float vY;
void main() {
  vec4 clip = uViewProjection * vec4(aPosition, 1.0);
  gl_Position = clip;
  vXZ = aPosition.xz;
  vDepth = clip.w;
  vOffRoad = aOffRoad;
  vY = aPosition.y;
}
`,
  // In the shader: A line every cell each way, a pixel wide; faded where the cells grow too small to draw.
  // The grid's nodes, where its lines cross.
  // Kept off the roads, so they read clean.
  // The cursor's ripples: nodes near each point of its trail glow, fading out over its life.
  fragment: `#version 300 es
precision highp float;
in vec2 vXZ;
in float vDepth;
in float vOffRoad;
in float vY;
uniform float uTime;
uniform float uFlash;
uniform float uFogNear;
uniform float uFogFar;
uniform float uShown;
uniform float uClearance;
uniform vec3 uRipples[${RIPPLE_MAX}];
out vec4 outColor;

${MIST_NOISE}void main() {
  if (vDepth <= 0.0) discard;
  vec2 g = vXZ / ${GROUND_CELL.toFixed(1)};
  vec2 w = max(fwidth(g), vec2(1e-4));
  vec2 d = abs(fract(g - 0.5) - 0.5) / w;
  float line = (1.0 - min(min(d.x, d.y), 1.0)) * (1.0 - smoothstep(0.25, 0.6, max(w.x, w.y)));
  float node = 1.0 - smoothstep(0.06, 0.2, length((fract(g + 0.5) - 0.5) * ${GROUND_CELL.toFixed(1)}));
  float fog = 1.0 - smoothstep(uFogNear, uFogFar, vDepth);
  float near = smoothstep(0.5, 2.0, vDepth);
  float off = smoothstep(0.0, 0.8, vOffRoad);
  float base = line * 0.09 * fog * near * off * uShown;
  float glow = 0.0;
  for (int i = 0; i < ${RIPPLE_MAX}; i += 1) {
    float age = uRipples[i].z;
    if (age < 0.0) continue;
    float life = 1.0 - age / ${RIPPLE_LIFE.toFixed(1)};
    vec2 p = vXZ - uRipples[i].xy;
    glow += exp(-dot(p, p) / 9.0) * life * life;
  }
  glow = min(glow, 1.0) * (node * 0.6 + line * 0.25) * fog * off * uShown;
  vec3 color = vec3(0.55, 0.53, 0.5) * base + vec3(0.976, 0.451, 0.086) * glow;
  float drift = fbm(vXZ * 0.07 + uTime * vec2(${MIST.drift[0]}, ${MIST.drift[1]}));
  float low = 1.0 - smoothstep(0.4, ${MIST.clearAbove.toFixed(2)}, vY);
  float far = 1.0 - smoothstep(uFogFar * 0.95, uFogFar * 1.45, vDepth);
  float mist = low * smoothstep(0.32, 0.78, drift) * smoothstep(2.5, 11.0, vDepth) * far * ${MIST.ground.toFixed(3)} * uShown;
  // Thin only dense roadside banks. Keep the code road and faint wisps intact.
  float excess = max(mist - .065, 0.);
  mist -= off * excess * excess / (.17 + excess);
  color += vec3(${MIST.color.map((c) => c.toFixed(3)).join(', ')}) * mist;
${RIDGE_SHADER}
  outColor = vec4(color, min(base + glow + mist + ridge, 1.0));
}
`,
};
}
