"""Where doors are, from the canopies over them in the city's base map: src/buildings/districts/entrances-canopy.js (T68). entrances.js beside it gives them to the houses.

Usage: python3 -I pipeline/canopy_doors.py data-raw/city [DISTRICT ...]    (default: every district that is in the file already)

Source: Baskarta SHP by Göteborgs Stad (CC0), see measure_heights.py, which downloads it: the lines "Skärmtak", each corner with its height above the sea.
The ground's heights end at about x 3870. Doors that are only in entrances-south-east.js are not known here. Run after entrances.py. A canopy counts if it touches a house, 1.8 to 4.4 m over the ground. Which ones have a door under them is a guess by these rules:
  a villa without a door from OpenStreetMap: a canopy up to 10.5 m2 on a side towards a street; of several the smallest, as larger ones are roofs over patios
  flats: canopies up to 3 m2, and those up to 3.6 m2 beside such a one, if each has a mapped door within 4.5 m, which is then moved under it, or if they are lower than 2.9 m: higher ones are over balconies
In the districts of STEPS a villa that has no door by these rules gets them where the survey has steps at its wall ("Trappa", up to 6 m2): the one nearest to the street, and one on another side. There all doors keep off the corners.
"""
import json, pathlib, re, sys

import numpy as np
import shapefile
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import measure_heights as M
from entrances import HEAD as MAPPED_HEAD, FILE as MAPPED, ROOT

FILE = MAPPED.with_name("entrances-canopy.js")
HEAD = "// Written by pipeline/canopy_doors.py: doors under the canopies of the city's base map (CC0), by district. [x, z, x, z, ...] in decimetres, east and south.\nexport default "
VILLAS, FLATS = {"detached", "house", "semidetached_house", "terrace", None}, {"apartments"}
STREETS = {"residential", "living_street", "unclassified", "tertiary", "secondary", "service"}
LOW, HIGH, TOUCH = 1.8, 4.4, 0.8  # m
PORCH, VILLA = 10.5, 45  # m2: largest canopy of a villa, smallest villa
STEPS, STAIR = {"Härlanda", "Kärralund"}, 6  # m2: the largest flight of steps before a villa's door
BLOCKS = {"terrace", None}  # among them are flats with a door for each stair: two at the steps would be too few
CORNER = 1.2  # m from the next wall of the house: nearer, the game would set a door in both
SMALL, BESIDE, BALCONY, SURELY = 3, 4.5, 3.9, 2.9  # m2, m, m, m


def canopies(raw, reach):
    """[(outline, height over the ground, None beyond the edge of ground-*.tif)] in metres of the game, y north."""
    ground = np.vstack([M.tifffile.imread(raw / f"ground-{k}.tif") for k in "ns"])
    box = [M.TO_CITY.transform(M.ORIGIN[0] + x / M.M_LON, M.ORIGIN[1] + y / M.M_LAT) for x, y in (reach[:2], reach[2:])]
    for s in shapefile.Reader(str(raw / "byggnad_l.shp"), encoding="utf-8").iterShapeRecords(bbox=(*box[0], *box[1])):
        if s.record["typ"] != "Skärmtak" or len(s.shape.points) < 3:
            continue
        e, n = np.array(s.shape.points)[:, :2].T
        lon, lat = M.TO_MAP.transform(e, n)
        rows, cols = ((M.NORTH - n) / M.CELL).astype(int), ((e - M.WEST) / M.CELL).astype(int)
        if rows.min() < 0 or cols.min() < 0 or rows.max() >= len(ground) or cols.max() >= ground.shape[1]:
            high = None
        else:
            high = float(np.median(s.shape.z) - np.median(ground[rows, cols]))
        yield shapely.LineString(np.c_[(lon - M.ORIGIN[0]) * M.M_LON, (lat - M.ORIGIN[1]) * M.M_LAT]).convex_hull, high


def steps(raw, reach):
    """The outlines of all steps in metres of the game, y north; one in several lines is one."""
    box = [M.TO_CITY.transform(M.ORIGIN[0] + x / M.M_LON, M.ORIGIN[1] + y / M.M_LAT) for x, y in (reach[:2], reach[2:])]
    lines = []
    for layer in ("byggnad_l", "markdetaljer"):
        for s in shapefile.Reader(str(raw / f"{layer}.shp"), encoding="utf-8").iterShapeRecords(bbox=(*box[0], *box[1])):
            if s.record["typ"] == "Trappa" and len(s.shape.points) > 1:
                lon, lat = M.TO_MAP.transform(*np.array(s.shape.points)[:, :2].T)
                lines.append(shapely.LineString(np.c_[(lon - M.ORIGIN[0]) * M.M_LON, (lat - M.ORIGIN[1]) * M.M_LAT]))
    joined = shapely.union_all(shapely.buffer(lines, 0.1))
    return [g.convex_hull for g in shapely.get_parts(joined)]


def off_corner(ring, p):
    """The same place on the outline, but CORNER away from the corners of its wall if the wall is long enough, otherwise in the middle."""
    wall = min(map(shapely.LineString, zip(ring.coords, ring.coords[1:])), key=p.distance)
    room = min(CORNER, wall.length / 2)
    return wall.interpolate(np.clip(wall.project(p), room, wall.length - room))


