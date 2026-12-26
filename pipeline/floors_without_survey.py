"""Where the ground floor of a house stands beyond the city's border, for those that sink into the slope in the game (T59).

South of the border neither the city's survey (house_floors.py) nor its height model reaches: the ground comes from a satellite, one height every 30 m, and is one even slope
where the photo of 2021 shows terraces cut into the hill, level from wall to wall. A house then belongs at the middle height of the ground below it: that also stays right if
the ground is made level one day. Where the slope would still cover most of a wall, it stands so high that LEFT of it is free at the highest corner.
Works built into the bank between two streets begin at the lower one, where their gates are: no floor for them (LOWER).
Shops, works and offices on nearly level ground (HALLS) begin at the middle height of the ground along their walls, so that gates and doors come where one can drive in; the game's own rule
puts them level with the highest corner, on a bare foot of 2 m at the other end. These floors hold as they are, also below that rule: a fourth number, 1. Those in one line share a floor.
Parts of one house of a single storey, wall to wall and equally high, share the highest of their floors; taller rows may step down a slope.

Usage: python3 -I pipeline/floors_without_survey.py [DATA_DIR]   (default public/data; run it again after a change of the ground or the houses). Writes src/buildings/districts/floors-molndal.js.
"""
import json, math, pathlib, re, statistics, sys

import shapely

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
from build_rocks import ground
from house_floors import begins

BOXES = [  # m, west, north, east, south (z), and `low`; without the houses in an outline of districts.js
    (2000, 2500, 3000, 4700, 5.0),  # T59's
    (-1500, 4540, 1000, 4700, 6.0), (-1500, 4700, 3000, 5110, 6.0),  # T62's: Gruvgatan, Bifrost, Bosgården
]
LEFT, LEFT_LOW = 0.3, 0.65  # of the height of a wall; for a house lower than `low` m more
SMALL = 60    # m2: sheds stand by a rule of their own
LOOKS = ("molndal", "parkgatan", "flojelbergsgatan")  # files in src/buildings/districts/ whose rows [x, z, 'look', height in dm] change what the data says
LOWER = {(2746, 3646), (2745, 3659), (2785, 3724), (2821, 3790), (2019, 3929)}  # their middles, m, without a row: the looks of the first four have `street`, the last steps down the slope beside its neighbours
HALLS = [  # their middles, m
    [(2220, 3382)], [(2873, 4258)], [(2922, 4366)], [(2460, 3370)], [(2734, 4289)], [(2565, 4523)], [(2892, 4170)], [(2743, 4399)], [(2495, 3442)], [(2757, 3811)], [(2561, 3743)], [(2532, 3673)],
    [(2544, 3711)], [(2597, 4508)], [(2755, 4540)], [(2377, 4067)], [(2715, 4307)], [(2660, 4267)], [(2620, 4501)], [(2602, 4537)], [(2843, 4161)], [(2569, 4565)], [(2733, 4449)], [(2746, 3768)],
    [(2705, 3647)], [(2596, 3809), (2610, 3835), (2614, 3848), (2615, 3854), (2616, 3861), (2619, 3889), (2645, 3935)],
    [(2466, 3705)], [(2525, 3532)], [(2430, 4012)], [(2461, 4017)], [(2741, 4491)], [(2505, 4170)], [(2976, 4217)], [(2878, 4372)],
]
BANKS = {  # the same for works and shops with a look that other houses share: floor in m, and height in dm, so that the roof stays where it was
    (2667, 3592): (4.5, 143), (2721, 3612): (14, 110), (2857, 4005): (4.8, 114), (2567, 4444): (4.6, 138), (2960, 4138): (9.8, 94), (2582, 4463): (4.7, 92),
}
GATES = ("bifrost", "bosgarden")  # files with garages beside villas, `garage(way)`: their floor is level with the ground before their gates, but not so low that less than FREE of the wall is left uphill
FREE = 0.7    # m
LEAST = 0.5   # m that a house has to stand too low


def garages():
    """The middles of the garages in GATES, m, and the way their gates face, [east, north]."""
    ways = {}
    number = r"(-?[\d.]+)"
    for name in GATES:
        text = (HERE.parent / f"src/buildings/districts/{name}.js").read_text()
        named = {k: (float(a), float(b)) for k, a, b in re.findall(rf"\b(\w+) = \[{number}, {number}\]", text)}
        for look, way in re.findall(r"(\w+): garage\((\w+|\[[^\]]+\])\)", text):
            to = named.get(way) or tuple(map(float, way.strip("[]").split(",")))
            ways.update({(float(x), float(z)): to for x, z in re.findall(rf"\[{number}, {number}\]", re.search(rf"^  {look}: \[(\[.*\])\],$", text, re.M)[1])})
    return ways


