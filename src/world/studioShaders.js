// @ts-check
export const vertex=`#version 300 es
layout(location=0) in vec3 origin;
layout(location=1) in vec3 size;
layout(location=2) in vec3 spec;
uniform vec4 view;
uniform float progress;
out vec3 pos,normal;
flat out float material;
mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  float bay=round(progress);
  float turn=progress-bay;
  int face=gl_VertexID/6, axis=face/2;
  float side=face%2==0?1.:-1.;
  int corner=int[6](0,1,2,2,1,3)[gl_VertexID%6];
  vec3 n=vec3(0.), q=vec3(0.);
  n[axis]=side;
  q[axis]=side;
  q[(axis+1)%3]=float(corner%2)*2.-1.;
  q[(axis+2)%3]=float(corner/2)*2.-1.;
  vec3 p=q*size*.5;
  p.xz=rotate(-spec.z)*p.xz;
  n.xz=rotate(-spec.z)*n.xz;
  p.xy=rotate(spec.x)*p.xy;
  n.xy=rotate(spec.x)*n.xy;
  pos=p+origin;
  normal=n;
  material=spec.y;
  if(origin.x>25.){
    float slot=round((origin.x-40.)/10.);
    if(slot!=bay){gl_Position=vec4(2.,2.,2.,1.);return;}
    pos.x-=40.+slot*10.;
    pos.z-=4.*smoothstep(.32,.5,abs(turn));
  }
  if(abs(origin.x)>25. || (abs(origin.x)<.1 && origin.z>=-.28 && origin.z<0.)){
    mat2 spin=rotate(-.32+.95*turn);
    pos.xy=spin*pos.xy;
    normal.xy=spin*normal.xy;
  }
  vec2 plane=rotate(-.31)*vec2(pos.z-1.28,pos.y+8.7);
  plane.x-=8.7*sin(.31);
  gl_Position=vec4(vec2(pos.x*view.w/view.x,plane.x*view.w)+view.yz*plane.y,plane.y*1.002-.12,plane.y);
}`;

export const fragment=`#version 300 es
precision highp float;
in vec3 pos,normal;
flat in float material;
out vec4 color;
float hash(vec2 p){
  vec3 q=fract(p.xyx*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
void main(){
  vec3 warm=vec3(1.,.58,.26);
  vec3 c=vec3(.12,.19,.23);
  if(material==1.) c=vec3(.96,.86,.69);
  if(material==2.) c=vec3(.79,.39,.19);
  if(material==5.) c=vec3(.21,.54,.47);
  if(material==6.) c=vec3(.84,.22,.085);
  if(material==7.){
    float v=pos.y+.016*sin(3.*pos.x+pos.y);
    float grain=.9+.043*sin(64.*v)+.06*sin(97.*v+.2*pos.x);
    c=vec3(.54,.285,.15)*grain;
  }
  float key=max(0.,dot(normal,normalize(vec3(-.68,-.54,.94))));
  float pool=exp(-.053*dot(pos.xy,pos.xy));
  c*=vec3(.44,.47,.56)+(.35*pool+.52*key)*vec3(1.,.93,.77);
  c+=warm*.22*max(0.,normal.y);
  if(material==3.) c=vec3(1.,.74,.38);
  if(material==4.){
    float horizon=exp(-abs(pos.z-1.72)*.43);
    c=mix(vec3(.105,.13,.31),vec3(.99,.54,.31),horizon);
    float sun=distance(pos.xz,vec2(2.2,3.48));
    c+=vec3(1.,.67,.29)*(.45*exp(-sun)+1.-smoothstep(.55,.58,sun));
    for(int i=0;i<3;i++){
      float layer=float(i);
      float x=(pos.x+layer)*(1.51-layer*.32);
      float height=hash(vec2(floor(x),layer))*2.13+1.56-layer*.71;
      if(pos.z<height && fract(x)<.96){
        c=mix(vec3(.42,.29,.34),vec3(.07,.1,.18),layer*.47);
        vec2 grid=vec2(fract(x)*8.,pos.z*10.);
        if(fract(grid.x)<.36 && fract(grid.y)<.51 && hash(floor(grid)+floor(x))>.69) c+=warm*.55;
      }
    }
  }
  color=vec4(c,1.);
}`;
