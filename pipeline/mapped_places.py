"""Whole places beyond the city's survey (Mölndal), built from the map alone: houses, garages and sheds, the doors to the street, the path to each, drives and hedges (T64).

A NEW PLACE:
 1. pipeline/mapped/<place>.json: {"boxes": [[x0, z0, x1, z1], ...], "looks": {...}, "seen": [...]}, m, x east and z south. Boxes of two places may touch, not overlap. South of z 5300 or so only: north of it the ground is drawn from the city's own grid as well. The ground ends at x 6368 and z 6752.
 2. python3 -I pipeline/mapped_places.py RAW_DIR public/data <place>    writes pipeline/far/<place>-houses.json and src/yards/far/<place>.js. RAW_DIR keeps what is downloaded.
 3. python3 -I pipeline/far_layers.py                                   puts the houses into public/data/far-houses.json; the build does it as well.
 4. Look at all of it, and write what is wrong into "seen": [x, z of the middle of a house, {what it is instead}], keys as in a row of the list below; {"gone": 1} for one that is not there.
    A street of one kind: "looks": [[x0, z0, x1, z1], {the same keys}], in order; what a later one says counts, and "seen" last. "small": {...} there is for garages and sheds, everything else for houses from HOME m2.

    One outline for two houses: "cut": [[x, z, x, z], ...], lines along which the outlines that they cross from side to side are cut; each part is then a house of its own.
    "squares": [[x, z], ...], houses of a town centre: slabs instead of grass round them, from wall to wall and out to the streets. A third number: it stands on a drum of that radius round the point, and the slabs go on under it.
    "numbers": 1, doors where the map has the numbers of the stairs, just inside the wall. "played": [[x, z], ...], playgrounds that another list has already, a point in each.

Outlines, streets, paths, levels and house numbers: Overture Maps and OpenStreetMap (ODbL). Nothing else is read: no free photo and no survey reaches here. So heights, roofs, colours, doors, paths, drives and hedges are guesses,
made by lot from the place of each house, so that it stays the same from run to run. The door faces the street of the house's number, or the nearest one; a garage its street; the path and the drive go there, clear of all houses.
A row: r, h, c, g, k, look, rs as in far_houses.py; `gables`, the roof in the words of gables.js; `doors`, x, z, ... in m; `way`, the gate of a garage, degrees from east over north.
"""
import gzip, json, math, pathlib, random, re, sys, urllib.request
import xml.etree.ElementTree as ElementTree

import numpy as np
import pandas as pd
import pyarrow.dataset as dataset
import pyarrow.fs
import pyarrow.parquet as parquet
import shapely
import shapely.ops

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
import measure_heights as heights
from build_city import M_PER_DEG_LAT, M_PER_DEG_LON, ORIGIN
from build_outskirts import STREETS, gardens
from extract_overture import RELEASE
from far_gardens import longer, outskirts
from far_layers import lists

LEAST, HOME, FLATS = 12, 60, 260            # m2: smaller outlines are left out; from HOME a house; from FLATS one with more than one home in it
KERB = 0.1                                  # m: how far a drive runs into the street as it is drawn
REACH, DRIVE, PATH = 45, 3.0, 1.3           # m: the longest path or drive; how wide each is
FAR, GATE, DOOR = 120, 5, 2.5               # m: how far off the street of a lonely house may be; what is free before a gate, and before a door
WIDE = {"living_street": "living_street", "residential": "residential", "service": "service", "unclassified": "unclassified", "tertiary": "tertiary"}  # streets with houses on them, and how wide they are drawn
CLAY, DARK, FELT = ["#9a5b45", "#8f5340", "#7c4a3c", "#a0624a"], ["#4d4c4d", "#5b524c", "#55565a"], ["#3f4143", "#4b4a48", "#5a5b5c"]
SLABS, LOOSE = ["#a5a199", "#b3aea4", "#98938b"], 0.35  # colours of slabs; so many drives are of gravel
WALKS, WALK, TRAIL = {"footway", "cycleway", "steps", "pedestrian"}, 2.2, 1.5  # paved where the map does not say otherwise, m wide; and all others, of gravel
BAY, DEEP = 2.6, 5.0                        # m: a car's place in a car park
ROW, THIN = 17, 7.6                         # m: a house this long and no wider than that is a row of garages
NUMBER = 6                                  # m from a house number to the wall with its door, at most
STAIRS = 19                                 # m of front to a door of a house with flats
STEP, FALL = 13.5, 0.5                      # m: a row of garages goes down a slope in pieces this long, if the ground falls by more than that
AROUND, GAP = 7, 18                         # m of slabs round the houses at a square, and how far apart they may be for it to be slabs from wall to wall
APRON = 6.5                                 # m of asphalt before its gates
YARD = 16                                   # m of tarmac round the halls of works
SLAB = 50                                   # m: and slabs
TILE = 150                                  # m: asphalt in pieces no larger
# What stands on the land of works and schools, and the flats of one street, by lot: a look, and how many storeys where the map does not say
WORKS, SCHOOLS, HOMES = ["mapHallBrick", "mapHallYellow", "mapHallSheet"], {"school": ("mapSchool", 2), "kindergarten": ("mapNursery", 1)}, ["stenFarFlats", "stenFarSlab", "stenFarEnda"]
HALL = 5.2                                  # m: walls of works
SAND, GRIT, TURF = "#a98a66", "#a08674", "#4d7a3c"  # playgrounds; pitches, and those of grass
GARAGES = ["mapGaragesRed", "mapGaragesGrey", "mapGaragesPale"]
YOUNG = ["stenFarEgna"] * 5 + ["stenFarRender"] * 3 + ["stenFarBrick"] * 2 + ["stenFarLate"] * 2


