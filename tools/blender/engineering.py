"""Run in Blender with --background --factory-startup -P tools/blender/engineering.py.
Use -- --export with Engineering.blend to repack edited rectangular modules."""
import bpy
import json
import sys
from math import pi, sin, cos, tan
from pathlib import Path

root = Path(__file__).resolve().parent

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.mesh.primitive_cube_add(size=1)
    seed = bpy.context.object
    mesh = seed.data
    bpy.data.objects.remove(seed, do_unlink=True)
    for name, rgb in [('Steel','243348'),('Silver','7890a8'),('Ice','94eaff'),
                      ('Copper','ff802b'),('Source','265678'),('Glass','264871')]:
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = tuple((v/255)**2.2 for v in bytes.fromhex(rgb))+(1,)
        mesh.materials.append(mat)

    def box(x,y,z,w,d,h,m=0,a=0,tier=0):
        obj = bpy.data.objects.new(mesh.materials[m].name, mesh)
        bpy.context.scene.collection.objects.link(obj)
        obj.location = (x,y,z)
        obj.scale = (w,d,h)
        obj.rotation_euler.z = a
        obj['tier'] = tier
        obj.material_slots[0].link = 'OBJECT'
        obj.material_slots[0].material = mesh.materials[m]

    def ring(r,z,d,h,m,n=48,tier=0):
        for i in range(n):
            a = 2*pi*i/n
            box(r*sin(a),-r*cos(a),z,2*r*tan(pi/n)+.002,d,h,m,a,tier)

    # Skylight, radial ceiling baffles, full-height window bays and recessed floor tracks.
    box(0,0,-.11,40,40,.2)
    for i in range(36):
        a = i*pi/18
        x,y = sin(a),-cos(a)
        box(12*x,12*y,4,2.1,.1,8,5,a)
        box(11.7*x,11.7*y,4,.15,.36,8,0,a)
        box(8*x,8*y,7.7,.17,9,.56,0,a)
        box(8*x,8*y,7.4,.045,8,.025,2,a)
        box(8*x,8*y,0,.04,9,.01,1,a)
        if i%3 == 0:
            box(9*x,9*y,3.7,.55,.7,7.4,0,a)
            box(8.64*x,8.64*y,3.65,.05,.03,7,3,a)
    for z in (.45,1,3.6,5.9,7.15):
        ring(11.65,z,.24,.11,0,36)
    for r in (3.6,4.9,7.6):
        ring(r,.002,.035,.01,1)
        ring(r,7.25,.32,.35,0)
        ring(r,7.06,.045,.04,2)
    # Fixed foundation, concentric rails and mast.
    box(0,0,.18,4.6,4.6,.36)
    for r,z,m,h in [(3.2,.12,0,.24),(3.04,.26,3,.035),(2.8,.34,1,.14),(2.65,.46,0,.22),(2.55,.58,2,.035)]:
        ring(r,z,.38,h,m)
    for i in range(12):
        a=i*pi/6
        box(.72*sin(a),-.72*cos(a),3.7,.17,.17,7.4,2 if i%3==0 else 1,a)
    # Nine exposed floors. Each has readable source on its curved fascia.
    for k in range(1,10):
        z=.49+k*.56
        for r,d,h,m,dz in [(1.6,1.68,.095,0,0),(2.44,.055,.035,1,0),
                           (2.33,.04,.34,4,.235),(2.38,.045,.026,3,.44)]:
            ring(r,z+dz,d,h,m,24,k)
        for i in range(8):
            a=i*pi/4
            box(2.46*sin(a),-2.46*cos(a),z+.24,.09,.13,.56,1,a,k)
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'Engineering.blend'),compress=True)

if '--export' not in sys.argv:
    build()
# Keep the exact draw order, sharing repeated floor plans and member profiles.
plans, profiles, placements, parts = {}, {}, [], []
for obj in bpy.context.scene.objects:
    if obj.type == 'MESH':
        x,y,z,w,d,h,a = (round(v,5) for v in [*obj.location,*obj.scale,obj.rotation_euler.z])
        material = obj.data.materials.find(obj.material_slots[0].material.name)
        placements.append(plans.setdefault((x,y,a),len(plans)))
        parts.append(profiles.setdefault((z,w,d,h,material,obj['tier']),len(profiles)))
data = dict(plans=list(plans),profiles=list(profiles),placements=placements,parts=parts)
(root/'engineering.json').write_text(json.dumps(data,separators=(',',':')))
