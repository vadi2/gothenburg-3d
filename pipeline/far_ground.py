"""The ground between the houses of a place beyond the old edge: lanes, car parks, drives, patios, traced by machine (T74).

Usage: python3 -I pipeline/far_ground.py RAW_DIR DATA_DIR PLACE     after western_villas.py and far_houses.py for that place; writes src/yards/far/PLACE-ground.js
Sources, both by Göteborgs Stad, CC0: kerbs, fences, walls and hedges of its base map (Baskarta SHP), and the aerial photo of 2025 that western_villas.py keeps in RAW_DIR/west.

Kerbs, fences and the walls of the houses divide the ground into faces. The photo says of each whether it is paved: grey, not green or brown. Out of a paved one come the lawns that no kerb divides from it, spots of LAWN m2 or more.
One under GARDEN m2 between a house and its shed is a garden: slabs if it is grey and under COURT m2, else left as it is. A garage beside a villa gets a drive to the street. The rows of cars in src/yards/far/PLACE.js get asphalt whatever the photo says: run it again when they change.
pipeline/far_ground/PLACE.json: `within`, the outline of what is wanted, x east and z south in m; `without`, outlines of woods and the like, whose bare floor is as grey as gravel; `lawn`, `asphalt`, `sand`, `slabs`: spots, [x, z], whose whole face is that, where an eye saw better, or outlines, [[x, z], ...].
`shade`: outlines of deep shadow, blue in the photo, where what is paved has no lawn in it.
`closed`: outlines of quarters where house and sheds close round small gardens. The gaps between such blocks are lanes, whatever the photo says, for they lie in shadow; every home has a terrace of boards or slabs before
it, a guess, and lawn beyond; what the survey calls a fence there is one of red boards, BLOCKS in PLACE-ground.js.
T69's far_paving.py paves other places from the same sources, into public/data/far-paving.json: one of the two for a place, never both.
Streets come along, for no kerb ends a street where a lane begins: where roads.json gets them, they lie on top.
"""
import json, math, pathlib, re, sys, zipfile

import numpy as np
import shapefile
import shapely
import shapely.ops
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import far_layers
from cemetery_hedges import SITE, Remote
from measure_heights import M_LAT, M_LON, ORIGIN, TO_CITY
from western_villas import PER_M, Photo

HERE = pathlib.Path(__file__).resolve().parent
YARDS = HERE.parent / "src/yards/far"
LAYERS = {"kommunikation": ("Vägkant", "Vägräcke"), "markdetaljer": ("Staket", "Mur", "Häck")}
GAP = 2.5  # m: a line that ends so near to another one is taken to meet it
CELL = 0.5  # m, of the picture that lawns are looked for in
GREY, WARM = 0.02, 0.12  # what is greener or browner than this is not paved: parts of the brightness
LAWN, GARDEN, COURT, PATIO = 25, 1500, 140, 6  # m2: the smallest lawn; the largest garden; the largest one that is slabs all over; the smallest patio
DEEP, TERRACE = (4.5, 11), 3.5  # m: how far the shed of a pair of houses stands from it, across the garden; what is paved of that before the house
BAY = 5.8, 3  # m: a parked car and a little asphalt round it
COLOURS = {"slabs": "#a8a298", "sand": "#b9a283"}
LANE = 3  # m: gaps between closed blocks up to twice that wide are lanes
COURTYARD = 12  # m round garages: there the photo says what is paved
HOME = 8.8  # m of a long house that one home has; a pair of houses has two homes, one with a yard of its own one
FLOORS = ("#8a6e52", "#77746f", "#96918a", "#6f5b48")  # what terraces are made of: boards, dark slabs, pale ones, old boards
FENCE = {"long": 3.0, "thick": 0.1, "tall": 1.6, "colour": "#8a4334"}  # m, one piece of it
LOW = 3.5  # m: what is lower in a closed quarter and has no name is a shed
KINDS = ("lawn", "asphalt", "sand", "slabs")


