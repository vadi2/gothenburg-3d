"""The ground between the houses of a place beyond the city's streets (pipeline/far/<place>.json): car parks, drives, paths and rows of bays from OpenStreetMap (ODbL), how full each row stands off the city's aerial photo -> src/yards/far/<place>-ground.js (T60).

Usage: python3 -I pipeline/far_osm_ground.py RAW_DIR public/data <place>      after far_houses.py: nothing is laid under a house
For a place without a file in pipeline/far/, as Mistralen, whose houses are in buildings.json: its box after the name, x0 z0 x1 z1 in m.
RAW_DIR as for western_villas.py; the map's answer stays in RAW_DIR/osm/<place>.json, take it away for a new one.
It is worth it where the map has the bays one by one (amenity=parking_space), as in Järnbrott; elsewhere draw the car parks by hand, see src/yards/far.js. What the map does not have (beds, play yards, what a yard is made of) goes into src/yards/far/<place>.js by hand.
"wide" in the place's file, optional, gives a street another width by its name: {"Ängstigen": 4.4}, where its hedges stand closer.
Small streets are laid too where outskirts.js has them only as a grey blur, far from the old map; elsewhere, and the larger ones from "unclassified" up, it draws them itself.
Trees of far-trees.bin that stand on any of this go into FELLED.
"""
import json, math, pathlib, sys, time, types, urllib.parse, urllib.request

import numpy as np
import shapely
import shapely.ops

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import far_layers
import measure_heights as heights
from build_outskirts import STREETS
from far_gardens import outskirts
from far_yards import DRAWN
from mapped_places import felled
from western_villas import PER_M, PLACES, Photo, YEAR

SERVERS = ["https://overpass.kumi.systems/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter", "https://overpass-api.de/api/interpreter"]
WIDE = {"residential": 5.8, "living_street": 5, "service": 3.6, "parking_aisle": 5.5, "driveway": 3, "footway": 2, "path": 2, "pedestrian": 3, "steps": 1.8, "track": 2.6, "cycleway": 2.6}  # m
LOOSE = {"gravel", "fine_gravel", "pebblestone", "unpaved", "ground", "dirt", "compacted", "woodchips"}
LEAST, HOLE = 12, 6  # m2: smaller pieces are left out, smaller gaps filled
TURN, OFF, STEP = 6, 0.5, (2.0, 3.6)  # degrees and m that a bay may differ from the one beside it, and m from one to the next
BENT, NARROW = 0.3, 2.25  # m that a bay may lie off the straight and even row, and the least from one to the next
SQUARE = 125  # m: the asphalt comes in pieces of this size
CAR_LONG = 4.6  # m
CAR = 17  # how much the brightness varies in a bay with a car on it


def fetch(path, x0, z0, x1, z1):
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        lon, lat = lambda x: heights.ORIGIN[0] + x / heights.M_LON, lambda z: heights.ORIGIN[1] - z / heights.M_LAT
        box = f"{lat(z1):.6f},{lon(x0):.6f},{lat(z0):.6f},{lon(x1):.6f}"
        ask = f'[out:json][timeout:120];(way["highway"]({box});way["amenity"~"^parking"]({box});way["leisure"="playground"]({box}););out tags geom;'
        for server in SERVERS:
            try:
                data = urllib.request.urlopen(urllib.request.Request(server, urllib.parse.urlencode({"data": ask}).encode(), {"User-Agent": "map-data-script"}), timeout=180).read()
                json.loads(data)["elements"]
                path.write_bytes(data)
                break
            except (OSError, ValueError, KeyError) as e:
                print(server, e)
                time.sleep(5)
        else:
            raise SystemExit("No map server answered: run this again later")
    return json.loads(path.read_text())["elements"]


