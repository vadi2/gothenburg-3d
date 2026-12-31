"""Lawns, scrub and grassy banks that no map knows, on ground that terrain.js would pave: at places looked at one by one, with their outlines from the city's aerial photo (T25).

Usage: python3 -I pipeline/seen_lawns.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, scipy, pillow, pyproj, pyarrow, shapely; a minute or two)
Run after inner_yards.py and seen_ground.py. Running it twice changes nothing.

Source: Ortofoto 2025 by Göteborgs Stad, CC0, taken before the leaves came out: grass is green or, where it is not mown, the brown of straw.
inner_yards.py finds lawns by itself, but only green ones, and outside the yards only in the south. These places are what a search of the whole map for soft ground under default paving left over,
less what was a house's shade, a green container or a pitch of plastic. What the map or another script has laid stays. The grass goes into landuse.json with "yard": 13, by which the next run finds it.
"""
import json, math, pathlib, sys

import numpy as np
import shapely
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import inner_yards as yards
import pack
from inner_yards import CELL, ON_FOOT, PAVEMENT, WALKS, WIDE, ring, shape

MARK = 13
REACH = 45                 # m to each side of a place: as far as it was looked at
PLACES = {                 # x, z in m
    "Stigberget, between the school's houses": [(-2189, 1386), (-2191, 1350), (-2257, 1360)],
    "Eriksberg, by the bay": [(-3695, 1318), (-3671, 1338), (-3837, 1512), (-3481, 1186)],
    "Gullbergsvass and the bank of Gullbergså": [(1335, -1390), (925, -1302), (607, -1110)],
    "Gamlestaden, the bank of Säveån": [(1557, -1572), (1509, -1572), (1637, -1560)],
    "Backaplan and Kvillebäcken": [(-843, -2450), (-1065, -2228), (-791, -2344), (-143, -1476), (-177, -1496), (85, -1570)],
    "Rambergsstaden": [(-2615, -846), (-2603, -800), (-2435, -818), (-2459, -834), (-2527, -856), (-2563, -436), (-1905, -594), (-1175, -938)],
    "Rambergsstaden, the wood on the hill": [(-2533, -740), (-2497, -762), (-2541, -690)],
    "Lindholmen": [(-1135, -724), (-2089, -234), (-1975, 422), (-901, -294), (-849, -818)],
}
NOT = [(-829, -2500, -760, -2400), (105, -1556, 135, -1534), (-2615, -412, -2580, -390), (-2472, -795, -2453, -766), (-2113, -260, -2096, -240)]
# x0, z0, x1, z1: green steel beams in the depot at Backaplan, a green roof, coloured containers, the edge of a roof, a court of green plastic
PAVED = 0.3                # of the terrain's map of paved ground, 0 to 1: below that it shows grass anyway
GREEN, STRAW, RED = 0.035, 0.2, 0.1  # (green - the mean of red and blue), (red - blue) and (red - green), each as a share of the brightness: grass, dry grass, and less red than bare earth or setts
LIGHT = 0.24, 0.62         # brightness: darker the photo tells nothing, lighter is a roof or a wall
LEAST = 60                 # m2
SEAM = 1.2                 # m: half the width of a strip of paving between two lawns that is no path, only the gap between two outlines
WOOD = 4                   # m: the same in a wood, where the photo has dead leaves and shade between the grass
USES = {"residential", "commercial", "retail", "industrial", "construction", "brownfield", "greenfield", "railway", "school", "university", "education", "religious", "kindergarten"}  # say what a place is for, not what lies there


def bay(row):
    """The bays of a row of bays.json as one polygon in m, north up."""
    ends, (length, width, turn) = np.reshape(row[:4], (2, 2)) / 10, (row[5] / 10, row[6] / 10, np.radians(row[7]))
    along, across = np.array([np.cos(turn), np.sin(turn)]) * length / 2, np.array([-np.sin(turn), np.cos(turn)]) * width / 2
    return shapely.MultiPoint([e + a * along + b * across for e in ends for a in (-1, 1) for b in (-1, 1)]).convex_hull


