"""The ground between the houses of a place beyond the city's survey, off OpenStreetMap: src/yards/far/<place>.js, read by src/yards/far.js (T62).

Usage: python3 -I pipeline/far_yards.py RAW_DIR public/data <place>        after garage_fronts.py and before far_houses.py: a garage whose gate the photo does not show gets the `way` of its drive; the houses are those of pipeline/far/<place>-houses.json
It fetches the map once (RAW_DIR/far-<place>-osm-*.json; api.openstreetmap.org, ODbL). Take a file away to have it anew.

From the map: car parks, service roads, the footpaths between the houses, playgrounds, hedges. Streets with their pavements and cycle paths are left out, and paths far from any house: they are not yards.
Made up, as no open map has it: the drive of each garage, the slabs to each front door, the lines of the bays, which things stand on a playground, and where the map has no hedges those between two gardens (gardens() of build_outskirts.py).
What the map has wrong or lacks is written by hand into pipeline/far/<place>.json: "bare": [[x, z], ...], car parks without rows of cars.
"""
import json, math, pathlib, sys, urllib.request

import numpy as np
import pandas as pd
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from build_outskirts import STREETS, gardens
from garage_fronts import GARAGE, walls
from western_villas import places

URL = "https://api.openstreetmap.org/api/0.6/map.json?bbox={},{},{},{}"
LON, LAT, PER_DEGREE = 11.9668, 57.7072, 111320  # Gustaf Adolfs torg, as in build_city.py
AROUND = 30  # m round the boxes that are fetched too
TILE = 0.008  # degrees: the API gives no more than 50,000 points at a time
CARS = {"motorway", "trunk", "primary", "secondary", "tertiary", "unclassified", "residential", "living_street"}
SERVICE, AISLE, WALK, SLAB = 3.6, 5.6, 2.4, 1.2  # m wide
LOOSE = {"gravel", "fine_gravel", "compacted", "unpaved", "pebblestone"}
WILD = {"ground", "dirt", "earth", "grass", "sand", "woodchips"}  # trodden: not drawn
STONES = {"paving_stones", "sett", "cobblestone", "unhewn_cobblestone"}
SLABS, SAND = "#a9a59c", "#b9a88a"
BESIDE, AMONG = 9, 30  # m from the middle of a street to its pavement; from a house to a path between the houses
DRIVE, PATH = 16, 14  # m: the longest from a garage or a door to where one drives or walks
BAY, LONG = 2.5, 5  # m
GARDEN = 9  # m from a house: as far as hedges are made up
FULL = 55  # of a hundred bays
HOME, FIRST = 8, 0.4  # m of wall for each home, and where in it the door is: as in districts/home-doors.js
HOMES = {"detached", "semidetached_house", "house", "terrace"}
THINGS = ("swings", "sandpit", "tower", "rocker", "nest", "logs")  # of play-models.js


