"""Gives the houses of the inner city the height they were measured to have, instead of the map's guess.

Usage: python3 -I pipeline/measured_heights.py [DATA_DIR]             put pipeline/measured_heights.json into buildings.json (default: public/data)
       python3 -I pipeline/measured_heights.py --measure RAW [DATA_DIR]  measure again first; needs pyshp, pyproj, shapely and numpy
Run after build_city.py and split_blocks.py. Running it twice changes nothing.

RAW holds, from the City of Gothenburg's base map (CC0, https://opengeodata.goteborg.se/downloads/baskarta/baskarta_shp_v2.zip, 700 MB: the
server answers range requests, so these two layers of it can be read alone), byggnad_l.* and hojdpunkt.*, and as *.osm the same area from
OpenStreetMap (api.openstreetmap.org/api/0.6/map), for the number of floors.

The base map draws the edge of every roof from air photos, with its height above the sea. Along each wall of a house in the game the edge
within 1.6 m is looked up, three times as heavy along a street as in a yard; the 2 m in which most of them lie are the eaves. Less the ground
beside the house that is its height. An outline whose edge lies at several levels is several houses: see cut(). One that has hardly an edge
of its own is left as it was.

In buildings.json: "h" becomes the eaves over the ground, "m": 1 says so, "g" (guessed) goes, "f" is the number of floors where OSM has it,
"s" the dice roll that the pieces of one building share, so that they get the same colours.
"""
import collections, glob, json, math, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
import pack

TABLE = HERE / "measured_heights.json"
AREA = (-600, -1600, 1400, 100)  # m east and north: inside the moat, Vasastaden, Heden and Avenyn
# Areas in the box that others look after: Haga and Linnégatan, Valhalla and Liseberg.
OTHERS = [(-600, -1600, -357, -770), (1290, -1600, 1400, -400)]
SKIP = {"church", "cathedral", "chapel", "synagogue", "stadium", "roof", "greenhouse", "sports_hall"}
NORDSTAN = (145, 135)  # the shopping centre, a model of its own
MOAT = -6200  # dm north: blocks inside it are many houses, each in its own colours; further out, and where it has a name, an outline is one
STREETS = {"primary", "secondary", "tertiary", "residential", "unclassified", "pedestrian", "living_street", "trunk"}
SMALLEST, REACH, BAND = 15, 1.6, 2.0  # m2, m, m
STEP, LEAST = 1.8, 100  # m, m2: a jump of the roof edge that parts two houses, and the smallest house to come of it
STRAIGHT, THIN = 8, 7.5  # m: how much is taken off the bends of a cut, and the shallowest wing that is a house
EVEN, SHARE, SEEN = 0.85, 0.6, 0.25  # with less of the edge in one band the outline is cut; with less than the second and no cut it is left alone; so much of the outline must have an edge


def key(b):
    x, y, x1, y1 = b["r"][0][:4]  # two corners: neighbours can begin at the same one
    return f'{x},{y},{x1},{y1},{len(b["r"][0]) // 2}'


