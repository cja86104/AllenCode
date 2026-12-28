// @ts-check
import { useEffect, useRef } from 'react';
import geometry from '../../tools/blender/engineering.json';
import { services } from '../data/services.js';
import { SERVICE_CHAPTERS } from '../data/homeOrder.js';
import { getExcerpt } from '../content/excerpts/index.js';
import { fieldBus } from '../field/fieldBus.js';
import ScrollEngine from '../scroll/ScrollEngine.jsx';
import { markWorldFailed } from './worldSwitch.js';
import { vertex, fragment } from './engineeringShaders.js';
import './EngineeringRoom.css';

// Expand Blender's shared floor plans once, preserving the instance order.
function roomModules() {
  const {plans,profiles,placements,parts} = geometry;
  const data = new Float32Array(parts.length*9);
  for(let i=0;i<parts.length;i++){
    const [x,y,a]=plans[placements[i]];
    const [z,w,d,h,material,tier]=profiles[parts[i]];
    data.set([x,y,z,w,d,h,a,material,tier],i*9);
  }
  return data;
}

function sourceAtlas() {
  const sheet = document.createElement('canvas');
  sheet.width = 1024;
  sheet.height = services.length * 48;
  const ctx = sheet.getContext('2d');
  if (!ctx) throw new Error('Cannot draw source lettering');
  ctx.fillStyle = 'white';
  ctx.font = 'bold 31px monospace';
  services.forEach(({slug}, i) => {
    const chapter = SERVICE_CHAPTERS.find(c => c.slug === slug);
    // Chapters without approved source use the same approved background as the field.
    const excerpt = (chapter && getExcerpt(chapter.excerptId)) ?? getExcerpt('ambient');
    if (!excerpt) throw new Error('Missing approved source for '+slug);
    ctx.fillText(excerpt.code.replace(/\s+/g,' ').trim().slice(0,53), 4, i*48+35);
  });
  return sheet;
}

/** @param {HTMLCanvasElement} canvas */
function mount(canvas) {
  const gl = canvas.getContext('webgl2', {alpha:false,antialias:true});
  if (!gl) throw new Error('Engineering room requires WebGL2');
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const atlas = gl.createTexture();
  let frame = 0;
  function schedule(){ if(!frame) frame=requestAnimationFrame(draw); }
  /** @type {()=>void} */
  let draw;
  const cards = Array.from(document.querySelectorAll('article[data-service]'));
  function dispose() {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize',schedule);
    window.removeEventListener('scroll',schedule);
    canvas.removeEventListener('webglcontextlost',markWorldFailed);
    gl?.deleteTexture(atlas);
    gl?.deleteBuffer(buffer);
    gl?.deleteProgram(program);
    delete canvas.dataset.ready;
  }
  try {
    if (!program || !buffer || !atlas) throw new Error('Cannot allocate engineering room');
    for (const [type,source] of /** @type {const} */ ([[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]])) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('Cannot allocate room shader');
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader error');
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Link error');
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    const modules = roomModules();
    gl.bufferData(gl.ARRAY_BUFFER,modules,gl.STATIC_DRAW);
    for(let i=0;i<3;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);
      gl.vertexAttribDivisor(i,1);
    }
    gl.bindTexture(gl.TEXTURE_2D,atlas);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sourceAtlas());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(.024,.046,.085,1);
    const view = gl.getUniformLocation(program,'view');
    const progress = gl.getUniformLocation(program,'progress');
    draw = () => {
      frame = 0;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if(!w || !h) return;
      const scale = Math.min(devicePixelRatio,1.5,Math.sqrt(1800000/(w*h)));
      const width = Math.round(w*scale), height = Math.round(h*scale);
      if(canvas.width!==width || canvas.height!==height){
        canvas.width=width;
        canvas.height=height;
        gl.viewport(0,0,width,height);
      }
      const centers = cards.map(card => {
        const box = card.getBoundingClientRect();
        return box.top + box.height/2 - h*.5;
      });
      let level=0;
      for(let i=1;i<centers.length;i++){
        if(centers[i-1]>=0) break;
        level=i-1+Math.min(1,-centers[i-1]/Math.max(1,centers[i]-centers[i-1]));
      }
      const aspect=w/h;
      const wide=w>=960;
      gl.uniform4f(view,aspect,wide ? .56:.32,wide ? -.05:.12,Math.min(1.51,aspect*(wide ? 1.02:2.18)));
      gl.uniform1f(progress,level/(services.length-1));
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.drawArraysInstanced(gl.TRIANGLES,0,36,modules.length/9);
      canvas.dataset.ready='true';
      canvas.dataset.roomService=services[Math.round(level)].slug;
    };
    canvas.addEventListener('webglcontextlost',markWorldFailed);
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    draw();
    return dispose;
  } catch(error){
    dispose();
    throw error;
  }
}

export default function EngineeringRoom(){
  const ref=useRef(/** @type {HTMLCanvasElement|null} */ (null));
  useEffect(()=>{
    if(!ref.current) return;
    try {
      const dispose=mount(ref.current);
      fieldBus.set({mode:'webgl'});
      return ()=>{ dispose(); fieldBus.set({mode:'pending'}); };
    } catch(error){
      console.error(error);
      markWorldFailed();
    }
  },[]);
  return <>
    <ScrollEngine enabled />
    <div className="engineering-room" aria-hidden="true">
      <canvas data-world data-page="engineering" ref={ref} />
    </div>
  </>;
}
