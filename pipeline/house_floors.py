"""Where the ground floor of a house stands, from the city's survey, for those that would sink into the slope in the game.

The game's ground has one height every 16 m, so beside a steep drop it can lie metres too low, and with it the houses, up to their eaves. The city's base map has the
eaves in metres above the sea: less the height of the walls, that is where the walls begin, but no higher than the game's ground on the high side of the house. Read by the code of a district, which sets `b.floor` (see extrude.js).
Usage: python3 -I pipeline/house_floors.py data-raw public/data   (downloads as measure_heights.py does; run it again after a change of heights.json or the ground)
"""
import json, pathlib, re, sys

import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import measure_heights
from build_rocks import ground

AREAS = {"grimmered": ("Grimmered", 3020, 3650)}  # the district in src/ui/map/districts.js and z from and to, m: the middle of a house decides. Each area gets a file floors-<name>.js
QUAY = 2.0   # m above the sea that is y = 0 in the game, as in build_terrain.py
LEAST = 0.5  # m that a house has to stand too low


def begins(h, lo, hi):
    """Where the walls begin without a floor of their own, for all but small sheds: as `base` in src/buildings/extrude.js."""
    if h < 3:  # `lift` has 0 here, extrude.js does not
        drop = hi - lo
        return lo + max(0, min(drop * 0.6, drop - 1.5))
    return lo + measure_heights.lift(lo, hi, h, measure_heights.HUT)


def main(raw, data):
    data = pathlib.Path(data)
    at, every = ground(data), json.loads((data / "buildings.json").read_text())["buildings"]
    outlines = dict(re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", pathlib.Path("src/ui/map/districts.js").read_text()))
    for name, (district, north, south) in AREAS.items():
        v = [int(n) for n in outlines[district].split(",")]
        land = shapely.Polygon([(x, -z) for x, z in zip(v[::2], v[1::2])]) & shapely.box(min(v), -south, max(v), -north)
        houses = [b for b in every if b.get("e") and land.contains(shapely.Point(*(v / 10 for v in measure_heights.middle(b))))]
        shapes = [measure_heights.outline(b) for b in houses]
        ends = []  # the lowest and the highest ground at the corners of each
        for b in houses:
            r = b["r"][0]
            g = [at(r[k] / 10, r[k + 1] / 10) for k in range(0, len(r), 2)]
            ends.append((min(g), max(g)))
        near = shapely.STRtree(shapes)
        rows = []
        for i, eaves in measure_heights.measure(houses, pathlib.Path(raw), above_sea=True).items():
            b, (lo, hi), annexe = houses[i], ends[i], houses[i].get("c") == "annexe"
            x, y = measure_heights.middle(b)
            place = round(x / 10), round(-y / 10)
            if shapes[i].area < measure_heights.HUT and not annexe:  # small sheds stand by a rule of their own
                continue
            if annexe:  # a part of a house goes up as far as the house does
                hi = max(ends[k][1] for k in near.query(shapes[i], "dwithin", 0.3))
            floor = min(eaves - QUAY - b["h"] / 10, hi + 0.2)
            if floor > begins(b["h"] / 10, lo, ends[i][1]) + LEAST:
                rows.append(f"[{place[0]}, {place[1]}, {floor:.1f}]")
        lines = [", ".join(rows[k:k + 8]) for k in range(0, len(rows), 8)]
        pathlib.Path(f"src/buildings/districts/floors-{name}.js").write_text(
            "// Written by pipeline/house_floors.py: the middle of a house, x east and z south in m, and the height of its ground floor in the game, m.\nexport default [\n"
            + "".join(f"  {line},\n" for line in lines) + "];\n")
        print(f"{name}: {len(rows)} of {len(houses)} houses")


if __name__ == "__main__":
    main(*sys.argv[1:])