def bays(spaces, photo, asphalt):
    """Rows as in src/yards/far.js of the outlines of single bays, those with room for a car on the asphalt."""
    found, asphalt = [], asphalt.buffer(0.1)
    for p in spaces:
        r = np.array(p.minimum_rotated_rectangle.exterior.coords)
        a, b = sorted((r[1] - r[0], r[2] - r[1]), key=lambda v: -np.hypot(*v))
        if 3.8 < np.hypot(*a) < 7.5 and 1.7 < np.hypot(*b) < 3.8:
            found.append((np.array(p.centroid.coords[0]), math.degrees(math.atan2(a[1], a[0])) % 180))
    left, rows, chains = set(range(len(found))), [], []
    tree = shapely.STRtree([shapely.Point(c) for c, _ in found])

    def beside(k, way, straight=None):
        c, turn = found[k]
        for j in tree.query(shapely.Point(c), predicate="dwithin", distance=STEP[1] + 1):
            d, t = found[j][0] - c, math.radians(turn)
            along, across = d @ (math.cos(t), math.sin(t)), d @ (-math.sin(t), math.cos(t))
            if j in left and abs((found[j][1] - turn + 90) % 180 - 90) < TURN and STEP[0] < across * way < STEP[1] and abs(along) < 1.6 and (straight is None or np.hypot(*(d - straight)) < OFF):
                return j, d
        return None

    for k in range(len(found)):
        if k not in left:
            continue
        left.discard(k)
        chain = [k]
        for way in (1, -1):
            at, step = k, None
            if way < 0 and len(chain) > 1:
                step = found[chain[0]][0] - found[chain[1]][0]
            while (near := beside(at, way, step)):
                at, step = near
                left.discard(at)
                chain.insert(0 if way < 0 else len(chain), at)
        chains.append(chain)
    while chains:
        chain = chains.pop(0)
        if len(chain) < 2:
            continue
        a, b = found[chain[0]][0], found[chain[-1]][0]
        off = [np.hypot(*(found[j][0] - a - (b - a) * i / (len(chain) - 1))) for i, j in enumerate(chain)]
        if max(off) > BENT:  # round a bend, or past a gap: two rows
            cut = max(1, min(len(chain) - 1, int(np.argmax(off))))
            chains += [chain[:cut], chain[cut:]]
            continue
        full = np.mean([taken(photo, *found[j]) for j in chain])
        turn = np.median([(found[j][1] - found[chain[0]][1] + 90) % 180 - 90 for j in chain]) + found[chain[0]][1]
        half = np.array([math.cos(math.radians(turn)), math.sin(math.radians(turn))]) * CAR_LONG / 2
        over = [not asphalt.contains(shapely.MultiPoint([c - half, c, c + half])) for c in (a, b)]
        if any(over):
            chains.append(chain[over[0]:len(chain) - over[1]])
            continue
        rows.append([round(float(a[0]), 1), round(float(-a[1]), 1), round(float(b[0]), 1), round(float(-b[1]), 1), min(len(chain), int(np.hypot(*(b - a)) / NARROW) + 1), round(float((turn + 90) % 180 - 90)), int(round(full * 20) * 5)])
    return rows


def taken(photo, c, turn):
    """Does a car stand on the bay in the photo?"""
    t, u, v = math.radians(turn), *np.meshgrid(np.linspace(-1.7, 1.7, 14), np.linspace(-0.8, 0.8, 8))
    x, y = c[0] + math.cos(t) * u - math.sin(t) * v, c[1] + math.sin(t) * u + math.cos(t) * v
    x0, y1 = math.floor(x.min()), math.ceil(y.max())
    px = photo.crop(x0, math.floor(y.min()), math.ceil(x.max()), y1).mean(2)
    return px[((y1 - y) * PER_M).astype(int).clip(0, px.shape[0] - 1), ((x - x0) * PER_M).astype(int).clip(0, px.shape[1] - 1)].std() > CAR


def pieces(shape):
    """In squares, each as [outline, hole, ...] in m, x east and z south."""
    shape = shapely.union_all([p for p in getattr(shape, "geoms", [shape]) if p.area > LEAST])
    if shape.is_empty:
        return
    x0, y0, x1, y1 = shape.bounds
    for i in range(math.floor(x0 / SQUARE), math.ceil(x1 / SQUARE)):
        for j in range(math.floor(y0 / SQUARE), math.ceil(y1 / SQUARE)):
            for p in getattr(q := shape.intersection(shapely.box(i * SQUARE, j * SQUARE, (i + 1) * SQUARE, (j + 1) * SQUARE)), "geoms", [q]):
                if p.geom_type == "Polygon" and p.area > 0.5:
                    p = p.simplify(0.15)
                    yield [[[round(x, 1), round(-y, 1)] for x, y in r.coords[:-1]] for r in [p.exterior, *(h for h in p.interiors if shapely.Polygon(h).area > HOLE)]]


