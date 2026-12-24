"""Cuts the outlines of the inner city that hold houses of several heights, where the measured edge of the roof jumps (T40).

Usage: python3 -I pipeline/cut_levels.py [DATA_DIR]                 cut as cut_levels.json says (default: public/data)
       python3 -I pipeline/cut_levels.py --measure RAW [DATA_DIR]   write cut_levels.json anew first; needs pyshp, pyproj, shapely and numpy
Run after set_heights.py and set_roofs.py, which look an outline up by its middle. Running it twice changes nothing.

RAW holds two layers of the City of Gothenburg's base map (CC0, docs/reference/heights.md), byggnad_l.* and hojdpunkt.*: the edge of every
roof and spots on the ground, with their height above the sea. taken.json there lists the keys (see key()) of the houses that are
modelled or dressed by hand in src/: those are not cut. In SEEN of src/buildings/colours.js each piece has a line of its own instead. Measure on data that has not been cut yet.

Each piece gets the height of its own eaves, marked "e": 1 as in set_heights.py. "s" is the dice roll that the pieces of one building share,
so that they get the same colours; "wa" and "wh" are the area (m2) and height (dm) of the whole, by which classify.js
settles what kind of house all of them are. Inside the moat an outline is many houses, and each piece gets its own. It also tells set_heights.py that
this house is a piece.
"""
import json, math, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
import pack

TABLE = HERE / "cut_levels.json"
AREA = (-600, -1600, 1400, 100)  # m east and north: inside the moat, Vasastaden, Heden and Avenyn
# Areas in the box that others look after: Haga and Linnégatan, Valhalla and Liseberg.
OTHERS = [(-600, -1600, -357, -770), (1290, -1600, 1400, -400), (940, -620, 990, -580)]  # the last is Öster om Heden, cut by hand in blocks/oster_om_heden.py
SKIP = {"church", "cathedral", "chapel", "synagogue", "stadium", "roof", "greenhouse", "sports_hall"}
NORDSTAN = (145, 135)  # the shopping centre, a model of its own
MOAT = -6200  # dm north: blocks inside it are many houses, each in its own colours; further out, and where it has a name, an outline is one
STREETS = {"primary", "secondary", "tertiary", "residential", "unclassified", "pedestrian", "living_street", "trunk"}
SMALLEST, REACH, BAND = 15, 1.6, 2.0  # m2, m, m
STEP, LEAST = 1.8, 100  # m, m2: a jump of the roof edge that parts two houses, and the smallest house to come of it
STRAIGHT, THIN = 8, 7.5  # m: how much is taken off the bends of a cut, and the shallowest wing that is a house
EVEN, SEEN = 0.85, 0.25  # with less of the edge in one band the outline is cut; so much of the outline must have an edge


def key(b):
    x, y, x1, y1 = b["r"][0][:4]  # two corners: neighbours can begin at the same one
    return f'{x},{y},{x1},{y1},{len(b["r"][0]) // 2}'


