// @ts-check
// Blender coordinates, Z up. Each instance is one rectangular structural member.
export const vertex = `#version 300 es
layout(location=0) in vec3 origin;
layout(location=1) in vec3 size;
layout(location=2) in vec3 spec;
uniform vec4 view; // aspect, horizontal offset, vertical offset, focal length
uniform float progress;
out vec3 pos, normal;
flat out float material, tier;
out float light, assembled;
void main(){
  int face=gl_VertexID/6, axis=face/2;
  float side=face%2==0?1.:-1.;
  int corner=int[6](0,1,2,2,1,3)[gl_VertexID%6];
  vec3 n=vec3(0.), q=vec3(0.);
  n[axis]=side;
  q[axis]=side;
  q[(axis+1)%3]=float(corner%2)*2.-1.;
  q[(axis+2)%3]=float(corner/2)*2.-1.;
  tier=spec.z;
  material=spec.y;
  float currentLevel=1.+progress*8.;
  light=tier==0.?0.:1.-smoothstep(0.,1.1,abs(tier-currentLevel));
  float build=tier==0.?1.:smoothstep(-.95,.25,currentLevel-tier);
  float a=spec.x;
  mat2 rot=mat2(cos(a),sin(a),-sin(a),cos(a));
  normal=vec3(rot*n.xy,n.z);
  assembled=build;
  vec3 delta=q*size*.5;
  pos=origin+vec3(rot*delta.xy,delta.z);
  if(tier>0.){
    float turn=(1.-build)*.48;
    pos.xy=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*pos.xy;
    pos.z+=(1.-build)*.87;
  }
  float angle=.34+progress*1.25;
  vec2 front=vec2(sin(angle),-cos(angle));
  vec3 p=vec3(dot(pos.xy,vec2(-front.y,front.x)),pos.z-3.42,8.45-dot(pos.xy,front));
  float pitch=.17-progress*.37;
  p.yz=mat2(cos(pitch),-sin(pitch),sin(pitch),cos(pitch))*p.yz;
  p.y-=8.45*sin(pitch);
  gl_Position=vec4(p.xy*vec2(view.w/view.x,view.w)+view.yz*p.z,p.z*1.002-.16,p.z);
}`;

export const fragment = `#version 300 es
precision highp float;
in vec3 pos,normal;
in float light, assembled;
flat in float material,tier;
uniform sampler2D lettering;
out vec4 color;
void main(){
  float r=length(pos.xy);
  float facing=max(0.,dot(normal,normalize(vec3(-.4,-.65,.8))));
  vec3 ice=vec3(.44,.8,1.),fire=vec3(1.,.42,.09);
  float edge=pow(max(0.,cos(atan(pos.y,pos.x)*6.)),18.);
  vec3 steel=vec3(.06,.1,.16)+ice*(.16*facing+.08*edge);
  vec3 c=steel;
  if(material==1.) c=steel*1.65;
  if(material==2.) c=ice*(r<1.?.76:1.25);
  if(material==3.) c=fire*(tier==0.?1.:.35+light*1.4);
  if(material==4.){
    if(assembled<.02 && abs(normal.z)>.5) discard;
    vec2 uv=vec2(atan(pos.y,pos.x)*.63661977+.5,(tier-.5-(pos.z-(.725+tier*.56))/.38)/9.);
    float ink=texture(lettering,uv).r;
    if(ink<.24*(1.-assembled)) discard;
    c=vec3(.026,.066,.11)+ice*(edge*.09+facing*.07)+mix(ice,fire,light)*ink*(.72+light);
  }
  if(material==5.){
    float horizon=exp(-abs(pos.z-2.8)*.56);
    c=vec3(.04,.09,.16)+ice*(.48*horizon+.055*sin(pos.x*.8+pos.y));
    vec2 grid=vec2(atan(pos.y,pos.x)*22.,pos.z*5.);
    float h=fract(sin(floor(grid.x)*43.3)*763.8);
    if(pos.z<1.2+h*2.3){
      c*=.34;
      vec2 cell=fract(grid*vec2(6.,1.));
      if(cell.x<.38 && cell.y<.48 && fract(sin(dot(floor(grid*vec2(6.,1.)),vec2(33.,72.)))*932.)>.72) c+=mix(ice,fire,h)*.52;
    }
  }
  if(pos.z<.005 && material==0.){
    c=vec3(.035,.055,.09)+ice*(.07+.11*edge)+fire*.33*exp(-abs(r-3.1)*1.6);
  }
  if(tier>0.) c=c*(.68+.32*assembled)+fire*light*.09;
  color=vec4(c,1.);
}`;
