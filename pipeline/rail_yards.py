"""The ground between and beside the railway tracks, as the city's aerial photo shows it: grey crushed stone, where the game had lawns and slabs (T24).

Usage: python3 -I pipeline/rail_yards.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs what inner_yards.py needs)
Run after build_city.py, planned_tracks.py, inner_yards.py and building_sites.py. Running it twice changes nothing.

Where: up to BESIDE from a railway track above ground, on the land that the map calls railway, and between any two tracks up to ACROSS apart; less streets,
houses, water, car parks and whatever else is mapped there. Nearer than track-beds.js lays its ballast there is no need to ask: that lies on top.
What: Ortofoto 2025 by Göteborgs Stad, CC0, told apart by building_sites.py. Asphalt and reddish stone count as grey stone: rust colours the stones beside old tracks.
Goes into landuse.json as "bare" (landuse-mesh.js makes it grey) and "grass" (lawn-edges.js lays no kerb round it), marked "yard": 8; by this mark the next run finds and replaces it.
"""
import json, pathlib, sys

import numpy as np
import shapely
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from building_sites import SAYS_NOTHING, kinds, patch, traced
from inner_yards import CELL, PAVEMENT, WALKS, WIDE, in_place, ring, shape
from level_streets import heights

BESIDE, ACROSS = 30, 40  # m
OPEN = 3                 # m beside the outermost track that are its own even where the map knows no railway land
LEAST = 80               # m2
MARK = 8
SAYS = SAYS_NOTHING | {"railway"}


def in_photo(raw, area):
    """What of the area the photo shows: south of the city's border it is white."""
    x0, y0, x1, y1 = (int(v // 1) for v in area.bounds)
    cols, rows = int((x1 + 1 - x0) / CELL), int((y1 + 1 - y0) / CELL)
    blank = ndimage.binary_opening(patch(raw, x0, y0, cols, rows).min(2) > 252, iterations=int(3 / CELL))
    return area.difference(shapely.union_all(traced(blank, x0, y0 + rows * CELL)).buffer(3)) if blank.any() else area


def main(raw, data):
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    land, segments = load("landuse"), load("roads")["segments"]
    kept = [o for o in land["landuse"] if o.get("yard") != MARK]
    tracks = shapely.union_all([shapely.LineString(ring(s["p"])) for s in segments if s["t"] == "rail" and s["c"] == "standard_gauge" and not s.get("tu")])
    between = tracks.buffer(ACROSS / 2, quad_segs=4).buffer(OPEN - ACROSS / 2, quad_segs=4)
    own = shapely.union_all([shape(o) for o in kept if o["c"] == "railway"]).intersection(tracks.buffer(BESIDE, quad_segs=4))
    free = between.union(own)
    shapely.prepare(free)
    near = lambda g: g.intersects(free)
    half = lambda s: (s["w"] / 10 if s.get("w") else WIDE.get(s.get("c"), 7)) / 2  # m, of a street
    cut = [g.buffer(0.3) for b in load("buildings")["buildings"] if near(g := shape(b))]
    wrong = lambda o: o["c"] == "asphalt" and o.get("yard") == 1 and near(g := shape(o)) and g.intersection(free).area > 0.9 * g.area
    kept = [o for o in kept if not wrong(o)]  # inner_yards.py took the stone right between tracks for asphalt
    cut += [g.buffer(0.3) for o in kept if o["c"] not in SAYS and near(g := shape(o))]
    cut += [g.buffer(1) for w in load("water")["water"] if w.get("r") and near(g := shape(w))]
    cut += [g.buffer(0.3) for a in load("car-parks")["areas"] if near(g := shape({"r": a}))]
    for s in segments:
        on_top = s["c"] in WALKS and not (s["c"] == "service" and s.get("n"))  # drawn over the ground, without a pavement
        if len(s["p"]) >= 4 and not s.get("tu") and s["t"] == "road" and not on_top and near(g := shapely.LineString(ring(s["p"])).buffer(half(s) + PAVEMENT)):
            cut.append(g)
    free = free.difference(shapely.union_all(cut)).buffer(-0.7).buffer(0.7)
    height, new, area = heights(data)[1], [], {}
    dm = lambda c: [int(v) for v in np.round(np.asarray(c.coords)[:-1] * 10).ravel()]
    for whole in shapely.get_parts(shapely.union_all([in_photo(raw, p) for p in shapely.get_parts(free) if p.area >= LEAST])):
        if whole.area < LEAST:
            continue
        looks = {"grass": [], "bare": []}
        for c, g in kinds(raw, whole, height):
            looks["grass" if c == "grass" else "bare"].append(g)
        for c, got in looks.items():
            for p in shapely.get_parts(shapely.set_precision(shapely.union_all(got).simplify(0.4), 0.1)):
                if p.geom_type != "Polygon" or p.buffer(-1).area < LEAST / 2:
                    continue
                p = shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > 6])
                new.append({"r": [dm(p.exterior), *(dm(h) for h in p.interiors)], "c": c, "yard": MARK})
                area[c] = area.get(c, 0) + p.area / 1e4
    print(f"{len(new)} pieces, {sum(len(r) // 2 for o in new for r in o['r'])} points: " + ", ".join(f"{c} {v:.1f} ha" for c, v in area.items()))
    land["landuse"] = in_place(land["landuse"], kept + new)
    pack.write_layer(data / "landuse.json", land)


if __name__ == "__main__":
    main(*(pathlib.Path(v) for v in (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
