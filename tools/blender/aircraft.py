"""Rebuild the Allen Code tow plane with Blender --background --factory-startup -P tools/blender/aircraft.py."""
import bpy
import json
import math
from pathlib import Path

root = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
palette = []
for name, color in [('Ivory','fff0cc'),('Signal','ff791e'),('Glass','246086'),('Graphite','192535'),('Prop','c6d9dc')]:
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*[int(color[i:i+2],16)/255 for i in (0,2,4)],1)
    palette.append(mat)

def part(name, points, faces, finish):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points,[],faces)
    mesh.update()
    mesh.materials.append(palette[finish])
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.scene.collection.objects.link(obj)

def loft(name, rings, finish, wing=False):
    verts, faces = [], []
    for axis, x, z, r, h in rings:
        for j in range(8):
            a = math.pi*j/4
            u,v = x+r*math.cos(a),z+h*math.sin(a)
            verts.append((u,axis,v) if wing else (axis,u,v))
    for i in range(0,len(verts)-8,8):
        for j in range(8):
            a,b = i+j,i+(j+1)%8
            faces.append((a,b,b+8,a+8))
    faces.extend([tuple(range(7,-1,-1)),tuple(range(len(verts)-8,len(verts)))])
    part(name,verts,faces,finish)

loft('Airframe',[(-2.45,0,.12,.07,.09),(-1.9,0,.1,.14,.14),(.12,0,0,.43,.4),(.96,0,0,.43,.38),(1.5,0,.01,.33,.32)],0)
loft('Cowling',[(1.42,0,0,.36,.34),(1.76,0,0,.31,.29),(1.82,0,0,.23,.23)],1)
loft('Canopy',[(-.74,0,.26,.12,.1),(.02,0,.38,.37,.35),(.69,0,.38,.34,.33),(1.1,0,.26,.26,.09)],2)
loft('Spinner',[(1.8,0,0,.16,.16),(2.12,0,0,.02,.02)],1)
for side in (-1,1):
    loft('Wing',[(0,.27,-.1,.61,.1),(side*2.9,.03,.02,.46,.07),(side*3.35,-.09,.08,.31,.04)],0,True)
    loft('Tip',[(side*3.1,0,.05,.42,.079),(side*3.46,-.12,.1,.22,.04)],1,True)
    loft('Stabilizer',[(0,-2,.17,.39,.06),(side*1.16,-2.24,.23,.18,.04)],1,True)
    loft('Landing wheel',[(side*.35,.72,-.61,.14,.14),(side*.48,.72,-.61,.14,.14)],3,True)
    y=side*.4
    part('Gear',[(.46,y,-.24),(.72,y,-.64),(.82,y,-.62),(.6,y,-.24)],[(0,1,2,3)],3)
    part('Livery',[(-2.27,side*.16,.13),(.14,side*.445,-.14),(1.46,side*.37,-.12),(1.46,side*.37,.04),(.14,side*.445,.02)],[(0,1,2,3,4)],1)
    part('Blade',[(1.9,0,0),(1.9,side*.1,side*.83),(1.9,0,side*1.07),(1.9,-side*.07,side*.42)],[(0,1,2,3)],4)
loft('Rudder',[(-2.45,0,.5,.03,.42),(-2.19,0,.54,.075,.42),(-1.59,0,.19,.03,.07)],1)
bpy.context.view_layer.update()
parts=[]
for obj in bpy.context.scene.objects:
    mesh=obj.data
    mesh.calc_loop_triangles()
    vertices=[]
    for vertex in mesh.vertices:
        x,y,z=obj.matrix_world @ vertex.co
        vertices.extend(round(v*1000) for v in (x,z,-y))
    parts.append([palette.index(mesh.materials[0]),vertices,[k for tri in mesh.loop_triangles for k in tri.vertices]])
(root/'aircraft.json').write_text(json.dumps(parts,separators=(',',':')),encoding='utf8')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Aircraft.blend'))