def fetch_map(path, west, south, east, north):
    """What OpenStreetMap has there: [{tags, points in m}], and the numbers of the doors, points."""
    if not path.exists():
        lon, lat = ORIGIN
        box = lon + west / M_PER_DEG_LON, lat + south / M_PER_DEG_LAT, lon + east / M_PER_DEG_LON, lat + north / M_PER_DEG_LAT
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(urllib.request.urlopen(urllib.request.Request("https://api.openstreetmap.org/api/0.6/map?bbox=" + ",".join(f"{v:.6f}" for v in box), headers={"User-Agent": "map-script"}), timeout=180).read())
    root = ElementTree.parse(path).getroot()
    nodes = {n.get("id"): ((float(n.get("lon")) - ORIGIN[0]) * M_PER_DEG_LON, (float(n.get("lat")) - ORIGIN[1]) * M_PER_DEG_LAT) for n in root.iter("node")}
    numbers = [nodes[n.get("id")] for n in root.iter("node") if any(t.get("k") == "addr:housenumber" for t in n.iter("tag"))]
    return [({t.get("k"): t.get("v") for t in way.iter("tag")}, [nodes[n.get("ref")] for n in way.iter("nd") if n.get("ref") in nodes]) for way in root.iter("way")], numbers


def fetch_houses(path, west, south, east, north):
    if not path.exists():
        lon, lat = ORIGIN
        field = lambda k: dataset.field("bbox", k)
        store = pyarrow.fs.S3FileSystem(anonymous=True, region="us-west-2")
        table = dataset.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme=buildings/type=building", filesystem=store, format="parquet").to_table(
            filter=(field("xmin") < lon + east / M_PER_DEG_LON) & (field("xmax") > lon + west / M_PER_DEG_LON) & (field("ymin") < lat + north / M_PER_DEG_LAT) & (field("ymax") > lat + south / M_PER_DEG_LAT),
            columns=["geometry", "class", "num_floors"])
        path.parent.mkdir(parents=True, exist_ok=True)
        parquet.write_table(table, path)
    rows = parquet.read_table(path).to_pylist()
    for row in rows:
        shape = shapely.transform(shapely.from_wkb(row["geometry"]), lambda p: (p - ORIGIN) * [M_PER_DEG_LON, M_PER_DEG_LAT])
        row["shape"] = shapely.make_valid(max(shapely.get_parts(shape), key=lambda p: p.area))
    return [row for row in rows if row["shape"].geom_type == "Polygon"]


def drawn_ground(path):
    """The ground as the game draws it out there, a function of x east and y north: triangles between heights 48 m apart, see ringTriangles() in src/core/edge-seam.js."""
    raw = gzip.decompress(path.read_bytes())
    at = raw.index(b"\n") + 1
    head = json.loads(raw[:at])
    cols, rows, cell = head["cols"], head["rows"], head["cell"]
    low, high = (np.frombuffer(raw, np.uint8, cols * rows, at + i * cols * rows).astype(int).reshape(rows, cols) for i in (0, 1))
    d = low | high << 8
    h = np.cumsum(np.cumsum(d >> 1 ^ -(d & 1), axis=0), axis=1) * head["scale"]

    def ground(x, y):
        u, v = (x - head["x0"]) / cell, (-y - head["z0"]) / cell
        c, r = min(int(u), cols - 2), min(int(v), rows - 2)  # past the last height the ground goes on as it was
        u, v = u - c, v - r
        a, b, d, e = h[r, c], h[r, c + 1], h[r + 1, c], h[r + 1, c + 1]
        return a + (b - a) * u + (d - a) * v if u + v < 1 else e + (d - e) * (1 - u) + (b - e) * (1 - v)

    return ground


def walls(shape):
    """[(middle, way out, length, one end, the other)] of an outline, anticlockwise."""
    ring, out = np.array(shapely.geometry.polygon.orient(shape).exterior.coords), []
    for a, b in zip(ring, ring[1:]):
        long = math.dist(a, b)
        if long > 0.1:
            out.append(((a + b) / 2, np.array([b[1] - a[1], a[0] - b[0]]) / long, long, a, b))
    return out


def strip(line, wide):
    return shapely.LineString(line).buffer(wide / 2, cap_style="flat", join_style="mitre")


