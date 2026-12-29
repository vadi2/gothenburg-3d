"""How full the car parks are (T14): counted bay by bay on the city's aerial photo of 2025 (Göteborgs Stad, CC0) -> public/data/car-park-fill.json.

       npm run build && node pipeline/car_park_bays.mjs data-raw/car-park-bays.json
       python3 -I pipeline/car_park_fill.py data-raw/car-park-bays.json data-raw/orto public/data [new]
With "new" the rows that have a share already keep it, also those counted by eye (torpa_bays.py).
The photo comes in squares of 300 m, which stay in the second folder. Needs numpy and Pillow.

{"rows": [[x, y, x, y, share], ...]}: first and last point of an aisle in roads.json or of a row in bays.json (dm, x east, y north), and the percentage
of its bays with a car. Only rows with at least LEAST bays. A bay counts as taken when the picture of it is uneven: asphalt is one grey, a car has windows,
edges and a shadow. The painted lines, a pixel or two wide, are filtered out first: they look uneven as well. Checked by eye on 120 bays with a score
between 11 and 24: three in four are right, and as many are taken for a car wrongly as are missed. Beyond that few are wrong. Bays in deep shade are not counted.
The city has blurred some sites on the photo, such as the one at 3268, -3584; the count says little there.
"""
import bisect, json, math, pathlib, sys, urllib.request
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from functools import lru_cache, partial

import numpy as np
from PIL import Image, ImageFilter

LAT, LON = 57.7072, 11.9668               # Gustaf Adolfs torg, as in build_city.py
PER_LAT = 111320; PER_LON = PER_LAT * math.cos(math.radians(LAT))
TILE, EDGE, PPM = 300, 10, 8              # m, m more on every side, pixels per metre
TAKEN = 19                                # the score from which on there is a car: bare bays lie around 8, cars around 27
LEAST = 3
SLIDE, STRETCH = (0, -0.2, 0.2, -0.4, 0.4), 8  # of the way to the next bay; bays that slide together
APART = 0.25                              # how far a stretch may slide from where the one before it lies: or a car between them counts twice
SHADE, ROUND = 95, 12                     # grey, pixels: nothing so far round a bay as bright as this, and it lies in deep shade, where a dark car cannot be told from the ground
GREY = np.array([0.3, 0.59, 0.11])
PHOTO = ("https://opengeodata.goteborg.se/services/ortofoto/wms/v1?service=WMS&version=1.3.0&request=GetMap&layers=orto_2025"
         "&styles=&crs=CRS:84&format=image/jpeg&width={0}&height={0}&bbox={1},{2},{3},{4}")


def fetch(tile, folder):
    file = folder / f"{tile[0]}_{tile[1]}.jpg"
    if not file.exists():
        x0, z0 = tile[0] * TILE - EDGE, tile[1] * TILE - EDGE
        size = TILE + 2 * EDGE
        url = PHOTO.format(size * PPM, LON + x0 / PER_LON, LAT - (z0 + size) / PER_LAT, LON + (x0 + size) / PER_LON, LAT - z0 / PER_LAT)
        raw = urllib.request.urlopen(url, timeout=120).read()
        if raw[:2] != b"\xff\xd8":
            sys.exit(f"no picture for {tile}: {raw[:300]}")
        file.write_bytes(raw)
    return file


def tile_of(bay):
    return math.floor(bay[0] / TILE), math.floor(bay[1] / TILE)


@lru_cache(12)
def picture_of(tile, photos):
    return Image.open(fetch(tile, photos)).convert("RGB")


