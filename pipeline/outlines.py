"""Outlines of the districts of src/ui/map/districts.js, and of ground beyond them that plot_edges.py and garden_paving.py work on as well (T70)."""
import pathlib, re

import numpy as np
import shapely

# Name: west, south, east, north in metres. What lies in a district belongs to that district.
BEYOND = {"West of Grimmered": (-4340, -4710, -4000, -3030)}


def outlines():
    """{name: outline in metres, x east and y north}."""
    text = (pathlib.Path(__file__).resolve().parent.parent / "src/ui/map/districts.js").read_text(encoding="utf-8")
    ring = lambda numbers: np.reshape([int(v) for v in numbers.split(",")], (-1, 2)) * [1, -1]
    districts = {name: shapely.make_valid(shapely.Polygon(ring(numbers))) for name, numbers in re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", text)}
    beyond = {}
    for name, box in BEYOND.items():
        box = shapely.box(*box)
        beyond[name] = max(shapely.get_parts(box - shapely.union_all([g for g in districts.values() if g.intersects(box)])), key=shapely.area)  # one piece, without scraps in the corners
    return districts | beyond
