"""Where the houses of a district have their doors, from OpenStreetMap (ODbL): src/buildings/districts/entrances-mapped.js (T51). entrances.js beside it gives them to the houses.

Usage: python3 -I pipeline/entrances.py RAW_DIR [DISTRICT ...]    (default: every district that is in the file already)

RAW_DIR holds one or more .osm files with the entrances (nodes with the tag `entrance`); others in it do no harm. If it has none, the script asks the Overpass API once.
To add a district of src/ui/map/districts.js, name it. A door goes with its house, and a house with the smallest outline round its middle. The file has one line for each district: [x, z, x, z, ...] in decimetres, east and south.
Emergency exits and doors for goods are left out.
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
MAIN_ONLY = {"Högsbotorp"}  # the map has the main door of each tower house here, and of the longer houses only some doors: those keep the ones the game gives them
LONG = 40   # m


def nodes(raw):
    files = sorted(raw.rglob("*.osm"))
    if not files:
        files = [raw / "entrances.osm"]
        ask = urllib.parse.urlencode({"data": "[out:xml];node[entrance](57.67,11.9,57.73,12.03);out;"}).encode()
        raw.mkdir(parents=True, exist_ok=True)
        files[0].write_bytes(urllib.request.urlopen(urllib.request.Request("https://overpass-api.de/api/interpreter", ask, {"User-Agent": "map-script"}), timeout=120).read())
    found = {}
    for file in files:
        for node in ET.parse(file).getroot().iter("node"):
            kind = next((t.get("v") for t in node.iter("tag") if t.get("k") == "entrance"), None)
            if kind and kind not in NOT_THESE:
                found[node.get("id")] = kind == "main", ((float(node.get("lon")) - LON) * M_PER_DEG * math.cos(math.radians(LAT)), (LAT - float(node.get("lat"))) * M_PER_DEG)
    return sorted(found.values(), key=lambda door: door[1])  # (is it the main door, its place)


def main(raw, *names):
    lines = json.loads(FILE.read_text().removeprefix(HEAD).rstrip(";\n")) if FILE.exists() else {}
    outlines = [(n, shapely.make_valid(shapely.Polygon(np.reshape([int(v) for v in o.split(",")], (-1, 2)))))
                for n, o in re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", (ROOT / "src/ui/map/districts.js").read_text())]  # a name can have several
    if wrong := set(names) - {n for n, _ in outlines}:
        raise SystemExit(f"Not in districts.js: {', '.join(wrong)}")
    outlines.sort(key=lambda o: o[1].area)
    rings = [[np.reshape(r, (-1, 2)) * [0.1, -0.1] for r in b["r"]] for b in json.loads((ROOT / "public/data/buildings.json").read_text())["buildings"]]
    houses = shapely.make_valid(np.array([shapely.Polygon(r[0], r[1:]) for r in rings]))
    tree, middles = shapely.STRtree(shapely.boundary(houses)), shapely.centroid(houses)
    doors = nodes(pathlib.Path(raw))
    points = shapely.points([place for _, place in doors])
    at, on = tree.query_nearest(points, max_distance=NEAR, all_matches=False)
    of = {i: next((n for n, o in outlines if o.contains(middles[h])), None) for i, h in zip(at, on)}
    far = 2 * shapely.minimum_bounding_radius(houses)  # the length of each
    of = {i: of[i] for i, h in zip(at, on) if of[i] not in MAIN_ONLY or doors[i][0] and far[h] < LONG}
    for name in names or lines:
        lines[name] = [round(10 * v) for i, p in enumerate(points) if of.get(i) == name for v in (p.x, p.y)]
        print(f"{name}: {len(lines[name]) // 2} doors on {len({h for i, h in zip(at, on) if of.get(i) == name})} houses")
    FILE.write_text(HEAD + "{\n" + ",\n".join(f"{json.dumps(n, ensure_ascii=False)}: {json.dumps(v, separators=(',', ':'))}" for n, v in sorted(lines.items())) + "\n};\n")


if __name__ == "__main__":
    main(*sys.argv[1:])