class Place:
    def __init__(self, raw, data, name):
        self.name, self.asked = name, json.loads((HERE / f"mapped/{name}.json").read_text())
        if unknown := self.asked.keys() - {"boxes", "looks", "seen", "about", "streets", "cut", "numbers", "played", "squares"}:
            raise SystemExit(f"{name}.json: nobody reads {', '.join(sorted(unknown))}")
        self.area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in self.asked["boxes"]])
        around = [round(v) for v in self.area.buffer(150).bounds]
        self.ways, self.numbers = fetch_map(raw / f"mapped/{name}.osm", *around)
        self.found = fetch_houses(raw / f"mapped/{name}.parquet", *around)
        for x0, z0, x1, z1 in self.asked.get("cut", []):
            line = shapely.LineString([(x0, -z0), (x1, -z1)])
            crossed = [row for row in self.found if len(shapely.get_parts(shapely.ops.split(row["shape"], line))) > 1]
            if not crossed:
                raise SystemExit(f"{name}.json: no house for the cut {x0}, {z0}")
            self.found = [row for row in self.found if row not in crossed] + [{**row, "shape": part} for row in crossed for part in shapely.get_parts(shapely.ops.split(row["shape"], line))]
        self.ground, (self.lines, self.green) = drawn_ground(data / "outskirts.bin"), outskirts(data / "outskirts.bin")
        self.data, self.path = data, HERE / f"far/{name}-houses.json"
        streets = [(t["highway"], t.get("name"), shapely.LineString(p)) for t, p in self.ways if t.get("highway") in WIDE and len(p) > 1 and t.get("service") != "parking_aisle"]
        self.streets = [(kind, name, line, STREETS[WIDE[kind]] / 2) for kind, name, line in streets]
        self.walks = [(t["highway"] in WALKS and t.get("surface") not in ("gravel", "fine_gravel", "ground", "dirt", "unpaved", "compacted"), shapely.LineString(p)) for t, p in self.ways
                      if t.get("highway") in WALKS | {"path", "track"} and len(p) > 1 and t.get("footway") != "crossing"]
        self.parks = [shapely.make_valid(shapely.Polygon(p)) for t, p in self.ways if t.get("amenity") == "parking" and len(p) > 3]
        self.aisles = [shapely.LineString(p) for t, p in self.ways if t.get("service") == "parking_aisle" and len(p) > 1]
        outlines = lambda *wanted: [(t, shapely.make_valid(shapely.Polygon(p))) for t, p in self.ways if len(p) > 3 and any(t.get(k) in v for k, v in wanted)]
        self.works, self.schools = [p for _, p in outlines(("landuse", ("industrial", "commercial")), ("amenity", ("recycling",)))], outlines(("amenity", ("school", "kindergarten")))
        self.water = shapely.union_all([p for _, p in outlines(("natural", ("water",)))] + [shapely.LineString(p).buffer(4) for t, p in self.ways if t.get("waterway") in ("river", "stream") and len(p) > 1])
        self.woods = shapely.union_all([p for _, p in outlines(("landuse", ("forest",)), ("natural", ("wood", "scrub")))])
        self.play, self.pitches = [p for _, p in outlines(("leisure", ("playground",)))], outlines(("leisure", ("pitch",)))
        there = shapely.MultiPoint([(p[0] / 10, p[1] / 10) for p in json.loads((data / "pitches.json").read_text())["pitches"]])  # drawn by features/pitches.js, with lines and goals
        self.pitched = [p for _, p in self.pitches if p.intersects(there)]
        self.pitches = [(t, p) for t, p in self.pitches if not p.intersects(there)]
        self.addresses = [(t["addr:street"], shapely.Polygon(p).centroid, t.get("building:levels"), t.get("roof:levels")) for t, p in self.ways if "addr:street" in t and len(p) > 3]

    @staticmethod
    def size(shape):
        """How long and how wide."""
        box = np.array(shape.minimum_rotated_rectangle.exterior.coords)
        return sorted((math.dist(box[0], box[1]), math.dist(box[1], box[2])), reverse=True)

    def houses(self):
        """Every outline once, the largest first, without those that other lists or the city have."""
        others = [np.array(r).reshape(-1, 2) / 10 for r in ([b["r"][0] for b in json.loads((self.data / "buildings.json").read_text())["buildings"]]
                  + [b["r"][0] if isinstance(b["r"][0], list) else b["r"] for f in lists() if f != self.path and f.exists() for b in json.loads(f.read_text())])]
        self.beyond = [shapely.make_valid(shapely.Polygon(o)) for o in others if self.area.distance(shapely.Point(o[0])) < 60]
        taken = self.taken = shapely.union_all(self.beyond)
        out, left = [], [(x, z, more) for x, z, more in self.asked.get("seen", [])]
        for row in sorted(self.found, key=lambda row: -row["shape"].area):
            shape = row["shape"].simplify(0.15)
            if shape.area < LEAST or not self.area.contains(shape.centroid) or shape.intersection(taken).area > 0.2 * shape.area:
                continue
            middle = shape.centroid
            hand = next((s for s in left if math.dist(s[:2], (middle.x, -middle.y)) < 4), None)
            if hand:
                left.remove(hand)
            shape = shapely.difference(shape, taken.buffer(0.02, join_style="mitre")) if (shape.intersection(taken).area > 0.3 if self.asked.get("cut") else shape.intersects(taken)) else shape  # the halves of a cut house keep their wall
            if self.asked.get("cut"):
                shape = max(shapely.get_parts(shapely.set_precision(shape, 0.1)), key=lambda p: p.area)  # as the list rounds it, and still a proper outline
            taken = shapely.union(taken, shape)
            if not (hand and hand[2].get("gone")):
                out.append((shape, row, hand[2] if hand else {}))
        if left:
            print("seen, but not found:", *left)
        return out

    def stairs(self, shape, sides, blocked):
        """The doors by the house numbers in an outline, if the place asks for them: [(wall, place on it)], each once, clear of the corners and not against the next house."""
        out = []
        for spot in self.numbers if self.asked.get("numbers") else []:
            if shape.distance(shapely.Point(spot)) > 1.5:
                continue
            best = min((w for w in sides if w[2] > 2.4 and not blocked.intersects(shapely.Point(w[0] + w[1] * 0.5))), key=lambda w: shapely.LineString(w[3:]).distance(shapely.Point(spot)), default=None)
            if best is None or shapely.LineString(best[3:]).distance(shapely.Point(spot)) > NUMBER:
                continue
            along = min(max(float(np.dot(np.array(spot) - best[3], best[4] - best[3])) / best[2] ** 2, 1.2 / best[2]), 1 - 1.2 / best[2])
            door = best[3] + (best[4] - best[3]) * along
            if all(math.dist(door, other) > 2.5 for _, other in out):
                out.append((best, door))
        return out

    def street(self, shape, name=None, foot=False, reach=REACH):
        """The nearest street, its middle and half its width: the one of that name, if it runs past; with `foot` a path will do."""
        best = None
        for kind, called, line, half in self.streets + [("path", None, line, (WALK if paved else TRAIL) / 2) for paved, line in self.walks if foot]:
            far = line.distance(shape) - half
            count = far + (12 if kind == "tertiary" else 0) - (40 if name and called == name else 0)
            if far < reach and (best is None or count < best[0]):
                best = count, line, half
        return best and best[1:]

    def laid(self, start, out, line, half, wide, blocked):
        """A way from a wall, whose way out is `out`, to the street: straight on, else after a bend; or None. Its line and its outline."""
        start = np.array(start)
        for first in (REACH, 1.5, 3, 5, 8, 12):
            bend = start + out * first
            if first == REACH:
                hit = shapely.LineString([start, bend]).intersection(line.buffer(half - KERB))
                if hit.is_empty:
                    continue
                points = [start, np.array(shapely.ops.nearest_points(shapely.Point(start), hit)[1].coords[0])]
            else:
                foot = np.array(shapely.ops.nearest_points(shapely.Point(bend), line)[1].coords[0])
                long = math.dist(foot, bend)
                if long < half:
                    continue
                points = [start, bend, foot + (bend - foot) / long * (half - KERB)]
            path = shapely.LineString(points)
            if path.length > REACH:
                continue
            free = strip([points[0] + out * 0.4, *points[1:]], wide + 0.4)
            if not free.intersects(blocked):
                return path, strip(points, wide)
        return None


