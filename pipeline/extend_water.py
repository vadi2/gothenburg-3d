"""Draws the river on past the edge of the map, as wide as it really is.

Usage: python3 -I pipeline/extend_water.py [DATA_DIR]   (default: public/data)
Run after build_city.py and before build_terrain.py, which levels the banks. The map ends at a straight line, and so does its water.
Running it twice changes nothing: it replaces what it added before ("n": "beyond"). Besides the river, the bays of the sea in the south-west; the lakes out there are in far_parks.py.
"""
import json, pathlib, sys
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import CLIP, polys, rings
from build_outskirts import REACH
from far_parks import overture

LEAST = 5000  # m2
SMOOTH = 3    # m a shore may be simplified by


def main(data):
    t = json.loads((data / "terrain.json").read_text())
    # As far as there is ground (outskirts.bin), or the water hangs in the sky there.
    land = shapely.box(t["x0"] - REACH, -t["z0"] - (t["rows"] - 1) * t["cell"] - REACH, t["x0"] + (t["cols"] - 1) * t["cell"] + REACH, -t["z0"] + REACH)
    water = overture("water", land.bounds)
    river, sea = (shapely.union_all([g for c, g in water if c in kinds and g.area > LEAST]) for kinds in (("river", "ocean", "bay", "strait"), ("ocean",)))
    area = land.difference(CLIP)
    layer = json.loads((data / "water.json").read_text())
    layer["water"] = [w for w in layer["water"] if w.get("n") != "beyond"]
    for p in polys(shapely.simplify(river.intersection(area), SMOOTH)):
        # Only water at the level of the sea: the game knows no other for rivers.
        if p.area > LEAST and (p.distance(CLIP) < 1 or p.intersection(sea).area > 0.5 * p.area):
            r = rings(p)
            layer["water"].append({"r": r, "c": "river", "n": "beyond"})
            print(f"added {p.area / 1e6:.2f} km2, {len(r[0]) // 2} corners, {len(r) - 1} islands")
    pack.write_layer(data / "water.json", layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
