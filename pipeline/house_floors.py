"""Where the ground floor of a house stands, from the city's survey, for those that would sink into the slope in the game.

The game's ground has one height every 16 m, so beside a steep drop it can lie metres too low, and with it the houses, up to their eaves. The city's base map has the
eaves in metres above the sea: less the height of the walls, that is where the walls begin. Read by the code of a district, which sets `b.floor` (see extrude.js).
Usage: python3 -I pipeline/house_floors.py data-raw public/data   (downloads as measure_heights.py does; run it again after a change of heights.json or the ground)
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import measure_heights
from build_rocks import ground

AREAS = {"grimmered": (-4120, 3020, -3080, 3660)}  # x and z, from and to, m: the first corner of a house decides. Each area gets a file floors-<name>.js
QUAY = 2.0   # m above the sea that is y = 0 in the game, as in build_terrain.py
LEAST = 0.5  # m that a house has to stand too low


def begins(h, lo, hi):
    """Where the walls begin without a floor of their own, for a house of 60 m2 or more: as `base` in src/buildings/extrude.js."""
    if h < 3:  # `lift` has 0 here, extrude.js does not
        drop = hi - lo
        return lo + max(0, min(drop * 0.6, drop - 1.5))
    return lo + measure_heights.lift(lo, hi, h, measure_heights.HUT)


def main(raw, data):
    data = pathlib.Path(data)
    at, every = ground(data), json.loads((data / "buildings.json").read_text())["buildings"]
    for name, (x0, z0, x1, z1) in AREAS.items():
        houses = [b for b in every if b.get("e") and x0 < b["r"][0][0] / 10 < x1 and z0 < -b["r"][0][1] / 10 < z1]
        rows = []
        for i, eaves in measure_heights.measure(houses, pathlib.Path(raw), above_sea=True).items():
            b, r = houses[i], houses[i]["r"][0]
            if measure_heights.outline(b).area < measure_heights.HUT:
                continue
            corners = [at(r[k] / 10, r[k + 1] / 10) for k in range(0, len(r), 2)]
            floor, lo, hi = eaves - QUAY - b["h"] / 10, min(corners), max(corners)
            if min(floor, hi + 0.2) > begins(b["h"] / 10, lo, hi) + LEAST:
                x, y = measure_heights.middle(b)
                rows.append(f"[{round(x / 10)}, {round(-y / 10)}, {floor:.1f}]")
        lines = [", ".join(rows[k:k + 8]) for k in range(0, len(rows), 8)]
        pathlib.Path(f"src/buildings/districts/floors-{name}.js").write_text(
            "// Written by pipeline/house_floors.py: the middle of a house, x east and z south in m, and the height of its ground floor in the game, m.\nexport default [\n"
            + "".join(f"  {line},\n" for line in lines) + "];\n")
        print(f"{name}: {len(rows)} of {len(houses)} houses")


if __name__ == "__main__":
    main(*sys.argv[1:])
