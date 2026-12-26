"""Which way the garages of the places of western_villas.py open: `way` in the lists that far_houses.py puts together, degrees from east over north (T69).

Usage: python3 -I pipeline/garage_fronts.py RAW_DIR DATA_DIR [PLACE]   (all places, or one; after western_villas.py, whose photo in RAW_DIR/west it reads)
Then:  python3 -I pipeline/far_yards.py RAW_DIR DATA_DIR PLACE   for those of far_without_survey.py: it gives the garages without a `way` that of their drive (T62)
       python3 -I pipeline/far_houses.py RAW_DIR DATA_DIR lists

No open map has the drives out there. The city's aerial photo of 2025 has: a garage opens where the ground before a wall is paved, not where a lawn, a hedge or another house begins.
Asked are only the walls that shedDoors() in src/buildings/openings.js would choose from. A garage whose walls differ too little gets none and opens at an end by lot, as before.
"""
import json, math, pathlib, sys

import numpy as np
import shapely
from PIL import Image, ImageDraw

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import far_layers
import far_without_survey
from western_villas import HERE, PER_M, YEAR, Photo, places

OLDER = ["lokattsbacken", "guldringen-west"]  # lists of the west that western_villas.py did not write
DEEP = (0.6, 8)  # m before a wall: the ground that is looked at
SURE = 0.1  # by so much of that ground must the best wall beat the next
GARAGE = ("garage", "garages")


def walls(p):
    """The walls that may have the doors, each as its ends and the way out: the long ones of a row, else the ends."""
    ring = np.array(shapely.geometry.polygon.orient(p, -1).exterior.coords)
    d = np.diff(ring, axis=0)
    size = np.hypot(*d.T)
    longest, wide = size.max(), p.area / size.max()
    if longest > 12:
        fit = size > longest * 0.8
    else:
        fit = (size > max(2.4, wide * 0.6)) & (size < wide * (1.15 if wide < 4.5 else 1.35 if longest <= 9 else 99))
    return [(ring[i], ring[i + 1], np.array([-d[i][1], d[i][0]]) / size[i]) for i in np.nonzero(fit)[0]]


def paved(a, b, out, photo, others):
    """How much of the ground before a wall is paved and free, 0 to 1."""
    mid, half = (a + b) / 2, (b - a) * 0.4
    strip = shapely.Polygon([mid - half + out * DEEP[0], mid + half + out * DEEP[0], mid + half + out * DEEP[1], mid - half + out * DEEP[1]])
    free = 1 - min(1, shapely.area(shapely.intersection(others.geometries[others.query(strip)], strip)).sum() / strip.area)
    x0, y0, x1, y1 = (round(v * PER_M) / PER_M for v in strip.bounds)
    px = photo.crop(x0, y0, x1 + 0.5, y1 + 0.5)
    mask = Image.new("1", (px.shape[1], px.shape[0]))
    ImageDraw.Draw(mask).polygon([((x - x0) * PER_M, (y1 + 0.5 - y) * PER_M) for x, y in strip.exterior.coords], fill=1)
    r, g, b = px[np.asarray(mask)].T
    light = r + g + b
    return free * float(np.mean((2 * g - r - b < 0.05 * light) & (r - b < 0.07 * light) & (light > 150)))  # neither lawn, nor bare soil and leaves, nor deep shade


def main(raw, data, only=None):
    outline = lambda b: shapely.Polygon(np.array(b["r"][0] if isinstance(b["r"][0], list) else b["r"]).reshape(-1, 2) / 10).buffer(0)
    asked_for = {**{name: (HERE / f"{name}.json", YEAR) for name in OLDER}, **{name: (path, year) for name, (*_, year, path, _) in places().items()}, **{name: (HERE / f"far/{name}-houses.json", plan["year"]) for name, plan in far_without_survey.places().items()}}
    if only and only not in asked_for:
        raise SystemExit(f"No place {only}")
    far_layers.main(data)
    everything = [outline(b) for name in ("far-houses", "buildings") for b in json.loads((data / f"{name}.json").read_text())["buildings"]]
    for name, (path, year) in asked_for.items():
        if only and name != only or not path.exists():
            continue
        photo, rows, asked, told = Photo(raw / "west", year), json.loads(path.read_text()), 0, 0
        shapes = [outline(b) for b in rows]
        tree = shapely.STRtree([*dict.fromkeys(everything + shapes)])  # each house once; far-houses.json does not have these yet when a place is new
        for b, p in zip(rows, shapes):
            if b.get("c") not in GARAGE:
                continue
            b.pop("way", None), b.pop("guess", None)
            asked += 1
            near = tree.geometries[tree.query(p, "dwithin", 9)]
            others = shapely.STRtree([q for q in near if q.intersection(p).area < p.area / 2])
            scores = sorted(((paved(*w, photo, others), i, w[2]) for i, w in enumerate(walls(p))), reverse=True)
            if len(scores) > 1 and scores[0][0] > scores[1][0] + SURE or len(scores) == 1:
                b["way"] = round(math.degrees(math.atan2(scores[0][2][1], scores[0][2][0]))) % 360
                told += 1
        if asked:
            path.write_text("[\n" + ",\n".join(json.dumps(b, separators=(",", ":")) for b in rows) + "\n]\n")
            print(name, asked, "garages,", told, "with a way")


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]), *sys.argv[3:4])
