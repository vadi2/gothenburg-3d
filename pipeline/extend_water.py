"""Draws the river on past the edge of the map, as wide as it really is.

Usage: python3 -I pipeline/extend_water.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
Run after build_city.py and before build_terrain.py, which levels the banks. The map ends at a straight line, and so does its water.
Running it twice changes nothing: it replaces what it added before ("n": "beyond"). Lakes out there are only colour: build_outskirts.py.
"""
import json, pathlib, sys
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import CLIP, polys, rings
from build_outskirts import AROUND, fetch, table

LEAST = 5000  # m2
SMOOTH = 3    # m a shore may be simplified by


def main(raw, data):
    west, south, east, north = json.loads((data / "meta.json").read_text())["extent_m"]
    fetch(raw / "outer")
    water = table(raw, "water")
    river = shapely.union_all([g for g, c in zip(water["geometry"], water["class"]) if c in ("river", "ocean", "bay", "strait") and g.area > LEAST])
    area = shapely.box(west - AROUND, south - AROUND, east + AROUND, north + AROUND).difference(CLIP)
    layer = json.loads((data / "water.json").read_text())
    layer["water"] = [w for w in layer["water"] if w.get("n") != "beyond"]
    for p in polys(shapely.simplify(river.intersection(area), SMOOTH)):
        # Only water that goes on from the play area: the game knows no other sea level.
        if p.area > LEAST and p.distance(CLIP) < 1:
            r = rings(p)
            layer["water"].append({"r": r, "c": "river", "n": "beyond"})
            print(f"added {p.area / 1e6:.2f} km2, {len(r[0]) // 2} corners, {len(r) - 1} islands")
    (data / "water.json").write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    meta = json.loads((data / "meta.json").read_text())
    meta["counts"]["water"] = len(layer["water"])
    (data / "meta.json").write_text(json.dumps(meta, separators=(",", ":")))
    pack.main(data, False)


if __name__ == "__main__":
    a = sys.argv[1:]
    main(pathlib.Path(a[0] if a else "data-raw"), pathlib.Path(a[1] if len(a) > 1 else "public/data"))
