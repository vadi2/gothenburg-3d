"""Houses, doors, garages, drives, garden paths, hedges and car parks where the city has no survey and no aerial photo: Mölndal south of z 4750 and all else outside Gothenburg (T55). western_villas.py is the script for what the survey has.

Usage: python3 -I pipeline/open_places.py RAW_DIR DATA_DIR PLACE...   (needs pyarrow, shapely, pyproj, numpy, pandas; RAW_DIR keeps what was downloaded)
Then:  python3 -I pipeline/far_layers.py
Reads  pipeline/open/<place>.json: {"boxes": [[x0, z0, x1, z1], ...], "seen": [[x, z, {...}], ...], "gone": [[x, z], ...]}, in m, x east and z south. "seen": what is known of the house whose middle is nearest, within 6 m; its words go
       into the row as they are (look, h, k, c, rs, gables, doors, ...); "homes": n cuts a row into n homes; "parts": [{"ring": [[x, z], ...], ...}, ...] puts
       these pieces in its place, each with words of its own; "row": [east, north, m], a row of homes so wide each, whose look has `terrace`, with its doors on this side: a footpath along it and one to each door; "free": 1, no drive, path or hedge of its own; "street": 1, its look has `street`, so its height counts from the lowest corner. "gone": outlines of houses that are no longer there.
       "quarters": [[[x0, z0, x1, z1], {"look": [...], "k": [...], "h": [least, most]}], ...]: what the villas of that part look like, instead of what kind_of() makes up; by lot.
Writes pipeline/far/<place>-houses.json, for far_layers.py, and src/yards/far/<place>.js, not to be changed by hand: what you add yourself goes in <place>-more.js.

Read off open maps: outlines, places, the kind of house where the map says one, car parks and streets. All else is made up, by the size and the shape of the outline and by lot, always the same for the same house:
heights, walls, roofs, which small house is a garage. A front door looks to the nearest street and has a path to it; a garage opens towards the street that is easiest to reach, and has a drive; a villa without one has a drive beside it.
Hedges as build_outskirts.py makes them up closer to the city, open where a drive or a path goes through.
Sources: Overture Maps (OpenStreetMap contributors, ODbL; Microsoft's outlines, ODbL), as for the city itself.
"""
import hashlib, json, math, pathlib, sys

import numpy as np
import pandas as pd
import pyarrow.dataset as ds
import pyarrow.fs as pafs
import pyarrow.parquet as pq
import shapely
import shapely.ops

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
import beyond_edge
from build_city import proj_geom
from build_outskirts import STREETS, gardens
from extract_overture import RELEASE
from far_gardens import longer, outskirts
from far_layers import lists

LEAST, HOME, VILLA, SHED = 12, 45, 260, 18  # m2: smaller outlines are left out; below HOME a garage or a shed; up to VILLA a villa; below SHED no garage
REACH = 40  # m: no path or drive is longer
DRIVE, PATH = 2.9, 1.3  # m wide
STONE = ["#8f8c86", "#9a958c", "#857f78", "#a29a8e"]  # slabs
RED, DARK = ["#8f5340", "#9a5b45", "#7f4a3c", "#87503e"], ["#4a4a4b", "#565452", "#5d5550"]
PARKING = 5.0, 6.2  # m: how long a bay is, how wide the lane between two rows
NAMES = list(STREETS)
SMALL = {"unclassified", "residential", "living_street", "service"}


def download(raw, name, theme, box):
    path = raw / "open" / f"{name}-{'-'.join(f'{v:.0f}' for v in box)}.parquet"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        (x0, z0, x1, z1), f = box, lambda k: ds.field("bbox", k)
        (west, south), (east, north) = beyond_edge.lonlat(x0, -z1), beyond_edge.lonlat(x1, -z0)
        table = ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme={theme}", filesystem=pafs.S3FileSystem(anonymous=True, region="us-west-2"), format="parquet").to_table(
            filter=(f("xmax") >= west) & (f("xmin") <= east) & (f("ymax") >= south) & (f("ymin") <= north))
        pq.write_table(table, path)
    rows = pq.read_table(path).to_pylist()
    return list(zip(proj_geom(np.array([shapely.from_wkb(r["geometry"]) for r in rows], dtype=object)), rows)) if rows else []


def lot(p, k, n):
    """0 to n - 1, by the place of the house: always the same, another one for each k."""
    c = p.centroid
    return int(hashlib.md5(f"{c.x:.0f},{c.y:.0f},{k}".encode()).hexdigest()[:8], 16) % n


