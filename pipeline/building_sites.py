"""The ground of building sites and cleared land, which the map knows but the game laid with slabs: crushed stone and grass as the city's aerial photo shows (T42).

Usage: python3 -I pipeline/building_sites.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs what inner_yards.py needs)
Run after build_city.py, split_blocks.py and car_park_ground.py. Running it twice changes nothing.

Where: the areas construction, brownfield and greenfield of the landuse layer (OpenStreetMap), less streets, houses, water, car parks and whatever else is mapped there.
What: Ortofoto 2025 by Göteborgs Stad, CC0. Reddish and grey crushed stone differ there in hue; grass is green, or straw-coloured after the winter. Patches a few
metres wide are evened out: they are machines, huts, cars and heaps. Asphalt that is left on a site looks like grey stone in the photo and becomes that.
Asphalt is told only where it is new, dark and wide.
Goes into landuse.json as "bare", marked "yard": 4 for reddish and 5 for grey stone, and as "grass" and "asphalt", marked 4; by these marks the next run finds and replaces it, on the sites only.
Blasted rock (ROCK, outlined by eye on that photo) is left out of the stone and goes into rocks.json, marked "site", from where bare_rock.py, run afterwards, brings it into the game. Run this after build_rocks.py and crowns.py.
Hillsides keep the rock and grass that terrain.js draws. Not in the districts of Team B (docs/team-b.md, "Who has which ground").
"""
import json, pathlib, re, sys

import numpy as np
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from inner_yards import CELL, GREEN, PAVEMENT, STEEP, TEAM_B, WIDE, WALKS, in_place, photo, ring, shape
from level_streets import heights

SITES = {"construction", "brownfield", "greenfield"}
SAYS_NOTHING = {"residential", "commercial", "retail", "industrial", "religious", "education", "university"} | SITES  # what a place is for, not what lies there
EDGE = 3900      # m east: beyond it lies what Team B adds, with ground of its own
SOUTH = -3000    # m north: below this, houses in no outline are Team B's
LEAST = 60       # m2
ALONE = 2000     # m2 of stone of one colour beside the other; less takes the colour of the rest. And of new asphalt; less is a container or a pool
MARKS = (4, 5)
TAR = -0.12, 0.28  # (red - blue) / brightness of new asphalt is below the first, and its brightness above the second, which shade is below
WARM = 0.045     # (red - blue) / brightness: reddish stone has 0.06 to 0.13, grey -0.04 to 0.03
STRAW = 0.17     # and scrub before the leaves come out 0.2
FINE, COARSE = 5, 14  # m over which the colour is averaged, to find grass and to tell stone from stone
# m east and south: the knoll between Johannebergsgatan and the new house, and the one west of the site's road
ROCK = [[888, 1125, 892, 1117, 906, 1103, 917, 1101, 926, 1103, 942, 1119, 947, 1130, 952, 1147, 951, 1159, 942, 1162, 933, 1157, 917, 1138, 906, 1127, 897, 1121],
        [856, 1113, 869, 1102, 883, 1104, 881, 1122, 880, 1135, 882, 1143, 872, 1151, 861, 1144, 856, 1127]]
DARK = 0.13      # shade, which tells nothing: the ground round it decides


def districts():
    text = (pathlib.Path(__file__).resolve().parent.parent / "src/ui/map/districts.js").read_text(encoding="utf-8")
    return [(name, shapely.Polygon(np.array([float(v) for v in flat.split(",") if v.strip()]).reshape(-1, 2) * (1, -1)).buffer(0))
            for name, flat in re.findall(r"\['([^']+)', \[([-\d.,\s]+)\]", text)]


def team_b(outlines):
    """Their ground as one shape. Of outlines in outlines the smallest counts, which comes first in the file."""
    theirs, seen = shapely.Polygon(), shapely.Polygon()
    for name, g in outlines:
        if name in TEAM_B:
            theirs = theirs.union(g.difference(seen))
        seen = seen.union(g)
    return theirs.union(shapely.box(-20000, -20000, 20000, SOUTH).difference(seen))


