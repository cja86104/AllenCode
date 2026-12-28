"""Build Beacon.blend or re-export its ring transforms and faceted core with
-b tools/blender/Beacon.blend --python-exit-code 1 -P tools/blender/beacon.py -- --export."""
from pathlib import Path
import json
import math
import sys
import bpy

root = Path(__file__).resolve().parent
target = root / "Beacon.blend"
rings = ["Blue", "Amber", "Halo"]
if "--export" not in sys.argv:
    if target.exists():
        raise FileExistsError("Use --export to preserve Beacon.blend")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for name, radius, tilt, roll, width in zip(rings, (5, 4.5, 3.6), (33, 33, 90),
                                               (40, -40, 0), (.019, .021, .012)):
        path = bpy.data.curves.new(name, "CURVE")
        path.dimensions = "3D"
        path.bevel_depth = width
        path.bevel_resolution = 0
        loop = path.splines.new("POLY")
        loop.points.add(63)
        loop.use_cyclic_u = True
        for i, point in enumerate(loop.points):
            t = math.tau*i/64
            point.co = (math.cos(t), math.sin(t), 0, 1)
        obj = bpy.data.objects.new(name, path)
        obj.scale = (radius,)*3
        obj.rotation_euler = (math.radians(tilt), math.radians(roll), 0)
        bpy.context.scene.collection.objects.link(obj)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1.24)
    bpy.context.object.name = "Core"
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(target))

def xyz(v):
    return [round(c, 5) for c in (v.x, v.z, -v.y)]

loops = []
for name in rings:
    obj = bpy.data.objects[name]
    m = obj.matrix_world
    loops.append(dict(origin=xyz(m.translation), axes=[xyz(v) for v in m.to_3x3().col],
                      width=round(obj.data.bevel_depth, 5)))
core = bpy.data.objects["Core"]
core.data.calc_loop_triangles()
data = dict(loops=loops, points=[xyz(core.matrix_world @ v.co) for v in core.data.vertices],
            faces=[list(t.vertices) for t in core.data.loop_triangles])
(root / "beacon.json").write_text(json.dumps(data, separators=(",", ":"), allow_nan=False), encoding="utf8")
