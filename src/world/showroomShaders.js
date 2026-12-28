// @ts-check
export const vertex = `#version 300 es
layout(location=0) in vec3 origin;
layout(location=1) in vec3 size;
layout(location=2) in vec3 spec;
uniform vec4 view;
uniform float progress;
out vec3 pos, normal;
flat out float material, reflection;
mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  // The second cube mirrors the same member in the polished floor.
  int face=(gl_VertexID%36)/6, axis=face/2;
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
  reflection=gl_VertexID>=36?1.:0.;
  float center=27.*progress;
  float yaw=.19*cos(progress*9.42478);
  vec2 local=rotate(yaw)*(pos.xy-vec2(center,0.));
  vec2 plane=rotate(-.177)*vec2(mix(pos.z,-pos.z,reflection)-2.54,local.y+8.3);
  plane.x-=8.3*sin(.177);
  gl_Position=vec4(vec2(local.x*view.w/view.x,plane.x*view.w)+view.yz*plane.y,plane.y*1.002-.12,plane.y);
}`;

export const fragment = `#version 300 es
precision highp float;
in vec3 pos, normal;
flat in float material,reflection;
uniform float progress;
out vec4 color;
float noise(vec2 p){
  vec3 q=fract(p.xyx*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
void main(){
  vec3 amber=vec3(1.,.39,.09), ice=vec3(.58,.82,1.);
  vec3 eye=vec3(27.*progress,-8.3,4.0);
  vec3 ray=normalize(eye-pos);
  float spot=exp(-.085*pow(abs(pos.x-eye.x),2.));
  float key=max(dot(normal,normalize(vec3(-.6,-.55,.8))),0.);
  float shine=pow(max(0.,dot(reflect(-ray,normal),normalize(vec3(.32,-.5,.75)))),12.);
  float edge=pow(1.-abs(dot(normal,ray)),3.);
  vec3 steel=ice*(.12+.28*key+.36*edge+.13*spot)+shine;
  vec3 c=steel*.27;
  if(material==1.) c=steel;
  if(material==2.) c=amber*(.85+.55*spot);
  if(material==3.) c=ice*1.5;
  if(material==5.) c=vec3(.48,.16,.052)+amber*(key*.59+.33*edge)+shine;
  if(material==6.){
    c=vec3(.39,.47,.56)+ice*(key*.41+edge*.24)+shine;
    // Engraved rules parallel to the open book's spine.
    float line=(pos.y+.83)*5.;
    float margin=.78+.21*noise(vec2(floor(line),2.));
    if(normal.z>.34 && pos.z>1.68 && pos.z<3.25 && abs(pos.y)<.84 &&
       abs(pos.x)<margin && fract(line)<.22) c*=.42;
  }
  if(material==4.){
    float sky=exp(-abs(pos.z-2.23)*.66);
    c=vec3(.026,.06,.14)+ice*(.53*sky+.018*sin(pos.x+pos.z));
    for(int i=0;i<3;i++){
      float l=float(i);
      float x=(pos.x+progress*(6.-l*2.))*(1.38-.34*l);
      float id=floor(x);
      float h=.5+noise(vec2(id,l))*(4.-l*.71);
      float u=fract(x);
      if(pos.z<h && u<.94){
        vec2 grid=vec2(u*8.,pos.z*12.);
        float lamp=noise(floor(grid)+id);
        c=vec3(.02,.046,.085)+ice*(.17-.075*l+.033*u);
        if(fract(grid.x)<.44 && fract(grid.y)<.52 && lamp>.71)
          c+=mix(ice,amber,step(.91,lamp))*(.22+.34*lamp);
        if(pos.z>h-.035 && noise(vec2(id,5.))>.7) c+=amber*.53;
      }
    }
  }
  if(reflection>.5){
    vec3 floorPos=mix(eye,vec3(pos.xy,-pos.z),eye.z/(eye.z+pos.z));
    vec2 seam=abs(fract(floorPos.xy*.5)-.5);
    c=c*(.31*exp(-pos.z*.48))+.026*ice;
    c+=amber*.04*exp(-abs(floorPos.y+3.3)*2.);
    if(min(seam.x,seam.y)<.004)c*=.48;
  }
  color=vec4(c,1.);
}`;