def patch(raw, x0, y0, cols, rows):
    """The photo from x0, y0 (whole metres, south-west corner) on, a pixel for every cell, north up."""
    out = np.zeros((rows, cols, 3), np.uint8)
    top = y0 + rows * CELL
    for i in range(int(x0 // 1000), int((x0 + cols * CELL - 1) // 1000) + 1):
        for j in range(int(y0 // 1000), int((top - 1) // 1000) + 1):
            tile = photo(raw, i, j)
            c, r = int((i * 1000 - x0) / CELL), int((top - (j + 1) * 1000) / CELL)
            a, b, e, f = max(c, 0), min(c + 2000, cols), max(r, 0), min(r + 2000, rows)
            out[e:f, a:b] = tile[e - r:f - r, a - c:b - c]
    return out


def kinds(raw, free, height):
    """What lies on the ground `free`: [(grass, grey or reddish, polygon)], cut out of it along smooth lines; nothing on hillsides."""
    x0, y0 = (int(v // 1) - 10 for v in free.bounds[:2])
    cols, rows = (int((v + 10 - o) / CELL) for v, o in zip(free.bounds[2:], (x0, y0)))
    im = Image.new("1", (cols, rows))
    d = ImageDraw.Draw(im)
    pixel = lambda r: [((x - x0) / CELL - 0.5, rows - (y - y0) / CELL - 0.5) for x, y in r.coords]
    for p in shapely.get_parts(free):
        d.polygon(pixel(p.exterior), fill=1)
        for h in p.interiors:
            d.polygon(pixel(h), fill=0)
    on = np.array(im)
    a = patch(raw, x0, y0, cols, rows).astype(np.float32) / 255
    seen = (on & (a.mean(2) > DARK)).astype(np.float32)

    def hues(wide):
        weight = np.maximum(ndimage.gaussian_filter(seen, wide / 2 / CELL), 1e-3)
        red, green, blue = (ndimage.gaussian_filter(a[..., k] * seen, wide / 2 / CELL) / weight for k in range(3))
        light = (red + green + blue) / 3 + 0.02
        return (red - blue) / light, (green - (red + blue) / 2) / light, light
    warm, green, _ = hues(FINE)
    cool, _, light = hues(COARSE)
    x, y = np.meshgrid(x0 + (np.arange(0, cols, 8) + 0.5) * CELL, y0 + (rows - np.arange(0, rows, 8) - 0.5) * CELL)
    steep = np.hypot(*np.gradient(height(np.c_[x.ravel(), y.ravel()]).reshape(x.shape), 8 * CELL)) > STEEP
    steep = np.repeat(np.repeat(steep, 8, 0), 8, 1)[:rows, :cols]
    out, rest = [], free
    for c, mask in (("steep", steep), ("grass", (green > GREEN) & (warm > 0) | (warm > STRAW)), ("asphalt", (cool < TAR[0]) & (light > TAR[1])), ("grey", cool < WARM)):  # green without red is water in a pit
        mask = ndimage.binary_opening(ndimage.binary_closing(mask, iterations=int(3 / CELL)) & on, iterations=int(4 / CELL))
        got = [g for g in traced(mask, x0, y0 + rows * CELL) if g.area >= (ALONE if c == "asphalt" else 2 * LEAST)]
        if got:
            piece = shapely.union_all(got).intersection(rest)
            if c == "grey" and min(piece.area, rest.area - piece.area) < ALONE:
                if piece.area < rest.area / 2:
                    continue
                piece = rest
            rest = rest.difference(piece)
            out.append((c, piece))
    return [(c, g) for c, g in out if c != "steep"] + [("reddish", rest)]


def traced(mask, x0, top):
    runs = []
    for r in np.flatnonzero(mask.any(1)):
        edge = np.flatnonzero(np.diff(np.r_[0, mask[r].astype(np.int8), 0]))
        runs += [shapely.box(x0 + a * CELL, top - (r + 1) * CELL, x0 + b * CELL, top - r * CELL) for a, b in zip(edge[::2], edge[1::2])]
    g = shapely.union_all(runs).buffer(1.2, quad_segs=2).buffer(-2.4, quad_segs=2).buffer(1.2, quad_segs=2).simplify(0.6)
    return [p for p in shapely.get_parts(g) if p.geom_type == "Polygon"]


def main(raw, data):
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    land = load("landuse")
    sites = [shape(o) for o in land["landuse"] if o["c"] in SITES]
    free = shapely.union_all(sites).difference(team_b(districts())).intersection(shapely.box(-1e4, -1e4, EDGE, 1e4))
    own = free.buffer(1)
    kept = [o for o in land["landuse"] if o.get("yard") not in MARKS or not own.intersects(shape(o).representative_point())]  # Mölndal's yards bear the same marks
    height = heights(data)[1]
    near = lambda g: g.intersects(free)
    half = lambda s: (s["w"] / 10 if s.get("w") else WIDE.get(s.get("c"), 7)) / 2  # m, of a street
    cut = [g.buffer(0.3) for b in load("buildings")["buildings"] if near(g := shape(b))]
    cut += [g.buffer(0.3) for o in kept if o["c"] not in SAYS_NOTHING and near(g := shape(o))]
    cut += [g.buffer(0.5) for w in load("water")["water"] if w.get("r") and near(g := shape(w))]
    cut += [g.buffer(0.3) for a in load("car-parks")["areas"] if near(g := shape({"r": a}))]
    for s in load("roads")["segments"]:
        if len(s["p"]) < 4 or s.get("tu") or s["t"] == "water":
            continue
        walk = s["t"] == "road" and s["c"] in WALKS and not (s["c"] == "service" and s.get("n"))  # these are drawn on top of the ground
        if not walk and near(g := shapely.LineString(ring(s["p"])).buffer(half(s) + PAVEMENT if s["t"] == "road" else 2)):
            cut.append(g)
    free = free.difference(shapely.union_all(cut)).buffer(-0.5).buffer(0.5)
    rock = shapely.union_all([shapely.Polygon(np.reshape(o, (-1, 2)) * (1, -1)) for o in ROCK]).intersection(free)
    free = free.difference(rock)
    new, area = [], {}
    dm = lambda c: [int(v) for v in np.round(np.asarray(c.coords)[:-1] * 10).ravel()]
    for whole in shapely.get_parts(free):
        if whole.area < LEAST:
            continue
        for c, g in kinds(raw, whole, height):
            for p in shapely.get_parts(shapely.set_precision(g.simplify(0.3), 0.1)):
                if p.geom_type != "Polygon" or p.buffer(-1).area < LEAST / 2:
                    continue
                p = shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > 4])
                new.append({"r": [dm(p.exterior), *(dm(h) for h in p.interiors)], "c": c if c in ("grass", "asphalt") else "bare", "yard": 5 if c == "grey" else 4})
                area[c] = area.get(c, 0) + p.area / 1e4
    rocks = load("rocks")
    rocks["rocks"] = [o for o in rocks["rocks"] if not o.get("site")] + [{"r": [dm(p.simplify(0.3).exterior)], "site": 1} for p in shapely.get_parts(rock) if p.geom_type == "Polygon" and p.area > LEAST]
    (data / "rocks.json").write_text(json.dumps(rocks, separators=(",", ":")))
    print(f"{sum(near(g) for g in sites)} sites, {len(new)} pieces: " + ", ".join(f"{c} {v:.1f} ha" for c, v in area.items()))
    land["landuse"] = in_place(land["landuse"], kept + new)
    pack.write_layer(data / "landuse.json", land)


if __name__ == "__main__":
    main(*(pathlib.Path(v) for v in (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
