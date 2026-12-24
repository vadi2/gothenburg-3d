"""How full the car parks are (T14): counted bay by bay on the city's aerial photo of 2025 (Göteborgs Stad, CC0) -> public/data/car-park-fill.json.

       npm run build && node pipeline/car_park_bays.mjs data-raw/car-park-bays.json
       python3 -I pipeline/car_park_fill.py data-raw/car-park-bays.json data-raw/orto public/data
The photo comes in squares of 300 m, which stay in the second folder. Needs numpy and Pillow.

{"rows": [[x, y, x, y, share], ...]}: first and last point of an aisle in roads.json or of a row in bays.json (dm, x east, y north), and the percentage
of its bays with a car. Only rows with at least LEAST bays. A bay counts as taken when the picture of it is uneven: asphalt is one grey, a car has windows,
edges and a shadow. The painted lines, a pixel or two wide, are filtered out first: they look uneven as well. Checked by eye on 120 bays with a score
between 12 and 30: about four in five are right, and the mistakes (dark cars in deep shade; the edge of a shadow) go both ways. Beyond that few are wrong.
The city has blurred some sites on the photo, such as the one at 3268, -3584; the count says little there.
"""
import json, math, pathlib, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image, ImageFilter

LAT, LON = 57.7072, 11.9668               # Gustaf Adolfs torg, as in build_city.py
PER_LAT = 111320; PER_LON = PER_LAT * math.cos(math.radians(LAT))
TILE, EDGE, PPM = 300, 10, 8              # m, m more on every side, pixels per metre
TAKEN = 20                                # the score from which on there is a car: bare bays lie around 8, cars around 27
LEAST = 3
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


def score(picture, tile, bay):
    """How uneven the middle of a bay looks. None: outside the photo."""
    x, z, lx, lz, long, wide = bay
    u, w = np.meshgrid(np.linspace(-0.4 * long, 0.4 * long, 32), np.linspace(-0.31 * wide, 0.31 * wide, 13), indexing="ij")
    col = ((x + lx * u - lz * w - tile[0] * TILE + EDGE) * PPM).round().astype(int)
    row = ((z + lz * u + lx * w - tile[1] * TILE + EDGE) * PPM).round().astype(int)
    left, top = int(col.min()) - 3, int(row.min()) - 3
    around = picture.crop((left, top, int(col.max()) + 4, int(row.max()) + 4)).filter(ImageFilter.MedianFilter(5))
    p = np.asarray(around)[row - top, col - left].astype(float)
    if p.min() > 253 or p.max() < 2:
        return None
    grey = p @ np.array([0.3, 0.59, 0.11])
    edges = np.abs(np.diff(grey, axis=0)).mean() + np.abs(np.diff(grey, axis=1)).mean()
    colour = (p.max(axis=2) - p.min(axis=2)).mean()
    return edges + 0.5 * grey.mean(axis=1).std() + 0.1 * abs(grey.mean() - 135) + 0.1 * max(0, colour - 25)


def main(bays_file, photos, data):
    rows = json.loads(pathlib.Path(bays_file).read_text(encoding="utf-8"))["rows"]
    photos = pathlib.Path(photos)
    photos.mkdir(parents=True, exist_ok=True)
    tiles = {}
    for k, row in enumerate(rows):
        for bay in row["bays"]:
            tiles.setdefault((math.floor(bay[0] / TILE), math.floor(bay[1] / TILE)), []).append((k, bay))
    seen, taken = [0] * len(rows), [0] * len(rows)
    with ThreadPoolExecutor(3) as pool:
        for tile, file in zip(tiles, pool.map(lambda t: fetch(t, photos), tiles)):
            picture = Image.open(file).convert("RGB")
            for k, bay in tiles[tile]:
                s = score(picture, tile, bay)
                if s is not None:
                    seen[k] += 1
                    taken[k] += s > TAKEN
    out = sorted([*row["key"], round(100 * t / n)] for row, n, t in zip(rows, seen, taken) if n >= LEAST)
    lines = ",\n".join(json.dumps(r, separators=(",", ":")) for r in out)
    (pathlib.Path(data) / "car-park-fill.json").write_text('{"rows":[\n' + lines + "\n]}\n", encoding="utf-8")
    print(f"{len(out)} of {len(rows)} rows, {sum(taken)} of {sum(seen)} bays taken")


if __name__ == "__main__":
    main(*sys.argv[1:])
