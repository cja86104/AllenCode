"""Blender 5.3 background build. Pass -- --export to repack the open edited Workbench.blend."""
import bpy
import json
import sys
from math import sin, cos, pi, tan
from pathlib import Path

root = Path(__file__).resolve().parent

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.mesh.primitive_cube_add(size=1)
    seed=bpy.context.object
    mesh=seed.data
    bpy.data.objects.remove(seed,do_unlink=True)
    for name,color in zip(['Gunmetal','Steel','Brass','Porcelain','Heat','Ice','Ticket','Source','Oak'],
                          ['182637','8cabc3','ca7842','eee2c5','ff7515','64dcff','f5deb2','132438','885133']):
        mat=bpy.data.materials.new(name)
        mat.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(color))+(1,)
        mesh.materials.append(mat)
    def box(x,y,z,w,d,h,m=0,a=0):
        obj=bpy.data.objects.new(mesh.materials[m].name,mesh)
        group.objects.link(obj)
        obj.location=(x,y,z)
        obj.scale=(w,d,h)
        obj.rotation_euler.z=a
        obj.material_slots[0].link='OBJECT'
        obj.material_slots[0].material=mesh.materials[m]
    def ring(x,y,z,r,h,m,n=24,t=.04):
        for i in range(n):
            a=2*pi*i/n
            box(x+r*sin(a),y-r*cos(a),z,2*r*tan(pi/n),t,h,m,a)
    for name in ['Turntable','Kitchen','Studio']:
        group=bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(group)
        if name=='Turntable':
            for z,r,h,m in [(.09,3.24,.18,0),(.2,3.18,.035,2),(.3,3.07,.16,0),(.4,3.03,.03,1)]:
                ring(0,0,z,r,h,m,64,.15)
            for i in range(64):
                a=pi*i/32
                box(1.5*sin(a),-1.5*cos(a),.35,.32,3,.09,0,a)
                box(3.22*sin(a),-3.22*cos(a),.1,.045,.08,.085,4 if i%8==0 else 1,a)
            box(0,0,2.17,4.42,.18,3.55)
            for x in [-2.25,2.25]:
                box(x,0,2.18,.11,.25,3.58,2)
                box(x,0,4,.12,.28,.06,4)
            for i in range(23):
                box(-2.09+i*.19,.11,2.2,.045,.08,3.44,1)
        if name=='Kitchen':
            box(0,-.94,1.15,4.18,1.62,1.4)
            box(0,-.94,1.88,4.26,1.72,.13,1)
            for x in [-1.03,1.03]:
                box(x,-1.77,1.02,2,.08,.99,1)
                box(x,-1.82,.94,1.76,.05,.62)
                box(x,-1.9,1.41,1.7,.12,.07,2)
                for i in range(5):
                    box(x,-1.87,.74+i*.09,1.54,.02,.015,1)
                for i in range(4):
                    u=x-.72+.48*i
                    box(u,-1.83,1.68,.22,.17,.21,1)
                    box(u,-1.93,1.72,.03,.04,.08,4)
                ring(x,-1,1.98,.49,.05,4)
                ring(x,-1,2.07,.53,.14,0)
                ring(x,-1,2.29,.54,.37 if x<0 else .1,2 if x<0 else 1)
                if x<0:
                    ring(x,-1,2.5,.55,.06,1)
                    for side in [-1,1]: box(x+side*.61,-1,2.35,.24,.12,.07,1)
                else:
                    box(x,-1,2.22,1,.96,.14,0)
                    box(x+.84,-1.21,2.25,.89,.11,.1,2,-.25)
            box(0,-.65,3.95,4.73,1.62,.31,1)
            for i in range(24):
                box(-2.18+i*.19,-1.47,3.96,.12,.03,.21)
            box(0,-1.44,3.77,4.7,.07,.045,4)
            box(0,-.36,3.5,4.3,.11,.09,2)
            for i in range(7):
                x=-1.62+i*.54
                box(x,-.4,3.2,.42,.02,.55,6)
                box(x,-.43,3.48,.1,.04,.13,1)
        if name=='Studio':
            box(0,1,1.65,4.5,1.8,.18,8)
            box(0,1.91,1.64,4.5,.03,.04,5)
            for x in [-1.94,1.94]:
                for y in [.3,1.7]: box(x,y,1,.14,.14,1.25)
                box(x,1,.48,.19,1.7,.1,1)
            box(0,.25,1.59,4.1,.06,.06,5)
            for x,w in [(-.51,2.36),(1.41,1.23)]:
                box(x,.66,1.79,.76,.56,.07,1)
                box(x,.66,2.1,.15,.12,.68,1)
                box(x,.67,2.89,w+.14,.15,1.62 if x>0 else 1.45)
                box(x,.765,2.89,w,.05,1.49 if x>0 else 1.32,7)
                box(x,.79,3.47,w,.02,.02,5)
            box(-.45,1.48,1.79,1.85,.62,.09)
            for i in range(14):
                for j in range(5):
                    box(-1.28+i*.127,1.26+j*.11,1.85,.108,.09,.05,1 if i else 4)
            box(-1.74,1.48,1.84,.34,.48,.17,1)
            ring(1.64,1.4,1.98,.21,.48,3)
            box(1.89,1.4,1.98,.16,.09,.21,3)
            for i in range(3): box(.99,1.4,1.8+i*.1,.53,.74,.09,[2,1,0][i],.15*i)
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'Workbench.blend'),compress=True)

if '--export' not in sys.argv:
    build()
rows=[]
for o in bpy.context.scene.objects:
    if o.type=='MESH':
        rows.append([round(v*100000) for v in [*o.location,*o.scale,o.rotation_euler.z,o.data.materials.find(o.material_slots[0].material.name),0]])
(root/'workbench.json').write_text(json.dumps(list(zip(*rows)),separators=(',',':')))
