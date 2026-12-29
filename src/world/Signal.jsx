// @ts-check
import geometry from '../../tools/blender/signal.json';
import RoomCanvas from './RoomCanvas.jsx';
import './Signal.css';

// Local X follows each rib. The two exported angles orient it in the dish lattice.
const vertex=`#version 300 es
layout(location=0) in vec3 origin;
layout(location=1) in vec3 size;
layout(location=2) in vec3 spec;
uniform vec4 view;
uniform float progress;
out vec3 normal, eye, pos;
flat out int surface;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  int face=gl_VertexID/6, axis=face/2;
  int corner=int[6](0,1,2,2,1,3)[gl_VertexID%6];
  vec3 n=vec3(0.);
  n[axis]=face%2==0?1.:-1.;
  vec3 q=n;
  q[(axis+1)%3]=float(corner%2)*2.-1.;
  q[(axis+2)%3]=float(corner/2)*2.-1.;
  vec3 d=q*size*.5;
  mat2 tilt=turn(-spec.z), yaw=turn(spec.x);
  d.xz=tilt*d.xz;
  n.xz=tilt*n.xz;
  d.xy=yaw*d.xy;
  n.xy=yaw*n.xy;
  pos=origin+d;
  surface=int(spec.y)%6;
  if(spec.y>=6.){
    mat2 swivel=turn(-.53+1.36*progress);
    pos.xy=swivel*pos.xy;
    n.xy=swivel*n.xy;
  }
  normal=n;
  vec3 right=vec3(.94,.341,0.);
  vec3 front=normalize(vec3(right.y,-right.x,.29));
  vec3 local=pos-vec3(0.,0.,2.02);
  eye=front*10.-local;
  float z=dot(eye,front);
  vec2 plane=vec2(dot(local,right),dot(local,cross(front,right)));
  gl_Position=vec4(plane*vec2(view.w/view.x,view.w)+view.yz*z,z*1.01-.35,z);
}`;

const fragment=`#version 300 es
precision highp float;
in vec3 normal, eye, pos;
flat in int surface;
uniform float progress;
out vec4 color;
void main(){
  vec3 amber=vec3(1.,.405,.06), ice=vec3(.45,.84,1.);
  vec3 n=normal,v=normalize(eye);
  vec3 key=normalize(vec3(.48,-.37,.85));
  float rim=pow(1.-abs(dot(n,v)),3.);
  float specular=pow(max(dot(n,normalize(key+v)),0.),24.);
  vec3 base=surface==0?vec3(.17,.28,.41):surface==1?vec3(.49,.69,.85):vec3(.88,.43,.17);
  vec3 c=base*(.46+.65*max(dot(n,key),0.))+.42*specular+.32*ice*rim;
  float sweep=fract(atan(pos.y,pos.x)/6.283185+.75);
  if(surface==3) c=amber*(pos.z>1.||sweep<progress?1.4:.45);
  if(surface==4) c=ice;
  if(surface==5) c=progress==1.?vec3(.35,1.,.68):vec3(1.,.85,.52);
  color=vec4(c,1.);
}`;

/** @type {import('./RoomCanvas.jsx').Room} */
const room={
  name:'signal',geometry,vertex,fragment,vertices:36,
  entries:['ready','name','email','type','message','sending','sent'].map(slug=>({slug})),
  marker:'signalStage',view:(_,aspect)=>[0,0,Math.min(3.28,aspect*3.4)],
  focus:()=>.5,position:level=>level,
};

/** @param {{stage:number}} props */
export default function Signal({stage}){
  return <RoomCanvas room={room} stage={stage}/>;
}
