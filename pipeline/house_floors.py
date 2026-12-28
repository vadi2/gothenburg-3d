"""Where the ground floor of a house stands, from the city's survey, for those that would sink into the slope in the game.

The game's ground has one height every 16 m, so beside a steep drop it can lie metres too low, and with it the houses, up to their eaves. The city's base map has the
eaves in metres above the sea: less the height of the walls, that is where the walls begin, but no higher than the game's ground on the high side of the house.
To add a district: a line in AREAS, run this, and in its settle() `const floor = houseAt(FLOORS, b.r[0]); if (floor) b.floor = floor[2];`, as in src/buildings/districts/grimmered-solar.js. extrude.js begins the walls there.
Usage: python3 -I pipeline/house_floors.py data-raw/city public/data   (from the top folder; fetches what is missing, as measure_heights.py does; run it again after a change of heights.json or the ground)
"""
import json, math, pathlib, re, sys

import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import measure_heights
from build_rocks import ground

# Each area gets a file floors-<name>.js: its districts in src/ui/map/districts.js (None: the houses in no outline), and the box they stand in,
# (west, north, east, south), x east and z south in m, None for all of the districts. The middle of a house decides, and the smallest outline round it.
AREAS = {
    # T57: south of Högsbohöjd and Högsbotorp
    "south-of-the-hospital": ([None], (-4000, 4480, -1480, 4860)),
    "grimmered": (["Grimmered"], (-5000, 3020, 0, 3650)),
    # T70
    "grimmered-south": (["Grimmered"], (-5000, 3650, 0, 5000)),
    "skar-north": (["Skår"], (-9999, -9999, 9999, 1700)),  # T64
    "skar": (["Skår"], (-9999, 1700, 9999, 9999)), "kalleback": (["Kallebäck"], None),  # T55
    "grimmered-west": ([None], (-5010, 2500, -4000, 5170)),
    # T53
    "krokslatt": (["Krokslätt"], (0, 2300, 3000, 4000)),
    # T60. With the survey and the ground of STRIPS["farsouth"] in beyond_edge.py, data-raw/city-farsouth: with those of the city it finds none
    "kaveros": ([None], (-4000, 4860, -1500, 5180)),
    # T48: north of the river. The outlines run on past the box and over the water.
    "hisingen-west": (["Svartedalen", "Kärrdalen", "Jättesten", "Eriksberg", "Kyrkbyn", "Kvillebäcken", None], (-5000, -5000, -2600, 1200)),
    # T66
    "karralund": (["Kärralund"], (2700, -300, 3760, 1200)),  # east of it: T54's camping ground
    # T54: from Skatås to Delsjön
    "delsjon": (["Kärralund", None], (3790, 200, 4700, 2500)),
    # T52
    "guldheden": (["Guldheden"], None),
    "norra-guldheden": (["Norra Guldheden"], None),
    # T68: Kålltorp, and the care lodge in the hospital park; not the curved school east of it, whose parts must stay level
    "kalltorp": (["Kålltorp"], None), "kalltorp-east": ([None], (3910, -700, 4160, -560)),
    # T67, T56: the houses in no outline round Björkekärr, to the old edge of the map. In Torpa and Björkekärr themselves it finds none
    "torpa-east": ([None], (3759, -2538, 4640, 1500)),
}
QUAY = 2.0   # m above the sea that is y = 0 in the game, as in build_terrain.py
LEAST = 0.5  # m that a house has to stand too low


def begins(h, lo, hi):
    """Where the walls begin without a floor of their own, for all but small sheds: as `base` in src/buildings/extrude.js."""
    up = measure_heights.lift(lo, hi, 3, measure_heights.HUT)
    return lo + (up if h + up >= 2.95 else 0)


def main(raw, data):
    raw, data = pathlib.Path(raw), pathlib.Path(data)
    measure_heights.download(raw)
    at, every = ground(data), json.loads((data / "buildings.json").read_text())["buildings"]
    outlines = []  # a name can have several
    for name, text in re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", pathlib.Path("src/ui/map/districts.js").read_text()):
        v = [int(n) for n in text.split(",")]
        outlines.append((name, shapely.Polygon([(x, -z) for x, z in zip(v[::2], v[1::2])])))
    outlines.sort(key=lambda o: o[1].area)
    if wrong := {n for of, _ in AREAS.values() for n in of} - {None, *(name for name, _ in outlines)}:
        sys.exit(f"not in districts.js: {', '.join(wrong)}")
    middles = [shapely.Point(*(v / 10 for v in measure_heights.middle(b))) for b in every]
    for name, (districts, box) in AREAS.items():
        west, north, east, south = box or (-math.inf, -math.inf, math.inf, math.inf)
        here = [b for b, p in zip(every, middles) if west <= p.x < east and north <= -p.y < south
                and next((n for n, land in outlines if land.contains(p)), None) in districts]
        houses = [b for b in here if b.get("e")]
        shapes = [measure_heights.outline(b) for b in houses]
        ends = []  # the lowest and the highest ground at the corners of each
        for b in houses:
            r = b["r"][0]
            g = [at(r[k] / 10, r[k + 1] / 10) for k in range(0, len(r), 2)]
            ends.append((min(g), max(g)))
        near = shapely.STRtree(shapes)
        rows, sheds = [], 0
        measured = {}
        if houses:
            x0, y0, x1, y1 = shapely.total_bounds(shapes)
            measure_heights.REACH = (x0 - 50, y0 - 50), (x1 + 50, y1 + 50)  # also past the edge of the map
            measured = measure_heights.measure(houses, raw, above_sea=True)
        for i, eaves in measured.items():
            b, (lo, hi), annexe = houses[i], ends[i], houses[i].get("c") == "annexe"
            x, y = measure_heights.middle(b)
            place = round(x / 10), round(-y / 10)
            if shapes[i].area < measure_heights.HUT and not annexe:  # small sheds stand by a rule of their own
                sheds += 1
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
        print(f"{name}: {len(rows)} of {len(here)} houses. Not judged: {len(here) - len(houses)} without a measured height in buildings.json (sheds, or outside the city, where the survey ends), "
              f"{len(houses) - len(measured)} with no roof in the survey over at least half of them, {sheds} small sheds")


if __name__ == "__main__":
    main(*sys.argv[1:])
