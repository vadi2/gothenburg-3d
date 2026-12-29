"""The strips between the carriageways and ramps of highways that are asphalt in the city's aerial photo, where the game had lawns (T24).

Usage: python3 -I pipeline/highway_medians.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs what inner_yards.py needs)
Run after road_widths.py, inner_yards.py and rail_yards.py. Running it twice changes nothing.

Where: between roads for cars at least one of which is a carriageway of a highway or its ramp, up to ACROSS apart, on the ground, less all that is mapped there.
What: Ortofoto 2025 by Göteborgs Stad, CC0. Asphalt is what has the colour of the carriageways within NEAR of it, so that neither shade nor the age of the asphalt matters; painted arrows are lighter.
Goes into landuse.json as "asphalt", marked "yard": 25; by this mark the next run finds and replaces it. src/features/roads.js then lays no gravel there. What is planted stays as it was.
"""
import json, pathlib, sys

import numpy as np
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from building_sites import SAYS_NOTHING, patch, traced
from inner_yards import CELL, WALKS, WIDE, in_place, ring, shape

HIGHWAYS = {"motorway", "trunk"}
NAMED = {"Dag Hammarskjöldsleden"}  # built like one, whatever the map calls it
ACROSS = 9        # m
UNDER = 0.6       # m that the asphalt reaches in under the roads beside it: they lie higher, and no grass shows in the joint
LEAST = 12        # m2
NARROW = 0.5      # m: what is narrower is a joint, which the shoulders cover
PORTAL = 25       # m from a tunnel: the ramp that comes out of it there has slopes beside it, not strips
DECK = 4          # m beside a bridge where the photo shows it and not the ground
TREE = 1.5        # m of open ground round a tree
TILE, EDGE = 400, 40  # m
NEAR = 20         # m
SMOOTH = 1.2      # m over which the colour is averaged
WARMER, GREENER, DARKER = 0.05, 0.02, 0.8  # than the carriageways: more is earth, grass or a bush. The last is a share of their brightness
MARK = 25
SAYS = SAYS_NOTHING | {"grass", "meadow", "scrub", "railway", "forest", "wood"}  # drawn too coarsely to tell a strip of 3 m


def drawn(area, x0, y0, cols, rows):
    im = Image.new("1", (cols, rows))
    d = ImageDraw.Draw(im)
    pixel = lambda r: [((x - x0) / CELL - 0.5, rows - (y - y0) / CELL - 0.5) for x, y in r.coords]
    for p in shapely.get_parts(area):
        if p.geom_type == "Polygon":
            d.polygon(pixel(p.exterior), fill=1)
            for h in p.interiors:
                d.polygon(pixel(h), fill=0)
    return np.array(im)


def paved(raw, strips, roads, x0, y0, cols, rows):
    """Where in this window the ground of the strips looks like the roads beside it."""
    a = ndimage.median_filter(patch(raw, x0, y0, cols, rows), (3, 3, 1)).astype(np.float32) / 255
    a = np.stack([ndimage.gaussian_filter(a[..., k], SMOOTH / 2 / CELL) for k in range(3)], 2)
    light = a.mean(2) + 0.02
    seen = [(a[..., 0] - a[..., 2]) / light, (a[..., 1] - (a[..., 0] + a[..., 2]) / 2) / light, light]
    on = drawn(roads, x0, y0, cols, rows).astype(np.float32)
    weight = ndimage.gaussian_filter(on, NEAR / 2 / CELL)
    warm, green, bright = ((v, ndimage.gaussian_filter(v * on, NEAR / 2 / CELL) / np.maximum(weight, 1e-3)) for v in seen)
    like = (warm[0] < warm[1] + WARMER) & (green[0] < green[1] + GREENER) & (bright[0] > bright[1] * DARKER) & (weight > 0.02) & (a.max(2) < 0.985)
    like |= on > 0  # so that the edge of a road does not eat into the strip
    like = ndimage.binary_opening(ndimage.binary_closing(like, iterations=2), iterations=2)
    return like


