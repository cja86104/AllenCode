// @ts-check
import { gatewayFrame, portals } from './gateways.js';
import { places } from './places.js';
import { MOON } from './terrain.js';
import { beacon } from './beacon.js';
import { canopy } from './confluence.js';
import { grove } from './grove.js';
import models from '../../tools/blender/city.json';
import { roadAt } from './roadPath.js';

/** @typedef {ReturnType<typeof import('./roadLayout.js').layoutRoad>} Layout */
/** @typedef {import('../field/glyphAtlas.js').Atlas} Atlas */

/** Stagger three sites per side between each pair of business landmarks.
 * @param {Layout} layout */
export function districts(layout, compact = false) {
  const buildings = [];
  for (let i = 0; i + 1 < layout.along.length; i++) {
    const start = layout.along[i], end = layout.along[i + 1];
    if (end >= layout.junction) break;
    for (const side of [-1, 1]) {
      for (let row = 0; row < 3; row++) {
        const id = 6 * i + (side > 0 ? 3 : 0) + row;
        const { point, heading: [dx, dz] } = roadAt(layout, start + (end - start) * (0.22 + row * 0.28 + side * 0.055));
        const offset = side * (row === 1 ? (compact ? 14 : 19) : (compact ? 8.8 : 11));
        const x = point[0] - dz * offset, z = point[1] + dx * offset;
        const model = (i + row + (side > 0 ? 1 : 0)) % models.length;
        const scale = ((row === 1 ? 1.35 : 0.73) + (id * 7 % 11) / 30) * (compact ? 0.81 : 1);
        const data = [];
        for (const face of models[model]) {
          const width = Math.hypot(face[1][0]-face[0][0], face[1][2]-face[0][2]);
          const height = (face[3][1]-face[0][1]) * scale;
          for (const k of [0,1,2,0,2,3]) {
            const [u, y, v] = face[k];
            data.push(x - dz*u + dx*v, y * scale, z + dx*u + dz*v,
              k === 1 || k === 2 ? width : 0, k >= 2 ? height : 0, width, height, id);
          }
        }
        buildings.push({ x, z, data });
      }
    }
  }
  return buildings;
}