def cut(house, at, z, street, ground):
    """Houses of several heights under one outline: [[height dm, [ring dm, ...]], ...], or None if no cut makes sense.

    The roof edge is followed along each wall. Where it jumps, one house ends and the next begins: every spot of the outline goes to the
    nearest wall, so the cuts run straight through the block from there. Walls along a street decide where there are enough of them, yards as well if not.
    """
    import numpy as np
    from shapely import MultiPoint, coverage_simplify, voronoi_polygons
    from shapely.ops import unary_union
    from shapely.strtree import STRtree

    pick = np.flatnonzero(street if street.sum() * 1.5 > 40 or street.mean() > 0.3 else np.ones(len(z), bool))
    if len(pick) < 6: return None
    runs = []  # neighbours along the wall with one height
    for i in pick:
        around = [z[j] for j in pick if abs(j - i) < 4 and at[i].distance(at[j]) < 6]
        v = float(np.median(around))
        if runs and abs(v - np.median(runs[-1][1])) < STEP and at[i].distance(at[runs[-1][0][-1]]) < 12: runs[-1][0].append(i); runs[-1][1].append(v)
        else: runs.append(([i], [v]))
    cells = voronoi_polygons(MultiPoint([at[i] for i in pick]), extend_to=house.buffer(50))
    cells = list(cells.geoms)
    tree = STRtree(cells)
    parts = []
    for members, values in runs:
        own = unary_union([cells[k] for i in members for k in tree.query(at[i]) if cells[k].covers(at[i])]).intersection(house)
        for piece in own.geoms if hasattr(own, "geoms") else [own]:
            if piece.geom_type == "Polygon" and piece.area > 0.01: parts.append([piece, float(np.median(values))])
    # Join what has one height, then what is too small for a house to the neighbour with the longest wall in common.
    while len(parts) > 1:
        best = None
        for a in range(len(parts)):
            p = parts[a][0]  # a wedge is a gable or a turret, not a house
            small = p.area < LEAST or p.buffer(-THIN / 2).is_empty or p.area < min(300, 0.62 * p.minimum_rotated_rectangle.area)
            for b in range(len(parts)):
                if a == b: continue
                step = abs(parts[a][1] - parts[b][1])
                if not small and step >= STEP: continue
                shared = parts[a][0].buffer(0.05).intersection(parts[b][0]).area / 0.05
                if shared < 1: continue
                rank = (small, shared if small else -step)
                if best is None or rank > best[0]: best = (rank, a, b)
        if not best: break
        _, a, b = best
        (p, v), (q, w) = parts[a], parts[b]
        one = p.buffer(0.02, join_style="mitre").union(q.buffer(0.02, join_style="mitre")).buffer(-0.02, join_style="mitre")
        if one.geom_type != "Polygon": one = max(one.geoms, key=lambda g: g.area)
        level = w if best[0][0] else (v * p.area + w * q.area) / (p.area + q.area)
        parts = [x for k, x in enumerate(parts) if k not in (a, b)] + [[one, level]]
    parts = [x for x in parts if x[0].area >= LEAST]
    if not parts or sum(x[0].area for x in parts) < 0.97 * house.area: return None
    shapes = coverage_simplify([x[0] for x in parts], STRAIGHT, simplify_boundary=False)
    out = []
    for g, (_, level) in zip(shapes, parts):
        if g.geom_type != "Polygon" or not g.is_valid: return None
        floor = float(np.nanmedian([ground(c) for c in list(g.exterior.coords)[:: max(1, len(g.exterior.coords) // 8)]]))
        if not 2 < level - floor < 90: return None
        rings = []
        for ring in [g.exterior, *g.interiors]:
            c = [[round(x * 10), round(y * 10)] for x, y in ring.coords[:-1]]
            c = [p for k, p in enumerate(c) if p != c[k - 1]]
            rings.append([v for p in c for v in p])
        out.append([round((level - floor) * 10), rings])
    return sorted(out, key=lambda q: -len(q[1][0]))


def measure(raw, buildings, segments):
    import numpy as np, shapefile
    from pyproj import Transformer
    from shapely.geometry import LineString, Point, Polygon
    from shapely.strtree import STRtree

    if any("s" in b for b in buildings): sys.exit("--measure: this data is cut already, run build_city.py and the steps before this one first")
    taken = set(json.loads((raw / "taken.json").read_text()))
    lon0, lat0 = 11.9668, 57.7072  # as in build_city.py
    kx, ky = 111_320 * math.cos(math.radians(lat0)), 111_320
    there, back = Transformer.from_crs(4326, 3007, always_xy=True), Transformer.from_crs(3007, 4326, always_xy=True)
    corners = [there.transform(lon0 + x / kx, lat0 + y / ky) for x in (AREA[0] - 50, AREA[2] + 50) for y in (AREA[1] - 50, AREA[3] + 50)]
    window = [min(c[0] for c in corners), min(c[1] for c in corners), max(c[0] for c in corners), max(c[1] for c in corners)]

    def game(points):
        p = np.array(points)
        lon, lat = back.transform(p[:, 0], p[:, 1])
        return np.c_[(np.array(lon) - lon0) * kx, (np.array(lat) - lat0) * ky]

    edges, tops = [], []
    for sr in shapefile.Reader(str(raw / "byggnad_l")).iterShapeRecords(bbox=window):
        if sr.record[1] != "Takkonturer" or len(sr.shape.points) < 2:
            continue
        xy, z, parts = game(sr.shape.points), sr.shape.z, [*sr.shape.parts, len(sr.shape.points)]
        for a, b in zip(parts, parts[1:]):
            for i in range(a, b - 1):
                if math.dist(xy[i], xy[i + 1]) > 0.05:
                    edges.append(LineString([xy[i], xy[i + 1]])); tops.append((z[i], z[i + 1]))
    tree = STRtree(edges)
    spots = [(*s.points[0], s.z[0]) for s in shapefile.Reader(str(raw / "hojdpunkt")).iterShapes(bbox=window) if s.z[0] > 0.3]  # lower ones are in tunnels
    spots = np.c_[game([s[:2] for s in spots]), [s[2] for s in spots]]
    roads = [LineString(np.array(s["p"]).reshape(-1, 2) / 10) for s in segments if s.get("c") in STREETS and len(s["p"]) > 3]
    road_tree = STRtree(roads)

    def ground(p):
        d = np.hypot(spots[:, 0] - p[0], spots[:, 1] - p[1]); near = np.argsort(d)[:4]
        return float(np.median(spots[near, 2])) if d[near[0]] < 40 else math.nan

    own = [b for b in buildings if AREA[0] - 50 < b["r"][0][0] / 10 < AREA[2] + 50 and AREA[1] - 50 < b["r"][0][1] / 10 < AREA[3] + 50 and not b.get("mh")]
    outlines = [Polygon(np.array(b["r"][0]).reshape(-1, 2) / 10).buffer(0) for b in own]
    outline_tree = STRtree(outlines)

    table = {}
    for b in buildings:
        o = np.array(b["r"][0]).reshape(-1, 2) / 10
        x, y = o[0]
        if b.get("mh") or b["c"] in SKIP or not (AREA[0] < x < AREA[2] and AREA[1] < y < AREA[3]): continue
        if any(w < x < e and s < y < n for w, s, e, n in OTHERS): continue
        house = Polygon(o).buffer(0)
        if house.area < SMALLEST or house.contains(Point(NORDSTAN)): continue
        z, weight, spot, front, asked = [], [], [], [], 0
        for p, q in zip(o, np.roll(o, -1, 0)):
            length = math.dist(p, q); n = max(1, int(length // 1.5))
            for k in range(n):
                at = Point(p + (q - p) * (k + 0.5) / n)
                if any(outlines[i].distance(at) < 1 and own[i] is not b for i in outline_tree.query(at.buffer(1))): continue  # a wall in common: that edge may be the neighbour's
                asked += 1
                near = [int(i) for i in tree.query(at.buffer(REACH)) if edges[i].distance(at) < REACH]
                if not near: continue
                first = min(edges[i].distance(at) for i in near) + 0.5
                z.append(max(tops[i][0] + (tops[i][1] - tops[i][0]) * edges[i].project(at, normalized=True) for i in near if edges[i].distance(at) < first))
                street = any(roads[i].distance(at) < 14 for i in road_tree.query(at.buffer(14)))
                weight.append((3 if street else 1) * length / n); spot.append(at); front.append(street)
        if len(z) < max(2, SEEN * asked): continue
        z, weight = np.array(z), np.array(weight)
        low = max(z, key=lambda v: weight[(z >= v) & (z < v + BAND)].sum())
        band = (z >= low) & (z < low + BAND)
        share = weight[band].sum() / weight.sum()
        if share >= EVEN or key(b) in taken: continue
        whole = Polygon(o, [np.array(r).reshape(-1, 2) / 10 for r in b["r"][1:]]).buffer(0)
        if whole.geom_type != "Polygon" or whole.area < 2 * LEAST: continue
        parts = cut(whole, spot, z, np.array(front), ground)
        if parts and len(parts) > 1: table[key(b)] = parts
    return table


def dice(ring):  # as chance() in classify.js
    return abs(ring[0] * 31 + ring[1] * 17 + len(ring)) % 1000003


def size(r):  # m2
    return abs(sum(r[i - 2] * r[i + 1] - r[i] * r[i - 1] for i in range(0, len(r), 2))) / 200


def apply(buildings, table):
    outlines = pieces = 0
    new = {}
    for i, b in enumerate(buildings[:]):
        if key(b) not in table: continue
        whole = {k: v for k, v in b.items() if k not in ("g", "f", "rx")}  # the floors and the ridge of the whole are not those of a piece
        x, y = b["r"][0][:2]
        one = b.get("n") or y < MOAT or x > -10 * AREA[0]
        if one: whole |= {"wa": round(size(b["r"][0])), "wh": b["h"]}
        buildings[i], *others = [{**whole, "r": rings, "h": h, "e": 1, "s": dice(b["r"][0] if one else rings[0])} for h, rings in table[key(b)]]
        new[i] = [{**p, "new": 1} for p in others]
        outlines += 1; pieces += len(table[key(b)])
    for i in sorted(new, reverse=True): buildings[i + 1:i + 1] = new[i]  # see pack.py: no other house gets another number
    return f"{outlines} outlines cut into {pieces}, {len(table) - outlines} not found: cut already, or mapped anew"


if __name__ == "__main__":
    args = sys.argv[1:]
    raw = None
    if args[:1] == ["--measure"]:
        raw = pathlib.Path(args[1]); args = args[2:]
    data = pathlib.Path(args[0] if args else "public/data")
    layer = json.loads((data / "buildings.json").read_text())
    if raw:
        rows = measure(raw, layer["buildings"], json.loads((data / "roads.json").read_text())["segments"])
        TABLE.write_text("{\n" + ",\n".join(f"{json.dumps(k)}: {json.dumps(v, separators=(',', ':'))}" for k, v in sorted(rows.items())) + "\n}\n")
    print(apply(layer["buildings"], json.loads(TABLE.read_text())))
    pack.write_layer(data / "buildings.json", layer)
    meta = json.loads((data / "meta.json").read_text())
    meta["counts"]["buildings"] = len(layer["buildings"])
    (data / "meta.json").write_text(json.dumps(meta, separators=(",", ":"), ensure_ascii=False))