def step_doors(house, stairs, streets):
    """The doors of a villa behind the steps at its walls: the front door, and one on another side."""
    at = [house.exterior.interpolate(house.exterior.project(s.centroid)) for s in stairs if 0.5 < s.area <= STAIR]
    at.sort(key=lambda p: streets.geometries[streets.nearest(p)].distance(p))
    middle = house.centroid
    away = lambda p, q: (p.x - middle.x) * (q.x - middle.x) + (p.y - middle.y) * (q.y - middle.y) < 0
    return at[:1] + next(([p] for p in at[1:] if away(at[0], p)), [])


def doors_of(house, kind, found, mapped, streets):
    """The doors of one house as points on its walls; found: [(point on the wall, height, m2)]."""
    known = [p for p in mapped if house.exterior.distance(p) < TOUCH]
    if kind in FLATS:
        small = [(p, h) for p, h, area in found if area <= SMALL]
        if small:  # a row of like ones, some a little larger
            small = [(p, h) for p, h, area in found if area <= SMALL * 1.2]
        if not small:
            return []
        middle = float(np.median([h for _, h in small]))
        beside = all(any(p.distance(k) <= BESIDE for k in known) for p, _ in small)
        doors = [p for p, _ in small] if middle <= SURELY or (beside and middle <= BALCONY) else []
    elif kind in VILLAS and house.area >= VILLA and not known:
        far = lambda p: streets.geometries[streets.nearest(p)].distance(p)
        front = [f for f in found if f[2] <= PORCH and far(f[0]) < far(house.centroid) - 1]
        doors = [min(front, key=lambda f: f[2])[0]] if front else []
    else:
        doors = []
    return [p for i, p in enumerate(doors) if all(p.distance(q) > 1 for q in doors[:i])]  # some canopies are in the map twice


def main(raw, *names):
    listed = lambda file, head: json.loads(re.sub(r",\s*}", "}", file.read_text().removeprefix(head).rstrip(";\n")))
    lines = listed(FILE, HEAD) if FILE.exists() else {}
    outlines = [(n, shapely.make_valid(shapely.Polygon(np.reshape([int(v) for v in o.split(",")], (-1, 2)) * [1, -1])))
                for n, o in re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", (ROOT / "src/ui/map/districts.js").read_text())]
    if wrong := set(names) - {n for n, _ in outlines}:
        raise SystemExit(f"Not in districts.js: {', '.join(wrong)}")
    outlines.sort(key=lambda o: o[1].area)
    read = lambda layer: json.loads((ROOT / f"public/data/{layer}.json").read_text())[{"roads": "segments"}.get(layer, layer)]
    buildings = read("buildings")
    houses = np.array([M.outline(b) for b in buildings])
    roofs = {i for i, b in enumerate(buildings) if b.get("c") == "roof"}  # on posts: no door in them
    tree = shapely.STRtree(houses)
    streets = shapely.STRtree([shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10) for s in read("roads") if s["t"] == "road" and s["c"] in STREETS])
    known = listed(MAPPED, MAPPED_HEAD)
    mapped = [shapely.Point(x / 10, -z / 10) for v in known.values() for x, z in np.reshape(v, (-1, 2))]
    for name in names or lines:
        ours = shapely.union_all([o for n, o in outlines if n == name])
        found, beyond = {}, 0
        for canopy, high in canopies(pathlib.Path(raw), ours.bounds):
            if high is None:
                beyond += ours.contains(canopy.centroid)
                continue
            if not LOW <= high <= HIGH or not (near := [i for i in tree.query(canopy, "dwithin", TOUCH) if i not in roofs]):
                continue
            middle = shapely.centroid(canopy)
            i = min(near, key=lambda i: houses[i].distance(middle))
            wall = houses[i].exterior
            if next((n for n, o in outlines if o.contains(houses[i].centroid)), None) == name:
                found.setdefault(i, []).append((wall.interpolate(wall.project(middle)), high, canopy.area))
        doors = {i: d for i, f in sorted(found.items()) if (d := doors_of(houses[i], buildings[i].get("c"), f, mapped, streets))}
        if name in STEPS:
            stairs = {}
            for s in steps(pathlib.Path(raw), ours.bounds):
                near = tree.query(s, "dwithin", 0.5)
                if len(near):
                    i = min(near, key=lambda i: houses[i].distance(s.centroid))
                    if ours.contains(houses[i].centroid) and i not in doors and buildings[i].get("c") in VILLAS - BLOCKS and houses[i].area >= VILLA:
                        stairs.setdefault(i, []).append(s)
            doors |= {i: d for i, s in sorted(stairs.items()) if (d := step_doors(houses[i], s, streets))}
            doors = {i: [off_corner(houses[i].exterior, p) for p in d] for i, d in doors.items()}
        lines[name] = [round(v) for d in doors.values() for p in d for v in (10 * p.x, -10 * p.y)]
        print(f"{name}: {len(lines[name]) // 2} doors on {len(doors)} houses, from {sum(map(len, found.values()))} canopies" + (f"; {beyond} canopies left out, no ground height there" if beyond else ""))
    FILE.write_text(HEAD + "{\n" + "".join(f"{json.dumps(n, ensure_ascii=False)}: {json.dumps(v, separators=(',', ':'))},\n" for n, v in sorted(lines.items())) + "};\n")


if __name__ == "__main__":
    main(*sys.argv[1:])
