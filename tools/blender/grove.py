"""Build Grove.blend in factory mode. Re-export with -b tools/blender/Grove.blend -P tools/blender/grove.py -- --export."""
import json
import math
from pathlib import Path
import sys

import bpy

root = Path(__file__).resolve().parent
target = root / "Grove.blend"
names = ("Fir", "Aspen", "Oak")


def form(name, rings, sides):
    vertices, faces = [], []
    for j, (x, z, radius, angle) in enumerate(rings):
        for i in range(sides):
            a = math.tau * i / sides + angle
            r = radius * (1 + 0.085 * math.sin(i * 4 + j))
            vertices.append((x + r * math.cos(a), r * math.sin(a), z))
            if j:
                k = j * sides
                n = (i + 1) % sides
                faces.append((k+i-sides, k+n-sides, k+n, k+i))
    faces.extend([tuple(reversed(range(sides))), tuple(range(len(vertices)-sides, len(vertices)))])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location.x = offset


if "--export" not in sys.argv:
    if target.exists():
        raise FileExistsError("Preserving Grove.blend. Use --export.")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for offset, tree in zip((-5, 0, 5), names):
        form(tree + "Stem", [(0, 0, .18, 0), (.05, 2.4, .09, 0)], 5)
    offset = -5
    form("Fir", [(0, 1, 1.36, 0), (0, 2.4, .59, .1), (0, 2.3, 1.05, .13),
                 (.06, 3.6, .39, .21), (.06, 3.5, .75, .25), (.14, 5.4, .03, .32)], 8)
    offset = 0
    form("Aspen", [(0, 1.6, .42, 0), (-.1, 2.6, .81, .17), (.1, 4.5, .67, .31),
                   (.32, 5.8, .16, .5)], 7)
    offset = 5
    form("Oak", [(0, 1.7, .74, 0), (-.21, 2.5, 1.91, .21), (.1, 3.55, 1.61, .36),
                 (.42, 4.12, .65, .54)], 9)
    bpy.ops.wm.save_as_mainfile(filepath=str(target))

# Indexed triangles in Y-up coordinates, relative to each planting point.
models = {}
for tree in names:
    parts = []
    for label in (tree + "Stem", tree):
        obj = bpy.data.objects[label]
        mesh = obj.data
        if mesh.validate():
            raise ValueError(label)
        mesh.calc_loop_triangles()
        points = []
        for v in mesh.vertices:
            x, y, z = obj.matrix_world @ v.co - bpy.data.objects[tree + "Stem"].location
            points.append([round(c, 3) for c in (x, z, -y)])
        if any(t.area <= 0 for t in mesh.loop_triangles):
            raise ValueError(label)
        parts.append(dict(points=points, indices=[i for t in mesh.loop_triangles for i in t.vertices]))
    models[tree] = parts
(root / "grove.json").write_text(json.dumps(models, separators=(",", ":"), allow_nan=False), encoding="utf8")
