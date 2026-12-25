"""The ground of Sahlgrenska Life's building site: crushed stone where the game laid slabs, docs/reference/sahlgrenska-life.md (T60).

Usage: python3 -I pipeline/sahlgrenska_life.py [DATA_DIR]   (default: public/data)
Run after build_city.py and split_blocks.py. Running it twice changes nothing.

Where: the map's areas "construction" on the plot, and the two houses that were pulled down after the map was drawn; less the houses and lawns that are left.
building_sites.py reads the ground of other sites off the aerial photo of 2025. Here that shows houses which are gone by now, so all of it becomes stone.
Goes into landuse.json as "bare", marked "yard": 6; by this mark the next run finds and replaces it.
"""
import json, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

MARK = 6
PLOT = shapely.box(-5520, -27420, -4310, -26080)  # decimetres, y north
GONE = [shapely.Point(-4630, -26930), shapely.Point(-4780, -27180)]  # in the houses that src/features/landmarks/sahlgrenska-life.js takes away


def shape(o):
    ring = lambda r: np.asarray(r).reshape(-1, 2)
    return shapely.Polygon(ring(o["r"][0]), [ring(h) for h in o["r"][1:]]).buffer(0)


def main(data):
    land = json.loads((data / "landuse.json").read_text())
    kept = [o for o in land["landuse"] if o.get("yard") != MARK]
    near = [(o["c"], g) for o in kept if (g := shape(o)).intersects(PLOT)]
    houses = [g for b in json.loads((data / "buildings.json").read_text())["buildings"] if (g := shape(b)).intersects(PLOT)]
    gone = [g for g in houses if any(g.contains(p) for p in GONE)]
    left = [g.buffer(3) for g in houses if g not in gone] + [g for c, g in near if c in ("grass", "garden")]
    site = shapely.union_all([g for c, g in near if c == "construction"] + [g.buffer(15) for g in gone])
    site = site.buffer(10).buffer(-10).intersection(PLOT).difference(shapely.union_all(left)).buffer(-5).buffer(5)
    parts = [p for p in shapely.get_parts(shapely.set_precision(site.simplify(3), 1)) if p.area > 6000]
    flat = lambda c: [int(v) for v in np.asarray(c.coords)[:-1].ravel()]
    land["landuse"] = kept + [{"r": [flat(p.exterior), *map(flat, p.interiors)], "c": "bare", "yard": MARK} for p in parts]
    pack.write_layer(data / "landuse.json", land)
    print(f"{len(gone)} houses gone, {len(parts)} pieces, {sum(p.area for p in parts) / 100:.0f} m2")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
