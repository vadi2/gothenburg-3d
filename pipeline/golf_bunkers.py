"""The golf course's bunkers as they lie now (T46): it has been rebuilt since the map was drawn, whose bunkers lie up to 20 m off or are gone.

Usage: python3 -I pipeline/golf_bunkers.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, scipy, pillow, shapely)
Source: the aerial photo of 2025 (Ortofoto, Göteborgs Stad, CC0) in the tiles that crowns.py fetches: nothing else on a golf course is as white as their sand.
Run it after build_city.py; running it again changes nothing.
"""
import json, pathlib, sys

import numpy as np
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm, polys

COURSE = {"golf_course", "fairway", "green", "rough", "tee"}
PIXEL = 0.5        # m
WHITE, GREY = 165, 45  # the darkest channel is at least this bright, and the channels are at most so far apart
LEAST = 18         # m2
NEITHER = [(3450, 2725, 12), (3286, 2225, 20), (3443, 2882, 20)]  # x, z, how far around, m: cloth by the clubhouse, the greenkeepers' yard, a path


def sand(raw, course):
    """The white patches on the course, as polygons in m."""
    found = []
    x0, y0, x1, y1 = (int(np.floor(v / 1000)) for v in course.bounds)
    for i in range(x0, x1 + 1):
        for j in range(y0, y1 + 1):
            path = raw / "orto-jpg" / f"2025_{i}_{j}.jpg"
            if not path.exists():
                continue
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


def main(raw, data):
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
    print(f"{len(bunkers)} bunkers, {sum(p.area for p in bunkers):.0f} m2, for the {old} that were there")


if __name__ == "__main__":
    main(*(pathlib.Path(a) for a in (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
