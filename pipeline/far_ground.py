"""The ground between the houses of a place beyond the old edge: lanes, car parks, drives, patios, traced by machine (T74).

Usage: python3 -I pipeline/far_ground.py RAW_DIR DATA_DIR PLACE     after western_villas.py and far_houses.py for that place; writes src/yards/far/PLACE-ground.js
Sources, both by Göteborgs Stad, CC0: kerbs, fences, walls and hedges of its base map (Baskarta SHP), and the aerial photo of 2025 that western_villas.py keeps in RAW_DIR/west.

Kerbs, fences and the walls of the houses divide the ground into faces. The photo says of each whether it is paved: grey, not green or brown. Out of a paved one come the lawns that no kerb divides from it, spots of LAWN m2 or more.
One under GARDEN m2 between a house and its shed is a garden: slabs if it is grey and under COURT m2, else left as it is. A garage beside a villa gets a drive to the street. The rows of cars in src/yards/far/PLACE.js get asphalt whatever the photo says: run it again when they change.
pipeline/far_ground/PLACE.json: `within`, the outline of what is wanted, x east and z south in m; `without`, outlines of woods and the like, whose bare floor is as grey as gravel; `lawn`, `asphalt`, `sand`, `slabs`: spots, [x, z], whose whole face is that, where an eye saw better, or outlines, [[x, z], ...].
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
KINDS = ("lawn", "asphalt", "sand", "slabs")


def lines_of(raw, land):
    """Kerbs, fences, walls and hedges in and round `land`, x east and z south in m."""
    corners = [TO_CITY.transform(ORIGIN[0] + x / M_LON, ORIGIN[1] - z / M_LAT) for x in land.bounds[::2] for z in land.bounds[1::2]]
    box = [*map(min, zip(*corners)), *map(max, zip(*corners))]
    out = []
    for layer, kinds in LAYERS.items():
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
    if unknown := said.keys() - {"within", "without", *KINDS}:
        raise SystemExit(f"{place}.json: nobody reads {', '.join(sorted(unknown))}")
    outlines = lambda kind: [shapely.Polygon(p) for p in said.get(kind, []) if isinstance(p[0], list)]
    within = shapely.Polygon(said["within"])
    land = within.buffer(40)
    kinds, houses = [], []
    far_layers.main(data)
    for name in ("far-houses", "buildings"):
        for b in json.loads((data / f"{name}.json").read_text())["buildings"]:
            r = np.reshape(b["r"][0], (-1, 2)) / 10 * [1, -1]
            if land.intersects(shapely.box(*r.min(0), *r.max(0))):
                houses.append(shapely.make_valid(shapely.Polygon(r)))
                kinds.append(b["c"])
    built = shapely.union_all(houses)
    green = shapely.union_all([*outlines("without"), *outlines("lawn")])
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
            out[kind].append(f if kind == "sand" else f.difference(ground.lawns(f)))
    for kind in out:
        out[kind] += [p - built for p in outlines(kind)]
    street = max(flat(shapely.union_all(out["asphalt"])), key=lambda p: p.area)
    villas = shapely.union_all([h for h, c in zip(houses, kinds) if c == "detached"]).buffer(1)
    out["asphalt"] += [drive(h, street).difference(built) for h, c in zip(houses, kinds) if c == "annexe" and h.area > 18 and h.intersects(villas)]
    sand = shapely.union_all(out["sand"])
    asphalt = shapely.union_all(out["asphalt"]).buffer(0.05) - sand - green
    pairs = [(h, shapely.union_all([h, *(s for s, k in zip(houses, kinds) if k == "annexe" and DEEP[0] < s.distance(h) < DEEP[1])]).convex_hull) for h, c in zip(houses, kinds) if c == "house"]
    gardens = shapely.union_all([hull - built for h, hull in pairs])
    slabs = (shapely.union_all(out["slabs"]) | shapely.union_all([asphalt & hull & h.buffer(TERRACE) for h, hull in pairs])) - sand - green
    asphalt = asphalt - gardens - slabs | shapely.union_all(bays(place)) - built
    yards = [rings(p) for p in tidy(asphalt & within, 12)]
    courts = [[COLOURS[k], *rings(p)] for k, g in (("slabs", slabs), ("sand", sand)) for p in tidy(g & within, PATIO)]
    dump = lambda rows: "[\n" + "".join(f"  {json.dumps(r, separators=(',', ':'))},\n" for r in rows) + "]"
    path = YARDS / f"{place}-ground.js"
    path.write_text(f"// Written by pipeline/far_ground.py: don't edit. Asphalt, then slabs and sand, from the city's kerbs and its aerial photo of 2025 (CC0).\nexport const YARDS = {dump(yards)};\n\nexport const COURTS = {dump(courts)};\n")
    print(place, len(faces), "faces:", len(yards), "of asphalt,", round((asphalt & within).area), "m2;", len(courts), "of slabs and sand,", round(((slabs | sand) & within).area), "m2;", path.stat().st_size // 1000, "KB")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3])