const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec4 face;
layout(location=2) in float seed;
uniform mat4 projection;
uniform float built;
uniform float time;
uniform vec3 eye;
out vec3 toEye;
out vec4 panel;
out float id;
out float elevation;
out float distanceXZ;
void main(){
  vec3 p = position;
  if(seed == -9. && face.z == 7. && face.w > .2){
    p.y *= smoothstep(face.w-.85,face.w+.1,built);
  }
  gl_Position = projection * vec4(p,1.);
  toEye = eye-p;
  panel = face;
  id = seed;
  elevation = position.y;
  distanceXZ = length(position.xz-eye.xz);
  // Half-integer tag between architecture and the integer tree seeds.
  if(seed == -9.5){
    float phase = position.y;
    float t = time*.001;
    float age = fract(phase+t*(.084+.047*face.z+.024*phase));
    float wave = 6.283185*age;
    float lift = face.z < 0. ? 1.-age : age;
    p.y = face.z == 0. ? .65+3.6*phase+.34*sin(wave) : .35+4.6*lift;
    p.xz += vec2(sin(wave+phase*12.),cos(wave))*(.44-.23*face.z);
    gl_Position = projection*vec4(p,1.);
    vec2 scale = vec2(length(vec3(projection[0].x,projection[1].x,projection[2].x)),
                      length(vec3(projection[0].y,projection[1].y,projection[2].y)));
    gl_Position.xy += face.xy*scale*(.066+.044*phase)*vec2(1.,1.+.46*face.z);
    elevation = sin(3.141593*age);
  }
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 toEye;
in vec4 panel;
in float id;
in float elevation;
in float distanceXZ;
uniform float farEdge;
uniform float clearance;
uniform float flash;
uniform float time;
uniform float shown;
uniform float selected;
uniform sampler2D atlas;
uniform vec2 grid;
uniform float code[32];
out vec4 color;
void main(){
  vec2 uv = panel.xy;
  vec2 edge = min(uv,panel.zw-uv);
  // Keep the facade, its reflection and its own lighting. Clear only intervening scenery.
  float scenery = smoothstep(clearance-5.,clearance,1./gl_FragCoord.w);
  float fade = scenery*(1.-smoothstep(14.,farEdge,distanceXZ))*shown*smoothstep(-1.,3.,elevation);
  vec3 normal = normalize(cross(dFdx(toEye),dFdy(toEye)));
  vec3 view = normalize(toEye);
  float moon = max(0.,dot(normal,${MOON}));
  float edgeLight = 1.-clamp(dot(normal,view),0.,1.);
  float sheen = edgeLight*edgeLight;
  vec3 silver = vec3(.3,.58,.88)+vec3(.32,.52,.78)*flash;
  if(abs(id+9.5)<.1){
    float r = dot(uv,uv);
    float halo = .74*exp(-18.*r)+.26*exp(-4.*r);
    float opacity = halo*elevation*shown*smoothstep(1.6,4.,distanceXZ)
                    *(1.-smoothstep(13.,26.,distanceXZ));
    vec3 tint = mod(floor(round(panel.w)/vec3(256.,16.,1.)),16.)/15.;
    color = vec4(mix(tint,vec3(1.),.32*halo)*opacity,opacity);
    return;
  }
  if(id < -9.5){
    float sun = max(0.,dot(normal,normalize(vec3(-.65,.56,.48))));
    float tip = smoothstep(1.6,6.,uv.y);
    vec3 leaf = mix(vec3(.023,.106,.117),vec3(.09,.32,.28),sun);
    vec3 gold = vec3(1.,.46,.105);
    vec3 light = mix(vec3(.115,.074,.055),leaf,panel.w);
    light += gold*sun*sun*(.12+.62*tip);
    light += silver*(.32*moon+.24*sheen)*tip*panel.w;
    vec2 cell = vec2(dot(panel.xz,vec2(.8,.6)),uv.y)*2.35;
    float key = floor(cell.x)*7.+floor(cell.y)*13.-floor(id+.5);
    if(mod(key,5.) < 1.){
      float glyph = code[int(mod(key,32.))];
      vec2 tile = vec2(mod(glyph,grid.x),floor(glyph/grid.x));
      float ink = texture(atlas,(tile+vec2(fract(cell.x),1.-fract(cell.y)))/grid).a;
      light += gold*ink*(.62+.28*cos(time*.0015+key));
    }
    // Trees are visible through open gables farther back than the roadside towers.
    float a = smoothstep(clearance*1.6-6.,clearance*1.6,1./gl_FragCoord.w)*shown*(1.-smoothstep(14.,farEdge,distanceXZ))*smoothstep(0.,1.2,uv.y);
    color = vec4(light*a,a*.95);
    return;
  }
  if(abs(id+8.75)<.05){
    // Trace the reflected view back to the upright facade in its local frame.
    float fx = sin(panel.z);
    float fz = cos(panel.z);
    float forward = dot(view.xz,vec2(fx,fz));
    float travel = uv.y/max(.1,forward);
    float across = uv.x-travel*dot(view.xz,vec2(fz,-fx));
    float height = travel*view.y;
    float footprint = (1.-smoothstep(5.,8.,abs(uv.x)))*(1.-smoothstep(3.,11.,uv.y));
    float glass = (1.-smoothstep(1.6,3.8,abs(across)))*(1.-smoothstep(2.,5.,height));
    float light = .19*glass*footprint*smoothstep(.1,.55,forward)*smoothstep(.4,2.2,uv.y)
                  *shown*(1.-smoothstep(12.,32.,distanceXZ));
    vec3 tint = mod(floor(round(panel.w)/vec3(256.,16.,1.)),16.)/15.;
    color = vec4(tint*light,light);
    return;
  }
  if(id < -8.5){
    float a = shown*(1.-smoothstep(18.,farEdge,distanceXZ));
    uv = round(uv);
    float shade = uv.x == 5. ? 1.4 : (uv.x == 2. ? 1. : .64);
    vec3 light = vec3(.078,.13,.19);
    if(uv.y == 1.) light = panel.z < 3. ? vec3(.12,.29,.42) : vec3(.33,.20,.115);
    // Entrances light first, then upper floors. Retrace the same curve when scrolling back.
    vec3 accent = panel.z > 6.5 ? vec3(1.,.53,.17)
      : mod(floor(round(panel.w)/vec3(256.,16.,1.)),16.)/15.;
    float nearLight = 1.-smoothstep(6.,23.,distanceXZ+.95*max(elevation,0.));
    if(uv.y == 2.) light = accent*(.56+.44*nearLight);
    if(uv.y == 3.) light = mix(vec3(.36,.81,1.),accent,.52*nearLight);
    if(uv.y == 4.) light = vec3(.31,.16,.09);
    if(uv.y == 5.) light = vec3(.065,.33,.21);
    if(uv.y == 1. && panel.z < 3.){
      vec3 reflection = reflect(-view,normal);
      float glint = pow(max(0.,dot(reflection,${MOON})),14.);
      light += silver*(.35*sheen+.46*glint+.15*smoothstep(-.1,.45,reflection.y));
    }else if(uv.y != 2. && uv.y != 3.){
      light += silver*(.19*moon+.07*sheen);
    }
    if(uv.y == 1.) light += accent*(.12+.34*nearLight)*(1.-.45*sheen);
    if(uv.y == 0. || uv.y == 4.) light += accent*.16*nearLight*exp(-.62*abs(elevation-.7));
    color = vec4(light*shade*a,a);
    return;
  }
  if(id < -6.5){
    float a = shown*(1.-smoothstep(19.,farEdge,distanceXZ));
    float pulse = .5+.5*cos(uv.x*6.283185-time*.0015+panel.z*2.);
    vec3 hue = panel.z < .5 ? vec3(.27,.67,1.) : vec3(1.,.41,.07);
    if(panel.z > 1.5) hue = vec3(1.,.82,.57);
    vec3 light = hue*(.38+.09*uv.y+.67*pow(pulse,6.));
    if(id < -7.5) light = mix(vec3(.96,.31,.04),vec3(1.,.93,.74),fract(uv.x*13.)*.75+.25*pulse);
    color = vec4(light*a,a);
    return;
  }
  if(id < -4.5){
    vec3 hue = id > -5.5 ? vec3(.27,.67,1.) : vec3(1.,.41,.07);
    float seam = smoothstep(.78,1.,uv.y);
    float rim = 1.-smoothstep(.025,.18,min(uv.x,1.-uv.x));
    float wave = pow(max(0.,cos(uv.y*7.-time*.0022-panel.w*.62)),10.);
    float a = shown*(1.-smoothstep(18.,farEdge,distanceXZ))*smoothstep(-.6,.55,elevation);
    float facet = .15+.13*panel.z+.32*rim+.56*wave;
    color = vec4(mix(hue,vec3(1.,.9,.69),seam)*facet*a,a);
    return;
  }
  if(id < -.5){
    float hot = 1.-step(.4,abs(selected-id));
    float rim = 1.-smoothstep(.02,.14,min(uv.x,1.-uv.x));
    vec3 hue = id > -1.5 ? vec3(.41,.72,.97) : vec3(1.,.57,.2);
    float wave = .5+.5*cos(elevation*1.9-time*.002);
    vec3 glow = mix(hue,vec3(1.,.38,.045),hot);
    float a = scenery*shown*(1.-smoothstep(25.,46.,distanceXZ))*smoothstep(-.6,.4,elevation);
    color = vec4((vec3(.036,.054,.082)+glow*(.1+.15*wave+rim*.55+hot*(.3+.4*wave)))*a,a);
    return;
  }
  vec3 steel = vec3(.045,.081,.123)+silver*(.16*moon+.13*sheen);
  vec3 ember = vec3(.976,.451,.086);
  vec3 light = steel;
  if(panel.w > .01){
    vec2 cell = uv * vec2(2.5,2.);
    vec2 pixel = abs(fract(cell)-.5);
    float noise = fract(sin(dot(floor(cell),vec2(17.27,41.63))+floor(id+.5)*7.1)*4375.2);
    float windowLight = (1.-smoothstep(.24,.38,max(pixel.x,pixel.y))) * step(.59,noise);
    float rim = 1.-smoothstep(.02,.09,edge.x);
    float crown = 1.-smoothstep(.03,.115,edge.y);
    float pulse = pow(max(0.,cos(elevation*.59-time*.0014+id)),12.);
    light += mix(vec3(.32,.54,.72),ember,step(.85,noise))*windowLight*.54;
    light += ember*(crown*.78 + rim*(.28+.68*pulse));
    if(uv.x < .62 && panel.z > 1.8){
      float line = (elevation-time*.00042)/.62;
      float glyph = code[int(mod(floor(line)+floor(id+.5),32.))];
      vec2 tile = vec2(mod(glyph,grid.x),floor(glyph/grid.x));
      float ink = texture(atlas,(tile+vec2(uv.x/.62,1.-fract(line)))/grid).a;
      light = steel + mix(vec3(.58,.82,1.),ember,pulse)*ink;
    }
  }
  color = vec4(light*fade,fade*.92);
}`;

/** @param {WebGL2RenderingContext} gl @param {Atlas} atlas @param {string[]} chars
 * @param {boolean} compact @param {(type:number,source:string)=>WebGLShader} compile */
export function createCity(gl, atlas, chars, compact, compile) {
  const program = gl.createProgram();
  if (!program) throw new Error('City program allocation failed');
  for (const shader of [compile(gl.VERTEX_SHADER,vertex), compile(gl.FRAGMENT_SHADER,fragment)]) {
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('City shader link failed: ' + gl.getProgramInfoLog(program));
  const vao = gl.createVertexArray(), buffer = gl.createBuffer();
  if (!vao || !buffer) throw new Error('City vertex buffer allocation failed');
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for (const [i,size,offset] of [[0,3,0],[1,4,12],[2,1,28]]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,size,gl.FLOAT,false,32,offset);
  }
  gl.bindVertexArray(null);
  /** @param {string} key */
  const uniform = key => gl.getUniformLocation(program,key);
  const selected = uniform('selected'), built = uniform('built');
  const storm = uniform('flash'), clearance = uniform('clearance');
  let progress = 0;
  /** @type {HTMLTextAreaElement | null} */
  let idea = null;
  const matrix = uniform('projection'), eye = uniform('eye'), time = uniform('time'), shown = uniform('shown');
  gl.useProgram(program);
  gl.uniform2f(uniform('grid'),atlas.columns,atlas.rows);
  gl.uniform1i(uniform('atlas'),0);
  const cells = chars.map(atlas.indexOf).filter(i => i >= 0);
  if (!cells.length) throw new Error('City has no source characters in the atlas');
  gl.uniform1fv(uniform('code[0]'), Float32Array.from({length:32},(_,i)=>cells[i%cells.length]));
  const radius = 46;
  gl.uniform1f(uniform('farEdge'),radius);
  /** @type {WeakMap<Layout,ReturnType<typeof districts>>} */
  const cache = new WeakMap();
  let count = 0;
  let brightness = 1, last = 0;
  return {
    opening() {
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(portals),gl.STATIC_DRAW);
      count = portals.length/8;
    },
    /** @param {Layout} layout @param {number[]} center @param {number} margin
     * @param {Parameters<typeof grove>[2]} [sample] */
    cut(layout,center,margin,sample) {
      const blocks = cache.get(layout) ?? (sample ? grove(layout, compact, sample) : districts(layout, compact)).concat(canopy(layout),beacon(layout),places(layout,compact));
      cache.set(layout,blocks);
      const visible = blocks.map(b=>({ b, d:Math.hypot(b.x-center[0],b.z-center[1]) }))
        .filter(({d})=>d <= radius + margin + 10).sort((a,b)=>b.d-a.d);
      const data = new Float32Array(visible.flatMap(({b})=>b.data).concat(center[1] > -122 ? portals : []));
      count = data.length / 8;
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    },
    reset(){ count = 0; },
    /** @param {Float32Array} projection @param {number[]} position @param {number} now @param {number} amount */
    draw(projection,position,now,amount,reading = false,flash = 0,clear = 0){
      if (!count) return;
      gl.useProgram(program);
      gl.uniform1f(selected,gatewayFrame(projection));
      gl.uniformMatrix4fv(matrix,false,projection);
      gl.uniform3fv(eye,position);
      gl.uniform1f(time,now);
      gl.uniform1f(storm,flash);
      gl.uniform1f(clearance,clear);
      if (reading && !idea?.isConnected) idea = document.querySelector('#your-idea textarea');
      const goal = Math.min(6,(idea?.value.trim().length ?? 0)*.24);
      progress += (goal-progress)*(1-Math.exp(-Math.max(0,now-last)/280));
      gl.uniform1f(built,progress);
      const target = reading ? 0.16 : 1;
      brightness += (target - brightness) * (1 - Math.exp(-Math.max(0, now-last) / 85));
      last = now;
      gl.uniform1f(shown,amount * brightness);
      gl.bindVertexArray(vao);
      gl.enable(gl.CULL_FACE);
      gl.drawArrays(gl.TRIANGLES,0,count);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(null);
    },
    destroy(){
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}


/** Include the approach and exit while pinned text is still crossing the viewport.
 * @param {ReadonlyArray<{kind:string,from:number,to:number,box?:object,stopId?:string}>} sections @param {number} y @param {number} height */
export function readingCityChapter(sections, y, height) {
  const pad = 0.64 * height;
  return sections.some(s => s.kind === 'rest' && (!s.box || s.stopId==='your-idea') && y >= s.from - pad && y <= s.to + pad);
}