def steps(place, shape):
    """A row of garages on a slope, in pieces."""
    box = np.array(shape.minimum_rotated_rectangle.exterior.coords)
    a, b = box[1] - box[0], box[2] - box[1]
    if np.hypot(*a) < np.hypot(*b):
        box, a, b = box[1:], b, box[0] - box[1]
    many = round(np.hypot(*a) / STEP)
    ground = [place.ground(*p) for p in box[:4]]
    if many < 2 or max(ground) - min(ground) < FALL:
        return [shape]
    cuts = [shapely.Polygon([box[0] + a * i / many, box[0] + a * (i + 1) / many, box[0] + a * (i + 1) / many + b, box[0] + a * i / many + b]).buffer(0.01) for i in range(many)]
    parts = [p for cut in cuts for p in shapely.get_parts(shape.intersection(cut)) if p.geom_type == "Polygon" and p.area > LEAST]
    return parts or [shape]


def lay_out(place):
    """The rows of the list, and the drives and the paths."""
    rows, drives, paths, homes = [], [], [], []
    houses = []
    for shape, row, hand in place.houses():
        long, wide = place.size(shape)
        garages = "c" not in hand and (row["class"] == "garages" or long > ROW and wide < THIN) or hand.get("c") == "garages"
        houses += [(part, {**row, "class": "garages", "row": f"{shape.centroid.x:.0f}"}, hand) for part in steps(place, shape)] if garages else [(shape, row, hand)]
    shapes = [shape for shape, _, _ in houses] + place.beyond
    solid, blocked = shapely.STRtree(shapes), shapely.union_all(shapes)
    shapely.prepare(blocked)
    for n, (shape, row, hand) in enumerate(houses):
        middle, area = shape.centroid, shape.area
        lot = random.Random(f"{middle.x:.0f} {middle.y:.0f}")
        address = next(((s, levels, attic) for s, p, levels, attic in place.addresses if p.distance(middle) < 2), (None, None, None))
        said = {}
        for (x0, z0, x1, z1), more in place.asked.get("looks", []):
            if x0 <= middle.x < x1 and z0 <= -middle.y < z1:
                said.update(more)
        hut = row["class"] in ("garage", "garages", "shed", "outbuilding", "shelter", "greenhouse")
        small = area < (FLATS if hut else HOME) and not address[0] and row["class"] not in ("detached", "house", "terrace", "apartments")
        said = {**(said.get("small", {}) if small else {k: v for k, v in said.items() if k != "small"}), **hand}
        long, wide = place.size(shape)
        row_of = row["class"] == "garages" and said.get("c", "garages") == "garages"
        works = area >= HOME and any(p.contains(middle) for p in place.works)
        school = next((t["amenity"] for t, p in place.schools if area >= HOME and p.contains(middle)), "kindergarten" if row["class"] == "kindergarten" else None)
        flats = not small and not row_of and said.get("c") != "detached" and not works and not school and (area >= FLATS and row["class"] not in ("detached", "house") or row["class"] in ("apartments", "terrace") or said.get("c") in ("apartments", "terrace"))
        near = place.street(shape, address[0], flats) or place.street(shape, address[0], True, FAR)
        targets = [t for t in (near, place.street(shape, None, True)) if t]  # where no way leads to the street, one to a footpath may
        others = [shapes[k] for k in solid.query(shape, predicate="dwithin", distance=GATE + 1) if k != n]
        open_to = lambda p, out, room: not any(o.intersects(shapely.LineString([p + out * 0.1, p + out * room])) for o in others)
        ring = np.round(np.array(shapely.geometry.polygon.orient(shape).exterior.coords)[:-1] * 10).astype(int)
        corners = [place.ground(*p) for p in ring / 10]
        low, high = min(corners), max(corners)
        b = {"r": ring.reshape(-1).tolist(), "g": 1}
        sides = [w for w in walls(shape) if w[2] > min(2.4, max(q[2] for q in walls(shape)) - 0.1)]
        toward = lambda w, p: float(np.dot(w[1], p - w[0]) / (math.dist(p, w[0]) + 1e-9))
        foot = np.array(shapely.ops.nearest_points(middle, near[0])[1].coords[0]) if near else None
        if row_of:
            alike = random.Random(row["row"])
            b.update(h=25, c="garages", k=alike.choice(FELT), look=alike.choice(GARAGES), rs="flat")
        elif works:
            flat = area > 1500 or lot.random() < 0.4
            b.update(h=round(HALL * 10) + lot.choice((-8, 0, 0, 12)), c="industrial", k=lot.choice(FELT), look=lot.choice(WORKS), rs="flat" if flat else "gabled")
        elif school:
            look, levels = SCHOOLS[school]
            b.update(h=round((int(address[1] or row["num_floors"] or levels) * 3.3 + 0.4) * 10), c="kindergarten" if school == "kindergarten" else "school", k=lot.choice(CLAY + DARK), look=look, rs="flat" if area > 900 else "gabled")
        elif small:
            garage = row["class"] in ("garage", "garages") or row["class"] not in ("shed", "outbuilding", "shelter", "greenhouse") and area >= 15 and near is not None and near[0].distance(shape) - near[1] < 25
            beside = any(k != n and shapes[k].area > HOME for k in solid.query(shape, predicate="dwithin", distance=0.3))
            b.update(h=lot.choice((24, 25, 26)) if garage else lot.choice((22, 23, 24)), c="garage" if garage else "annexe" if beside else "shed", k=lot.choice(FELT + CLAY[:2]), look="stenFarGarage" if garage else "stenFarShed", rs="flat" if lot.random() < 0.55 else "gabled")
        else:
            levels, attic = int(address[1] or row["num_floors"] or (2 if flats else lot.choice((1, 1, 1, 2, 2)))), int(address[2]) if address[2] else int(not flats and lot.random() < 0.35)
            b.update(h=round((levels * 2.75 + 0.45 + (0.7 if attic and levels == 1 else 0)) * 10), c="apartments" if flats else "detached", k=lot.choice(CLAY * 2 + DARK) if not flats else lot.choice(DARK), look=random.Random(address[0] or f"{middle.x // 150} {middle.y // 150}").choice(HOMES) if flats else "stenFarEgna" if attic else lot.choice(YOUNG), rs="gabled")
            bent = area < 0.87 * long * wide
            b["gables"] = said.get("gables", ("W Hip" if lot.random() < 0.12 else "W") if bent else "Hip" if lot.random() < 0.1 else "V" if long < 1.15 * wide and lot.random() < 0.5 else "")
            b["attic"] = 1
        b.update({k: v for k, v in said.items() if k not in ("street", "nodoor", "nodrive", "gone")})
        if b["rs"] != "gabled":
            b.pop("gables", None), b.pop("attic", None)
        # An uphill wall would drown where the ground falls by more than the walls stand up from it: then it is higher
        plain = small or row_of  # garages and sheds: the game raises them by a rule of their own, `low` in extrude.js
        lifted = lambda h: (high - low) * 0.6 if plain else heights.lift(low, high, h / 10, area)
        while low + lifted(b["h"]) + b["h"] / 10 < high + (1.9 if small else 2.2 if row_of else 2.5):
            b["h"] += 1
        if near is not None and sides:
            facing = sorted(sides, key=lambda w: -toward(w, foot) * 6 + near[0].distance(shapely.Point(w[0])) * 0.25 - min(w[2], 8) * 0.12 + (0 if open_to(w[0], w[1], GATE) else 20))
            if b["c"] == "garages":
                gate = max(facing, key=lambda w: w[2] * (0.6 + toward(w, foot)) * (1 if open_to(w[0], w[1], GATE) else 0.3))
                b["way"] = round(math.degrees(math.atan2(gate[1][1], gate[1][0]))) % 360
                room = near[0].distance(shapely.Point(gate[0])) - near[1]
                drives.append((shapely.Polygon([gate[3], gate[4], gate[4] + gate[1] * min(room + 1, APRON), gate[3] + gate[1] * min(room + 1, APRON)]), 1))
                if room > APRON and (laid := place.laid(gate[0], gate[1], *near, 4, blocked)):
                    drives.append((laid[1], 1))
            elif b["c"] == "garage" and not said.get("nodrive"):
                first = facing[0] if area > 32 or len(facing) < 2 else min((w for w in facing if toward(w, foot) > 0.3 and open_to(w[0], w[1], GATE)), key=lambda w: w[2] + 4 * (1 - toward(w, foot)), default=facing[0])
                ways = [(w, laid) for w in [first, *(w for w in facing if w is not first and open_to(w[0], w[1], GATE))] for room in (max(2.4, min(5.6, w[2] - 0.4)), 2.4) for t in targets[:1] if (laid := place.laid(w[0], w[1], *t, room, blocked))]
                gate, laid = ways[0] if ways else (first, None)
                b["way"] = round(math.degrees(math.atan2(gate[1][1], gate[1][0]))) % 360
                if laid:
                    drives.append((laid[1], lot.random()))
            elif not small and not said.get("nodoor") and (numbered := place.stairs(shape, sides, blocked)) and (flats or works or school or len(numbered) > 1):
                front = numbered[0]
                b["doors"] = [round(float(v), 1) for _, door in numbered for v in (door[0], -door[1])]
                for wall, door in numbered:
                    way = place.street(shapely.Point(door), foot=True)
                    if way and (laid := place.laid(door, wall[1], *way, PATH + 0.4, blocked)):
                        paths.append((laid[1], 1 - lot.random() * (1 - LOOSE)))
            elif (flats or works or school) and not said.get("nodoor"):
                front = max(sides, key=lambda w: w[2] * (0.35 + max(0, toward(w, foot))) * (1 if open_to(w[0], w[1], DOOR) else 0.3))
                many = max(1, round(front[2] / STAIRS))
                doors = [front[3] + (front[4] - front[3]) * (i + 0.5) / many for i in range(many)]
                led = [(d, laid) for d in doors if (laid := next(filter(None, (place.laid(d, front[1], *t, PATH + 0.4, blocked) for t in targets)), None))]
                paths += [(laid[1], 1 - lot.random() * (1 - LOOSE)) for _, laid in led]
                b["doors"] = [round(float(v), 1) for d in ([d for d, _ in led] or [doors[many // 2]]) for v in (d[0], -d[1])]
            elif not small and not said.get("nodoor"):
                spots = [(w, w[3] + (w[4] - w[3]) * lot.uniform(0.3, 0.7)) for w in facing]
                spots = [(w, door) for w, door in spots if open_to(door, w[1], DOOR)] or spots
                ways = ((w, door, laid) for t in targets for w, door in spots if (laid := place.laid(door, w[1], *t, PATH, blocked)))
                found = next(ways, None)
                front = found[:2] if found else spots[0]
                if found:
                    paths.append((found[2][1], lot.random()))
                b["doors"] = [round(float(v), 1) for v in (front[1][0], -front[1][1])]
                back = min(sides, key=lambda w: float(np.dot(w[1], front[0][1])) - min(w[2], 6) * 0.02 + (0 if open_to(w[0], w[1], DOOR) else 0.6))
                spot = back[3] + (back[4] - back[3]) * lot.uniform(0.35, 0.65)
                if float(np.dot(back[1], front[0][1])) < -0.7 and open_to(spot, back[1], DOOR):
                    b["doors"] += [round(float(spot[0]), 1), round(float(-spot[1]), 1)]
        if b["c"] == "detached":
            homes.append((shape, near, lot, front if b.get("doors") else None, said))
        rows.append(b)
    garages = [shape for (shape, _, _), b in zip(houses, rows) if b["c"] == "garage"]
    for shape, near, lot, front, said in homes:  # a home without a garage has a drive beside it, if there is room
        if near is None or front is None or said.get("nodrive") or any(g.distance(shape) < 14 for g in garages):
            continue
        (middle, out, long, a, c), _ = front
        for end, side in sorted((((a, -1)), ((c, 1))), key=lambda _: lot.random()):
            along = (c - a) / long * side
            start = end + along * (DRIVE / 2 + 0.5) - out * 4.5
            if strip([start, start + out * 5], DRIVE).intersects(blocked):
                continue
            laid = place.laid(start, out, *near, DRIVE, blocked)
            if laid:
                drives.append((laid[1], lot.random()))
                break
    return rows, drives, paths


def hedges(place, rows, free):
    table = pd.DataFrame({"geometry": [shapely.Polygon(np.array(b["r"]).reshape(-1, 2) / 10) for b in rows], "class": [b["c"] for b in rows]})
    x0, y0, x1, y1 = place.area.bounds
    ways = [(k, bridge, longer(line)) for k, bridge, line in place.lines if k < list(STREETS).index("hedge") and line.intersects(place.area)]
    ways += [(list(STREETS).index(WIDE[kind]), False, line) for kind, _, line, _ in place.streets if line.intersects(place.area)]  # gardens end at the small streets too
    found, _, _ = gardens(table, pd.DataFrame({"geometry": [place.area], "class": ["residential"]}), place.green(x0, -y1, x1, -y0), ways, place.area)
    free = shapely.union(free, place.green(x0, -y1, x1, -y0).boundary.buffer(1.5))  # the wood is kept in squares: no hedge follows their edges
    kept = []
    for line in sorted((p for h in found for p in shapely.get_parts(h.difference(free))), key=lambda p: -p.length):
        for part in shapely.get_parts(line.difference(shapely.union_all([k.buffer(0.9) for k in kept if k.distance(line) < 1]))):  # two gardens share one hedge
            if part.length > 2.5:
                kept.append(part)
    return kept


def squares(place, solid):
    """The land round the houses of a town centre, and between them."""
    of = [p for p in [*shapely.get_parts(solid), *shapely.get_parts(place.taken)] if any(p.distance(shapely.Point(x, -z)) < 1 for x, z, *_ in place.asked.get("squares", []))]
    return shapely.union_all(of).buffer(AROUND + GAP, join_style="mitre").buffer(-GAP, join_style="mitre").intersection(place.area)


def whole(shape):
    """Its parts, cut up so that none has a hole."""
    for p in shapely.get_parts(shape):
        if p.geom_type == "Polygon" and p.interiors:
            x, (_, y0, _, y1) = shapely.Polygon(p.interiors[0]).centroid.x, p.bounds
            yield from whole(shapely.ops.split(p, shapely.LineString([(x, y0 - 1), (x, y1 + 1)])))
        elif p.geom_type == "Polygon" and p.area > 1.5:
            yield p


def asphalt(place, drives, solid, square):
    """The drives of asphalt, the car parks, the paved walks and, if `streets` asks for them, the small streets, without what the game draws already: outlines with holes. And the walks of gravel, and the rows of bays."""
    drawn = shapely.union_all([line.buffer(list(STREETS.values())[k] / 2 - 0.3, cap_style="flat") for k, _, line in place.lines if k < list(STREETS).index("path") and line.intersects(place.area)])
    near = shapely.union_all([shape for shape in shapely.get_parts(solid)]).buffer(REACH).buffer(60).buffer(-60)
    paved, loose = [], []
    for park in place.parks:
        paved.append(park)
    wild = shapely.union(place.woods, place.water).buffer(1)
    for land in place.works:  # tarmac round the halls, not down to the river or into the wood
        halls = shapely.union_all([p for p in shapely.get_parts(solid) if land.intersects(p.centroid)])
        paved.append(land.intersection(halls.buffer(YARD + 6).buffer(-6)).difference(wild))
    for good, line in place.walks:
        (paved if good else loose).append(line.intersection(near).difference(square).buffer((WALK if good else TRAIL) / 2, cap_style="flat"))
    if place.asked.get("streets"):
        paved += [line.buffer(half, cap_style="round") for kind, _, line, half in place.streets] + [line.buffer(2.6, cap_style="flat") for line in place.aisles]
    clean = lambda shape: shape.difference(shapely.union(drawn, solid.buffer(0.05))).simplify(0.1).buffer(-0.15, join_style="mitre").buffer(0.15, join_style="mitre")
    tar = clean(shapely.union(shapely.union_all(paved).intersection(place.area), shapely.union_all(drives)))  # a drive may run on into the next place, to its street
    x0, y0, x1, y1 = place.area.buffer(REACH).bounds
    tiles = [shapely.box(x, y, x + TILE, y + TILE) for x in np.arange(x0, x1, TILE) for y in np.arange(y0, y1, TILE)]
    parts = lambda shape: [p for t in tiles for p in shapely.get_parts(shape.intersection(t)) if p.geom_type == "Polygon" and p.area > 1.5]
    return tar, parts(tar), parts(clean(shapely.union_all(loose).intersection(place.area)).difference(tar))


def neighbours(place):
    """What the places round this one pave: their own files, so of two new places the first one is to be made twice."""
    found = []
    for file in (HERE.parent / "src/yards/far").glob("*.js"):
        if file.stem != place.path.stem.removesuffix("-houses") and (HERE / f"mapped/{file.stem}.json").exists():
            for name, rows in re.findall(r"export const (YARDS|GRAVEL|PAVED) = \[\n(.*?)\];\n", file.read_text(), re.S):
                for row in json.loads(f"[{rows.strip().rstrip(',')}]"):
                    whole, *holes = [[(x, -y) for x, y in ring] for ring in (row[1:] if name == "PAVED" else row)]
                    shape = shapely.make_valid(shapely.Polygon(whole, holes))
                    if shape.distance(place.area) < REACH:
                        found.append(shape)
    return shapely.union_all(found)


def grounds(place, solid, laid, lone):
    """Playgrounds and pitches, those of the map and one at each preschool: [colour, outline], and what one plays on, [what, x, z, ...] as in far-yards-plan.js."""
    courts, things = [], []
    spots = [p for p in place.play if not any(p.contains(shapely.Point(x, -z)) for x, z in place.asked.get("played", []))]
    taken = shapely.union_all([solid.buffer(3), laid.buffer(1), *[line.buffer(half + 1.5) for _, _, line, half in place.streets], *place.parks])
    schools = place.schools + [({"amenity": "kindergarten"}, p.buffer(24)) for p in lone]  # a preschool of which the map has the house alone
    for t, yard in schools:
        free = yard.difference(taken).buffer(-2)
        if t["amenity"] == "kindergarten" and not any(p.intersects(yard) for p in place.play) and free.area > 80:
            free = max(shapely.get_parts(free), key=lambda p: p.area)
            spots.append(shapely.maximum_inscribed_circle(free).interpolate(0).buffer(min(6, shapely.maximum_inscribed_circle(free).length), 3))
    known = shapely.MultiPoint([(p[0] / 10, p[1] / 10) for p in json.loads((place.data / "pitches.json").read_text())["pitches"]])  # those have their lines and goals from pitches.js
    for t, pitch in place.pitches:
        if place.area.contains(pitch.centroid) and not pitch.intersects(known):
            courts.append((TURF if t.get("surface") in ("grass", "artificial_turf") else GRIT, pitch))
    for i, spot in enumerate(p for p in spots if place.area.contains(p.centroid)):
        if spot.area > 700:  # a park around it, not all of it sand
            clear = shapely.maximum_inscribed_circle(max(shapely.get_parts(spot.difference(taken)), key=lambda p: p.area))
            spot = clear.interpolate(0).buffer(min(9, clear.length), 4)
        courts.append((SAND, spot))
        free = shapely.maximum_inscribed_circle(spot.difference(solid.buffer(1)))
        (x, y), room = free.coords[0], free.length
        box = np.array(spot.minimum_rotated_rectangle.exterior.coords)
        along = max(box[1] - box[0], box[2] - box[1], key=lambda v: np.hypot(*v))
        two = [("tower", (x, y) - along / np.hypot(*along) * 2.5), ("swings", (x, y) + along / np.hypot(*along) * 3)]
        fits = all(spot.buffer(-1.5).contains(shapely.Point(q)) and solid.distance(shapely.Point(q)) > 1.5 for _, q in two)
        for what, (u, v) in two if fits else [("rocker", (x, y))] if room > 1.5 else []:
            things.append([what, round(float(u), 1), round(float(-v), 1), 0.4, 0.5, i % 4])
    return [(c, p) for c, shape in courts for p in shapely.get_parts(shape.difference(solid).difference(laid)) if p.geom_type == "Polygon" and p.area > 4], things


def felled(place, paved):
    """The trees of far-trees.bin that stand on what is paved here, x and z. Written by far_trees.py: how is told there."""
    raw = gzip.decompress((place.data / "far-trees.bin").read_bytes())
    many, numbers, value, shift = int.from_bytes(raw[:4], "little"), [], 0, 0
    for byte in raw[4:]:
        value |= (byte & 127) << shift
        shift += 7
        if byte < 128:
            numbers.append(value)
            value = shift = 0
    x, z = (np.cumsum([v >> 1 ^ -(v & 1) for v in numbers[i * many:(i + 1) * many]]) / 2 for i in (0, 1))
    shapely.prepare(paved)
    return [[float(a), float(b)] for a, b in zip(x, z) if paved.contains(shapely.Point(a, -b))]


def bays(place, solid):
    """Rows of cars for far-yards.js, [x, z of the first bay, x, z of the last, how many, which way they stand, how full]: one along a car park, or one on either side of its aisle."""
    out, taken, ways = [], [], shapely.union_all([line.buffer(half) for _, _, line, half in place.streets] + [line.buffer(2.2) for line in place.aisles])
    for park in place.parks:
        if not place.area.contains(park.centroid):
            continue
        box = np.array(park.minimum_rotated_rectangle.exterior.coords)[:4]
        a, b = box[1] - box[0], box[2] - box[1]
        if np.hypot(*a) < np.hypot(*b):
            box, a, b = np.roll(box, -1, axis=0), b, box[0] - box[1]
            a, b = box[1] - box[0], box[2] - box[1]
        long, deep = np.hypot(*a), np.hypot(*b)
        a, b = a / long, b / deep
        lines = [deep / 2] if deep < 2 * DEEP + 3 else [DEEP / 2 + 0.2, deep - DEEP / 2 - 0.2] if deep < 27 else [DEEP / 2 + 0.2, DEEP * 2.5 + 6, DEEP * 3.5 + 6, *([deep - DEEP / 2 - 0.2] if deep > 33 else [])]
        for off in lines:
            spots = [box[0] + a * ((i + 0.5) * BAY + (long % BAY) / 2) + b * off for i in range(int(long // BAY))]
            good = [park.buffer(0.3).contains(place_ := shapely.Polygon([p + a * i * 1.2 + b * j * DEEP / 2 for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))])) and place.area.contains(place_) and not place_.intersects(solid) and place_.intersection(ways).area < 1.5 and all(np.hypot(*(p - q)) > BAY - 0.1 for q in taken) for p in spots]
            taken += [p for p, fine in zip(spots, good) if fine]  # two car parks on the map may share a corner, or be the same one
            start = None
            for i, fine in enumerate([*good, False]):
                if fine and start is None:
                    start = i
                elif not fine and start is not None:
                    if i - start > 1:
                        p, q = spots[start], spots[i - 1]
                        out.append([round(float(v), 1) for v in (p[0], -p[1], q[0], -q[1])] + [i - start, round(math.degrees(math.atan2(b[1], b[0])), 1), random.Random(f"{p[0]:.0f}").choice((45, 55, 65))])
                    start = None
    return out


def main(raw, data, name):
    place = Place(raw, data, name)
    rows, drives, paths = lay_out(place)
    drives = [(shape, lot) for shape, lot in drives if shape.area > 1.5]  # not where the gate stands in the street
    outline = lambda b: shapely.Polygon(np.array(b["r"]).reshape(-1, 2) / 10)
    homes = shapely.union_all([outline(b) for b in rows])
    solid, square = shapely.union_all([homes, *place.beyond]), squares(place, homes)
    tar, yards, trails = asphalt(place, [shape for shape, lot in drives if lot >= LOOSE], solid, square)
    gravel = [shape.difference(tar) for shape, lot in drives if lot < LOOSE]
    laid = shapely.union_all([tar, *gravel, *trails])
    gravel += trails
    drums = [shapely.Point(x, -z).buffer(r[0]) for x, z, *r in place.asked.get("squares", []) if r]
    models = shapely.union_all([p for p in shapely.get_parts(place.taken) if not any(p.contains(d.centroid) for d in drums)] + drums)
    slabs = [("#a5a199", p) for x in np.arange(square.bounds[0], square.bounds[2], SLAB) for y in np.arange(square.bounds[1], square.bounds[3], SLAB)
             for p in whole(square.intersection(shapely.box(x, y, x + SLAB, y + SLAB)).difference(shapely.union_all([laid, homes.buffer(-0.3), models.buffer(-0.3), *[line.buffer(half) for _, _, line, half in place.streets]])))] if not square.is_empty else []
    laid = shapely.union(laid, square)
    beside = neighbours(place)
    for shape, lot in paths:
        rest = max(shapely.get_parts(shape.difference(laid).difference(beside)), key=lambda q: q.area, default=None)
        if rest is None or rest.area < 0.8:
            continue
        laid = shapely.union(laid, rest)
        if lot < LOOSE:
            gravel.append(rest)
        else:
            slabs.append((SLABS[int(lot * 97) % len(SLABS)], rest))
    gravel = [p for shape in gravel for p in shapely.get_parts(shape) if p.geom_type == "Polygon" and p.area > 0.8]
    rows.sort(key=lambda b: (min(b["r"][1::2]) // -400, min(b["r"][::2])))
    place.path.parent.mkdir(exist_ok=True)
    place.path.write_text("[\n" + ",\n".join(json.dumps(b, separators=(",", ":")) for b in rows) + "\n]\n")
    short = lambda points: "[" + ",".join(f"[{x:.1f},{-y:.1f}]".replace(".0,", ",").replace(".0]", "]") for x, y in points) + "]"
    rings = lambda p: "[" + ",".join(short(r.coords[:-1]) for r in (p.exterior, *p.interiors)) + "]"
    courts, play = grounds(place, solid, laid, [p for p in (outline(b) for b in rows if b["c"] == "kindergarten") if not any(yard.contains(p.centroid) for _, yard in place.schools)])
    lines, cars = hedges(place, rows, shapely.union_all([laid, beside, *[p for _, p in courts], *place.pitched]).buffer(0.7)), bays(place, solid)
    fallen = felled(place, shapely.union_all([tar, *gravel, *[p for _, p in slabs]]).buffer(0.4))
    many = lambda items: "".join(f"  {item},\n" for item in items)
    (HERE.parent / f"src/yards/far/{name}.js").write_text(
        f"// Drives, paths to the doors, car parks{', small streets' if place.asked.get('streets') else ''} and hedges, {place.asked.get('about', name)}: car parks, walks and streets as in OpenStreetMap, the rest made up between them and the houses.\n"
        f"// Written by pipeline/mapped_places.py from pipeline/mapped/{name}.json, not by hand. Which lists there are: src/yards/far.js.\n"
        f"export const BUILT = {json.dumps(place.asked['boxes'])};\nexport const HEDGED = BUILT;\n"
        f"export const YARDS = [\n{many(map(rings, yards))}];\nexport const GRAVEL = [\n{many(map(rings, gravel))}];\n"
        f"export const PAVED = [\n{many(f'["{c}",{short(p.exterior.coords[:-1])}]' for c, p in slabs)}];\n"
        f"export const COURTS = [\n{many(f'["{c}",{short(p.exterior.coords[:-1])}]' for c, p in courts)}];\nexport const PLAY = [\n{many(json.dumps(t) for t in play)}];\n"
        f"export const ROWS = [\n{many(json.dumps(row) for row in cars)}];\nexport const HEDGES = [\n{many(short(h.coords) for h in lines)}];\nexport const FELLED = {json.dumps(fallen)};\n", encoding="utf-8")
    count = {c: sum(b["c"] == c for b in rows) for c in sorted({b["c"] for b in rows})}
    print(f"{name}: {len(rows)} houses {count}, {len(drives)} drives, {len(slabs)} paths of slabs for {sum('doors' in b for b in rows)} doors, {len(lines)} hedges, {sum(row[4] for row in cars)} bays")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3])
