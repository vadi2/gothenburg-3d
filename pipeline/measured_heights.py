"""Gives the houses of the inner city the height they were measured to have, instead of the map's guess.

Usage: python3 -I pipeline/measured_heights.py [DATA_DIR]             put pipeline/measured_heights.json into buildings.json (default: public/data)
       python3 -I pipeline/measured_heights.py --measure RAW [DATA_DIR]  measure again first; needs pyshp, pyproj, shapely and numpy
Run after build_city.py and split_blocks.py. Running it twice changes nothing.

RAW holds, from the City of Gothenburg's base map (CC0, https://opengeodata.goteborg.se/downloads/baskarta/baskarta_shp_v2.zip, 700 MB: the
server answers range requests, so these two layers of it can be read alone), byggnad_l.* and hojdpunkt.*, and as *.osm the same area from
OpenStreetMap (api.openstreetmap.org/api/0.6/map), for the number of floors.

The base map draws the edge of every roof from air photos, with its height above the sea. Along each wall of a house in the game the edge
within 1.6 m is looked up, three times as heavy along a street as in a yard; the 2 m in which most of them lie are the eaves. Less the ground
beside the house that is its height. A house whose edge lies at several levels, or that has hardly an edge of its own, is left as it was.

In buildings.json: "h" becomes the eaves over the ground, "m": 1 says so, "g" (guessed) goes, "f" is the number of floors where OSM has it.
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
STREETS = {"primary", "secondary", "tertiary", "residential", "unclassified", "pedestrian", "living_street", "trunk"}
SMALLEST, REACH, BAND = 15, 1.6, 2.0  # m2, m, m
SHARE, SEEN = 0.6, 0.25  # so much of the edge must lie in one band, and so much of the outline must have an edge


def key(b):
    x, y, x1, y1 = b["r"][0][:4]  # two corners: neighbours can begin at the same one
    return f'{x},{y},{x1},{y1},{len(b["r"][0]) // 2}'


def measure(raw, buildings, segments):
    import xml.etree.ElementTree as ET
    import numpy as np, shapefile
    from pyproj import Transformer
    from shapely.geometry import LineString, Point, Polygon
    from shapely.strtree import STRtree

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
        z, weight, asked = [], [], 0
        for p, q in zip(o, np.roll(o, -1, 0)):
            length = math.dist(p, q); n = max(1, int(length // 1.5))
            for k in range(n):
                at = Point(p + (q - p) * (k + 0.5) / n); asked += 1
                near = [int(i) for i in tree.query(at.buffer(REACH)) if edges[i].distance(at) < REACH]
                if not near: continue
                first = min(edges[i].distance(at) for i in near) + 0.5
                z.append(max(tops[i][0] + (tops[i][1] - tops[i][0]) * edges[i].project(at, normalized=True) for i in near if edges[i].distance(at) < first))
                street = any(roads[i].distance(at) < 14 for i in road_tree.query(at.buffer(14)))
                weight.append((3 if street else 1) * length / n)
        if len(z) < SEEN * asked: continue
        z, weight = np.array(z), np.array(weight)
        low = max(z, key=lambda v: weight[(z >= v) & (z < v + BAND)].sum())
        band = (z >= low) & (z < low + BAND)
        floor = np.nanmedian([ground(p) for p in o[:: max(1, len(o) // 8)]])
        h = float(np.average(z[band], weights=weight[band]) - floor)
        if weight[band].sum() < SHARE * weight.sum() or not 2 < h < 90: continue
        middle = house.representative_point()
        floors = [ways[i][0] for i in way_tree.query(middle) if ways[i][1].contains(middle)]
        f = next((n for n in floors if n and 2.6 < h / n < 6), 0)
        table[key(b)] = [round(h * 10), f]
    return table


def apply(buildings, table):
    n = collections.Counter()
    for b in buildings:
        if key(b) not in table: continue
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
        TABLE.write_text("{\n" + ",\n".join(f"{json.dumps(k)}: {json.dumps(v)}" for k, v in sorted(rows.items())) + "\n}\n")
    print(dict(apply(layer["buildings"], json.loads(TABLE.read_text()))))
    (data / "buildings.json").write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(data / "buildings.json", layer)
