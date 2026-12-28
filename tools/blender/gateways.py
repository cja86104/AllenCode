"""Generate the fork in Blender factory mode. Re-export edits with
-b tools/blender/Gateways.blend --python-exit-code 1 -P tools/blender/gateways.py -- --export.
"""
from pathlib import Path
import math
import json
import sys
import bpy

root = Path(__file__).resolve().parent
target = root / "Gateways.blend"
names = ["Business", "Templates"]
if "--export" not in sys.argv:
    if target.exists():
        raise FileExistsError("Use --export to preserve Gateways.blend")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for side, name in zip((-1, 1), names):
        group = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(group)
        for i in range(3):
            depth = 50 + i*1.35
            center = side*(3.85+i*.54)
            w = 2.96
            if side < 0:
                path = [(-w,-.65),(-w,3.85),(-2.1,5.25),(2.1,5.25),(w,3.85),(w,-.65)]
            else:
                path = [(-w,-.65)] + [(-w*math.cos(t*math.pi/24),3+2.55*math.sin(t*math.pi/24)) for t in range(25)] + [(w,-.65)]
            verts, faces = [], []
            for x,h in path:
                k = len(verts)
                for d,r in [(0,0),(0,1),(.42,1),(.42,0)]:
                    verts.append((center+x*(1-.085*r),depth+d,h*(1-.064*r)))
                if k:
                    for j in range(4):
                        n = (j+1)%4
                        faces.append((k-4+j,k-4+n,k+n,k+j))
            mesh = bpy.data.meshes.new(name)
            mesh.from_pydata(verts, [], faces)
            mesh.update()
            group.objects.link(bpy.data.objects.new(name,mesh))
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(target))

arches = []
for name in names:
    ribs = []
    for obj in bpy.data.collections[name].objects:
        rib = []
        for vertex in obj.data.vertices:
            x,d,h = obj.matrix_world @ vertex.co
            rib.append([round(x,3),round(h,3),round(-d,3)])
        if len(rib)%4:
            raise ValueError("Keep the four-corner rib sections")
        ribs.append(rib)
    arches.append(ribs)
(root/"gateways.json").write_text(json.dumps(arches,separators=(",",":"),allow_nan=False)+"\n",encoding="ascii")
