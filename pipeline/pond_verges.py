"""Ponds stand back from the roads that they touch: a verge stays between the asphalt and the water.

Usage: python3 -I pipeline/pond_verges.py [DATA_DIR]   (default: public/data)
Needs: pip install numpy shapely. Run it after build_city.py and road_widths.py; running it again changes nothing.
Only where the water reaches a road from the side: a road that crosses a pond has a bridge or a causeway there, and keeps it.
"""
import json, pathlib, sys
import numpy as np
import shapely
from shapely.geometry import LineString, Polygon

STILL = {"pond", "lake", "basin", "water", "reservoir"}
WIDTH = {"motorway": 9, "trunk": 8.5, "primary": 11, "secondary": 10, "tertiary": 8, "residential": 6.5, "unclassified": 6,
         "living_street": 5, "service": 4}  # m, as in src/core/road-width.js
VERGE = 3.0  # m from the asphalt to the water
TIP = 60.0   # m2 of a pond at most that a road takes; more than that is no tip, and needs a look


def line(flat):
    return np.reshape(flat, (-1, 2)) / 10


def main(data):
    file = data / "water.json"
    whole = json.loads(file.read_text())
    roads = [(LineString(line(s["p"])), (s.get("w", 0) / 10 or WIDTH[s["c"]]) / 2, s) for s in json.loads((data / "roads.json").read_text())["segments"]
             if s["t"] == "road" and s["c"] in WIDTH and not s.get("tu")]
    tree = shapely.STRtree([l for l, _, _ in roads])
    for w in whole["water"]:
        if w["c"] not in STILL or "r" not in w:
            continue
        pond = Polygon(line(w["r"][0]), [line(r) for r in w["r"][1:]])
        if not pond.is_valid:
            continue
        cut = pond
        for j in tree.query(pond, predicate="dwithin", distance=20):
            way, half, s = roads[j]
            for touch in shapely.get_parts(pond.intersection(way.buffer(half, cap_style="flat"))):
                if touch.area < 0.1 or touch.intersects(way):
                    continue
                near = touch.buffer(12).intersection(way.buffer(half + VERGE))
                if pond.intersection(near).area < TIP:
                    cut = cut.difference(near)
                    x, y = touch.centroid.coords[0]
                    print(f"{w['c']} at {x:.0f},{-y:.0f}: {s.get('n') or s['c']} takes {pond.intersection(near).area:.0f} m2")
                else:
                    print(f"left: {w['c']} beside {s.get('n') or s['c']}, {pond.intersection(near).area:.0f} m2")
        if cut is not pond:
            cut = max(shapely.get_parts(cut), key=lambda p: p.area).simplify(0.1)
            w["r"] = [np.round(np.array(r.coords[:-1]) * 10).astype(int).ravel().tolist() for r in (cut.exterior, *cut.interiors)]
    file.write_text(json.dumps(whole, separators=(",", ":"), ensure_ascii=False))


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
