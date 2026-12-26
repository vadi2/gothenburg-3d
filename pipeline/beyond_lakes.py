"""The lakes and ponds beyond the edge of the map, with their real shores and islands: far-lakes.json, for src/outskirts/lakes.js.

Usage: python3 -I pipeline/beyond_lakes.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
Run after extend_water.py: what water.json has already is left out. In the ground map of build_outskirts.py a lake is only a patch of
colour, 8 m to the pixel; that stays, as the ground that shows along the shore.
"""
import json, pathlib, sys
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from build_city import CLIP, polys, rings
from build_outskirts import AROUND, fetch, table

STILL = {"pond", "lake", "reservoir", "water", "basin", "canal", "reflecting_pool"}
LEAST = 60    # m2: smaller ones are puddles
ISLAND = 12   # m2
OVER = 1.0    # m by which a lake that begins in water.json goes on under it, so that no ground shows between the two
FINE, FAR, COARSE = 0.4, 600, 1.5  # m a shore may be simplified by up to FAR m from the play area, and beyond


def main(raw, data):
    west, south, east, north = json.loads((data / "meta.json").read_text())["extent_m"]
    fetch(raw / "outer")
    water, play = table(raw, "water"), shapely.box(west, south, east, north)
    has = shapely.union_all([shapely.make_valid(shapely.Polygon([(x / 10, y / 10) for x, y in zip(w["r"][0][::2], w["r"][0][1::2])]))
                             for w in json.loads((data / "water.json").read_text())["water"] if "r" in w])
    area = shapely.box(west - AROUND, south - AROUND, east + AROUND, north + AROUND)
    still = shapely.union_all([g for g, c in zip(water["geometry"], water["class"]) if c in STILL and g.area > 0])
    lakes = []
    for p in polys(still.intersection(area).difference(shapely.union(CLIP.buffer(-OVER), has.buffer(-OVER)))):
        if p.area < LEAST or p.buffer(-OVER).is_empty:
            continue
        p = shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > ISLAND])
        for q in polys(shapely.simplify(p, FINE if p.distance(play) < FAR else COARSE)):
            lakes.append({"r": rings(q)})
    lakes.sort(key=lambda w: (w["r"][0][0], w["r"][0][1]))
    out = data / "far-lakes.json"
    out.write_text(json.dumps({"lakes": lakes}, separators=(",", ":")))
    print(f"{len(lakes)} lakes, {sum(len(r) // 2 for w in lakes for r in w['r'])} points, {sum(len(w['r']) - 1 for w in lakes)} islands, {out.stat().st_size / 1000:.0f} kB")


if __name__ == "__main__":
    main(*map(pathlib.Path, (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
