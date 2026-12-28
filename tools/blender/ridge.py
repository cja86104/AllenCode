"""Run with blender -b --factory-startup --python-exit-code 1 -P tools/blender/ridge.py.
Pass an edited blend before -P and -- --export after the script to export only.
"""
import bpy
import json
import math
import sys
from pathlib import Path

root = Path(__file__).resolve().parent
name = "Divide"
if "--export" not in sys.argv:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    peaks = [(5, 5, 7), (12, 4, 10), (16, 5, 7), (23, 3, 8), (29, 4, 5)]
    vertices, faces = [], []
    for j in range(9):
        for i in range(33):
            h = max(z - math.hypot(i-x, (j-y)*1.6)*1.22 for x,y,z in peaks)
            h = max(0, h + .47*math.sin(i*7.2+j*4.3))
            vertices.append((i-16, (j-4)*1.5, h*min(1,i,32-i,j,8-j)))
            k = len(vertices)-1
            if i and j:
                faces.extend([(k-34,k-33,k), (k-34,k,k-1)])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    path = root / "Divide.blend"
    if not path.exists():
        bpy.ops.wm.save_as_mainfile(filepath=str(path))
    else:
        raise FileExistsError("Preserving Divide.blend. Use export mode.")

obj = bpy.data.objects[name].evaluated_get(bpy.context.evaluated_depsgraph_get())
points = []
for vertex in obj.data.vertices:
    x, y, z = obj.matrix_world @ vertex.co
    points.append([round(x,4), round(z,4), round(-y,4)])
if len(points) != 297:
    raise ValueError("Keep the 33 by 9 grid topology")
(root / "ridge.json").write_text(json.dumps(points, allow_nan=False, separators=(",",":"))+"\n", encoding="utf8")