def cut(house, at, z, street, ground):
    """Houses of several heights under one outline: [[height dm, [ring dm, ...]], ...], or None if one height does for nearly all of it.

    The roof edge is followed along each wall. Where it jumps, one house ends and the next begins: every spot of the outline goes to the
    nearest wall, so the cuts run straight through the block from there. Walls along a street decide if there are any, yards if not.
    """
    import numpy as np
    from shapely import MultiPoint, coverage_simplify, voronoi_polygons
    from shapely.geometry import MultiPolygon, Point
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
    cells, tree = list(cells.geoms), None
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
    import xml.etree.ElementTree as ET
    import numpy as np, shapefile
    from pyproj import Transformer
    from shapely.geometry import LineString, Point, Polygon
    from shapely.strtree import STRtree

    taken = set(json.loads((raw / "taken.json").read_text())) if (raw / "taken.json").exists() else set()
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

    nodes, ways = {}, {}
    for name in glob.glob(str(raw / "*.osm")):
        for e in ET.parse(name).getroot():
            if e.tag == "node":
                nodes[e.get("id")] = ((float(e.get("lon")) - lon0) * kx, (float(e.get("lat")) - lat0) * ky)
            elif e.tag == "way":
                tags = {t.get("k"): t.get("v") for t in e.iter("tag")}
                if "building" in tags and tags.get("building:levels", "").isdigit():
                    ways[e.get("id")] = (int(tags["building:levels"]), [n.get("ref") for n in e.iter("nd")])
    ways = [(n, Polygon([nodes[r] for r in refs]).buffer(0)) for n, refs in ways.values() if len(refs) > 3 and all(r in nodes for r in refs)]
    way_tree = STRtree([w[1] for w in ways])

    def ground(p):
        d = np.hypot(spots[:, 0] - p[0], spots[:, 1] - p[1]); near = np.argsort(d)[:4]
        return float(np.median(spots[near, 2])) if d[near[0]] < 40 else math.nan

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
                at = Point(p + (q - p) * (k + 0.5) / n); asked += 1
                near = [int(i) for i in tree.query(at.buffer(REACH)) if edges[i].distance(at) < REACH]
                if not near: continue
                first = min(edges[i].distance(at) for i in near) + 0.5
                z.append(max(tops[i][0] + (tops[i][1] - tops[i][0]) * edges[i].project(at, normalized=True) for i in near if edges[i].distance(at) < first))
                street = any(roads[i].distance(at) < 14 for i in road_tree.query(at.buffer(14)))
                weight.append((3 if street else 1) * length / n); spot.append(at); front.append(street)
        if len(z) < SEEN * asked: continue
        z, weight = np.array(z), np.array(weight)
        low = max(z, key=lambda v: weight[(z >= v) & (z < v + BAND)].sum())
        band = (z >= low) & (z < low + BAND)
        floor = np.nanmedian([ground(p) for p in o[:: max(1, len(o) // 8)]])
        h = float(np.average(z[band], weights=weight[band]) - floor)
        share = weight[band].sum() / weight.sum()
        if share < EVEN:
            whole = Polygon(o, [np.array(r).reshape(-1, 2) / 10 for r in b["r"][1:]]).buffer(0)
            if key(b) not in taken and whole.geom_type == "Polygon" and whole.area > 2 * LEAST:
                parts = cut(whole, spot, z, np.array(front), ground)
                if parts and (share < SHARE or len(parts) > 1): table[key(b)] = parts; continue
        if share < SHARE or not 2 < h < 90: continue
        middle = house.representative_point()
        floors = [ways[i][0] for i in way_tree.query(middle) if ways[i][1].contains(middle)]
        f = next((n for n in floors if n and 2.6 < h / n < 6), 0)
        table[key(b)] = [round(h * 10), f]
    return table


def apply(buildings, table):
    n = collections.Counter()
    for i, b in enumerate(buildings[:]):
        if key(b) not in table: continue
        if isinstance(table[key(b)][0], list):
            n["cut up"] += 1; n["pieces"] += len(table[key(b)])
            whole = {k: v for k, v in b.items() if k != "g"}
            x, y = b["r"][0][:2]
            if b.get("n") or y < MOAT or x > -10 * AREA[0]: whole["s"] = abs(x * 31 + y * 17 + len(b["r"][0])) % 1000003  # as chance() in classify.js
            buildings[i], *others = [{**whole, "r": rings, "h": h, "m": 1} for h, rings in table[key(b)]]
            buildings += others  # last, so that no house gets another number
            continue
        h, f = table[key(b)]
        n["houses"] += 1; n["guessed"] += bool(b.get("g")); n["off by 3 m"] += abs(b["h"] - h) > 30
        b.pop("g", None)
        b["h"], b["m"] = h, 1
        if f: b["f"] = f
    return n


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
    print(dict(apply(layer["buildings"], json.loads(TABLE.read_text()))))
    (data / "buildings.json").write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(data / "buildings.json", layer)
    meta = json.loads((data / "meta.json").read_text())
    meta["counts"]["buildings"] = len(layer["buildings"])
    (data / "meta.json").write_text(json.dumps(meta, separators=(",", ":"), ensure_ascii=False))