def pick(p, k, of):
    return of[lot(p, k, len(of))]


def rings(p):
    """Outline and courts in decimetres, the outline clockwise."""
    p = shapely.geometry.polygon.orient(p.simplify(0.25), -1)
    return [np.round(np.array(r.coords[:-1]) * 10).astype(int).reshape(-1).tolist() for r in (p.exterior, *(q for q in p.interiors if shapely.Polygon(q).area > 25))]


def frame(p):
    """Length and width of a house, and the unit vector along it."""
    r = np.array(p.minimum_rotated_rectangle.exterior.coords)
    a, b = sorted((r[1] - r[0], r[2] - r[1]), key=lambda v: -np.hypot(*v))
    return np.hypot(*a), np.hypot(*b), a / np.hypot(*a)


def walls(p, least=2.2):
    """[start, end, outwards, m] of each wall."""
    ring = np.array(shapely.geometry.polygon.orient(p.simplify(0.25), 1).exterior.coords)
    out = []
    for a, b in zip(ring, ring[1:]):
        d = b - a
        size = np.hypot(*d)
        if size >= least:
            out.append((a, b, np.array([d[1], -d[0]]) / size, size))
    return out


class Ground:
    """The land as it is drawn beyond the map: flat triangles from corner to corner, see surfaceHeight() in outskirts.js."""
    def __init__(self, path):
        import gzip
        raw = gzip.decompress(path.read_bytes())
        at = raw.index(b"\n") + 1
        self.head = h = json.loads(raw[:at])
        n = h["cols"] * h["rows"]
        low, high = (np.frombuffer(raw, np.uint8, n, at + i * n).astype(int) for i in (0, 1))
        d = low | high << 8
        self.h = np.cumsum(np.cumsum((d >> 1 ^ -(d & 1)).reshape(h["rows"], h["cols"]), axis=0), axis=1) * h["scale"]

    def at(self, x, y):
        h = self.head
        u, v = (x - h["x0"]) / h["cell"], (-y - h["z0"]) / h["cell"]
        c, r = min(int(u), h["cols"] - 2), min(int(v), h["rows"] - 2)  # a house across the last line of the ground
        f, g = u - c, v - r
        a, b, d, e = self.h[r, c], self.h[r, c + 1], self.h[r + 1, c], self.h[r + 1, c + 1]
        return a + (b - a) * f + (d - a) * g if f + g < 1 else e + (d - e) * (1 - f) + (b - e) * (1 - g)

    def fall(self, p):
        """m from the lowest corner of a house to its highest."""
        g = [self.at(x, y) for x, y in p.exterior.coords]
        return max(g) - min(g)


def kind_of(p, row):
    """What stands there, by the word of the map or else by its size: class, look, height in dm, colour of the roof, shape, words for gables.js."""
    c, area, (L, W, _) = row["class"], p.area, frame(p)
    tone = pick(p, 1, RED + RED + DARK)
    if area < HOME or c in ("garage", "shed"):
        garage = c == "garage" or area >= SHED and c != "shed"
        shape = "gabled" if lot(p, 2, 5) < 3 else "flat"
        return ("garage", "stenFarGarage", 25, tone if shape == "gabled" else "#5b5a58", shape, None) if garage else ("shed", "stenFarShed", 23, tone, shape, None)
    if c == "garages":
        return "garages", "stenFarGarages", 26, "#5b5a58", "flat", None
    if c in ("terrace",):
        return "terrace", "stenFarEnda", 56, tone, "gabled", None
    if c == "apartments":
        return "apartments", "stenFarFlats", 92, tone, "gabled", None
    if area > VILLA:
        return row["class"] or "commercial", "openWorks" if area > 700 else "openHall", 52 if area < 700 else 66, "#6b6b69", "flat", None
    ragged = area < 0.86 * L * W
    words = "W" if ragged else ""
    if W > 10.5 or area > 165:
        look, h, tone = "stenFarLate", 30 + lot(p, 3, 5) * 2, pick(p, 1, DARK + RED[:2])
        if not lot(p, 4, 4):
            words = (words + " Hip").strip()
    else:
        look, h = pick(p, 5, ["stenFarEgna"] * 5 + ["stenFarRender"] * 3 + ["stenFarBrick"]), 36 + lot(p, 3, 7) * 3
        if L < 1.35 * W and not ragged and not lot(p, 4, 3):
            words = "V"
    return "detached", look, h, tone, "hipped" if "Hip" in words else "gabled", words


