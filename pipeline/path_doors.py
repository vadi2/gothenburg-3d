"""Where footpaths end at the wall of a house, there is a door: src/buildings/districts/path-doors-mapped.js (T39). path-doors.js beside it gives them to the houses.

Usage: python3 -I pipeline/path_doors.py RAW_DIR [DISTRICT ...]    (default: every district that is in the file already)

The paths are those of public/data/roads.json, from OpenStreetMap (ODbL). RAW_DIR holds .osm files with the entrances, as for entrances.py: a door that is mapped counts before the end of a path beside it.
Of a wall with such doors these are all it has. Every other wall keeps the doors that the game gives it: a block has its paths in the yard, and its front doors on the pavement, where no path leads to them.
So this is for districts where the map has few doors. Where it has nearly all, use entrances.py.
"""
import collections, json, pathlib, re, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from entrances import NEAR, ROOT, nodes

FILE = ROOT / "src/buildings/districts/path-doors-mapped.js"
HEAD = "// Written by pipeline/path_doors.py: doors on the walls of houses where a footpath ends, and those on the map, by district, from OpenStreetMap (ODbL). [x, z, x, z, ...] in decimetres, east and south.\nexport default "
REACH = 1.5  # m from the end of a path to the wall
SAME = 4  # m: nearer than that to a mapped door, or to the end of another path, it is the same door
CORNER = 0.7  # m: nearer to a corner no door has room
HOMES = {None, "apartments", "residential", "house", "detached", "semidetached_house", "terrace", "dormitory"}


def main(raw, *names):
    lines = json.loads(re.sub(r",\s*}", "}", FILE.read_text().removeprefix(HEAD).rstrip(";\n"))) if FILE.exists() else {}
    outlines = sorted(((n, shapely.make_valid(shapely.Polygon(np.reshape([int(v) for v in o.split(",")], (-1, 2)))))
                       for n, o in re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", (ROOT / "src/ui/map/districts.js").read_text())), key=lambda o: o[1].area)
    if wrong := set(names) - {n for n, _ in outlines}:
        raise SystemExit(f"Not in districts.js: {', '.join(wrong)}")
    buildings = json.loads((ROOT / "public/data/buildings.json").read_text())["buildings"]
    houses = shapely.make_valid(np.array([shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) * [0.1, -0.1], [np.reshape(r, (-1, 2)) * [0.1, -0.1] for r in b["r"][1:]]) for b in buildings]))
    walls = shapely.STRtree(shapely.boundary(houses))
    paths = [s["p"] for s in json.loads((ROOT / "public/data/roads.json").read_text())["segments"]]
    met = collections.Counter(tuple(p[k:k + 2]) for p in paths for k in range(0, len(p), 2))
    footways = [s["p"] for s in json.loads((ROOT / "public/data/roads.json").read_text())["segments"] if s["c"] in ("footway", "steps", "path")]
    ends = sorted({tuple(e) for p in footways for e in (p[:2], p[-2:]) if met[tuple(e)] == 1})
    found = collections.defaultdict(list)
    spots = [(p, NEAR) for _, p in nodes(pathlib.Path(raw))[0]] + [((x / 10, -y / 10), REACH) for x, y in ends]
    for (x, z), reach in spots:
        p = shapely.Point(x, z)
        near = walls.query(p, "dwithin", reach)
        if not len(near):
            continue
        h = min(near, key=lambda i: walls.geometries[i].distance(p))
        name = next((n for n, o in outlines if o.contains(shapely.centroid(houses[h]))), None)
        if name not in (names or lines) or buildings[h].get("c") not in HOMES:
            continue
        ring = min((r for part in shapely.get_parts(houses[h]) if part.geom_type == "Polygon" for r in (part.exterior, *part.interiors)), key=lambda r: r.distance(p))
        door = ring.interpolate(ring.project(p))
        inside_another = any(i != h and houses[i].dwithin(door, 0.3) for i in near)
        if inside_another or min(door.distance(shapely.Point(c)) for c in ring.coords) < CORNER or any(door.distance(q) < SAME for _, q in found[name]):
            continue
        found[name].append((h, door))
    for name in names or lines:
        lines[name] = [round(10 * v) for _, p in found[name] for v in (p.x, p.y)]
        print(f"{name}: {len(found[name])} doors on {len({h for h, _ in found[name]})} houses")
    FILE.write_text(HEAD + "{\n" + ",\n".join(f"{json.dumps(n, ensure_ascii=False)}: {json.dumps(v, separators=(',', ':'))}" for n, v in sorted(lines.items())) + "\n};\n")


if __name__ == "__main__":
    main(*sys.argv[1:])
