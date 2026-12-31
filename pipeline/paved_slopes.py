"""Which slopes of the inner city between a street and the front of a house are paved, where the game made grass of them for being steep (T16). Writes src/core/paved-slopes.js.

Usage: python3 -I pipeline/paved_slopes.py [RAW_DIR]    (default: data-raw; needs node, numpy, scipy, pillow and what inner_yards.py imports)
Run it after build_terrain.py, level_streets.py and changes of streets or houses: what no longer is such a slope falls out, and the result does not depend on the last one.

Source: Ortofoto 2025 by Göteborgs Stad, CC0, as PNG: JPEG keeps no colour in the shade. Between a street and a house in the inner city lies paving, and grass is the exception; and the
roofs of high houses lean over their pavements in the photo. So a slope is paved unless green or earth is seen on it, whatever hides the ground.
A steep one stays as it is: nobody paves a bank or a rock.
"""
import json, pathlib, re, subprocess, sys

import numpy as np
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import inner_yards as yards
from shaded_yards import BLIND, SIDE, tile

SHADE = 0.22           # brightness, 0 to 1, up to which the sun does not reach the ground
GREEN = 0.06, 0.1      # (2 green - red - blue) / brightness in the sun and in the shade: more is grass
EARTH = 0.16, -0.04, 0.55  # (red - blue) / brightness: more is earth or withered grass, unless it is redder than this by the measure of GREEN, a tiled roof, or as bright as this, setts and slabs
BLOCK, SHARE = 6, 0.35 # m: slopes are judged in squares of this size; and how much of one may be green or a bank
STEEP = 0.33           # m of rise per m, at most: some streets of the city are half as steep
MOST = 0.5             # of a whole slope that has to come out paved, or all of it stays as it is: slabs that end halfway up a bank look torn off
LEAST = 4              # m2: smaller ones are left out
RIM = 1                # m added all round, so that the corners of the ground's triangles lie on it
MODULE = pathlib.Path(__file__).resolve().parent.parent / "src/core/paved-slopes.js"
FROM, SIZE = (-1500, -200), (3100, 2000)  # m, x and z of the north-west corner; how far it goes to the east and south, as in paved_slopes.mjs


def look(raw):
    """Where grass or earth is seen, for each square metre: rows from north to south."""
    out = np.zeros((SIZE[1], SIZE[0]), bool)
    n = round(1 / yards.CELL)
    for i in range(FROM[0] // SIDE, (FROM[0] + SIZE[0] - 1) // SIDE + 1):
        for j in range((-FROM[1] - SIZE[1]) // SIDE, (-FROM[1] - 1) // SIDE + 1):
            red, green, blue = np.moveaxis(ndimage.gaussian_filter(tile(raw, i, j), (1, 1, 0)), 2, 0)
            light = (red + green + blue) / 3 + 1e-4
            leafy, warm = (2 * green - red - blue) / light, (red - blue) / light
            earth, lawn = (warm > EARTH[0]) & (leafy > EARTH[1]) & (light < EARTH[2]), (leafy > GREEN[0]) & (warm > 0) & (light < EARTH[2])  # copper roofs are more blue than red, and brighter
            grows = np.where(light < SHADE, (leafy > GREEN[1]) & (light > BLIND), lawn | earth)
            x, z = i * SIDE - FROM[0], -(j + 1) * SIDE - FROM[1]
            x0, z0, x1, z1 = max(x, 0), max(z, 0), min(x + SIDE, SIZE[0]), min(z + SIDE, SIZE[1])
            out[z0:z1, x0:x1] = (grows.reshape(SIDE, n, SIDE, n).mean((1, 3)) >= 0.5)[z0 - z:z1 - z, x0 - x:x1 - x]
    return out


def base36(v):
    return np.base_repr(v, 36).lower()


def main(raw):
    text = MODULE.read_text(encoding="utf-8")
    write = lambda runs: MODULE.write_text(re.sub(r"const RUNS = '.*';", f"const RUNS = '{runs}';", text), encoding="utf-8")
    write("")  # the slopes as they are without it
    try:
        steep = np.array(json.loads(subprocess.run(["node", MODULE.parent.parent.parent / "pipeline/paved_slopes.mjs"], check=True, capture_output=True, text=True).stdout))
    except BaseException:
        MODULE.write_text(text, encoding="utf-8")
        raise
    r, c = np.floor(steep[:, 1] - FROM[1]).astype(int), np.floor(steep[:, 0] - FROM[0]).astype(int)
    slopes = np.zeros((SIZE[1], SIZE[0]), bool)
    slopes[r, c] = True
    bank = np.zeros_like(slopes)
    bank[r, c] = steep[:, 2] > STEEP
    grown = look(raw) & slopes | bank
    kept = np.zeros_like(slopes)
    part = lambda m: ndimage.uniform_filter(m.astype(np.float32), 2 * (BLOCK // 2) + 1)
    kept[slopes] = (part(grown) / np.maximum(part(slopes), 1e-6))[slopes] <= SHARE
    kept &= ~bank
    label, count = ndimage.label(slopes, np.ones((3, 3)))
    kept &= np.isin(label, 1 + np.flatnonzero(ndimage.mean(kept, label, range(1, count + 1)) >= MOST))
    label, count = ndimage.label(kept, np.ones((3, 3)))
    kept &= np.isin(label, 1 + np.flatnonzero(ndimage.sum_labels(kept, label, range(1, count + 1)) >= LEAST))
    wide = ndimage.binary_dilation(kept, np.ones((3, 3)), iterations=RIM) & ~(slopes & ~kept)
    rows = []
    for r in np.flatnonzero(wide.any(1)):
        edge = np.flatnonzero(np.diff(np.concatenate(([0], wide[r].astype(int), [0]))))
        rows.append(" ".join(base36(v) for v in (r, *(v for a, b in edge.reshape(-1, 2) for v in (a, b - a)))))
    write(";".join(rows))
    print(f"{slopes.sum()} m2 too steep for the game, {bank.sum()} of them banks, {kept.sum()} of them paved on the photo, {wide.sum()} with their rim; {sum(map(len, rows)) / 1000:.0f} kB")
    return slopes, kept


if __name__ == "__main__":
    main(pathlib.Path((sys.argv[1:] + ["data-raw"])[0]))