def lines_of(raw, land, layers=LAYERS):
    """Kerbs, fences, walls and hedges in and round `land`, x east and z south in m."""
    corners = [TO_CITY.transform(ORIGIN[0] + x / M_LON, ORIGIN[1] - z / M_LAT) for x in land.bounds[::2] for z in land.bounds[1::2]]
    box = [*map(min, zip(*corners)), *map(max, zip(*corners))]
    out = []
    for layer, kinds in layers.items():
        folder = raw / "city"
        if not all((folder / f"{layer}.{e}").exists() for e in ("shx", "dbf", "shp")):
            with zipfile.ZipFile(Remote(f"{SITE}/downloads/baskarta/baskarta_shp_v2.zip")) as z:
                for e in ("shx", "dbf", "shp"):
                    (folder / f"{layer}.{e}").write_bytes(z.read(f"{layer}.{e}"))
        for s in shapefile.Reader(str(folder / f"{layer}.shp"), encoding="utf-8").iterShapeRecords(bbox=box, fields=["typ"]):
            if not s.record["typ"].startswith(kinds):
                continue
            lon, lat = TO_CITY.transform(*np.array(s.shape.points)[:, :2].T, direction="INVERSE")
            at = np.c_[(lon - ORIGIN[0]) * M_LON, -(lat - ORIGIN[1]) * M_LAT]
            out += [shapely.intersection(shapely.LineString(p), land) for p in np.split(at, list(s.shape.parts)[1:]) if len(p) > 1]
    return [q for g in out for q in getattr(g, "geoms", [g]) if q.geom_type == "LineString" and not q.is_empty]


def bridged(lines, others):
    """Short pieces from every loose end to the nearest other line, if that is near."""
    every = [*lines, *others]
    tree, out = shapely.STRtree(every), []
    for i, g in enumerate(lines):
        for end in (g.coords[0], g.coords[-1]):
            p = shapely.Point(end)
            near = [shapely.ops.nearest_points(p, every[j])[1] for j in tree.query(p.buffer(GAP)) if j != i]
            q = min(near, key=p.distance, default=None)
            if q is not None and 0 < (d := p.distance(q)) <= GAP:
                k = 1 + 0.05 / d  # a little past it, so that they cross
                out.append(shapely.LineString([end, (p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k)]))
    return out