def lawns(raw, data, x, z, kept, layers):
    """The soft ground within REACH of a place, as polygons in m, north up."""
    yards.look_at((x - REACH, -z - REACH, x + REACH, -z + REACH))
    region = shapely.box(*yards.BOX).buffer(10)
    near = lambda shapes: [g for g in shapes if g.intersects(region)]
    streets, houses, mapped, water = (near(v) for v in (layers["streets"], layers["houses"], kept, layers["water"]))
    free = ~yards.drawn(streets + [g.buffer(1) for g in houses] + [g.buffer(0.3) for g in mapped + water] + [shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in NOT])
    paved, _ = yards.drawn_paved(data)
    a = ndimage.gaussian_filter(yards.picture(raw).astype(np.float32) / 255, (1.6, 1.6, 0))
    light = a.mean(2) + 1e-3
    red, green, blue = (a[..., k] / light for k in range(3))
    warm = red - blue
    soft = (light > LIGHT[0]) & (light < LIGHT[1]) & (warm < yards.YELLOW) & ((green - (red + blue) / 2 > GREEN) | ((warm > STRAW) & (red - green < RED) & (green > (red + blue) / 2)))
    free &= paved > PAVED
    soft = ndimage.binary_opening(ndimage.binary_closing(soft & free, iterations=4) & free, iterations=3)
    return yards.outlines(soft, LEAST)


def main(raw, data):
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    land = load("landuse")
    before = land["landuse"]
    rest = [o for o in before if o.get("yard") != MARK]
    kept = [shape(o) for o in rest if o["c"] not in USES] + [shape({"r": a}) for a in load("car-parks")["areas"]] + [bay(r) for r in load("bays")["rows"]]
    segments = [(s, shapely.LineString(ring(s["p"]))) for s in load("roads")["segments"] if len(s["p"]) >= 4 and s["t"] != "water" and not s.get("tu")]
    side = lambda s: (s["w"] / 20 + 0.3 if s.get("w") else 0.9 if s["c"] in ON_FOOT else 2.2) if s["c"] in WALKS and not (s["c"] == "service" and s.get("n")) else (s["w"] / 10 if s.get("w") else WIDE.get(s["c"], 7)) / 2 + PAVEMENT
    layers = {"streets": [g.buffer(side(s)) for s, g in segments], "houses": [shape(b) for b in load("buildings")["buildings"]],
              "water": [shape(w) for w in load("water")["water"] if w.get("r")]}
    taken = shapely.STRtree(layers["streets"] + layers["houses"] + layers["water"] + kept)
    grass = shapely.STRtree([shape(o) for o in rest if o["c"] == "grass"])
    laid = []
    for name, places in PLACES.items():
        seam = WOOD if "wood" in name else SEAM
        found = shapely.union_all([g for x, z in places for g in lawns(raw, data, x, z, kept, layers)])
        beside = grass.geometries[grass.query(found, predicate="dwithin", distance=2 * seam)]
        others = shapely.union_all(taken.geometries[taken.query(found.buffer(2 * seam), predicate="intersects")])
        joined = shapely.union_all([found, *beside]).buffer(seam, join_style="mitre").buffer(-seam, join_style="mitre")
        found = shapely.get_parts(shapely.set_precision(joined.intersection(found.buffer(2 * seam)).difference(shapely.union_all([others, *laid])), 0.1))
        found = [g for g in found if g.geom_type == "Polygon" and g.area >= LEAST]
        print(f"{name}: {len(found)} pieces, {sum(g.area for g in found):.0f} m2")
        laid += found
    flat = lambda c: [int(v) for v in np.round(np.asarray(c.coords)[:-1] * 10).ravel()]
    land["landuse"] = yards.in_place(before, rest + [{"r": [flat(g.exterior), *(flat(h) for h in g.interiors)], "c": "grass", "yard": MARK} for g in laid])
    pack.write_layer(data / "landuse.json", land)


if __name__ == "__main__":
    main(*(pathlib.Path(v) for v in (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
