// @ts-check
import geometry from '../../tools/blender/workbench.json';
import RoomCanvas from './RoomCanvas.jsx';
import './Workbench.css';

const vertex = `#version 300 es
layout(location=0) in vec3 origin;
layout(location=1) in vec3 size;
layout(location=2) in vec3 spec;
uniform vec4 view;
uniform float progress;
out vec3 world, normal, eye;
out vec2 uv;
flat out int surface;
void main(){
  int face=gl_VertexID/6, axis=face/2;
  int corner=int[6](0,1,2,2,1,3)[gl_VertexID%6];
  vec3 n=vec3(0.);
  n[axis]=face%2==0?1.:-1.;
  vec3 q=n;
  q[(axis+1)%3]=float(corner%2)*2.-1.;
  q[(axis+2)%3]=float(corner/2)*2.-1.;
  float a=spec.x;
  mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
  normal=vec3(turn*n.xy,n.z);
  vec3 delta=q*size*.5;
  world=origin+vec3(turn*delta.xy,delta.z);
  uv=q.xz*.5+.5;
  surface=int(spec.y);
  float angle=.39+2.38*progress;
  vec3 right=vec3(cos(angle),sin(angle),0.);
  float pitch=.31+.19*sin(progress*3.14159);
  vec3 front=vec3(right.y,-right.x,0.)*cos(pitch)+vec3(0.,0.,sin(pitch));
  vec3 local=world-vec3(0.,0.,2.04);
  eye=front*10.-local;
  float depth=dot(eye,front);
  vec2 plane=vec2(dot(local,right),dot(local,cross(front,right)));
  gl_Position=vec4(plane*vec2(view.w/view.x,view.w)+depth*view.yz,depth*1.01-.35,depth);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 world, normal, eye;
in vec2 uv;
flat in int surface;
out vec4 color;
void main(){
  vec3 palette[9]=vec3[9](vec3(.115,.17,.24),vec3(.46,.58,.68),vec3(.78,.39,.18),
    vec3(.92,.88,.8),vec3(1.,.43,.06),vec3(.24,.81,1.),vec3(.99,.9,.7),vec3(.025,.07,.12),vec3(.51,.28,.14));
  vec3 n=normal, v=normalize(eye);
  vec3 key=normalize(vec3(.48,-.37,.85));
  float warm=1.-smoothstep(-.9,.9,world.y);
  vec3 glow=mix(vec3(.15,.64,1.),vec3(1.,.37,.08),warm);
  vec3 light=vec3(.36)+vec3(.85)*max(dot(n,key),0.)+.45*max(n.y,0.);
  light+=glow*.85*exp(-2.8*abs(world.z-1.96))*smoothstep(.4,1.,abs(world.y));
  float shine=pow(max(dot(n,normalize(key+v)),0.),22.);
  float rim=pow(1.-abs(dot(n,v)),3.);
  vec3 c=palette[surface]*light+.32*shine+.24*glow*rim;
  if(surface==1) c+=.08*sin(14.*reflect(-v,n).z)+.06*sin(380.*world.z);
  if(surface==4||surface==5) c=palette[surface]*1.3;
  if(surface==6 && n.y<-.9){
    c=palette[6]*.95;
    if(uv.x>.12 && uv.x<.87 && uv.y>.2 && uv.y<.77 && fract(uv.y*9.)<.23) c*=.36;
    if(abs(uv.y-.82)<.035) c=palette[2];
  }
  if(surface==7 && n.y>.9){
    vec2 p=vec2(1.-uv.x,uv.y);
    float row=floor(p.y*20.);
    float start=.09+.065*mod(row,4.);
    if(p.y>.08 && p.y<.92 && fract(p.y*20.)<.42 && p.x>start && p.x<start+.24+.18*sin(row*4.)){
      c=mod(row,3.)<1.?palette[4]:palette[5];
    }
    if(p.x<.045) c=vec3(.11,.23,.31);
  }
  color=vec4(c,1.);
}`;

/** @type {import('./RoomCanvas.jsx').Room} */
const workbench = {
  name:'workbench', geometry, vertex, fragment, vertices:36,
  selector:'li[data-career]', marker:'career',
  entries:['kitchens','learning','first-client','studio','today'].map(slug=>({slug})),
  view:(width,aspect)=>width>=960 ? [.52,0,Math.min(2.65,aspect*1.26)] : [0,.12,Math.min(1.5,aspect*2.67)],
  focus:()=>.5,
  position:level=>level,
};

export default function Workbench(){
  return <RoomCanvas room={workbench} />;
}
