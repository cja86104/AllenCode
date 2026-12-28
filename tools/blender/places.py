"""Build the roadside destinations. Re-export edited block transforms with
-b tools/blender/Places.blend --python-exit-code 1 -P tools/blender/places.py -- --export.
Local X points away from the road, Y into the site, Z up. One collection per site.
"""
import bpy
from pathlib import Path
import json
import math
import sys

root = Path(__file__).resolve().parent
target = root / "Places.blend"
names = ["Atrium", "Exchange", "Foundry", "Chalet", "Garden", "Chapel", "Workshop", "Build"]
colors = [(.045,.075,.12,1), (.13,.32,.45,1), (.95,.45,.1,1), (.3,.72,1,1), (.35,.17,.08,1), (.08,.27,.22,1)]

def box(x,y,z,w,d,h,material,angle=0):
    obj = bpy.data.objects.new("Beam", cube)
    group.objects.link(obj)
    obj.location = (x,y,z)
    obj.scale = (w/2,d/2,h/2)
    obj.rotation_euler.y = math.radians(angle)
    obj["finish"] = material
    obj.color = colors[material]

def windows(x,y,z,w,h,light):
    box(x,y,z,w,.08,h,1)
    for k in range(5):
        box(x+w*(k/4-.5),y-.07,z,.075,.14,h,0)
    box(x,y-.11,z+h*.45,w,.12,.055,light)

def pitch(x,y,z,w,d,slope):
    for side in (-1,1):
        length = math.hypot(w/2,slope)
        angle = side*math.degrees(math.atan2(slope,w/2))
        box(x+side*w/4,y,z+slope/2,length+.12,d,.2,0,angle)
        box(x+side*w/4,y-d/2,z+slope/2,length,.09,.07,2,angle)

if "--export" not in sys.argv:
    if target.exists():
        raise FileExistsError("Preserving Places.blend. Use --export.")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.mesh.primitive_cube_add()
    cube = bpy.context.object.data
    bpy.data.objects.remove(bpy.context.object, do_unlink=True)
    for index, name in enumerate(names):
        group = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(group)
        group.instance_offset = ((index%4)*11,(index//4)*13,0)
        box(.9,0,-.12,6.1,5.4,.58,0)
        box(.9,-2.72,.09,6,.08,.06,2 if index>=3 else 3)
        for step in range(3):
            box(0,-2.9-step*.39,.08-step*.08,2.45,.4,.15,4 if index>=3 else 0)
        if index < 3:
            for level in range([2,3,2][index]):
                h = 2.28*level
                x = .83+(.6 if (level+index)%2 else 0)
                box(x,.55,h+1.2,4.8,3.2,2.12,0)
                windows(x,-1.1,h+1.21,4.48,1.72,3)
                box(x,.05,h+2.3,5.45,4.6,.23,1)
                box(x,-2.27,h+2.3,5.46,.09,.065,3 if level else 2)
                for k in range(4):
                    box(x-2.28+k*1.52,-1.78,h+1.23,.12,.24,2.2,0)
            if index==0:
                for i in range(6):
                    box(2+i*.29,-1.9,2.85,.125,.55,5.4-i*.32,1)
            if index==1:
                box(2.85,.6,7.24,1.4,2,.68,0)
                box(2.85,.6,8.04,.055,.055,1.3,3)
            if index==2:
                for i in range(3):
                    box(-.4+1.58*i,0,5.04,1.64,3.85,.12,1,-24)
                    box(-.4+1.58*i,-1.93,5.04,1.64,.1,.07,2,-24)
        elif index < 7:
            eave = [2.7,2.25,3.18,3.55][index-3]
            slope = [2.55,1.3,3.4,1.65][index-3]
            pitch(.87,0,eave,5.8,4.95,slope)
            box(.87,1.96,eave/2,5.15,.16,eave,4)
            for side in (-1,1):
                for k in range(4):
                    box(.87+side*2.53,-2.15+k*1.37,eave/2,.18,.19,eave,4)
                box(.87+side*2.53,0,eave-.14,.19,4.7,.18,2)
            if index==3:
                box(2.4,1,2.35,.58,.65,4.7,4)
                windows(.87,-1.48,1.37,4.75,2.22,2)
                box(.25,-1.6,1.27,1.12,.2,2.35,4)
            if index==4:
                for i in range(4):
                    for side in (-1,1):
                        x=.87+side*1.68
                        box(x,1.25-i*.88,.5,.68,.68,.7,4)
                        box(x,1.25-i*.88,1.16,.8,.8,.96,5,15*side)
            if index==5:
                for i in range(3):
                    pitch(.87,-1.8+i*1.52,2.98,5,.16,3.01)
                    for side in (-1,1):
                        box(.87+side*1.72,-1.8+i*1.52,.55,1.05,.45,.18,4)
            if index==6:
                windows(.9,1.78,2.11,4.56,2.29,2)
                box(.6,-.86,1.13,3.4,1.13,.16,4)
                for x in (-.86,2.06):
                    box(x,-.86,.62,.18,.91,1,0)
                for x in (-.42,1.62):
                    box(x,-.86,3.03,.045,.045,1.86,0)
                    box(x,-.86,2.16,.69,.69,.17,2)
                for k in range(4):
                    box(2.78,.42,.58+.65*k,.81,1.94,.12,4)
        else:
            for i in range(6):
                z=.4+i*.86
                for x in (-1.3,3.1):
                    box(x,0,z+.4,.13,3.72,.77,1)
                box(.9,0,z,4.65,3.91,.12,0)
                box(.9,-1.98,z,4.64,.09,.065,2 if i%2 else 3)
        for obj in group.objects:
            obj.location += group.instance_offset
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(target))

sites = []
for name in names:
    group = bpy.data.collections[name]
    blocks = []
    for obj in group.objects:
        m = obj.matrix_world.copy()
        m.translation -= group.instance_offset
        blocks.append([obj["finish"],*[round(v,4) for row in list(m)[:3] for v in row]])
    sites.append(blocks)
(root / "places.json").write_text(json.dumps(sites,separators=(",",":"),allow_nan=False),encoding="utf8")
