"""The golf course's bunkers as they lie now (T46): it has been rebuilt since the map was drawn, whose bunkers lie up to 20 m off or are gone.
And no trees in the greenkeepers' yard, where the map has a wood, and one less beside it.

Usage: python3 -I pipeline/golf_bunkers.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, scipy, pillow, shapely)
Source: the aerial photo of 2025 (Ortofoto, Göteborgs Stad, CC0) in the tiles that crowns.py fetches: little else on a golf course is as white as their sand (see NEITHER).
Run it after beyond_edge_green.py; running it again changes nothing.
"""
import json, pathlib, sys

import numpy as np
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import crowns, pack
from build_city import dm, polys, rings

COURSE = {"golf_course", "fairway", "green", "rough", "tee"}
PIXEL = 0.5        # m
WHITE, GREY = 165, 45  # the darkest channel is at least this bright, and the channels are at most so far apart
LEAST = 18         # m2
NEITHER = [(3450, 2725, 12), (3286, 2225, 20), (3443, 2882, 20), (3484, 2877, 10)]  # x, z, how far around, m: cloth by the clubhouse, the greenkeepers' yard, a path, cloth over the green to practise on

FELLED = [33412, -21248]  # dm, y north: a mapped tree on the practice ground, not in the photo
YARD = shapely.Polygon([(3281.5, -2201.5), (3295.0, -2186.0), (3304.0, -2183.0), (3312.0, -2191.0), (3318.0, -2201.0), (3315.0, -2207.0), (3296.0, -2233.0), (3291.0, -2246.0), (3285.0, -2243.0), (3276.0, -2229.0), (3277.0, -2217.0), (3273.0, -2211.0)])  # m, north up: open gravel in that photo


def sand(raw, course):
    """The white patches on the course, as polygons in m."""
    found = []
    x0, y0, x1, y1 = (int(np.floor(v / 1000)) for v in course.bounds)
    tiles = [(i, j) for i in range(x0, x1 + 1) for j in range(y0, y1 + 1)]
    for (i, j), path in zip(tiles, crowns.photo(raw, tiles)):
        a = np.asarray(Image.open(path).convert("RGB")).astype(int)
        white = (a.min(2) >= WHITE) & (a.max(2) - a.min(2) <= GREY)
        here = Image.new("1", (a.shape[1], a.shape[0]))
        for p in polys(course):
            ImageDraw.Draw(here).polygon([((x - i * 1000) / PIXEL, ((j + 1) * 1000 - y) / PIXEL) for x, y in p.exterior.coords], fill=1)
        marks, _ = ndimage.label(ndimage.binary_closing(white & np.asarray(here), iterations=2))
        for k, box in enumerate(ndimage.find_objects(marks), 1):
            rows, cols = np.nonzero(marks[box] == k)
            if len(rows) * PIXEL ** 2 < LEAST:
                continue
            x, y = i * 1000 + (cols + box[1].start) * PIXEL, (j + 1) * 1000 - (rows + box[0].start + 1) * PIXEL
            found += polys(shapely.union_all(shapely.box(x, y, x + PIXEL, y + PIXEL)))
    # Two tiles may each hold a part of one bunker.
    whole = shapely.union_all([p.buffer(0.1) for p in found]).buffer(0.9).buffer(-1.0)
    return [p for p in polys(whole) if p.area >= LEAST and course.contains(p.representative_point())]


def without_yard(wood):
    p = shapely.make_valid(shapely.Polygon(np.reshape(wood["r"][0], (-1, 2)) / 10, [np.reshape(h, (-1, 2)) / 10 for h in wood["r"][1:]])) if len(wood["r"][0]) > 6 else None
    if p is None or p.intersection(YARD).area < 1:
        return [wood]
    return [{"r": rings(q)} for q in polys(p.difference(YARD)) if q.area > 150]


def main(raw="data-raw", data="public/data"):
    raw, data = pathlib.Path(raw), pathlib.Path(data)
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    outline = lambda a: shapely.Polygon(np.reshape(a["r"][0], (-1, 2)) / 10).buffer(0)
    course = shapely.union_all([outline(a) for a in layer["landuse"] if a["c"] in COURSE])
    bunkers = [p for p in sand(raw, course) if not any(p.dwithin(shapely.Point(x, -z), far) for x, z, far in NEITHER)]
    items = [a for a in layer["landuse"] if a["c"] != "bunker"]
    old = len(layer["landuse"]) - len(items)
    last = max(k for k, a in enumerate(items) if a["c"] in COURSE) + 1  # on top of the greens and fairways
    items[last:last] = [{"r": [dm(p.simplify(0.25).exterior.coords[:-1])], "c": "bunker", "new": 1} for p in bunkers]
    layer["landuse"] = items
    pack.write_layer(path, layer)
    trees = json.loads((data / "trees.json").read_text())
    for sort, v in trees["trees"].items():
        q = np.reshape(v, (-1, 2))
        trees["trees"][sort] = [int(k) for k in q[~shapely.contains_xy(YARD, q / 10) & (q != FELLED).any(axis=1)].ravel()]
    trees["woods"] = [w for wood in trees["woods"] for w in without_yard(wood)]
    pack.write_layer(data / "trees.json", trees)
    print(f"{len(bunkers)} bunkers, {sum(p.area for p in bunkers):.0f} m2, for the {old} that were there")


if __name__ == "__main__":
    main(*sys.argv[1:])
