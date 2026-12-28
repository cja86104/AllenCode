"""Build the shared crossing with Blender in background factory mode.
Re-export edited curves with -b tools/blender/Span.blend -P tools/blender/span.py -- --export.
"""
import bpy
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parent
target = root / "Span.blend"
members = ("Pylons", "Cables", "Hangers", "Rails")

if "--export" not in sys.argv:
    if target.exists():
        raise FileExistsError("Use --export to preserve the edited Span.blend")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for name, radius in zip(members, (.085, .046, .018, .035)):
        curve = bpy.data.curves.new(name, "CURVE")
        curve.dimensions = "3D"
        curve.bevel_depth = radius
        curve.bevel_resolution = 2
        obj = bpy.data.objects.new(name, curve)
        bpy.context.collection.objects.link(obj)

    def line(name, points):
        spline = bpy.data.objects[name].data.splines.new("POLY")
        spline.points.add(len(points) - 1)
        for point, coords in zip(spline.points, points):
            point.co = (*coords, 1)

    for d in (14, 30):
        line("Pylons", [(-2.5,d,-5), (-2.5,d,4.8), (-1.4,d,5.7),
                        (1.4,d,5.7), (2.5,d,4.8), (2.5,d,-5)])
        line("Cables", [(-2.5,d,4.35), (0,d,5.2), (2.5,d,4.35)])
    for side in (-1, 1):
        x = 2.5 * side
        def cable(d):
            return 1.25 + 3.55*((d-22)/8)**2
        line("Cables", [(x,6,.2)] + [(x,d,cable(d)) for d in range(14,31)] + [(x,38,.2)])
        for d in range(8,38,2):
            if d not in (14,30):
                h = cable(d) if 14 < d < 30 else .2 + 4.6 * min(d-6,38-d)/8
                line("Hangers", [(x,d,.48), (x,d,h)])
        line("Rails", [(x,6,0), (x,8,.48), (x,36,.48), (x,38,0)])
        line("Rails", [(x,6,-.15), (x,38,-.15)])
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(target))

paths = []
for kind, name in enumerate(members):
    obj = bpy.data.objects[name]
    for spline in obj.data.splines:
        if spline.type != "POLY":
            raise ValueError("Span export needs poly splines")
        points = []
        for p in spline.points:
            x, d, h = obj.matrix_world @ p.co.xyz
            points.append([round(x,4), round(h,4), round(-d,4)])
        paths.append({"kind":kind, "points":points})
(root / "span.json").write_text(json.dumps(paths, separators=(",",":"), allow_nan=False)+"\n", encoding="ascii")
