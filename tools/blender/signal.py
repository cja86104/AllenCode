"""Blender 5.3 background build. Use -- --export with Signal.blend to repack the live model."""
import bpy
from math import pi, cos, sin, atan2, hypot
from mathutils import Vector
from pathlib import Path
import json
import sys

root = Path(__file__).resolve().parent

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.mesh.primitive_cube_add(size=1)
    seed=bpy.context.object
    mesh=seed.data
    bpy.data.objects.remove(seed,do_unlink=True)
    for name,color in [('Carbon','152337'),('Steel','73849b'),('Copper','c47539'),
                       ('Ember','ff7415'),('Ice','8cdfff'),('Receiver','fff2cc')]:
        mat=bpy.data.materials.new(name)
        mat.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(color))+(1,)
        mesh.materials.append(mat)

    def box(x,y,z,w,d,h,m=0,a=0,b=0):
        obj=bpy.data.objects.new(mesh.materials[m].name,mesh)
        group.objects.link(obj)
        obj.location=(x,y,z)
        obj.scale=(w,d,h)
        obj.rotation_euler=(0,b,a)
        obj.material_slots[0].link='OBJECT'
        obj.material_slots[0].material=mesh.materials[m]

    def beam(p,q,t,m):
        x,y,z=(p+q)/2
        v=q-p
        box(x,y,z,v.length+.003,t,t,m,atan2(v.y,v.x),-atan2(v.z,hypot(v.x,v.y)))

    def collection(name):
        c=bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(c)
        return c

    group=collection('Azimuth drive')
    for z,r,w,h,m in [(.09,1.8,.36,.18,0),(.21,1.77,.18,.04,3),(.33,1.62,.38,.17,1),
                      (.49,1.42,.4,.15,0),(.58,1.25,.07,.035,4),(.67,.76,1.13,.16,0),(.81,.74,.19,.1,2)]:
        for i in range(48):
            a=2*pi*i/48
            box(r*sin(a),-r*cos(a),z,.132*(r+w/2),w,h,m,a)
    for i in range(48):
        a=pi*i/24
        box(1.818*sin(a),-1.818*cos(a),.33,.044,.03,.12 if i%4==0 else .055,3 if i%4==0 else 0,a)
    for s in [-1,1]:
        x=s*.68
        for y in [-.64,.64]:
            beam(Vector((x,y,.77)),Vector((x,0,2.06)),.18,1)
            beam(Vector((x+s*.11,y,.77)),Vector((x+s*.11,0,2.06)),.038,3)
        box(x,0,2,.4,.54,.46,0)
        box(x+s*.22,0,2,.07,.27,.27,2)
    box(0,0,2,1.7,.25,.26,1)
    group=collection('Parabolic lattice')
    axis=Vector((0,-.8,.6))
    center=Vector((0,0,2.25))
    def point(r,i):
        a=2*pi*i/48
        return center+Vector((r*cos(a),.6*r*sin(a),.8*r*sin(a)))+axis*(.15*r*r)
    for j in range(1,10):
        r=j*.25
        for i in range(48):
            beam(point(r,i),point(r,i+1),.052 if j==9 else .019,3 if j==9 else 1 if j%3==0 else 0)
            if i%2==0:
                beam(point(r-.25,i),point(r,i),.037 if i%6==0 else .016,2 if i%6==0 else 1)
    group=collection('Feed horn')
    feed=center+axis*1.67
    for i in [4,20,36]:
        beam(point(1.99,i),feed,.037,4)
    beam(feed-axis*.17,feed+axis*.1,.27,2)
    beam(feed+axis*.1,feed+axis*.24,.19,5)
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'Signal.blend'),compress=True)

if '--export' not in sys.argv:
    build()
rows=[]
for obj in bpy.context.scene.objects:
    if obj.type=='MESH':
        material=obj.data.materials.find(obj.material_slots[0].material.name)
        # The bowl dips below the pivot. Tag every moving part by collection, not height.
        if bpy.data.collections['Azimuth drive'] not in obj.users_collection:
            material+=6
        rows.append([round(v*100000) for v in [*obj.location,*obj.scale,obj.rotation_euler.z,material,obj.rotation_euler.y]])
(root/'signal.json').write_text(json.dumps(list(zip(*rows)),separators=(',',':')))