def main(raw, data, place, *box):
    far_layers.main(data)
    boxes = {"boxes": [[float(v) for v in box]]} if box else json.loads((PLACES / f"{place}.json").read_text())
    area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in boxes["boxes"]])
    x0, y0, x1, y1 = area.bounds
    houses = [shapely.make_valid(shapely.Polygon(np.array(b["r"][0]).reshape(-1, 2) / 10, [np.array(h).reshape(-1, 2) / 10 for h in b["r"][1:]])) for f in ("far-houses", "buildings") for b in json.loads((data / f"{f}.json").read_text())["buildings"]]
    houses = shapely.union_all([p for p in houses if p.distance(area) < 1])
    hard, soft, spaces = [], [], []
    drawn = shapely.union_all([line.buffer(DRAWN) for kind, _, line in outskirts(data / "outskirts.bin")[0] if kind <= list(STREETS).index("living_street") and line.intersects(area)])
    for e in fetch(raw / "osm" / f"{place}.json", x0, -y1, x1, -y0):
        tags, line = e.get("tags", {}), [((q["lon"] - heights.ORIGIN[0]) * heights.M_LON, (q["lat"] - heights.ORIGIN[1]) * heights.M_LAT) for q in e.get("geometry", [])]
        kind, closed = tags.get("highway"), len(line) > 3 and line[0] == line[-1]
        if len(line) < 2 or tags.get("tunnel", "no") != "no" or tags.get("layer", "0")[0] == "-" or "building" in tags or tags.get("indoor") == "yes":
            continue
        out = soft if tags.get("surface") in LOOSE else hard
        if tags.get("amenity") == "parking_space" and closed:
            spaces.append(shapely.Polygon(line))
            hard.append(spaces[-1].buffer(0.5, join_style=2))
        elif tags.get("amenity") == "parking" and closed or kind and closed and tags.get("area") == "yes":
            out.append(shapely.make_valid(shapely.Polygon(line)))
        elif kind in WIDE:
            wide = kind != "service" and boxes.get("wide", {}).get(tags.get("name")) or WIDE.get(tags.get("service"), WIDE[kind])
            way = shapely.LineString(line)
            out.append((way.difference(drawn) if kind in ("residential", "living_street") else way).buffer(wide / 2, cap_style=1 if kind in ("service", "residential") else 2, join_style=1, quad_segs=3))
    hard = shapely.union_all(hard).buffer(0.25, join_style=2).buffer(-0.25, join_style=2).difference(houses.buffer(0.1)).intersection(area)
    soft = shapely.union_all(soft).difference(shapely.union(houses, hard)).intersection(area) if soft else shapely.Polygon()
    rows = bays([p for p in spaces if area.contains(p.centroid) and p.intersection(houses).area < 1], Photo(raw / "west", boxes.get("year", YEAR)), shapely.union(hard, soft))
    flat = lambda v: json.dumps(v, separators=(",", ":"))
    js = lambda name, items: f"export const {name} = [\n" + "".join(f"  {flat(i)},\n" for i in items) + "];\n"
    text = f"// Made by pipeline/far_osm_ground.py {place}, from OpenStreetMap (ODbL), how full the rows are from the city's aerial photo (CC0): don't edit, what is missing goes into {place}.js. Format: ../far.js\n"
    asphalt, gravel = list(pieces(hard)), list(pieces(soft))
    text += js("YARDS", asphalt) + js("ROWS", rows) + (js("GRAVEL", gravel) if gravel else "")
    text += js("FELLED", felled(types.SimpleNamespace(data=data), shapely.union(hard, soft)))
    path = PLACES.parent.parent / "src/yards/far" / f"{place}-ground.js"
    path.write_text(text)
    print(place, len(asphalt), "pieces of asphalt,", round(hard.area), "m2;", len(gravel), "of gravel;", len(rows), "rows,", sum(r[4] for r in rows), "of", len(spaces), "bays,", round(sum(r[4] * r[6] for r in rows) / max(1, sum(r[4] for r in rows))), "% full;", len(text) // 1000, "kB")


if __name__ == "__main__":
    if len(sys.argv) not in (4, 8):
        raise SystemExit(__doc__)
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), *sys.argv[3:])
