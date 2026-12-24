"""How high the trees are, from Meta's and WRI's canopy height map (T36).

Usage: python3 -I pipeline/tree_heights.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, rasterio)

Source: High Resolution Canopy Height Maps v2 by WRI and Meta, CC BY 4.0, https://registry.opendata.aws/dataforgood-fb-forests/, no account needed.
A neural network estimated the height of everything green, in whole metres for every 0.6 m, from satellite pictures. On this map it finds
something over most mapped trees, but little over young ones and in narrow yards: there trees.js keeps its own sizes.
Fetches four files, 660 MB. Writes tree-heights.json, one row of the map a line, south first: a character per square of CELL metres, the
highest crown in it in metres, 0-9 a-v and always even (the map is no better than that, and the file a third smaller), "." where nothing is LEAST m high.
"""
import json, math, pathlib, sys, urllib.request

import numpy as np
import rasterio
from rasterio.warp import transform

ORIGIN = (11.9668, 57.7072)  # as in build_city.py
M_LAT = 111_320.0
M_LON = M_LAT * math.cos(math.radians(ORIGIN[1]))
WEST, SOUTH, SIDE, CELL, LEAST = -4000, -5000, 8000, 8, 4  # m
URL = "https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/chm/"
TILES = ("1200320203", "1200320212", "1200320221", "1200320230")
DIGITS = "0123456789abcdefghijklmnopqrstuv"


def main():
    raw = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "data-raw") / "canopy"
    out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "public/data")
    raw.mkdir(parents=True, exist_ok=True)
    x, y = WEST + np.arange(SIDE) + 0.5, SOUTH + np.arange(SIDE) + 0.5  # every metre
    # Mercator and the game's flat map both have straight axes
    mx = np.array(transform("EPSG:4326", "EPSG:3857", (ORIGIN[0] + x / M_LON).tolist(), [ORIGIN[1]] * SIDE)[0])
    my = np.array(transform("EPSG:4326", "EPSG:3857", [ORIGIN[0]] * SIDE, (ORIGIN[1] + y / M_LAT).tolist())[1])
    high = np.full((SIDE, SIDE), -1, "i2")
    for name in TILES:
        path = raw / f"v2-{name}.tif"
        if not path.exists():
            urllib.request.urlretrieve(URL + name + ".tif", path)
        with rasterio.open(path) as src:
            b = src.bounds
            i, j = np.nonzero((mx >= b.left) & (mx < b.right))[0], np.nonzero((my > b.bottom) & (my <= b.top))[0]
            if not len(i) or not len(j):
                continue
            col, row = ((mx[i] - b.left) / src.res[0]).astype(int), ((b.top - my[j]) / src.res[1]).astype(int)
            part = src.read(1, window=((row.min(), row.max() + 1), (col.min(), col.max() + 1)))
            high[np.ix_(j, i)] = part[np.ix_(row - row.min(), col - col.min())]
    if (high < 0).any():
        sys.exit("part of the map is in none of TILES")
    n = SIDE // CELL
    top = high.reshape(n, CELL, n, CELL).max((1, 3)).clip(0, len(DIGITS) - 1) // 2 * 2
    rows = ["".join(DIGITS[v] if v >= LEAST else "." for v in line).rstrip(".") for line in top]
    head = f'"west": {WEST}, "south": {SOUTH}, "cell": {CELL}, "rows": [\n'
    (out / "tree-heights.json").write_text("{" + head + ",\n".join(json.dumps(r) for r in rows) + "\n]}\n")
    print(f"{(top >= LEAST).mean():.0%} of the squares have trees; median {np.median(top[top >= LEAST]):.0f} m")


main()