def main(raw, data):
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    land, segments = load("landuse"), load("roads")["segments"]
    kept = [o for o in land["landuse"] if o.get("yard") != MARK]
    half = lambda s: (s["w"] / 10 if s.get("w") else WIDE.get(s.get("c"), 7)) / 2
    line = lambda s: shapely.LineString(ring(s["p"]))
    streets = [s for s in segments if s["t"] == "road" and not s.get("tu") and s["c"] not in WALKS and s["c"] not in ("unknown", "service", "track")]
    high = lambda s: s["c"] in HIGHWAYS or s.get("n") in NAMED
    ground = [s for s in streets if not s.get("br")]
    ways = shapely.union_all([line(s).buffer(half(s), cap_style="flat", quad_segs=4) for s in ground if high(s)])
    around = ways.buffer(ACROSS)
    shapely.prepare(around)
    roads = shapely.union_all([ways, *(g for s in ground if not high(s) and s.get("ow") and (g := line(s).buffer(half(s), cap_style="flat", quad_segs=4)).intersects(around))])
    ends = lambda s: {tuple(s["p"][:2]), tuple(s["p"][-2:])}
    mouths = {e for s in segments if s["t"] == "road" and s.get("tu") for e in ends(s)}
    pits = shapely.union_all([line(s).intersection(shapely.Point(x / 10, y / 10).buffer(PORTAL)).buffer(half(s) + 0.1) for s in ground for x, y in ends(s) & mouths])
    strips = roads.difference(pits).buffer(ACROSS / 2, quad_segs=4).buffer(-ACROSS / 2, quad_segs=4).difference(roads)
    strips = shapely.union_all([p for p in shapely.get_parts(strips.buffer(-NARROW / 2).buffer(NARROW / 2, join_style="mitre")) if p.area >= LEAST])
    shapely.prepare(strips)
    near = lambda g: g.intersects(strips)
    cut = [g.buffer(0.3) for b in load("buildings")["buildings"] if near(g := shape(b))]
    cut += [g for o in kept if o["c"] not in SAYS and near(g := shape(o))]
    cut += [g.buffer(1) for w in load("water")["water"] if w.get("r") and near(g := shape(w))]
    cut += [g for a in load("car-parks")["areas"] if near(g := shape({"r": [r for r in a if len(r) > 4]}))]
    cut += [g for s in segments if s.get("br") and near(g := line(s).buffer((half(s) if s["t"] == "road" else 3) + DECK))]
    cut += [g for s in segments if s["t"] == "rail" and not s.get("tu") and near(g := line(s).buffer(2.5))]
    cut += [g for s in ground if s["c"] not in HIGHWAYS and not high(s) and near(g := line(s).buffer(half(s)))]
    cut += [g for s in segments if s["t"] == "road" and s["c"] in WALKS and not s.get("br") and not s.get("tu") and near(g := line(s).buffer(half(s) + 0.5))]
    cut += [g for l in load("trees")["trees"].values() for x, y in zip(l[::2], l[1::2]) if near(g := shapely.Point(x / 10, y / 10).buffer(TREE))]
    free = strips.difference(shapely.union_all(cut))
    print(f"strips {strips.area / 1e4:.1f} ha, free {free.area / 1e4:.1f} ha")
    shapely.prepare(free)
    got = []
    x0, y0, x1, y1 = (int(v // TILE) for v in free.bounds)
    for i in range(x0, x1 + 1):
        for j in range(y0, y1 + 1):
            box = shapely.box(i * TILE, j * TILE, (i + 1) * TILE, (j + 1) * TILE)
            if not free.intersects(box):
                continue
            wide = box.buffer(EDGE, join_style="mitre")
            n = int((TILE + 2 * EDGE) / CELL)
            mask = paved(raw, free, roads.intersection(wide), i * TILE - EDGE, j * TILE - EDGE, n, n)
            got += [p.intersection(box) for p in traced(mask, i * TILE - EDGE, (j + 1) * TILE + EDGE)]
    ok = shapely.union_all(got).intersection(free)
    ok = ok.buffer(-NARROW / 2).buffer(NARROW / 2)
    ok = shapely.union_all([p for p in shapely.get_parts(ok) if p.area >= LEAST])
    # in under the roads beside it, but no further into the grass
    ok = shapely.union_all([ok, ok.buffer(UNDER, join_style="mitre").intersection(roads)]).buffer(0.05).simplify(0.15)
    new = []
    dm = lambda c: [int(v) for v in np.round(np.asarray(c.coords)[:-1] * 10).ravel()]
    for p in shapely.get_parts(shapely.set_precision(ok, 0.1)):
        if p.geom_type == "Polygon" and p.area >= LEAST:
            new.append({"r": [dm(p.exterior), *(dm(h) for h in p.interiors if shapely.Polygon(h).area > 2)], "c": "asphalt", "yard": MARK})
    print(f"{len(new)} pieces, {sum(len(r) // 2 for o in new for r in o['r'])} points, {ok.area / 1e4:.2f} ha")
    land["landuse"] = in_place(land["landuse"], kept + new)
    pack.write_layer(data / "landuse.json", land)


if __name__ == "__main__":
    main(*(pathlib.Path(v) for v in (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
