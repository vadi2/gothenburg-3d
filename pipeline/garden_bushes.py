"""Bushes in the gardens of villas, where the city's aerial photos show the ground overgrown (T59). src/yards/garden-bushes.js plants them.

Usage: python3 -I pipeline/garden_bushes.py [RAW_DIR] [DATA_DIR] [NAME ...]    (defaults: data-raw public/data, all; with names only these, and the others keep their bushes; needs what garden_paving.py needs; a minute)
Source: Ortofoto 2017, 2019, 2021, 2023 and 2025 by Göteborgs Stad, CC0, all taken in spring, before the leaves came out.
Writes garden-bushes.json: {bushes: [[x, y, width], ...]} in decimetres.
A lawn is green, light and smooth in some of the years, bare or paved ground light in some; what is dark or rough in nearly all of them is
grown over, by bushes or by the crowns of trees with bushes below. The shade of a house is the same in all photos and says nothing: there, only every second bush is set.
Which bush stands where is invented. To add a district of src/ui/map/districts.js, put its name in DISTRICTS; a part of the ground beyond them, in PLACES.
"""
import json, pathlib, re, sys

import numpy as np
import shapely, shapely.affinity
from scipy import ndimage

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
from car_park_ground import line, shape
from garden_paving import HOME, PX, TALL, TILE, VILLAS, WIDTH, YEARS, drawn, photo, ribbons
from pack import in_lines
import far_layers

DISTRICTS = ["Landala Egnahem", "Kålltorp"]
PLACES = {"Kålltorp to Utby": (3759, -2538, 5000, -270),
          "Allotments by Delsjövägen": (3940, 985, 4330, 1285),
          "Allotments by Östra sjukhuset": (4540, -1815, 4795, -1490),
          "Western Toltorp": (0, 3000, 1000, 4570)}  # x0, z0, x1, z1, m
COTTAGES = {"Allotments by Delsjövägen": [(4088, 1170, 4097, 1179), (4099, 1163, 4117, 1180), (4099, 1191, 4109, 1200)], "Allotments by Östra sjukhuset": []}  # places whose homes are the cottages of allotments, and the beds there that all share: no bush, x0, z0, x1, z1, m
PLOT = 14                    # m from the walls of a villa: its garden
GREEN, LIGHT, ROUGH = 0.02, 0.8, 0.24  # a lawn: greener, lighter (as a share of the middle of the photo) and smoother than this
PALE = 1.15                  # as light as this: paving, gravel, a terrace
OPEN = 2                     # in so many photos
SHADE = (3, 7)               # m that the shade of a house reaches east and north, at noon in April
APART = 3.4                  # m between two bushes
EDGE = 0.8                   # m from walls and ways


def grown(raw, i, j):
    """For one square: is a pixel grown over? At the rim of the square the photo repeats."""
    open_ = 0
    for year in YEARS:
        a = photo(raw, year, i, j)
        m = a.mean(2)
        soft = ndimage.gaussian_filter(m, 3)
        rough = np.sqrt(np.maximum(ndimage.gaussian_filter(m * m, 3) - soft * soft, 0)) / soft
        r, g, b = np.moveaxis(ndimage.gaussian_filter(a, (2, 2, 0)), 2, 0)
        light = soft / np.median(m)
        open_ = open_ + ((rough < ROUGH) & ((light > PALE) | (light > LIGHT) & ((g - (r + b) / 2) / soft > GREEN)))
    return open_ < OPEN


