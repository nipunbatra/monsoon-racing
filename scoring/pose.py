"""Run in Blender with -b scene.blend -P pose.py -- path.csv."""

import csv
import math
import sys

import bpy

if "--" not in sys.argv or not sys.argv[-1].lower().endswith(".csv"):
    raise ValueError("Pass -- followed by an output CSV filename")
obj = {int(o["rig"]): o for o in bpy.context.scene.objects if "rig" in o}
print([(i, obj[i].name) for i in range(1, 7)])
with open(sys.argv[-1], "w", newline="") as file:
    writer = csv.writer(file, lineterminator="\n")
    writer.writerow(
        ["frame", "px", "py", "yaw"]
        + [f"{field}{i}" for i in range(4) for field in ("x", "y", "z", "heading", "spin")]
    )
    for frame in range(1, 1501):
        bpy.context.scene.frame_set(frame)
        car = obj[1].matrix_world
        vals = [car[0][3], car[1][3], math.atan2(car[1][0], car[0][0])]
        for i in (3, 4, 5, 6):
            w = obj[i].matrix_world
            vals.extend(
                [
                    w[0][3],
                    w[1][3],
                    w[2][3],
                    math.atan2(-w[0][1], w[1][1]),
                    math.atan2(-w[2][0], w[2][2]),
                ]
            )
        writer.writerow([frame] + [round(v, 7) for v in vals])