class Ground:
    """How green, how brown and how bright the photo is, a value to CELL m."""
    def __init__(self, photo, bounds):
        self.x, self.z = math.floor(bounds[0]) - 2, math.floor(bounds[1]) - 2
        px = photo.crop(self.x, -(math.ceil(bounds[3]) + 2), math.ceil(bounds[2]) + 2, -self.z)
        if (px.min(2) == 255).mean() > 0.01:  # white is grey, and would be asphalt
            raise SystemExit("The photo has no picture of part of this ground: is z south, and is this within the city?")
        n = int(PER_M * CELL)
        px = px.reshape(px.shape[0] // n, n, px.shape[1] // n, n, 3).mean((1, 3))
        s = px.sum(2) + 1
        self.green, self.warm, self.light = (2 * px[..., 1] - px[..., 0] - px[..., 2]) / s, (px[..., 0] - px[..., 2]) / s, s / 3
        h, w = s.shape
        self.X, self.Z = np.meshgrid(self.x + (np.arange(w) + 0.5) * CELL, self.z + (np.arange(h) + 0.5) * CELL)
        soft = lambda a: ndimage.median_filter(a, 5)
        self.soft = (soft(self.green) > 0.035) | (soft(self.warm) > WARM - 0.02)

    def on(self, face):
        x0, z0, x1, z1 = face.bounds
        cut = np.s_[max(0, int((z0 - self.z) / CELL)):int((z1 - self.z) / CELL) + 2, max(0, int((x0 - self.x) / CELL)):int((x1 - self.x) / CELL) + 2]
        inner = face.buffer(-0.3)
        return cut, shapely.contains_xy(inner if inner.area > 1 else face, self.X[cut], self.Z[cut])

    def paved(self, face):
        cut, on = self.on(face)
        on &= self.light[cut] > 60
        return on.sum() > 2 and np.median(self.green[cut][on]) < GREY and np.median(self.warm[cut][on]) < WARM

    def lawns(self, face):
        """Where a paved face is green or brown after all."""
        cut, on = self.on(face)
        soft = ndimage.binary_opening(self.soft[cut] & on, iterations=2)
        named, _ = ndimage.label(soft)
        spots = [k + 1 for k, n in enumerate(np.bincount(named.ravel())[1:]) if n * CELL**2 >= LAWN]
        half = CELL / 2
        cells = [shapely.box(x - half, z - half, x + half, z + half) for k in spots for x, z in zip(self.X[cut][named == k], self.Z[cut][named == k])]
        return shapely.union_all(cells).buffer(1.2).buffer(-0.9).simplify(1)


def flat(g):
    return [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon"]


def rings(p):
    return [[[round(x, 1), round(z, 1)] for x, z in r.coords[:-1]] for r in (p.exterior, *p.interiors) if shapely.Polygon(r).area > 2]


def tidy(g, least):
    """Without slivers, hairs and corners nobody sees."""
    return [q for p in flat(g.buffer(-0.25, join_style=2).buffer(0.25, join_style=2).simplify(0.3)) for q in flat(shapely.make_valid(p)) if q.area >= least]


def drive(garage, street):
    """From the end of a garage that is nearer to the street, 3 m wide."""
    box = garage.minimum_rotated_rectangle
    c = list(box.exterior.coords)
    ends = sorted(zip(c, c[1:]), key=lambda s: math.dist(*s))[:2]
    (a, b) = min(ends, key=lambda s: shapely.LineString(s).distance(street))
    m, o = np.add(a, b) / 2, np.array(box.centroid.coords[0])
    way = (m - o) / np.hypot(*(m - o))
    reach = shapely.LineString([m, m + way * 14]).intersection(street)
    if reach.is_empty:
        return shapely.Polygon()
    far = shapely.Point(m).distance(reach) + 0.4
    return shapely.LineString([m - way * 0.2, m + way * far]).buffer(1.5, cap_style="flat")


def block(h, kind, sheds, homes):
    """The ground of one house, with its garden up to its sheds."""
    if kind == "detached":
        return shapely.union_all([h, *(s for s in sheds if s.distance(h) < 4 and min(homes, key=s.distance) is h)]).convex_hull
    a, b = long_side(h)
    way, mid = (b - a) / math.dist(a, b), np.array(h.minimum_rotated_rectangle.centroid.coords[0])
    sides = {True: [], False: []}
    for s in sheds:
        if DEEP[0] < s.distance(h) < DEEP[1]:
            at = np.array(s.minimum_rotated_rectangle.exterior.coords) - mid
            along, across = at @ way, at @ [-way[1], way[0]]
            if abs(along.mean()) < math.dist(a, b) / 3 and np.ptp(across) < 1.5 * np.ptp(along):  # else a neighbour's, which stands the other way or beyond the end
                sides[bool(across.mean() > 0)].append(s)
    return shapely.union_all([h, *max(sides.values(), key=lambda ss: sum(s.area for s in ss))]).minimum_rotated_rectangle


def long_side(h):
    c = np.array(h.minimum_rotated_rectangle.exterior.coords)
    return max(((c[i], c[i + 1]) for i in (0, 1)), key=lambda s: math.dist(*s))


def terraces(h, kind, garden):
    """(colour, ground) before every home of a house: how wide and deep each is, and of what, is a guess, always the same one."""
    a, b = long_side(h)
    long = math.dist(a, b)
    homes = {"house": 2, "detached": 1}.get(kind, max(1, round(long / HOME)))
    way, out = (b - a) / long, []
    across = np.array([-way[1], way[0]]) * 40
    for i in range(homes):
        luck = math.modf(abs(math.sin(a[0] * 12.9 + a[1] * 78.2 + i * 37.7)) * 4375.5)[0]
        lo, hi = a + way * long * (i + 0.04) / homes, a + way * long * (i + 0.55 + 0.41 * (luck * 7 % 1)) / homes
        strip = shapely.Polygon([lo - across, hi - across, hi + across, lo + across])
        out.append((FLOORS[int(luck * len(FLOORS))], garden & strip & h.buffer(2.2 + 1.6 * (luck * 3 % 1), join_style=2)))
    return out


def boards(lines, built):
    """What the survey calls fences, as BLOCKS of far-yards-plan.js: none along a wall."""
    out = []
    for g in lines:
        for p in shapely.get_parts(shapely.line_merge(g - built.buffer(0.35))):
            for (x0, z0), (x1, z1) in zip(p.coords, p.coords[1:]):
                long = math.dist((x0, z0), (x1, z1))
                if long < 0.7:
                    continue
                n = math.ceil(long / FENCE["long"])
                turn = round(math.degrees(math.atan2(z0 - z1, x1 - x0)))
                out += [[round(x0 + (x1 - x0) * (i + 0.5) / n, 1), round(z0 + (z1 - z0) * (i + 0.5) / n, 1), round(long / n + 0.05, 2), FENCE["thick"], FENCE["tall"], turn, FENCE["colour"]] for i in range(n)]
    return out


def bays(place):
    """The ground under the rows of cars in src/yards/far/PLACE.js: ROWS there, a row a line."""
    path, out = YARDS / f"{place}.js", []
    text = path.read_text() if path.exists() else ""
    listed = re.search(r"^export const ROWS = (\[.*?^\]);", text, re.M | re.S)
    if not listed and re.search(r"\bROWS\b", text):
        raise SystemExit(f"{path}: ROWS has to be a list of its own, a row a line, `export const ROWS = [` to `];`")
    if not listed:
        print(f"{path.name}: no rows of cars")
        return out
    try:
        rows = json.loads(re.sub(r",\s*\]", "]", re.sub(r"//.*", "", listed[1])))
    except json.JSONDecodeError as e:
        raise SystemExit(f"{path}: ROWS has to be plain numbers: {e}")
    for x0, z0, x1, z1, _, turn, _ in rows:
        a = math.radians(turn)
        along, across = np.array([math.cos(a), -math.sin(a)]) * BAY[0] / 2, np.array([math.sin(a), math.cos(a)]) * BAY[1] / 2
        out.append(shapely.MultiPoint([np.add(p, i * along + j * across) for p in ((x0, z0), (x1, z1)) for i in (-1, 1) for j in (-1, 1)]).convex_hull)
    return out


def main(raw, data, place):
    said = json.loads((HERE / "far_ground" / f"{place}.json").read_text())
    if unknown := said.keys() - {"within", "without", "closed", "shade", *KINDS}:
        raise SystemExit(f"{place}.json: nobody reads {', '.join(sorted(unknown))}")
    outlines = lambda kind: [shapely.Polygon(p) for p in said.get(kind, []) if isinstance(p[0], list)]
    within = shapely.Polygon(said["within"])
    land = within.buffer(40)
    kinds, houses, tall = [], [], []
    far_layers.main(data)
    for name in ("far-houses", "buildings"):
        for b in json.loads((data / f"{name}.json").read_text())["buildings"]:
            r = np.reshape(b["r"][0], (-1, 2)) / 10 * [1, -1]
            if land.intersects(shapely.box(*r.min(0), *r.max(0))):
                houses.append(shapely.make_valid(shapely.Polygon(r)))
                kinds.append(b["c"])
                tall.append(b["h"] / 10)
    quarters = shapely.union_all(outlines("closed"))
    for i, (h, c) in enumerate(zip(houses, kinds)):
        if c in ("house", "shed", None) and quarters.contains(h.centroid):  # backa_far.py names them otherwise than western_villas.py
            kinds[i] = "annexe" if c == "shed" or tall[i] < LOW else ("house" if h.area > 0.9 * h.minimum_rotated_rectangle.area else "detached")  # one with an angle is a home of its own
    built = shapely.union_all(houses)
    green = shapely.union_all([*outlines("without"), *outlines("lawn")])
    shade = shapely.union_all(outlines("shade"))
    lines, walls = lines_of(raw, land), [h.boundary for h in houses]
    if not lines:
        raise SystemExit(f"{place}: the city's base map has no kerb and no fence here: is z south, and is this within the city?")
    net = shapely.node(shapely.union_all([*lines, *walls, *bridged(lines, walls), within.boundary]))
    faces = [f for f in shapely.polygonize(list(net.geoms)).geoms if f.area > 1.5 and within.contains(f.representative_point()) and built.intersection(f).area < 0.5 * f.area]
    ground = Ground(Photo(raw / "west"), within.bounds)
    sheds = shapely.union_all([h for h, c in zip(houses, kinds) if c == "annexe"]).buffer(0.2)
    homes = shapely.union_all([h for h, c in zip(houses, kinds) if c not in ("annexe", "garage", "garages", "retail", "school")]).buffer(0.2)
    seen = {kind: [shapely.Point(p) for p in said.get(kind, []) if not isinstance(p[0], list)] for kind in KINDS}
    here = {(p.x, p.y): next((f.area for f in faces if f.contains(p)), 0) for spots in seen.values() for p in spots}
    if wrong := [p for p, area in here.items() if not 0 < area < GARDEN]:
        raise SystemExit(f"No kerbs close round these, give outlines: {wrong}")
    out = {"asphalt": [], "slabs": [], "sand": []}
    for f in faces:
        kind = next((k for k, spots in seen.items() if any(f.contains(p) for p in spots)), None)
        if kind == "lawn" or kind is None and not ground.paved(f):
            continue
        if kind is None:
            garden = f.area < GARDEN and f.intersects(sheds) and f.intersects(homes)
            kind = "asphalt" if not garden else "slabs" if f.area < COURT else None
        if kind:
            out[kind].append(f if kind == "sand" else f - (ground.lawns(f) - shade))
    for kind in out:
        out[kind] += [p - built for p in outlines(kind)]
    street = max(flat(shapely.union_all(out["asphalt"])), key=lambda p: p.area)
    villas = shapely.union_all([h for h, c in zip(houses, kinds) if c == "detached"]).buffer(1)
    out["asphalt"] += [drive(h, street).difference(built) for h, c in zip(houses, kinds) if c == "annexe" and h.area > 18 and h.intersects(villas)]
    sand = shapely.union_all(out["sand"])
    asphalt = shapely.union_all(out["asphalt"]).buffer(0.05) - sand - green
    closed, floors, fences = quarters, [], []
    pairs = [(h, shapely.union_all([h, *(s for s, k in zip(houses, kinds) if k == "annexe" and DEEP[0] < s.distance(h) < DEEP[1])]).convex_hull) for h, c in zip(houses, kinds) if c == "house" and not closed.contains(h.centroid)]
    gardens = shapely.union_all([hull - built for h, hull in pairs])
    slabs = (shapely.union_all(out["slabs"]) | shapely.union_all([asphalt & hull & h.buffer(TERRACE) for h, hull in pairs])) - sand - green
    if not closed.is_empty:
        annexes = [s for s, k in zip(houses, kinds) if k == "annexe"]
        inside = [(h, c) for h, c in zip(houses, kinds) if c in ("house", "detached", "terrace") and closed.contains(h.centroid)]
        blocks = [(h, c, block(h, c, annexes, [o for o, _ in inside])) for h, c in inside]
        taken = shapely.union_all([b for *_, b in blocks])
        gardens |= taken - built
        slabs -= closed
        garages = shapely.union_all([h for h, c in zip(houses, kinds) if c in ("garage", "garages")]).buffer(COURTYARD)
        rows = shapely.union_all([b for _, c, b in blocks if c != "detached"])
        asphalt = asphalt - (closed - garages) | (rows.buffer(LANE).buffer(-LANE) & closed) - taken - green - sand | shapely.union_all(outlines("asphalt")) - built
        floors = [t for h, c, b in blocks for t in terraces(h, c, (h.minimum_rotated_rectangle if c == "detached" else b) - built)]
        fences = boards(lines_of(raw, closed & within, {"markdetaljer": ("Staket",)}), built)
    asphalt = asphalt - gardens - slabs | shapely.union_all(bays(place)) - built
    yards = [rings(p) for p in tidy(asphalt & within, 12)]
    courts = [[COLOURS[k], *rings(p)] for k, g in (("slabs", slabs), ("sand", sand)) for p in tidy(g & within, PATIO)]
    courts += [[colour, *rings(p)] for colour, g in floors for p in tidy(g & within, PATIO)]
    dump = lambda rows: "[\n" + "".join(f"  {json.dumps(r, separators=(',', ':'))},\n" for r in rows) + "]"
    path = YARDS / f"{place}-ground.js"
    path.write_text(f"// Written by pipeline/far_ground.py: don't edit. Asphalt, then slabs and sand, from the city's kerbs and its aerial photo of 2025 (CC0).\nexport const YARDS = {dump(yards)};\n\nexport const COURTS = {dump(courts)};\n" + (f"\n/** Fences of boards. */\nexport const BLOCKS = {dump(fences)};\n" if fences else ""))
    print(place, len(faces), "faces:", len(yards), "of asphalt,", round((asphalt & within).area), "m2;", len(courts), "of slabs and sand,", round(((slabs | sand) & within).area), "m2;", path.stat().st_size // 1000, "KB")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3])
