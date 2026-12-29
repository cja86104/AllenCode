// @ts-check
import model from '../../tools/blender/aircraft.json';

export const banner = 'Developed and designed by Chris Allen.  Allen Code Co. Built by curiosity. Proven through creation.';
const ribbon = banner+'   //   ';

/** @param {number} elapsedMs */
export function tickerOffset(elapsedMs){
  return (elapsedMs*.008 % ribbon.length)/ribbon.length;
}

/** The crossing follows the scroll between chapters, including on reverse scroll.
 * @param {readonly {stopId?:string,kind:string,from:number,to:number}[]} sections @param {number} y */
export function crossing(sections,y) {
  const start = sections.find(s=>s.kind==='rest' && s.stopId==='technical-audits')?.to;
  const end = sections.find(s=>s.kind==='rest' && s.stopId==='my-teachers-toolbox')?.from;
  if (start===undefined || end===undefined || y<=start || y>=end) return 0;
  return (y-start)/(end-start);
}

const vertex = `#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 surface;
uniform vec3 frame;
out vec3 paint;
out vec3 bary;
out float light;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  float t=frame.x, aspect=frame.y, clock=frame.z;
  bool narrow=aspect<1.;
  vec3 p=point;
  paint=surface;
  bary=vec3(0.);
  bary[gl_VertexID%3]=1.;
  float bank=.22+.14*sin(6.283*t);
  float wave=clock*3.6+p.x*1.28;
  light=1.;
  if(surface.z<5.){
    if(surface.z==4.) p.yz=turn(clock*31.)*p.yz;
    p.yz=turn(bank)*p.yz;
    p.xz=turn(-.18)*p.xz;
  }else{
    float cloth=clamp((-p.x-5.)/16.,0.,1.);
    p.y*=narrow?1.42:1.;
    p.y+=.12-.48*clamp((-p.x-2.45)/2.55,0.,1.)+.16*cloth*sin(wave);
    p.z+=.45*cloth*cos(wave);
    light=.94+.06*cos(wave);
  }
  p.xy=turn(.045-.09*t)*p.xy;
  float size=narrow?.069:min(.047,.105/aspect);
  float sweep=2.*t-1.;
  float depth=1.-p.z*.012+.13*sweep*sweep;
  float x=9.5*size+sweep*(.42+1.68*sweep*sweep)-(narrow?.05:0.);
  float y=(narrow?.49:.45)+.055*cos(5.*(t-.5));
  gl_Position=vec4(x*depth+p.x*size,y*depth+p.y*size*aspect,0.,depth);
}`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D lettering;
uniform vec2 ticker;
in vec3 paint;
in vec3 bary;
in float light;
out vec4 color;
void main(){
  vec3 steel=vec3(.36,.65,.84);
  vec3 ember=vec3(1.,.43,.08);
  vec3 wire=smoothstep(vec3(0.),fwidth(bary)*.85,bary);
  float edge=1.-min(wire.x,min(wire.y,wire.z));
  if(paint.z>5.5){
    float border=min(paint.y,1.-paint.y);
    float ends=smoothstep(0.,.035,min(paint.x,1.-paint.x));
    vec3 ink=texture(lettering,vec2(paint.x*ticker.y+ticker.x,paint.y)).rgb;
    vec3 cloth=vec3(.022,.048,.075)+steel*.36*(1.-smoothstep(.0,.05,border));
    color=vec4((cloth+ink*ends)*light,.91);
    return;
  }
  vec3 line=abs(paint.z-1.)<.1?ember:steel;
  vec3 c=line*(.21+.79*edge)*paint.x;
  if(paint.z>3.5) c=steel*.76;
  color=vec4(c,1.);
}`;

// Painter order for the sky pass, which has no depth buffer.
function geometry(){
  const faces=[];
  for(const [finish,vertices,indices] of model){
    if(typeof finish!=='number'||!Array.isArray(vertices)||!Array.isArray(indices)) throw Error('Invalid aircraft mesh');
    for(let i=0;i<indices.length;i+=3){
      const tri=indices.slice(i,i+3).map(k=>vertices.slice(k*3,k*3+3).map(v=>v/1000));
      const [a,b,c]=tri;
      const u=b.map((v,j)=>v-a[j]),v=c.map((w,j)=>w-a[j]);
      const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const shade=.62+.38*Math.abs(normal[1]+.44*normal[2])/(Math.hypot(...normal)||1);
      faces.push({depth:tri.reduce((sum,p)=>sum+p[2]-.27*p[1]-.18*p[0],0),data:tri.flatMap(p=>[...p,shade,0,finish])});
    }
  }
  const data=faces.sort((a,b)=>a.depth-b.depth).flatMap(f=>f.data);
  for(let i=0;i<64;i++){
    for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){
      const u=(i+a)/64;
      data.push(-21+16*u,(.5-b)*1.65,0,u,b,6);
    }
  }
  for(const side of [-1,1]){
    for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){
      data.push(-2.45-2.55*a,side*.8*a+(b-.5)*.042,0,0,0,5);
    }
  }
  return new Float32Array(data);
}

/** @param {WebGL2RenderingContext} gl @param {(type:number,source:string)=>WebGLShader} compile */
export function createAircraft(gl,compile){
  const program=gl.createProgram(),vao=gl.createVertexArray(),buffer=gl.createBuffer(),texture=gl.createTexture();
  if(!program||!vao||!buffer||!texture) throw Error('Aircraft allocation failed');
  for(const shader of [compile(gl.VERTEX_SHADER,vertex),compile(gl.FRAGMENT_SHADER,fragment)]){
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error('Aircraft link failed: '+gl.getProgramInfoLog(program));
  const frame=gl.getUniformLocation(program,'frame');
  gl.useProgram(program);
  gl.uniform1i(gl.getUniformLocation(program,'lettering'),1);
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  const data=geometry();
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(const index of [0,1]){
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index,3,gl.FLOAT,false,24,12*index);
  }
  gl.bindVertexArray(null);
  const ticker=gl.getUniformLocation(program,'ticker');
  let uploaded=false;
  let start=0, previous=0;
  return {
    /** @param {number} progress @param {number} aspect @param {number} time */
    draw(progress,aspect,time){
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      if(!uploaded || time-previous>1000) start=time;
      previous=time;
      if(!uploaded){
        const canvas=document.createElement('canvas');
        canvas.width=ribbon.length*32;
        canvas.height=96;
        const ctx=canvas.getContext('2d');
        if(!ctx) throw Error('Banner lettering unavailable');
        ctx.textAlign='center';
        ctx.textBaseline='middle';
        ctx.font='bold 54px monospace';
        const name=banner.indexOf('Chris Allen');
        const brand=banner.indexOf('Allen Code Co.');
        for(let i=0;i<ribbon.length;i++){
          ctx.fillStyle=i>=banner.length?'#60d9b1':
            (i>=name && i<name+11)||(i>=brand && i<brand+14)?'#ff882f':'#d7e9f4';
          ctx.fillText(ribbon[i],i*32+16,50);
        }
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.generateMipmap(gl.TEXTURE_2D);
        uploaded=true;
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.useProgram(program);
      gl.uniform2f(ticker,tickerOffset(time-start),(aspect<1?22:32)/ribbon.length);
      gl.uniform3f(frame,progress,aspect,time*.001);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES,0,data.length/6);
      gl.bindVertexArray(null);
    },
    destroy(){
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    }
  };
}
