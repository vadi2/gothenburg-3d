"""Where the houses of a district have their doors, from OpenStreetMap (ODbL): src/buildings/districts/entrances-mapped.js (T51). entrances.js beside it gives them to the houses.

Usage: python3 -I pipeline/entrances.py RAW_DIR [DISTRICT ...]    (default: every district that is in the file already)

RAW_DIR holds one or more .osm files with the entrances (nodes with the tag `entrance`); others in it do no harm. If it has none, the script asks the Overpass API once.
To add a district of src/ui/map/districts.js, name it. A door goes with its house, and a house with the smallest outline round its middle. The file has one line for each district: [x, z, x, z, ...] in decimetres, east and south.
Emergency exits and doors for goods are left out. In the districts of ADDRESSES a house number that stands on a wall is a door as well: there the mappers put it where the entrance is, one for each stair.
In those of MAIN_ONLY only main doors count, and only on short houses.
"""
import json, math, pathlib, re, sys, urllib.parse, urllib.request
import xml.etree.ElementTree as ET

import numpy as np
import shapely

ROOT = pathlib.Path(__file__).parent.parent
FILE = ROOT / "src/buildings/districts/entrances-mapped.js"
HEAD = "// Written by pipeline/entrances.py: doors on the walls of houses, by district, from OpenStreetMap (ODbL). [x, z, x, z, ...] in decimetres, east and south.\nexport default "
LON, LAT = 11.9668, 57.7072  # Gustaf Adolfs torg, as in build_city.py
M_PER_DEG = 111_320.0
NOT_THESE = {"emergency", "service", "garage", "exit", "no"}
NEAR = 0.8  # m from the wall of a house, as in entrances.js: a door further off is on a house that the game draws otherwise
MAIN_ONLY = {"Högsbotorp"}  # the map has the main door of the point houses and towers here, and of longer houses only some doors: those keep the ones the game gives them
LONG = 40  # m from corner to corner: a longer house there keeps its own doors
ADDRESSES = {"Kålltorp"}  # compared with the paths to the doors in the aerial photo of 2025
OFF = 2.5  # m: a house number this far from a wall still belongs to it, and is moved onto it
SAME = 3  # m: a house number this near to a door is that door
MOVED = {"Munkebäcksgatan 14B": (3508.8, -949.6)}  # the number is on the corner, and a shed stands before the wall round it
SHIFTED = {"10042944629": (3520.4, -1259.1)}  # by node: on the seam of two houses in Kålltorp, and the wall of the wrong one was as near
# A run on the data of 25 December also moves three doors in Kålltorp onto seams, where nobody sees them: near (3487,-212), (3498,-201) and (3558,-1357). Put those back by hand.
# And it drops six doors of two blocks in Landala that stand beside their place in the source, see docs/reference/landala.md: keep those, x 58 to 147, z 1309 to 1351.


def nodes(raw):
    files = sorted(raw.rglob("*.osm"))
    if not files:
        files = [raw / "entrances.osm"]
        ask = urllib.parse.urlencode({"data": "[out:xml];node[entrance](57.67,11.9,57.73,12.03);out;"}).encode()
        raw.mkdir(parents=True, exist_ok=True)
        files[0].write_bytes(urllib.request.urlopen(urllib.request.Request("https://overpass-api.de/api/interpreter", ask, {"User-Agent": "map-script"}), timeout=120).read())
    found, numbers = {}, {}
    for file in files:
        for node in ET.parse(file).getroot().iter("node"):
            tags = {t.get("k"): t.get("v") for t in node.iter("tag")}
            kind, number = tags.get("entrance"), tags.get("addr:housenumber")
            if (kind or number) and kind not in NOT_THESE:
                at = (float(node.get("lon")) - LON) * M_PER_DEG * math.cos(math.radians(LAT)), (LAT - float(node.get("lat"))) * M_PER_DEG
                if kind:
                    found[node.get("id")] = kind == "main", SHIFTED.get(node.get("id"), at)
                else:
                    numbers[node.get("id")] = *at, f"{tags.get('addr:street')} {number}"
    return sorted(found.values(), key=lambda door: door[1]), sorted(numbers.values())  # (is it the main door, its place), (x, z, address)


def by_number(numbers, doors, walls):
    """The house numbers that are doors, moved onto their walls: of two with the same address the one nearer to a wall, and none beside a door."""
    best = {}
    for x, z, name in numbers:
        p = shapely.Point(MOVED.get(name, (x, z)))
        wall = walls.geometries[walls.nearest(p)]
        far = wall.distance(p)
        if far <= OFF and far < best.get(name, (math.inf,))[0]:
            best[name] = far, wall.interpolate(wall.project(p))
    known = shapely.STRtree(doors)
    return [p for _, p in best.values() if not len(known.query(p, "dwithin", SAME))]


def main(raw, *names):
    lines = json.loads(re.sub(r",\s*}", "}", FILE.read_text().removeprefix(HEAD).rstrip(";\n"))) if FILE.exists() else {}
    outlines = [(n, shapely.make_valid(shapely.Polygon(np.reshape([int(v) for v in o.split(",")], (-1, 2)))))
                for n, o in re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", (ROOT / "src/ui/map/districts.js").read_text())]  # a name can have several
    if wrong := set(names) - {n for n, _ in outlines}:
        raise SystemExit(f"Not in districts.js: {', '.join(wrong)}")
    outlines.sort(key=lambda o: o[1].area)
    rings = [[np.reshape(r, (-1, 2)) * [0.1, -0.1] for r in b["r"]] for b in json.loads((ROOT / "public/data/buildings.json").read_text())["buildings"]]
    houses = shapely.make_valid(np.array([shapely.Polygon(r[0], r[1:]) for r in rings]))
    tree, middles = shapely.STRtree(shapely.boundary(houses)), shapely.centroid(houses)
    doors, numbers = nodes(pathlib.Path(raw))
    points = shapely.points([place for _, place in doors])
    by_address = by_number(numbers, points, tree) if ADDRESSES & set(names or lines) else []
    points = np.array([*points, *by_address])
    at, on = tree.query_nearest(points, max_distance=NEAR, all_matches=False)
    of = {i: next((n for n, o in outlines if o.contains(middles[h])), None) for i, h in zip(at, on)}
    far = 2 * shapely.minimum_bounding_radius(houses)  # the length of each
    of = {i: of[i] for i, h in zip(at, on) if of[i] not in MAIN_ONLY or i < len(doors) and doors[i][0] and far[h] < LONG}
    for name in names or lines:
        lines[name] = [round(10 * v) for i, p in enumerate(points) if of.get(i) == name and (i < len(doors) or name in ADDRESSES) for v in (p.x, p.y)]
        print(f"{name}: {len(lines[name]) // 2} doors on {len({h for i, h in zip(at, on) if of.get(i) == name})} houses")
    FILE.write_text(HEAD + "{\n" + ",\n".join(f"{json.dumps(n, ensure_ascii=False)}: {json.dumps(v, separators=(',', ':'))}" for n, v in sorted(lines.items())) + "\n};\n")


if __name__ == "__main__":
    main(*sys.argv[1:])