def score(picture, tile, bay):
    """How uneven the middle of a bay looks. None: outside the photo, or in deep shade."""
    x, z, lx, lz, long, wide = bay
    u, w = np.meshgrid(np.linspace(-0.4 * long, 0.4 * long, 32), np.linspace(-0.31 * wide, 0.31 * wide, 13), indexing="ij")
    col = ((x + lx * u - lz * w - tile[0] * TILE + EDGE) * PPM).round().astype(int)
    row = ((z + lz * u + lx * w - tile[1] * TILE + EDGE) * PPM).round().astype(int)
    left, top = int(col.min()) - ROUND, int(row.min()) - ROUND
    around = picture.crop((left, top, int(col.max()) + ROUND + 1, int(row.max()) + ROUND + 1)).filter(ImageFilter.MedianFilter(5))
    all_round = np.asarray(around).astype(float)
    p = all_round[row - top, col - left]
    if p.min() > 253 or p.max() < 2 or np.percentile(all_round @ GREY, 85) < SHADE:
        return None
    grey = p @ GREY
    edges = np.abs(np.diff(grey, axis=0)).mean() + np.abs(np.diff(grey, axis=1)).mean()
    colour = (p.max(axis=2) - p.min(axis=2)).mean()
    return edges + 0.5 * grey.mean(axis=1).std() + 0.1 * abs(grey.mean() - 135) + 0.1 * max(0, colour - 25)


def stretches(bays):
    """Bays that follow each other at one distance, STRETCH at most: [the bays, the step from one to the next, whether they go on where the stretch before them ends]."""
    out = []
    for bay in bays:
        last = out[-1] if out else None
        step = (bay[0] - last[0][-1][0], bay[1] - last[0][-1][1]) if last else None
        if not last or math.dist(step, last[1] or step) >= 0.3 or math.hypot(*step) >= 9:
            out.append([[bay], None, False])
        elif len(last[0]) == STRETCH:
            out.append([[bay], step, True])
        else:
            last[0].append(bay)
            last[1] = step
    return out


def count(photos, bays):
    """How many bays of a row can be judged, and how many of those have a car. Each stretch lies where it fits the cars best:
    the painted lines often lie a little beside those of the game."""
    found, slid = [], 0
    for some, step, goes_on in stretches(bays):
        dx, dz = step or (0, 0)
        tries = []
        for k in SLIDE if step else (0,):
            if not goes_on or abs(k - slid) < APART:
                tries.append((k, [score(picture_of(tile_of(b), photos), tile_of(b), (b[0] + dx * k, b[1] + dz * k, *b[2:])) for b in some]))
        slid, best = max(tries, key=lambda t: sum(s or 0 for s in t[1]))
        found += [s for s in best if s is not None]
    return len(found), sum(s > TAKEN for s in found)


def main(bays_file, photos, data, only=""):
    rows, file = json.loads(pathlib.Path(bays_file).read_text(encoding="utf-8"))["rows"], pathlib.Path(data) / "car-park-fill.json"
    kept = json.loads(file.read_text(encoding="utf-8"))["rows"] if only == "new" else []
    known = {tuple(r[:4]) for r in kept}
    rows = sorted((r for r in rows if r["bays"] and tuple(r["key"]) not in known), key=lambda r: tile_of(r["bays"][0]))  # row after row on the same photo
    photos = pathlib.Path(photos)
    photos.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(lambda t: fetch(t, photos), {tile_of(b) for r in rows for b in r["bays"]}))
    with ProcessPoolExecutor(3) as pool:
        seen, taken = zip(*pool.map(partial(count, photos), [r["bays"] for r in rows], chunksize=40))
    out, counted = kept[:], sorted([*row["key"], round(100 * t / n)] for row, n, t in zip(rows, seen, taken) if n >= LEAST)
    for r in counted:
        bisect.insort(out, r)  # the lines of others stay where they are
    lines = ",\n".join(json.dumps(r, separators=(",", ":")) for r in out)
    file.write_text('{"rows":[\n' + lines + "\n]}\n", encoding="utf-8")
    print(f"{len(counted)} of {len(rows)} rows, {sum(taken)} of {sum(seen)} bays taken")


if __name__ == "__main__":
    main(*sys.argv[1:])
