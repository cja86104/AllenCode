// @ts-check
import { useEffect, useRef } from 'react';
import { fieldBus } from '../field/fieldBus.js';
import ScrollEngine from '../scroll/ScrollEngine.jsx';
import { markWorldFailed } from './worldSwitch.js';

/**
 * @typedef {{plans:number[][],profiles:number[][],placements:number[],parts:number[]}} RoomModel
 * @typedef {{name:string, geometry:RoomModel|number[][], vertex:string, fragment:string, selector?:string,
 * entries:readonly {slug:string}[], atlas?:()=>HTMLCanvasElement, vertices:number,
 * view:(width:number,aspect:number)=>[number,number,number], focus:(width:number)=>number,
 * position:(level:number)=>number, marker:string, filterKey?:string}} Room
 */
// Expand Blender's shared floor plans once, preserving the instance order.
/** @param {RoomModel|number[][]} geometry */
function roomModules(geometry) {
  if(Array.isArray(geometry)){
    const data=new Float32Array(geometry[0].length*9);
    geometry.forEach((column,attribute)=>{
      for(let i=0;i<column.length;i++) data[i*9+attribute]=column[i]/100000;
    });
    return data;
  }
  const {plans,profiles,placements,parts} = geometry;
  const data = new Float32Array(parts.length*9);
  for(let i=0;i<parts.length;i++){
    const [x,y,a]=plans[placements[i]];
    const [z,w,d,h,material,parameter]=profiles[parts[i]];
    data.set([x,y,z,w,d,h,a,material,parameter],i*9);
  }
  return data;
}

/** @param {HTMLCanvasElement} canvas @param {Room} room */
function mount(canvas,room) {
  const {vertex,fragment,entries}=room;
  const gl = canvas.getContext('webgl2', {alpha:false,antialias:true});
  if (!gl) throw new Error('Room requires WebGL2');
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const atlas = room.atlas ? gl.createTexture() : null;
  let frame = 0;
  function schedule(){ if(!frame) frame=requestAnimationFrame(draw); }
  /** @type {()=>void} */
  let draw;
  const readCards = () => room.selector ? Array.from(document.querySelectorAll(room.selector)) : [];
  let cards = readCards();
  let target = 0, current = 0, lastFrame = 0;
  const resize = room.selector ? null : new ResizeObserver(schedule);
  const observer = room.filterKey ? new MutationObserver(()=>{
    cards = readCards();
    schedule();
  }) : null;
  const main = document.getElementById('main');
  if(main && observer) observer.observe(main,{childList:true,subtree:true});
  function dispose() {
    observer?.disconnect();
    resize?.disconnect();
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
    if (!program || !buffer || (room.atlas && !atlas)) throw new Error('Cannot allocate room');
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
    const modules = roomModules(room.geometry);
    gl.bufferData(gl.ARRAY_BUFFER,modules,gl.STATIC_DRAW);
    for(let i=0;i<3;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);
      gl.vertexAttribDivisor(i,1);
    }
    if(room.atlas){
      gl.bindTexture(gl.TEXTURE_2D,atlas);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,room.atlas());
      gl.generateMipmap(gl.TEXTURE_2D);
    }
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
        if(room.filterKey && w<960) return box.top-h*.45;
        return box.top + box.height/2 - h*room.focus(w);
      });
      let level=0;
      for(let i=1;i<centers.length;i++){
        if(centers[i-1]>=0) break;
        level=i-1+Math.min(1,-centers[i-1]/Math.max(1,centers[i]-centers[i-1]));
      }
      const aspect=w/h;
      gl.uniform4f(view,aspect,...room.view(w,aspect));
      if (!room.selector) {
        // Field-driven scenes ease between steps, then stop requesting frames.
        const now=performance.now();
        const dt=Math.min(50,now-lastFrame);
        lastFrame=now;
        current+=(target-current)*(1-Math.exp(-dt/170));
        if(Math.abs(current-target)<.002) current=target;
        else schedule();
        level=current;
      }
      const index=room.selector ? Math.round(level) : target;
      const selected=room.filterKey ? cards[index]?.getAttribute(room.filterKey) : entries[index].slug;
      const entry=room.filterKey ? Math.max(0,entries.findIndex(e=>e.slug===selected)) : index;
      const value=room.filterKey ? entry+Math.max(-.4999,Math.min(.4999,level-index)) : room.position(level)/(entries.length-1);
      gl.uniform1f(progress,value);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.drawArraysInstanced(gl.TRIANGLES,0,room.vertices,modules.length/9);
      canvas.dataset.ready='true';
      canvas.dataset[room.marker]=entries[entry].slug;
    };
    canvas.addEventListener('webglcontextlost',markWorldFailed);
    if(room.selector) window.addEventListener('scroll',schedule,{passive:true});
    resize?.observe(canvas);
    window.addEventListener('resize',schedule);
    draw();
    return {dispose, setStage(/** @type {number} */ stage){ target=stage; schedule(); }};
  } catch(error){
    dispose();
    throw error;
  }
}

/** @param {{room:Room,stage?:number}} props */
export default function RoomCanvas({room,stage}){
  const ref=useRef(/** @type {HTMLCanvasElement|null} */ (null));
  const controller=useRef(/** @type {ReturnType<typeof mount>|null} */ (null));
  useEffect(()=>{
    if(!ref.current) return;
    try {
      const instance=mount(ref.current,room);
      controller.current=instance;
      fieldBus.set({mode:'webgl'});
      return ()=>{ controller.current=null; instance.dispose(); fieldBus.set({mode:'pending'}); };
    } catch(error){
      console.error(error);
      markWorldFailed();
    }
  },[room]);
  useEffect(()=>{
    if(stage !== undefined) controller.current?.setStage(stage);
  },[stage,room]);
  return <>
    <ScrollEngine enabled />
    <div className={room.name+'-room'} aria-hidden="true">
      <canvas data-world data-page={room.name} ref={ref} />
    </div>
  </>;
}