def at_gates(corners, way, at):
    """The middle height of the ground along the wall that faces this way most, as facing() in openings.js. The outline runs counterclockwise."""
    a, b = max(zip(corners, corners[1:] + corners[:1]), key=lambda w: (w[1][1] - w[0][1]) * way[0] - (w[1][0] - w[0][0]) * way[1])
    return statistics.mean(at(a[0] + (b[0] - a[0]) * k / 4, a[1] + (b[1] - a[1]) * k / 4) for k in range(5))


def main(data="public/data"):
    data, houses, gated, gates = pathlib.Path(data), [], [], garages()
    at = ground(data)
    outlines = [shapely.Polygon([(int(x), -int(z)) for x, z in zip(v.split(",")[::2], v.split(",")[1::2])])
                for v in re.findall(r"\['[^']+', \[([-\d,]+)\]\]", (HERE.parent / "src/ui/map/districts.js").read_text())]
    taller = [tuple(map(float, m)) for name in LOOKS for m in re.findall(r"\[(\d+(?:\.\d+)?), (\d+(?:\.\d+)?),(?: '\w+',)? (\d{2,})\]", (HERE.parent / f"src/buildings/districts/{name}.js").read_text())]
    for b in json.loads((data / "buildings.json").read_text())["buildings"]:
        r, h = b["r"][0], b["h"] / 10
        corners = [(x / 10, y / 10) for x, y in zip(r[::2], r[1::2])]
        shape = shapely.Polygon(corners)
        west, south, east, north = shape.bounds
        x, y = (west + east) / 2, (south + north) / 2  # as houseAt() in settle.js finds it, within 2 m
        h = next((dm / 10 for u, v, dm in taller if abs(u - x) < 2 and abs(v + y) < 2), h)
        way = next((to for (u, v), to in gates.items() if abs(u - x) < 0.5 and abs(v + y) < 0.5), None)
        if way:
            floor = max(at_gates(corners if shape.exterior.is_ccw else corners[::-1], way, at), max(at(*p) for p in corners) - h + FREE)
            gated.append(f"[{round(x)}, {round(-y)}, {floor:.1f}, 1]")
            continue
        low = next((m for w, n, e, s, m in BOXES if w <= x < e and n <= -y < s), None)
        if b.get("mh") or shape.area < SMALL or low is None or any(o.contains(shapely.Point(x, y)) for o in outlines):
            continue
        inner = [(u, v) for u in range(int(west), int(east) + 1, 3) for v in range(int(south), int(north) + 1, 3) if shape.contains(shapely.Point(u, v))]
        g = [at(*p) for p in corners]
        floor = max(sum(at(*p) for p in inner or corners) / len(inner or corners), max(g) - h * (1 - (LEFT_LOW if h < low else LEFT)))
        houses.append((shape, h, x, y, floor, begins(h, min(g), max(g))))
    rows, along = [], {}
    for shape, _, x, y, *_ in houses:
        ring = shape.exterior
        along[round(x), round(-y)] = [at(*ring.interpolate(m).coords[0]) for m in range(0, int(ring.length), 2)]
    for hall in HALLS:
        floor = statistics.median(v for middle in hall for v in along.pop(min(along, key=lambda k: math.dist(k, middle))))
        rows += [f"[{x}, {z}, {floor:.1f}, 1]" for x, z in hall]
    for (x, z), (floor, high) in BANKS.items():
        del along[x, z]
        rows.append(f"[{x}, {z}, {floor}, 1, {high}]")
    near = shapely.STRtree([s for s, *_ in houses])
    for i, (_, h, x, y, _, base) in enumerate(houses):
        whole, look = {i}, [i]
        for k in look:  # wall to wall with one that belongs to it already
            more = [int(j) for j in near.query(houses[k][0].buffer(0.2)) if h < 5 and j not in whole and houses[j][1] == h and houses[k][0].buffer(0.2).intersection(houses[j][0]).area > 0.4]  # 0.4 m2: 2 m of wall
            whole.update(more), look.extend(more)
        floor = max(houses[k][4] for k in whole)
        if floor > base + LEAST and (round(x), round(-y)) in along and (round(x), round(-y)) not in LOWER:
            rows.append(f"[{round(x)}, {round(-y)}, {floor:.1f}]")
    rows += gated
    lines = [", ".join(rows[k:k + 8]) for k in range(0, len(rows), 8)]
    (HERE.parent / "src/buildings/districts/floors-molndal.js").write_text(
        "// Written by pipeline/floors_without_survey.py: the middle of a house, x east and z south in m, and the height of its ground floor in the game, m; 1: also where that is lower than the game would have it; a new height, dm.\nexport default [\n"
        + "".join(f"  {line},\n" for line in lines) + "];\n")
    print(f"{len(rows)} of {len(houses) + len(gated)} houses")


if __name__ == "__main__":
    main(*sys.argv[1:])