def main(raw="data-raw", out="public/data", *names):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    load = lambda name, key: json.loads((out / f"{name}.json").read_text(encoding="utf-8"))[key]
    outlines = dict(re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", (ROOT.parent / "src/ui/map/districts.js").read_text(encoding="utf-8")))
    houses = [(b.get("c"), shape(b["r"])) for b in load("buildings", "buildings") if b.get("c") != "roof"]
    far_layers.main(out)
    kind = lambda b, g: b.get("c") or ("house" if HOME[0] < g.area < HOME[1] and b["h"] < TALL else None)  # as in garden_paving.py
    homes = [(kind(b, g), g) for b in load("buildings", "buildings") + load("far-houses", "buildings") if b.get("c") != "roof" for g in [shape(b["r"])]]
    ways = [line(s).buffer((WIDTH.get(s["c"]) or 1.2) + EDGE) for s in load("roads", "segments") if s["t"] == "road" and not s.get("tu") and len(s["p"]) >= 4]
    boxes = {name: shapely.box(x0, -z1, x1, -z0) for name, (x0, z0, x1, z1) in PLACES.items()}
    outline = lambda name: shapely.Polygon(np.reshape([int(v) for v in outlines[name].split(",")], (-1, 2)) * [1, -1])
    lands = [(name, outline(name) - shapely.union_all(list(boxes.values())).buffer(0.1, join_style="mitre"), houses, ways) for name in DISTRICTS]  # what lies in both, or on the line, is the box's
    beyond = ways + [w.buffer(EDGE) for w in ribbons(out)]
    lands += [(name, box, homes, beyond) for name, box in boxes.items()]
    inner = lambda name: shapely.union_all([b for n, b in boxes.items() if name in boxes and n != name and boxes[name].contains(b)]).buffer(0.1, join_style="mitre")  # places of their own within this one: left out at the end, so that all others stay where they are
    assert set(names) <= {name for name, *_ in lands}, names
    lands = [land for land in lands if not names or land[0] in names]
    bushes = []
    if names:
        done = shapely.union_all([land - inner(name) for name, land, *_ in lands])
        bushes = [b for b in load("garden-bushes", "bushes") if not done.covers(shapely.Point(b[0] / 10, b[1] / 10))]
    for name, land, houses, ways in lands:
        own = land - inner(name)
        luck, before = np.random.default_rng(59), len(bushes)
        x0, y0, x1, y1 = land.bounds
        i0, j0, i1, j1 = int(x0 // TILE), int(-y1 // TILE), int(x1 // TILE) + 1, int(-y0 // TILE) + 1
        full = np.block([[grown(raw, i, j) for i in range(i0, i1)] for j in range(j0, j1)])
        west, north = i0 * TILE, -j0 * TILE
        near = [(c, g) for c, g in houses if g.intersects(land)]
        walls = shapely.union_all([g for _, g in near])
        gardens = shapely.union_all([g.buffer(PLOT) for c, g in near if c in VILLAS or name in COTTAGES and c == "allotment_house"]) & land
        gardens -= shapely.union_all([shapely.box(bx0, -bz1, bx1, -bz0) for bx0, bz0, bx1, bz1 in COTTAGES.get(name, [])])
        gardens -= shapely.union_all([walls.buffer(EDGE), *(w for w in ways if w.intersects(land))])
        shade = shapely.union_all([shapely.affinity.translate(walls, SHADE[0] * k / 4, SHADE[1] * k / 4) for k in range(1, 5)])
        full &= drawn(gardens, full.shape, west, north)
        full = ndimage.binary_opening(full, iterations=2)
        dim = drawn(shade, full.shape, west, north)
        free = full.copy()
        rows, cols = np.nonzero(full)
        for k in luck.permutation(len(rows)):  # a bush wherever none is near yet
            r, c = rows[k], cols[k]
            if not free[r, c]:
                continue
            wide = luck.uniform(1.6, 3.2)
            reach = round((APART + wide - 2.4) * PX)
            free[max(r - reach, 0):r + reach + 1, max(c - reach, 0):c + reach + 1] = False
            if not dim[r, c] or luck.random() < 0.5:
                x, y = round((west + c / PX) * 10), round((north - r / PX) * 10)
                if own.covers(shapely.Point(x / 10, y / 10)):  # else a run for this place alone would not find it again
                    bushes.append([x, y, round(wide * 10)])
        print(f"{name}: {len(bushes) - before} bushes, {full.sum() / PX ** 2:.0f} of {gardens.area:.0f} m2 of garden grown over")
    (out / "garden-bushes.json").write_text(in_lines({"bushes": sorted(bushes)}))


if __name__ == "__main__":
    main(*sys.argv[1:])