def ways(raw, name, area):
    """[(tags, line or ring)] of the map, metres, x east and y north."""
    k = PER_DEGREE * math.cos(math.radians(LAT))
    x0, y0, x1, y1 = area.buffer(AROUND).bounds
    w, s, e, n = LON + x0 / k, LAT + y0 / PER_DEGREE, LON + x1 / k, LAT + y1 / PER_DEGREE
    cols, rows = math.ceil((e - w) / TILE), math.ceil((n - s) / TILE)
    points, found, joined = {}, {}, {}
    for i in range(cols):
        for j in range(rows):
            path = raw / f"far-{name}-osm-{i}-{j}.json"
            if not path.exists():
                at = [w + (e - w) * i / cols, s + (n - s) * j / rows, w + (e - w) * (i + 1) / cols, s + (n - s) * (j + 1) / rows]
                with urllib.request.urlopen(urllib.request.Request(URL.format(*(f"{v:.6f}" for v in at)), headers={"User-Agent": "map-script"}), timeout=120) as r:
                    path.write_bytes(r.read())
            for x in json.loads(path.read_text(encoding="utf-8"))["elements"]:
                if x["type"] == "node":
                    points[x["id"]] = (x["lon"] - LON) * k, (x["lat"] - LAT) * PER_DEGREE
                elif x["type"] == "way":
                    found[x["id"]] = x
                elif x["tags"].get("amenity") == "parking":
                    joined[x["id"]] = x
    out = []
    for x in joined.values():  # a car park whose outline is cut in pieces
        pieces = [[points[i] for i in found[m["ref"]]["nodes"]] for m in x["members"] if m["type"] == "way" and m["role"] == "outer" and m["ref"] in found]
        whole = shapely.get_parts(shapely.polygonize([shapely.LineString(p) for p in pieces]))
        if not len(whole):
            print("a car park whose outline is not all in the map, left out: relation", x["id"])
        out += [(x["tags"], [*p.exterior.coords]) for p in whole]
    for x in found.values():
        line = [points[i] for i in x["nodes"] if i in points]
        if len(line) > 1:
            out.append((x.get("tags", {}), line))
    return out


def rings(shape, least=3, step=0.15):
    """The outlines of a shape as [[ring, hole, ...], ...], x east and z south."""
    out = []
    for p in shapely.get_parts(shape.buffer(0.01).simplify(step)):
        if p.geom_type == "Polygon" and p.area > least:
            out.append([[[round(x, 1), round(-y, 1)] for x, y in r.coords[:-1]] for r in (p.exterior, *(h for h in p.interiors if shapely.Polygon(h).area > least))])
    return out


def bays(lot):
    """Rows of bays along both long sides of a car park, and back to back in the middle of a wide one: [x0, z0, x1, z1, how many, turn, full]."""
    c = np.array(shapely.minimum_rotated_rectangle(lot).exterior.coords)[:4]
    if np.hypot(*(c[1] - c[0])) < np.hypot(*(c[2] - c[1])):
        c = np.roll(c, -1, 0)
    a, b = c[1] - c[0], c[2] - c[1]
    long, wide = np.hypot(*a), np.hypot(*b)
    u, v, half = a / long, b / wide, LONG / 2
    if wide < 3.2:  # along a kerb
        n = int(long // 6)
        kerb = strip(c[0] + v * wide / 2, c[0] + u * 6 * n + v * wide / 2, 1.9)
        return [] if n < 2 or not lot.buffer(0.2).contains(kerb) else [[*c[0] + u * 3 + v * wide / 2, *c[0] + u * (6 * n - 3) + v * wide / 2, n, u]]
    out = []
    lines = [wide / 2] if wide < 9 else [half, wide - half] if wide < 30 else [half, wide / 2 - half, wide / 2 + half, wide - half]
    for i, off in enumerate(lines):
        n = int((long - 0.4) // BAY)
        if n < 2:
            continue
        way = v if i % 2 else -v  # noses to the edge, or to each other
        at = [c[0] + u * (long / 2 + (k - (n - 1) / 2) * BAY) + v * off for k in range(n)]
        free = [lot.buffer(0.2).contains(shapely.Polygon([p + s * u * BAY / 2 + t * v * half for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))])) for p in at]
        start = None
        for k, ok in enumerate([*free, False]):
            if ok and start is None:
                start = k
            if not ok and start is not None:
                if k - start > 1:
                    out.append([*at[start], *at[k - 1], k - start, way])
                start = None
    return out