def quarter(p, kind, quarters):
    """The same, as the villas are in the part of the town that it stands in."""
    c, look, h, tone, shape, words = kind
    own = next((o for (x0, z0, x1, z1), o in quarters if x0 <= p.centroid.x < x1 and z0 <= -p.centroid.y < z1), None)
    if not own or c != "detached":
        return kind
    least, most = own["h"]
    return c, pick(p, 5, own["look"]), least + lot(p, 3, (most - least) // 3 + 1) * 3, pick(p, 1, own["k"]), shape, words


def cut_row(p, n):
    """A row of n homes: equal pieces along its length."""
    L, W, u = frame(p)
    m, v = np.array(p.minimum_rotated_rectangle.centroid.coords[0]), np.array([-u[1], u[0]])
    at = lambda a, b: m + u * a + v * b
    return [q for k in range(n) for q in [max(shapely.get_parts(p.intersection(shapely.Polygon([at(-L / 2 + L * k / n, -99), at(-L / 2 + L * (k + 1) / n, -99), at(-L / 2 + L * (k + 1) / n, 99), at(-L / 2 + L * k / n, 99)]))), key=lambda g: g.area)]]


class Streets:
    """Those that the game draws there, with their widths, and the small ones that it only has as grey ground so far out (MINOR in build_outskirts.py), off the map: `lines` as from outskirts(). One may drive onto `roads`, and walk onto all."""
    def __init__(self, lines, segments, area):
        near = [(NAMES[k], g) for k, bridge, g in lines if not bridge and NAMES[k] not in ("hedge", "bed") and g.distance(area) < 60]
        drawn = shapely.union_all([g for _, g in near])
        extra = [(r["class"], g) for g, r in segments if r["class"] in SMALL and g.geom_type == "LineString" and g.distance(area) < 60]
        extra = [(k, q) for k, g in extra for q in shapely.get_parts(g.difference(drawn.buffer(4))) if q.length > 6]
        self.lines = [(NAMES.index(k), False, g) for k, g in extra]
        near += extra
        edge = lambda kinds: shapely.union_all([g.buffer(STREETS[k] / 2, cap_style="flat") for k, g in near if k in kinds])
        self.roads = edge({"secondary", "tertiary", "unclassified", "residential", "living_street", "service"})
        self.all = shapely.union(self.roads, edge({"walk", "path"}))


def route(start, out, onto, solid, wide, own=None):
    """The ground of a way `wide` m wide from a wall straight out and then to the nearest street, and its length; None if there is no street near or a house in between."""
    if onto.is_empty:
        return None
    best = None
    for far in (1.6, 4, 7):
        turn = start + out * far
        end = np.array(shapely.ops.nearest_points(shapely.Point(turn), onto)[1].coords[0])
        way = end - turn
        size = np.hypot(*way)
        if size > REACH or (size > 0.5 and way @ out < -0.5 * size):
            continue
        end = end + way / max(size, 0.01) * 0.4  # a little under the edge of the street
        line = shapely.LineString([start - out * 0.05, turn, end]).simplify(0.2)
        ground = line.buffer(wide / 2, cap_style="flat", join_style="mitre", mitre_limit=2)
        if ground.intersection(solid).area > 0.6 or (own is not None and ground.intersection(own).area > 0.5):
            continue
        if best is None or line.length < best[1]:
            best = ground, line.length
    return best


def front_path(p, east, north, wide, streets, houses):
    """Along the side of a row that has the doors, one to each door, and on to the nearest street. The doors stand where terrace.js puts them: 1.2 m from the wall between two homes, every other home mirrored."""
    out = np.array([east, north]) / math.hypot(east, north)
    front = [w for w in walls(p, wide * 0.8) if w[2] @ out > 0.8]
    if not front:
        return []
    along, line = np.array([-out[1], out[0]]), max(b @ out for _, b, *_ in front) + 2.6
    doors = []
    for a, b, _, size in front:
        n = max(1, round(size / wide))
        w = size / n
        doors += [a + (b - a) * ((i * w + 1.2 if i % 2 else (i + 1) * w - 1.2) / size) for i in range(n)]
    s = sorted(d @ along for d in doors)
    path = shapely.LineString([along * s[0] + out * line, along * s[-1] + out * line])
    lanes = [path.buffer(0.8, cap_style="square")] + [shapely.LineString([d, d + out * (line - d @ out)]).buffer(PATH / 2, cap_style="flat") for d in doors]
    here, there = shapely.ops.nearest_points(path, streets.all)
    links = [g for q in (here, shapely.Point(path.coords[0]), shapely.Point(path.coords[-1])) for e in [shapely.ops.nearest_points(q, streets.all)[1]] if 0.8 < q.distance(e) < REACH and (g := shapely.LineString([q, e])).length and not g.buffer(0.8).intersects(houses)]
    lanes += [g.buffer(0.8, cap_style="square") for g in sorted(links, key=lambda g: g.length)[:1]]
    return parts(shapely.union_all(lanes).difference(streets.all).difference(houses), 0.8)


def drive_beside(p, streets, solid):
    """A villa without a garage: a place for a car along the wall that is square to the street."""
    spot = shapely.ops.nearest_points(p, streets.roads)[1]
    way = np.array(spot.coords[0]) - np.array(p.centroid.coords[0])
    gap = p.distance(streets.roads)
    if not 1.5 < gap < 25:
        return None
    a, b, out, _ = max(walls(p), key=lambda w: w[2] @ way / np.hypot(*way) + 0.02 * w[3])
    along = np.array([-out[1], out[0]])
    q = np.array(p.exterior.coords)
    front, sides = (q @ out).max(), ((q @ along).min(), (q @ along).max())
    for side, s in sorted(((abs(spot.coords[0] @ along - s), s) for s in sides), key=lambda v: v[0]):
        s = s + (DRIVE / 2 + 0.6) * (1 if s == sides[1] else -1)
        at = lambda deep: along * s + out * (front + deep)
        end = np.array(shapely.ops.nearest_points(shapely.Point(at(gap)), streets.roads)[1].coords[0])
        if np.hypot(*(end - at(gap))) > 6:
            continue
        ground = shapely.LineString([at(-4.5), at(1), end + (end - at(1)) / max(1, np.hypot(*(end - at(1)))) * 0.4]).buffer(DRIVE / 2, cap_style="flat", join_style="mitre", mitre_limit=2)
        if not ground.buffer(0.3).intersects(solid):
            return ground
    return None


def rows_in(p, blocked):
    """Rows of bays on a car park: [x0, z0, x1, z1, bays, turn], from the middle of the first bay to that of the last."""
    L, W, u = frame(p)
    v, m = np.array([-u[1], u[0]]), np.array(p.minimum_rotated_rectangle.centroid.coords[0])
    long, lane = PARKING
    if W < 4.6 or L < 9:
        return []
    if W < long + 5:
        at = [0.0] if W < long + 2.5 else [W / 2 - long / 2 - 0.3]
    else:  # two rows and a lane, again and again
        n = max(1, int((W + 0.5) // (2 * long + lane)))
        step = 2 * long + lane
        at = [(-n / 2 + k) * step + e for k in range(n) for e in (long / 2 + 0.1, step - long / 2 - 0.1)] if W >= step - 0.5 else [W / 2 - long / 2 - 0.3]
    turn, out = math.degrees(math.atan2(v[1], v[0])) % 180, []
    inner = p.buffer(-0.05)
    for w in at:
        n = int((L - 1) // 2.6)
        spots = [m + u * (k - (n - 1) / 2) * 2.6 + v * w for k in range(n)]
        good = [(bay := shapely.LineString([q - v * 2.4, q + v * 2.4]).buffer(1.05, cap_style="flat")).intersection(inner).area > 0.97 * bay.area and not bay.intersects(blocked) for q in spots]
        k = 0
        while k < n:
            e = k
            while e < n and good[e]:
                e += 1
            if e - k > 2:
                out.append([*xz(spots[k]), *xz(spots[e - 1]), e - k, round(turn, 1), 45 + int(abs(spots[k][0]) * 7) % 35])
            k = max(e, k + 1)
    return out


def xz(q):
    return [round(float(q[0]), 1), round(float(-q[1]), 1)]


def outline(p):
    return [xz(q) for q in shapely.geometry.polygon.orient(p.simplify(0.05), 1).exterior.coords[:-1]]


def parts(g, least=1.5):
    return [q for q in shapely.get_parts(g) if q.geom_type == "Polygon" and q.area > least]


def main(raw, data, names):
    lines, green = outskirts(data / "outskirts.bin")
    ground = Ground(data / "outskirts.bin")
    for name in names:
        place = json.loads((HERE / "open" / f"{name}.json").read_text())
        boxes, path = place["boxes"], HERE / "far" / f"{name}-houses.json"
        area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in boxes])
        x0, y0, x1, y1 = area.bounds
        reach = tuple(math.floor(v / 100) * 100 + a for v, a in ((x0, -100), (-y1, -100), (x1, 200), (-y0, 200)))
        others = [b["r"][0] for b in json.loads((data / "buildings.json").read_text())["buildings"]] + [b["r"][0] if isinstance(b["r"][0], list) else b["r"] for f in lists() if f != path and f.exists() for b in json.loads(f.read_text())]
        taken = [shapely.make_valid(shapely.Polygon(np.array(r).reshape(-1, 2) / 10)) for r in others if area.distance(shapely.Point(r[0] / 10, r[1] / 10)) < 80]
        tree, seen, gone = shapely.STRtree(taken), [[*s] for s in place.get("seen", [])], place.get("gone", [])
        found = []
        for g, row in download(raw, "building", "buildings/type=building", reach):
            for p in shapely.get_parts(shapely.make_valid(g)):
                c = p.centroid
                if p.geom_type != "Polygon" or p.area < LEAST or not area.contains(c) or any(math.dist((c.x, -c.y), q) < 4 for q in gone):
                    continue
                if sum(taken[i].intersection(p).area for i in tree.query(p, "intersects")) > 0.2 * p.area:
                    continue
                near = min(seen, key=lambda s: math.dist((c.x, -c.y), s[:2]), default=None)
                hand = {}
                if near and math.dist((c.x, -c.y), near[:2]) < 6:
                    hand = near[2]
                    seen.remove(near)
                found += [(q, row, hand) for q in (cut_row(p, hand["homes"]) if "homes" in hand else [p])] if "parts" not in hand else [(shapely.Polygon([(x, -z) for x, z in o["ring"]]), row, {k: v for k, v in o.items() if k != "ring"}) for o in hand["parts"]]
        if seen:
            print("seen, but not found:", *(s[:2] for s in seen))
        found.sort(key=lambda f: (f[0].bounds[3] // -40, f[0].bounds[0]))
        streets, houses = Streets(lines, download(raw, "segment", "transportation/type=segment", reach), area), shapely.union_all([f[0] for f in found] + [t for t in taken])
        parks = [p for g, r in download(raw, "infrastructure", "base/type=infrastructure", reach) if r["class"] == "parking" and g.geom_type == "Polygon" and area.contains(g.centroid) for p in parts(g.difference(houses.buffer(0.3)).difference(streets.all), 40)]
        solid, tall = shapely.union_all([houses, *parks]), shapely.union_all([f[0] for f in found if f[0].area >= HOME])
        rows, asphalt, gravel, slabs, drives = [], [p.simplify(0.3) for p in parks], [], [], []
        made = [quarter(p, kind_of(p, row), place.get("quarters", [])) for p, row, _ in found]

        def lay(p, ground_there):
            sort = lot(p, 7, 20)
            (asphalt if sort < 9 else gravel if sort < 15 else slabs).extend(parts(ground_there) if sort < 15 else [(pick(p, 8, STONE), q) for q in parts(ground_there)])
            drives.append(ground_there)

        garages = [p for (p, _, hand), m in zip(found, made) if (hand.get("c") or m[0]) == "garage"]
        near_garage = shapely.STRtree(garages)
        for (p, row, hand), (c, look, h, tone, shape, words) in zip(found, made):
            r = rings(p)
            b = {"r": r if len(r) > 1 else r[0], "h": h, "c": c, "g": 1, "k": tone, "rs": shape, "look": look}
            if words:
                b["gables"] = words
            if c == "detached" and h < 48:
                b["attic"] = 1
            if "look" in hand:  # what is known of it does not go with a roof made up for a villa
                b.pop("gables", None), b.pop("attic", None)
            b.update({k: v for k, v in hand.items() if k not in ("homes", "row", "free", "street")})
            if b["rs"] == "flat" or b["c"] != "detached":
                for k in ("gables", "attic"):
                    if k not in hand:
                        b.pop(k, None)
            fall = ground.fall(p)
            buried = fall if hand.get("street") else fall * 0.4 if fall > 2 else 0  # m of the wall uphill: extrude.js lifts the base of a house by the rest, unless its look has `street`
            b["h"] = max(b["h"], round(fall * 4 + 17) if b["h"] < 30 else round(buried * 10 + 25))
            others_here = houses.difference(p.buffer(0.3))
            if "row" in hand:
                ways = front_path(p, *hand["row"], streets, houses)
                slabs.extend((pick(p, 8, STONE), q) for q in ways)
                drives.extend(ways)
            elif not hand.get("free"):
                if b["c"] == "garage":
                    ends = sorted(walls(p), key=lambda w: abs(w[3] - max(2.6, frame(p)[1])))[:2]
                    ways = [(w, route((w[0] + w[1]) / 2, w[2], streets.roads, others_here, DRIVE, p)) for w in ends]
                    if ways := [(w, r) for w, r in ways if r]:
                        w, (g, _) = min(ways, key=lambda v: v[1][1])
                        b["way"] = round(math.degrees(math.atan2(w[2][1], w[2][0])))
                        lay(p, g.difference(houses).difference(streets.all).difference(shapely.union_all(parks)))
                elif b["c"] == "detached":
                    if not len(near_garage.query(p, "dwithin", distance=20)) and (g := drive_beside(p, streets, solid)):
                        lay(p, g.difference(streets.all))
            rows.append(b)
        driven = shapely.union_all(drives) if drives else shapely.Polygon()
        for (p, _, hand), b in zip(found, rows):  # once all drives are there: a path ends at one, too
            if b["c"] != "detached" or hand.get("free") or "doors" in hand:
                continue
            onto = shapely.union_all([streets.all, *(d for d in drives if d.distance(p) < 25)])
            others_here, options = houses.difference(p.buffer(0.3)), []
            for a, e, out, size in walls(p, 2.6):
                at = a + (e - a) * (0.35, 0.5, 0.65)[lot(p, 9, 3)]
                if r := route(at, out, onto, others_here, PATH, p):
                    options.append((r[1] - min(size, 9) * 0.5, at, r[0]))
            if not options:
                continue
            _, at, g = min(options, key=lambda o: o[0])
            b["doors"] = xz(at)
            slabs.extend((pick(p, 8, STONE), q) for q in parts(g.difference(onto).difference(houses), 0.8))
            drives.append(g)
        table = pd.DataFrame({"geometry": [f[0] for f in found] + taken, "class": [b["c"] if not f[2].get("free") else "other" for f, b in zip(found, rows)] + ["other"] * len(taken)})
        ways = [(k, bridge, longer(g)) for k, bridge, g in lines + streets.lines if k < NAMES.index("hedge") and g.intersects(area)]
        hedges, _, _ = gardens(table, pd.DataFrame({"geometry": [area], "class": ["residential"]}), shapely.union_all([green(x0, -y1, x1, -y0), *parks]), ways, area)
        open_there = shapely.union_all([g.buffer(0.7) for g in drives] + [p.buffer(1) for p in parks])
        hedges = [q for h in hedges for q in shapely.get_parts(h.difference(open_there)) if q.length > 2.5]
        bays = [r for p in parks for r in rows_in(p.buffer(0), houses.buffer(0.4))]
        path.parent.mkdir(exist_ok=True)
        path.write_text("[\n" + ",\n".join(json.dumps(b, separators=(",", ":")) for b in rows) + "\n]\n")
        line = lambda items: "\n".join("  " + json.dumps(i, separators=(",", ":")).replace(".0,", ",").replace(".0]", "]") + "," for i in items)
        (HERE.parent / "src/yards/far" / f"{name}.js").write_text(
            f"// Written by pipeline/open_places.py from pipeline/open/{name}.json, not by hand; the lists are described in src/yards/far.js. Metres, x east and z south.\n"
            f"export const BUILT = [\n{line(boxes)}\n], HEDGED = BUILT;\n"
            f"export const HEDGES = [\n{line([[xz(q) for q in h.coords] for h in hedges])}\n];\n"
            f"export const YARDS = [\n{line([[outline(p)] for p in asphalt])}\n];\n"
            f"export const GRAVEL = [\n{line([[outline(p)] for p in gravel])}\n];\n"
            f"export const PAVED = [\n{line([[k, outline(p)] for k, p in slabs])}\n];\n"
            f"export const ROWS = [\n{line(bays)}\n];\n", encoding="utf-8")
        count = lambda key: dict(sorted(((v, sum(b.get(key) == v for b in rows)) for v in {b.get(key) for b in rows}), key=lambda q: -q[1]))
        print(f"{name}: {len(rows)} houses {count('c')}\n  {count('look')}\n  {sum('doors' in b for b in rows)} front doors with a path, {sum('way' in b for b in rows)} garages with a drive, {len(asphalt) - len(parks) + len(gravel)} + {len(slabs)} pieces of drive and path, {len(hedges)} hedges, {len(parks)} car parks with {sum(r[4] for r in bays)} bays")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3:])
