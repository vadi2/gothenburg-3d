"""Drives that the map ends inside a house stop at its wall, where the door is (T16).

Usage: python3 -I pipeline/door_ends.py public/data        (after every script that lays streets or puts up houses; running it twice changes nothing)

The game opens the wall for every street that goes into a house. One that ends within DEEP behind the wall, or anywhere in a garage, leads to a door and not
through a gateway. Only loose ends ("e", see road_ends.py) are cut.
"""
import json, math, pathlib, sys

import numpy as np
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import substring, unary_union

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

SHALLOW, DEEP, CLEAR = 6, 25, 2  # dm; SHALLOW: up to here the game opens no wall (MIN_DEPTH in src/core/passage-search.js); CLEAR: what is left between the end and the wall
GARAGES = {"garage", "garages"}
OPEN = {"roof", "carport", "shelter", "houseboat"}  # one drives under these, as isOpen() in tests/lib/sense.mjs


def fix(segs, buildings):
    """Cuts them in place. Returns how many."""
    houses = [b for b in buildings if b.get("c") not in OPEN and b.get("mh", 0) <= 25]
    shapes = np.array([Polygon(*(r[:1] + [r[1:]] if len(r) > 1 else r)).buffer(0) for r in ([list(zip(q[::2], q[1::2])) for q in b["r"]] for b in houses)])
    tree, cut = STRtree(shapes), 0
    for s in segs:
        if s["t"] != "road" or not s.get("e") or s.get("tu") or s.get("br"):
            continue
        for end in (1, 2):
            p = list(zip(s["p"][::2], s["p"][1::2]))[::1 if end == 1 else -1]  # from the loose end
            line = LineString(p)
            for k in tree.query(Point(p[0]), predicate="within") if s["e"] & end else ():
                rest = line.difference(unary_union(shapes[tree.query(shapes[k], predicate="intersects")]))  # with the wings that touch it
                if rest.is_empty:
                    continue
                inside = min(line.project(Point(q)) for g in getattr(rest, "geoms", [rest]) for q in (g.coords[0], g.coords[-1]))
                if inside < SHALLOW or inside > DEEP and houses[k].get("c") not in GARAGES or inside + CLEAR + 5 > line.length:
                    continue
                q = [(round(x), round(y)) for x, y in substring(line, inside + CLEAR, line.length).coords]
                s["p"] = [v for a in q[::1 if end == 1 else -1] for v in a]
                cut += 1
                break
    return cut


if __name__ == "__main__":
    data = pathlib.Path(sys.argv[1])
    layer = json.loads((data / "roads.json").read_text(encoding="utf-8"))
    n = fix(layer["segments"], json.loads((data / "buildings.json").read_text(encoding="utf-8"))["buildings"])
    print(n, "drives stop at the wall of a house")
    if n:
        pack.write_layer(data / "roads.json", layer)
