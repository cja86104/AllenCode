"""Build the tower library in Blender factory mode. To export edits use
-b tools/blender/Metropolis.blend --python-exit-code 1 -P tools/blender/city.py -- --export.
Each separate mesh is a stack of horizontal four-corner floor plates.
"""
import bpy
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parent
target = root / "Metropolis.blend"
names = ["Relay", "Exchange", "Foundry"]
if "--export" not in sys.argv:
    if target.exists():
        raise FileExistsError("Preserving Metropolis.blend. Use --export.")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for i, name in enumerate(names):
        group = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(group)

        def block(label, levels):
            vertices, faces = [], []
            for x, y, z, w, d in levels:
                k = len(vertices)
                vertices.extend((x+a*w/2, y+b*d/2, z) for a,b in
                                [(-1,-1),(1,-1),(1,1),(-1,1)])
                if k:
                    for j in range(4):
                        n = (j+1)%4
                        faces.append((k-4+j,k-4+n,k+n,k+j))
            k = len(vertices)-4
            faces.extend([(3,2,1,0), (k,k+1,k+2,k+3)])
            mesh = bpy.data.meshes.new(label)
            mesh.from_pydata(vertices, [], faces)
            mesh.update()
            obj = bpy.data.objects.new(label, mesh)
            group.objects.link(obj)
            obj.location.x = (i-1)*10

        def box(label,x,y,z,top,w,d):
            block(label, [(x,y,z,w,d),(x,y,top,w,d)])

        if i == 0:
            block("Taper", [(0,0,-4,4,4),(0,0,9,4,4),(.45,0,14,2.3,3)])
            box("Lantern",.45,0,14,15.5,1.7,2)
            box("Mast",.45,0,15.5,18,.16,.16)
        elif i == 1:
            box("West",0,-2,-4,12,3.2,2.4)
            box("East",0,2,-4,16,3.2,2.4)
            box("Skywalk",0,0,8.4,9.3,1.5,1.6)
            box("Skywalk",0,0,10.6,11.2,1.5,1.6)
        else:
            box("Podium",0,0,-4,5,5,6)
            box("Works",0,.5,5,8,4,4.5)
            box("Studio",.4,1,8,10,2.5,3)
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(target))

models = []
for i, name in enumerate(names):
    faces = []
    for obj in bpy.data.collections[name].objects:
        for face in obj.data.polygons:
            if len(face.vertices) != 4:
                raise ValueError("Facade exporter requires quads")
            corners = []
            for index in face.vertices:
                x,y,z = obj.matrix_world @ obj.data.vertices[index].co
                corners.append([round(x-(i-1)*10,3),round(z,3),round(y,3)])
            faces.append(corners)
    models.append(faces)
(root / "city.json").write_text(json.dumps(models, separators=(",",":"), allow_nan=False)+"\n", encoding="ascii")