def along(lot, aisles):
    """The same on both sides of the lanes through a car park."""
    out, taken = [], shapely.union_all([a.buffer(AISLE / 2, cap_style="flat") for a in aisles])
    for line in sorted((g for a in aisles for g in shapely.get_parts(a.simplify(0.5).intersection(lot)) if g.geom_type == "LineString"), key=lambda g: -g.length):
        for a, b in zip(np.array(line.coords), np.array(line.coords)[1:]):
            long = np.hypot(*(b - a))
            u = (b - a) / max(long, 1e-6)
            for v in (np.array([-u[1], u[0]]), np.array([u[1], -u[0]])):
                run = []
                for k in range(int(long // BAY) + 2):  # the last one ends the run
                    p = a + u * (k + 0.5) * BAY + v * (AISLE + LONG) / 2 if (k + 1) * BAY <= long + 0.3 else None
                    bay = p is not None and shapely.Polygon([p + s * u * BAY * 0.49 + t * v * LONG * 0.47 for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
                    if bay and lot.buffer(0.2).contains(bay) and not taken.intersects(bay):
                        run.append((p, bay))
                        continue
                    if len(run) > 1:
                        out.append([*run[0][0], *run[-1][0], len(run), v])
                        taken = shapely.union_all([taken, *(q for _, q in run)])
                    run = []
    return out


def written(row):
    x0, y0, x1, y1, n, (e, m) = row
    return [round(x0, 1), round(-y0, 1), round(x1, 1), round(-y1, 1), n, round(math.degrees(math.atan2(m, e)), 1) % 360, FULL]


def strip(a, b, wide):
    return shapely.LineString([a, b]).buffer(wide / 2, cap_style="flat")


def main(raw, data, name):
    boxes, _, _, _, path = places()[name]
    plan = json.loads((path.parent / f"{name}.json").read_text(encoding="utf-8"))
    area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in boxes])
    listed = json.loads(path.read_text(encoding="utf-8"))
    houses = [shapely.make_valid(shapely.Polygon(np.reshape(b["r"], (-1, 2)) / 10)) for b in listed]
    solid = shapely.union_all(houses)
    streets, service, aisles, walks, loose, stones, lots, play, hedges, lines = ([] for _ in range(10))
    mapped = ways(raw, name, area)
    beside = shapely.union_all([shapely.LineString(line).buffer(BESIDE) for tags, line in mapped if tags.get("highway") in CARS])
    among = solid.buffer(AMONG)
    for tags, line in mapped:
        g, kind, ground = shapely.LineString(line), tags.get("highway"), tags.get("surface")
        if not g.intersects(area) or tags.get("tunnel") == "yes":
            continue
        if kind in CARS:
            streets.append(g)
            lines.append((list(STREETS).index(kind if kind in STREETS else "residential"), False, g))
        elif ground in WILD:
            continue
        elif kind == "service":
            aisles.append(g)
            service.append(g.buffer((AISLE if tags.get("service") == "parking_aisle" else SERVICE) / 2, cap_style="flat", join_style="mitre"))
            lines.append((list(STREETS).index("service"), False, g))
        elif kind in ("footway", "path", "pedestrian") and tags.get("footway") not in ("crossing", "sidewalk") and tags.get("area") != "yes":
            if g.intersection(beside).length > g.length / 2 or g.intersection(among).length < g.length / 2:
                continue
            (loose if ground in LOOSE else stones if ground in STONES else walks).append(g.buffer(WALK / 2, cap_style="flat", join_style="mitre"))
            lines.append((list(STREETS).index("walk"), False, g))
        elif len(line) > 3 and line[0] == line[-1] and tags.get("amenity") == "parking":
            lots.append(shapely.make_valid(shapely.Polygon(line)))
        elif len(line) > 3 and line[0] == line[-1] and tags.get("leisure") == "playground":
            play.append(shapely.make_valid(shapely.Polygon(line)))
        elif tags.get("barrier") == "hedge":
            hedges.append(g.intersection(area))
    road = shapely.union_all([g.buffer(2.75) for g in streets])
    asphalt = shapely.union_all([*service, *lots])

    # Drives: from the doors of a garage straight on, or to the nearest street
    drives, goal = [], shapely.union_all([road, asphalt])
    for b, g in zip(listed, houses):
        if b["c"] not in ("garage", "garages", "carport") or g.area < 14:
            continue
        c = np.array(shapely.minimum_rotated_rectangle(g).exterior.coords)[:4]
        middle, sides = c.mean(0), [(c[(k + 1) % 4] - c[k], (c[k] + c[(k + 1) % 4]) / 2) for k in range(4)]
        if "way" in b:
            to = np.array([math.cos(math.radians(b["way"])), math.sin(math.radians(b["way"]))])
        else:
            near = np.array(shapely.ops.nearest_points(g, goal)[1].coords[0])
            to = (near - middle) / max(1e-6, np.hypot(*(near - middle)))
            gates = walls(g) if b["c"] in GARAGE else []  # the game puts them nowhere else
            if gates:
                to = max((way for _, _, way in gates), key=lambda way: way @ to)
                b["way"] = round(math.degrees(math.atan2(to[1], to[0]))) % 360
        side, at = max(sides, key=lambda s: (s[1] - middle) @ to / np.hypot(*(s[1] - middle)))
        out = (at - middle) / np.hypot(*(at - middle))
        half = side / 2 * (1 - 0.4 / np.hypot(*side))
        reach = next((d for d in np.arange(0, DRIVE + 0.1, 0.5) if goal.intersects(shapely.Point(at + out * d).buffer(0.6))), None)
        if reach is None:  # nothing straight ahead: a bent drive to what is nearest
            reach = 5.5
            front = at + out * reach
            end = np.array(shapely.ops.nearest_points(shapely.Point(front), goal)[1].coords[0])
            if np.hypot(*(end - front)) < DRIVE:
                drives.append(strip(front - out * 1.5, end, 3))
        drives.append(shapely.Polygon([at - half, at + half, at + half + out * (reach + 0.5), at - half + out * (reach + 0.5)]))
    drives = shapely.union_all(drives).difference(solid.buffer(0.05))
    asphalt = shapely.union_all([asphalt, drives, *walks]).buffer(0.25, join_style="mitre").buffer(-0.25, join_style="mitre")  # no slits between them

    # Slabs to the front doors
    slabs, goal = list(stones), shapely.union_all([road, asphalt, *loose, *stones])
    for b, g in zip(listed, houses):
        if b["c"] not in HOMES:
            continue
        r = np.array(shapely.geometry.polygon.orient(g, 1).exterior.coords)
        d = np.diff(r, axis=0)
        size = np.hypot(*d.T)
        u = d[size.argmax()] / size.max()
        fronts = {1: [], -1: []}
        for p, e, l in zip(r, d, size):
            if l < 4 or abs(e @ u) < 0.95 * l:
                continue
            n, out = max(1, round(l / HOME)), np.array([e[1], -e[0]]) / l
            for k in range(n):
                at = p + e * (k + FIRST) / n
                end = np.array(shapely.ops.nearest_points(shapely.Point(at + out), goal)[1].coords[0])
                line = shapely.LineString([at + out * 0.3, end])
                ok = line.length < PATH and (end - at) @ out > 0.35 * np.hypot(*(end - at)) and not solid.intersects(line)
                fronts[1 if e @ u > 0 else -1].append((line.length if ok else 99, line))
        side = min(fronts.values(), key=lambda f: np.mean([v for v, _ in f]) if f else 99)
        slabs += [strip(*line.coords, SLAB) for v, line in side if v < PATH and v > 0.2]
    path.write_text("[\n" + ",\n".join(json.dumps(b, separators=(",", ":")) for b in listed) + "\n]\n", encoding="utf-8")
    ground = lambda shape, *over: shape.intersection(area).difference(shapely.union_all([solid, *over]))
    asphalt = ground(asphalt, road.buffer(-0.5))
    slabs = ground(shapely.union_all(slabs), asphalt)
    gravel = ground(shapely.union_all(loose), asphalt, slabs)
    sand = ground(shapely.union_all(play), asphalt, slabs, gravel)

    # Cars and play things
    rows, things = [], []
    bare = [shapely.Point(x, -z) for x, z in plan.get("bare", [])]
    for lot in lots:
        if area.contains(lot.centroid) and not any(lot.contains(p) for p in bare):
            free, inner = lot.intersection(asphalt).difference(solid.buffer(0.3)), [a for a in aisles if a.intersection(lot).length > 8]
            rows += [written(r) for r in (along(free, inner) if inner else bays(free))]
    for i, p in enumerate(p for p in play if area.contains(p.centroid) and p.area > 25):
        room, placed = p.buffer(-1.5).difference(solid.buffer(2)), []
        for k in range(min(4, 1 + int(p.area // 90))):
            free = room.difference(shapely.union_all([shapely.Point(q).buffer(5.6) for q in placed]))
            if free.is_empty:
                break
            at = max(shapely.get_parts(free), key=lambda g: g.area).representative_point().coords[0]
            placed.append(at)
            things.append([THINGS[(i + k) % len(THINGS)], round(at[0], 1), round(-at[1], 1), round((i * 0.7 + k) % 3.1, 1), round((i * 0.37 + k * 0.21) % 1, 2), (i + k) % 4])

    # Hedges
    known = shapely.union_all(hedges)
    table = pd.DataFrame({"geometry": houses, "class": [b["c"] for b in listed]})
    made, _, _ = gardens(table, pd.DataFrame({"geometry": [area], "class": ["residential"]}), shapely.union_all([asphalt, slabs, gravel, sand]).buffer(0.6), lines, area)
    near = solid.buffer(GARDEN)
    stop = shapely.union_all([known.buffer(12), road.buffer(0.5), asphalt.buffer(0.4), slabs.buffer(0.5), gravel.buffer(0.4), solid.buffer(0.5)])
    kept = [g for h in made for g in shapely.get_parts(h.intersection(near).difference(stop)) if g.length > 3]
    real = [g for h in hedges for g in shapely.get_parts(h.difference(shapely.union_all([asphalt, slabs, solid.buffer(0.4)]))) if g.length > 1.5]
    hedge = [[[round(x, 1), round(-y, 1)] for x, y in g.simplify(0.2).coords] for g in real + kept]

    dump = lambda v: json.dumps(v, separators=(",", ":")).replace(".0,", ",").replace(".0]", "]").replace('"', "'")
    block = lambda key, items: f"export const {key} = [\n" + "".join(f"  {dump(v)},\n" for v in items) + "];\n"
    text = f"// Written by pipeline/far_yards.py, not by hand: what lies between the houses of {name.capitalize()}, x east and z south in metres. Car parks, lanes, footpaths, playgrounds and {len(real)} hedges are OpenStreetMap's (ODbL); drives, slabs, bays, play things and the other {len(kept)} hedges are made up.\n"
    text += f"export const BUILT = {dump(boxes)};\nexport const HEDGED = BUILT;\n"
    text += block("YARDS", rings(asphalt)) + block("GRAVEL", rings(gravel, 1)) + block("PAVED", [[SLABS, *r] for r in rings(slabs, 0.8)]) + block("COURTS", [[SAND, *r] for r in rings(sand)])
    text += block("ROWS", rows) + block("PLAY", things) + block("HEDGES", hedge)
    target = pathlib.Path(__file__).resolve().parent.parent / f"src/yards/far/{name}.js"
    target.write_text(text, encoding="utf-8")
    print(f"{name}: asphalt {asphalt.area:.0f} m2, slabs {slabs.area:.0f}, gravel {gravel.area:.0f}, sand {sand.area:.0f}; {sum(r[4] for r in rows)} bays in {len(rows)} rows; {len(things)} play things; hedges {sum(g.length for g in real):.0f} m real, {sum(g.length for g in kept):.0f} m made up; {target.stat().st_size // 1000} kB")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3])
