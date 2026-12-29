"""How paved the bare ground of the inner city is, point by point of the terrain's 32 m grid, after the city's aerial photo of 2025 (Göteborgs Stad, CC0) (T42).

build_terrain.py guesses it from how close the houses stand. Where the guess lies between paving and grass, terrain.js draws ragged blots of
grass on the slabs, round the trees of a street and before shops. Here such a point becomes paving where the photo shows hardly anything green or
brown on the ground that no other layer covers. The others keep their guess, and so do those mostly in deep shade or within 32 m of Team B's districts.
None becomes grass: sandy yards look brown in the photo, and beside a street the verge may be all one sees.
Only the "how paved" half of the map in terrain.bin changes, see build_terrain.py for the format.

Usage: python3 -I pipeline/inner_paving.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data; needs what inner_yards.py needs)
Run it after build_terrain.py, tram_banks.py, highway_verges.py and estate_lawns.mjs, which write the same map, and before inner_yards.py. A second run paves a few points more (7), as inner_yards.py has by then covered some of the ground.
"""
import gzip, json, pathlib, sys

import numpy as np
import shapely
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import inner_yards as yards

HARD = 0.3              # share of the ground that is green or brown: paving below
ENOUGH = 15             # m2 of ground to be seen round a point, by weight


def main(raw, data):
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    yards.look_at(yards.SOUTH)
    region = shapely.box(*yards.BOX)
    houses = [g for b in load("buildings")["buildings"] if (g := yards.shape(b)).intersects(region)]
    ways = [(s, g) for s in load("roads")["segments"] if len(s["p"]) >= 4 and s["t"] != "water" and not s.get("tu") and (g := shapely.LineString(yards.ring(s["p"]))).intersects(region)]
    half = lambda s: 1 if s["c"] in yards.ON_FOOT else (s["w"] / 10 if s.get("w") else yards.WIDE.get(s["c"], 5)) / 2 + 1
    blank = {"residential", "commercial", "retail", "religious", "education", "university", "industrial"}
    covered = [g for o in load("landuse")["landuse"] if o["c"] not in blank and (g := yards.shape(o)).intersects(region)]
    covered += [g for r in load("car-parks")["areas"] if (g := yards.shape({"r": r})).intersects(region)]
    covered += [g for w in load("water")["water"] if w.get("r") and (g := yards.shape(w)).intersects(region)]
    ground = ~yards.drawn([g.buffer(0.5) for g in houses + covered] + [g.buffer(half(s)) for s, g in ways])
    theirs = yards.within(yards.TEAM_B)

    a = ndimage.gaussian_filter(yards.picture(raw).astype(np.float32) / 255, (1.6, 1.6, 0))
    light = a.mean(2)
    hue = (a[..., 1] - (a[..., 0] + a[..., 2]) / 2) / (light + 0.02)
    slope, _ = yards.slopes(data)
    seen = ground & (light > yards.DARK) & (slope < yards.STEEP)
    dark = ground & (light <= yards.DARK)
    soft = seen & ((hue > yards.GREEN) | ((a[..., 0] - a[..., 2]) / (light + 0.02) > yards.GREY))  # the photo is of early spring: grass, brushwood and dead leaves are brown too

    head, path = load("terrain"), data / "terrain.bin"
    paved, side = head["paved"], head["cell"] * head["paved"]["step"]
    old = gzip.decompress(path.read_bytes())
    new, start = bytearray(old), head["cols"] * head["rows"] * 2
    reach = round(side / yards.CELL)
    tent = 1 - np.abs(np.arange(-reach, reach + 1)) / reach
    tent = np.outer(tent, tent)
    count = 0
    for r in range(paved["rows"]):
        for c in range(paved["cols"]):
            i, x, y = start + r * paved["cols"] + c, head["x0"] + c * side, -(head["z0"] + r * side)
            u, v = round((x - yards.BOX[0]) / yards.CELL), round((yards.BOX[3] - y) / yards.CELL)
            if not (reach <= u < yards.COLS - reach and reach <= v < yards.ROWS - reach):
                continue
            at = np.s_[v - reach:v + reach + 1, u - reach:u + reach + 1]
            much = (tent * seen[at]).sum() * yards.CELL ** 2
            was = new[i] >> 4
            if not 0 < was < 15 or theirs[at].any() or much < max(ENOUGH, (tent * dark[at]).sum() * yards.CELL ** 2):
                continue
            share = (tent * soft[at]).sum() * yards.CELL ** 2 / much
            if share < HARD:
                new[i] |= 0xf0
                count += 1
    print(f"{count} points paved now")
    if bytes(new) != old:
        path.write_bytes(gzip.compress(bytes(new), 9, mtime=0))


if __name__ == "__main__":
    main(*(pathlib.Path(v) for v in (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
