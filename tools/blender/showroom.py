"""Build with Blender -b --factory-startup -P tools/blender/showroom.py.
Repack edited boxes with -b tools/blender/Showroom.blend -P tools/blender/showroom.py -- --export.
Z up, front at negative Y. Tilt around local Y before yaw around Z.
"""
import bpy
import json
import sys
from math import pi, sin, cos, tan, atan2, hypot
from pathlib import Path

root = Path(__file__).resolve().parent

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.mesh.primitive_cube_add(size=1)
    seed = bpy.context.object
    mesh = seed.data
    bpy.data.objects.remove(seed, do_unlink=True)
    for name, rgb in [('Slate','203044'),('Titanium','a7c2cf'),('Ember','ff7620'),
                      ('Light','cef5ff'),('Sky','355777'),('Brass','ae6931'),('Porcelain','ebf3fe')]:
        mat=bpy.data.materials.new(name)
        mat.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(rgb))+(1,)
        mesh.materials.append(mat)

    def group(name):
        coll=bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(coll)
        return coll

    def box(x,y,z,w,d,h,m=0,yaw=0,tilt=0):
        obj=bpy.data.objects.new(mesh.materials[m].name,mesh)
        room.objects.link(obj)
        obj.location=(offset+x,y,z)
        obj.scale=(w,d,h)
        obj.rotation_euler=(0,tilt,yaw)
        obj.material_slots[0].link='OBJECT'
        obj.material_slots[0].material=mesh.materials[m]

    def stroke(x,z,u,v,y,w,d,m):
        box((x+u)/2,y,(z+v)/2,hypot(u-x,v-z)+.006,d,w,m,0,-atan2(v-z,u-x))

    def ring(r,z,w,h,m,n=32):
        for i in range(n):
            a=2*pi*i/n
            box(r*sin(a),-r*cos(a),z,2*r*tan(pi/n)+.002,w,h,m,a)

    room=group('Panorama')
    offset=0
    box(12,6,3.6,96,.1,7.2,4)
    box(12,0,7.25,94,20,.2)
    for i in range(-9,19):
        x=i*3-1.5
        box(x,5.7,3.6,.105,.2,7.2)
        box(x,0,7,.16,14,.32)
        box(x,0,6.82,.045,14,.018,3)
        if i%3==0:
            box(x,3.8,3.5,.46,.46,7)
            box(x,3.56,3.5,.028,.025,7,2)
    for z in (.12,1.12,5.6,6.95):
        box(12,5.6,z,92,.14,.075)
    for y in (3.3,-3.3):
        box(12,y,.012,88,.034,.024,2)
        box(12,y,6.58,88,.09,.06,2)

    for i,name in enumerate(['My Teachers Toolbox','UnderFire AI','Founders Helm','Crew Advisors']):
        room=group(name)
        offset=9*i
        for r,z,w,h,m in [(2,.15,.45,.3,0),(2.18,.32,.05,.045,2),(1.96,.42,.35,.14,1),
                          (1.87,.57,.34,.17,0),(1.94,.67,.08,.026,3),(2.36,6.38,.18,.22,0),(2.36,6.25,.09,.045,3)]:
            ring(r,z,w,h,m)
        box(0,0,.34,2.92,2.92,.68)
        if i==0:
            # Open folio, fanned leaves and fine engraved lines.
            box(0,0,1.04,.22,.55,.77,5)
            for side in (-1,1):
                for j in range(8):
                    top=2.04+j*.195
                    end=side*(1.94-j*.103)
                    stroke(0,1.37,end,top,0,.062,2.13,5 if j==0 else 6)
                    stroke(0,1.37,end,top,-1.08,.025,.035,2 if j in (0,7) else 1)
                for k in range(6):
                    stroke(side*.21,1.65,side*1.09,3.07,-.79+.3*k,.025,.06,5)
        if i==1:
            # Swept metal flame fins taper to separate tips.
            for k in range(-7,8):
                t=k/7
                def point(u):
                    return (t*1.42*(1-u**1.6)*(.71+.42*sin(u*pi))+.46*sin(6*u)-.23*u,
                            .72+(3.91-1.45*abs(t))*u)
                for j in range(14):
                    stroke(*point(j/14),*point((j+1)/14),abs(t)*.49,.078,.34,2 if k%3==0 else 5)
        if i==2:
            box(0,.15,1.65,.27,.24,2,1)
            for j in range(10):
                a=j*pi/5
                stroke(0,2.77,1.86*cos(a),2.77+1.86*sin(a),0,.095,.21,1)
                stroke(1.6*cos(a),2.77+1.6*sin(a),1.94*cos(a),2.77+1.94*sin(a),0,.14,.24,5)
            for r,w,m in [(1.4,.19,5),(1.52,.037,2),(.32,.21,1),(.16,.09,2)]:
                for k in range(40):
                    a=k*pi/20
                    b=a+pi/20
                    stroke(r*cos(a),2.77+r*sin(a),r*cos(b),2.77+r*sin(b),-.09,w,.26,m)
        if i==3:
            ring(1.03,1.92,.65,.18,1)
            ring(1.33,1.89,.055,.056,2)
            ring(.56,1.3,.17,1.2,0)
            for j in range(7):
                a=(j+.5)*2*pi/7
                x,y=sin(a),-cos(a)
                box(1.57*x,1.57*y,1.21,.17,.21,1,1,a)
                box(1.57*x,1.57*y,1.68,.88,.62,.14,5,a)
                box(1.85*x,1.85*y,2.32,.85,.14,1.32,0,a)
                box(1.85*x,1.85*y,3,.86,.15,.045,2,a)
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'Showroom.blend'),compress=True)

if '--export' not in sys.argv:
    build()
plans,profiles,placements,parts={},{},[],[]
for obj in bpy.context.scene.objects:
    if obj.type=='MESH':
        x,y,z,w,d,h,a,b=(round(v,5) for v in [*obj.location,*obj.scale,obj.rotation_euler.z,obj.rotation_euler.y])
        material=obj.data.materials.find(obj.material_slots[0].material.name)
        placements.append(plans.setdefault((x,y,a),len(plans)))
        parts.append(profiles.setdefault((z,w,d,h,material,b),len(profiles)))
data=dict(plans=list(plans),profiles=list(profiles),placements=placements,parts=parts)
(root/'showroom.json').write_text(json.dumps(data,separators=(',',':')))
