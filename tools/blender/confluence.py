"""Build the shared canopy. Re-export edits with -b tools/blender/Confluence.blend
--python-exit-code 1 -P tools/blender/confluence.py -- --export."""
from pathlib import Path
import math
import json
import sys
import bpy

root = Path(__file__).resolve().parent
target = root / "Confluence.blend"
names = ["Business", "Templates"]
if "--export" not in sys.argv:
    if target.exists():
        raise FileExistsError("Use --export to preserve Confluence.blend")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for side, name in zip((-1, 1), names):
        for row in range(3):
            path = bpy.data.curves.new(name, "CURVE")
            path.dimensions = "3D"
            path.bevel_depth = .16 if row == 0 else .085
            path.bevel_resolution = 0
            path.use_fill_caps = True
            spline = path.splines.new("POLY")
            spline.points.add(18)
            for i, point in enumerate(spline.points):
                t = i / 18
                x = (6.8 + row*.68) * math.cos(t*math.pi/2)
                h = -.9 + (7.6 + row*.78)*math.sin(t*math.pi/2)
                depth = -5 + 8*t + row*1.25
                point.co = (side*x, depth, h, 1)
            obj = bpy.data.objects.new(name + str(row), path)
            bpy.context.scene.collection.objects.link(obj)
    bpy.ops.wm.save_as_mainfile(filepath=str(target))

ribs = []
for name in names:
    for row in range(3):
        obj = bpy.data.objects[name + str(row)]
        points = []
        for point in obj.data.splines[0].points:
            x, d, h = obj.matrix_world @ point.co.to_3d()
            points.append([round(v, 3) for v in (x, h, -d)])
        ribs.append(dict(radius=round(obj.data.bevel_depth, 4), points=points))
(root / "confluence.json").write_text(json.dumps(ribs, separators=(",", ":"), allow_nan=False), encoding="utf8")
