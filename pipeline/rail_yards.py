"""The ground between and beside the railway tracks, as the city's aerial photo shows it: grey crushed stone, where the game had lawns and slabs (T24).

Usage: python3 -I pipeline/rail_yards.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs what inner_yards.py needs)
Run after build_city.py, planned_tracks.py, inner_yards.py and building_sites.py. Running it twice changes nothing.

Where: up to BESIDE from a railway track of standard gauge above ground, on the land that the map calls railway, between any two such tracks up to ACROSS apart, and in OUTLINES; less streets,
houses, water, car parks and whatever else is mapped there, but asphalt that inner_yards.py laid between tracks makes way. Under the beds too: track-beds.js lays its ballast on top.
What: Ortofoto 2025 by Göteborgs Stad, CC0, told apart by building_sites.py. Asphalt and reddish stone count as grey stone: rust colours the stones beside old tracks. Hillsides keep what terrain.js draws.
Goes into landuse.json as "bare" (street-surfaces.js draws it grey, by the colour landuse-mesh.js gives it) and "grass" (lawn-edges.js lays no kerb round it), marked "yard": 24; by this mark the next run finds and replaces it.
"""
import json, pathlib, sys

import numpy as np
import shapely
from scipy import ndimage
from shapely.ops import substring

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from building_sites import SAYS_NOTHING, SITES, districts, kinds, patch, team_b, traced
from inner_yards import CELL, PAVEMENT, WALKS, WIDE, in_place, ring, shape
from level_streets import heights

BESIDE, ACROSS = 30, 40  # m
OPEN = 3                 # m beside the outermost track that are its own even where the map knows no railway land
# Read off the photo, where the map knows no railway land, m east and north: the yard before the tram depot at Slakthusgatan
OUTLINES = [[(2196, 2004), (2212, 2022), (2222, 1985), (2232, 1955), (2250, 1940), (2282, 1907), (2305, 1877), (2335, 1855), (2325, 1840), (2275, 1855), (2235, 1877), (2200, 1907), (2193, 1950)]]
DECK = 7                 # m to each side of the middle of a track on a bridge: under a bridge that stands alone the photo tells nothing of the ground
LEAST = 80               # m2
MARK = 24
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
    free = shapely.union_all([between, own, *map(shapely.Polygon, OUTLINES)])
    decks = [substring(shapely.LineString(ring(s["p"])), a, b) for s in segments if s["t"] == "rail" for a, b in ring(s.get("bs", []))]
    free = free.difference(shapely.union_all(decks).buffer(DECK).difference(free.buffer(-DECK).buffer(DECK + 0.5)))
    shapely.prepare(free)
    near = lambda g: g.intersects(free)
    half = lambda s: (s["w"] / 10 if s.get("w") else WIDE.get(s.get("c"), 7)) / 2  # m, of a street
    cut = [g.buffer(0.3) for b in load("buildings")["buildings"] if near(g := shape(b))]
    wrong = lambda o: o["c"] == "asphalt" and o.get("yard") == 1 and (g := shape(o)).intersection(free).area > 0.9 * g.area
    kept = [o for o in kept if not wrong(o)]  # inner_yards.py took the stone right between tracks for asphalt
    cut += [g.buffer(0.3) for o in kept if o["c"] not in SAYS and near(g := shape(o))]
    cut += [shapely.union_all([shape(o) for o in kept if o["c"] in SITES]).intersection(team_b(districts()))]  # Team B's building sites are Team B's
    cut += [g.buffer(1) for w in load("water")["water"] if w.get("r") and near(g := shape(w))]
    cut += [g.buffer(0.3) for a in load("car-parks")["areas"] if near(g := shape({"r": [r for r in a if len(r) > 4]}))]  # one has a hole of a single corner
    for s in segments:
        if s["t"] != "road" or s.get("tu") or s.get("br") or s["c"] in WALKS or s["c"] == "unknown":
            continue  # high above the ground or deep below it, or drawn on top of it, without a pavement
        if near(g := shapely.LineString(ring(s["p"])).buffer(half(s) + PAVEMENT)):
            cut.append(g)
    free = free.difference(shapely.union_all(cut)).buffer(-0.7).buffer(0.7)
    height, new, area = heights(data)[1], [], {}
    dm = lambda c: [int(v) for v in np.round(np.asarray(c.coords)[:-1] * 10).ravel()]
    for whole in shapely.get_parts(shapely.union_all([in_photo(raw, p) for p in shapely.get_parts(free) if p.area >= LEAST])):
        if whole.area < LEAST:
            continue
        found = kinds(raw, whole, height)
        for c, got in (("grass", [g for k, g in found if k == "grass"]), ("bare", [g for k, g in found if k != "grass"])):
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
