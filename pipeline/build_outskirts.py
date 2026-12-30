"""The land around the play area, as far as one can see: public/data/outskirts.bin.

Usage: python3 -I pipeline/build_outskirts.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
Run after build_terrain.py (needs its heights and its RAW_DIR/dem), and then far_heights.py: the heights here are a radar satellite's, with roofs and treetops in them. Fetches the map data it needs into RAW_DIR/outer.

The game's city is cut out along a straight line. What lies beyond is only looked at from afar, so it is kept very simple:
a coarse height grid, a ground map with 8 m pixels, streets as centre lines, and every house as a box.

Output: gzip of a JSON line (the header, see main()) and these arrays, one after the other:
  heights   int16, (rows, cols), first row = northernmost, step `cell` m; differences as in terrain.bin, low bytes first
  ground    uint8, (rows, cols), step `pixel` m: bits 0-2 what it is (KINDS), 3-4 how much of it is road without a line of its own,
            5 a tree stands here, 6-7 the trees of a wood: outer_woods.py adds these and more woods, so run that afterwards
  houses    a column per field: x, z (uint16, `unit` m from the corner; low bytes first, differences in z), width, depth
            (uint8, `unit` m), angle (uint8, 180/256 degrees), height (uint8, 0.25 m), kind (uint8: 0 villa, 1 flats, 2 large, 3 a storage tank)
  streets   a column per field: kind (uint8: bits 0-3 a place in STREETS, 4 a bridge), number of points (uint8); then for all points
            in a row x and z (uint16, `unit` m, low bytes first), as zigzag differences from the point before, also between lines
"""
import gzip, json, pathlib, sys, time
import numpy as np
import pyarrow.dataset as ds
import pyarrow.fs as pafs
import pyarrow.parquet as pq
import rasterio
import shapely
import shapely.ops
from rasterio.features import rasterize
from rasterio.merge import merge
from rasterio.transform import Affine
from scipy import ndimage as ndi

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from build_city import CLASS_FLOORS, M_PER_DEG_LAT, M_PER_DEG_LON, ORIGIN, CLIP, in_city, proj_geom
from build_terrain import QUAY, bare_ground, pack_heights
from level_streets import pack
from extract_overture import RELEASE, THEMES

REACH = 1584.0   # m beyond the height grid of terrain.bin, which itself reaches 1 km beyond the play area
AROUND = 2650.0  # m of map data fetched around the play area
CELL = 48.0      # m between heights
PIXEL = 8.0      # m, ground map
UNIT = 0.5       # m, houses
SCALE = 0.1      # m per height step
BLEND = 500.0    # m over which the heights join those of terrain.bin
STRIP = 2 * PIXEL  # m
KINDS = ["grass", "wood", "meadow", "yard", "water", "rock", "paved", "lawn"]  # the last two are far_yard_ground.py's
SMALL = 40.0     # m2: sheds and garages smaller than this are left out ...
NEAR = 250.0     # ... beyond this distance (m) from the play area
HOMES = {"allotment_house", "detached", "semidetached_house", "house", None}
COLUMNS = {"buildings": ["geometry", "class", "height", "num_floors"], "segments": ["geometry", "subtype", "class", "road_flags", "road_surface"],
           "water": ["geometry", "class"], "land": ["geometry", "class"], "land_use": ["geometry", "class"], "land_cover": ["geometry", "subtype"]}
WIDTH = {"motorway": 20, "trunk": 15, "primary": 12, "secondary": 9, "tertiary": 8, "unclassified": 6.5, "residential": 6, "living_street": 5.5,
         "service": 4, "pedestrian": 5}  # m, in the ground map; paths are too narrow for it
STREETS = {"motorway": 11, "trunk": 9.5, "primary": 9, "secondary": 8, "tertiary": 7, "link": 6, "unclassified": 6, "residential": 5.5, "living_street": 5,
           "service": 3.6, "path": 1.8, "hedge": 0.9, "bed": 1.3, "walk": 2.4}  # m; hedges and beds are no streets, but are kept the same way. A path is gravel, a walk asphalt
PATHS = {"path", "footway", "cycleway", "track", "bridleway"}
WALKS = {"footway", "cycleway"}  # paved, in LIVED, unless the map names another surface
LOOSE = {"unpaved", "gravel", "dirt"}
MINOR = 1400.0   # m from the play area up to which the small streets, from "unclassified" on, get lines too: farther off they stay pixels ...
LINED = {"service": 500.0, "path": 300.0}  # ... and the narrower ones (m): farther off, paths are left out
LANDING = 45.0   # m
LIVED = shapely.union_all([  # but here every street and path gets one: real houses (far_houses.py), and one rides between them
    shapely.box(4640, -200, 5830, 3331), shapely.box(5000, 3331, 5830, 3420),  # Sävenäs, Fräntorp, Utby and the west of Partille
    shapely.box(-4960, 1000, -4500, 1500),  # Mistralen
    shapely.box(-5380, 3750, -4180, 4800), shapely.box(-5380, 4800, -5060, 5000),  # Helgered and Östergärde
    # Tuve's hills, Hökälla, Hisingsbacka, Backa and both banks of the river below Kortedala: from the city's real streets up to where the ground ends
    shapely.box(-4180, 3190, -3250, 5150), shapely.box(-3250, 3565, -2000, 5150), shapely.box(-2000, 3450, 1003, 5150), shapely.box(-2600, 2712, -2000, 3200),
    shapely.box(-2000, 2712, -1920, 3004), shapely.box(-1330, 2538, -860, 2642), shapely.box(-1000, 2642, -860, 2712), shapely.box(-1000, 2712, 0, 3450),
    shapely.box(1000, 2712, 3800, 5150), shapely.box(1700, 2538, 3759, 2712), shapely.box(3759, 1910, 3800, 2712),
    shapely.box(3800, 1915, 5830, 5150),    # Kviberg, Kortedala, Bergsjön and the north of Utby
    shapely.box(-6260, -6742, -4180, -2985),  # Hagen, Önnered and Tynnered, down to where the ground ends
    # Järnbrott, the woods of Änggårdsbergen, Eklanda, Mölndal and Mölnlycke's west: from the city's real streets down to there
    shapely.box(-4180, -6742, -4000, -5150), shapely.box(-4000, -6742, -1480, -4860), shapely.box(-1480, -6742, -950, -5110),
    shapely.box(-950, -6742, 500, -4141), shapely.box(500, -6742, 3380, -5110), shapely.box(3380, -6742, 5830, -4782),
])
GARDENS = 450.0  # m from the play area up to which gardens get hedges and trees
MEADOW = {"meadow", "farmland", "crop", "golf_course", "fairway", "pitch", "scrub", "wetland", "heath"}
YARD = {"industrial", "commercial", "retail", "railway", "construction", "brownfield", "plaza", "landfill", "quarry"}


def fetch(out):
    """The rows of Overture Maps around the city, only the columns used here."""
    k = np.array([M_PER_DEG_LON, M_PER_DEG_LAT])
    lo, hi = (np.array(v) / k + ORIGIN for v in np.array_split(np.array(CLIP.buffer(AROUND).bounds), 2))
    bounds = (*lo, *hi)
    out.mkdir(parents=True, exist_ok=True)
    s3 = pafs.S3FileSystem(anonymous=True, region="us-west-2")
    f = lambda k: ds.field("bbox", k)
    where = (f("xmax") >= bounds[0]) & (f("xmin") <= bounds[2]) & (f("ymax") >= bounds[1]) & (f("ymin") <= bounds[3])
    for name, columns in COLUMNS.items():
        if (out / f"{name}.parquet").exists():
            continue
        t0 = time.time()
        rows = ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme={THEMES[name]}", filesystem=s3, format="parquet").to_table(filter=where, columns=columns)
        pq.write_table(rows, out / f"{name}.parquet", compression="zstd")
        print(f"{name}: {rows.num_rows} rows in {time.time() - t0:.0f} s", flush=True)


def table(raw, name):
    """The columns of what fetch() saved, shapes in metres around the origin."""
    t = pq.read_table(raw / "outer" / f"{name}.parquet").to_pydict()
    t["geometry"] = proj_geom(np.array([shapely.make_valid(g) for g in shapely.from_wkb(t["geometry"])], dtype=object))
    return t


def span(rule):
    a, b = rule.get("between") or (0, 1)
    return a or 0, 1 if b is None else b


def streets(roads, play, frame):
    """Centre lines beyond the play area as [(place in STREETS, on a bridge?, line)], tunnels left out, and what is left for the ground map."""
    names, kept, rest = list(STREETS), {}, []
    small, near = names.index("unclassified"), {k: play.buffer(LINED.get(k, MINOR)).union(LIVED) for k in names}
    for g, subtype, cls, flags, made in zip(*(roads[k] for k in COLUMNS["segments"])):
        steps = cls == "steps" and g.intersects(LIVED)  # drawn as the walk that they are part of
        if subtype != "road" or cls not in WIDTH and cls not in PATHS and not steps or play.contains(g):
            continue
        ground = made[0].get("value") if made else None
        walk = steps or cls in PATHS and g.intersects(LIVED) and (cls in WALKS if ground in (None, "unknown") else ground not in LOOSE)
        # Fractions of the length where something begins or ends
        rules = [(*span(f), set(f.get("values") or ())) for f in flags or []]
        cuts = sorted({0, 1, *(v for a, b, _ in rules for v in (a, b))})
        for a, b in zip(cuts, cuts[1:]):
            here = set().union(*(v for c, d, v in rules if c <= a and b <= d))
            if here & {"is_tunnel", "is_under_construction", "is_indoor"}:
                continue
            part = shapely.ops.substring(g, a, b, normalized=True).intersection(frame).difference(play)
            name = "link" if "is_link" in here else "walk" if walk else "path" if cls in PATHS else cls
            kind = names.index(name) if name in STREETS else None
            for line in shapely.get_parts(part):
                if line.geom_type != "LineString" or line.length < 0.5:
                    continue
                if kind is None or kind >= small and not line.intersects(near[name]):
                    if cls in WIDTH:
                        rest.append((cls, line))
                else:
                    kept.setdefault((kind, "is_bridge" in here), []).append(line)
    lines = []
    for (kind, bridge), parts in sorted(kept.items()):
        for line in shapely.get_parts(shapely.line_merge(shapely.MultiLineString(parts))):
            on = bridge
            # bridges.js brings those that begin in the play area to the ground; their last metres lie there as a street, up to the deck
            if bridge and line.distance(play) < 1:
                ends = [shapely.Point(line.coords[i]).distance(play) for i in (0, -1)]
                if max(ends) < 1:
                    continue
                on, line = False, shapely.ops.substring(line, *((0, LANDING) if ends[0] > ends[1] else (max(line.length - LANDING, 0), line.length)))
            lines.append((kind, on, line.simplify(1.0 if kind < small else 1.5)))
    return lines, rest


def gardens(houses, use, blocked, lines, area):
    """Hedges round the houses that have a garden, beds in allotments, both as lines, and places for a tree in each. No map has them:
    the land is shared out so that every spot belongs to the nearest house, and the hedges stand where two gardens or a garden and a
    street meet."""
    random = np.random.default_rng(39)
    land = shapely.union_all([g.intersection(area) for g, c in zip(use["geometry"], use["class"]) if c in ("residential", "allotments") and g.area and g.intersects(area)])
    shapely.prepare(land)
    walls = [g for g in houses["geometry"] if g.intersects(area)]
    plots = shapely.union_all([g for g, c in zip(use["geometry"], use["class"]) if c == "allotments" and g.intersects(area)])
    shapely.prepare(plots)
    sites = [g for g, c in zip(houses["geometry"], houses["class"]) if c in HOMES and (12 if c == "allotment_house" else 60) < g.area < 260 and land.contains(g.centroid)]
    # Another building within a garden takes no land of its own, but one too large to have a garden does.
    others = [g for g in walls if g.area >= 260]
    points = shapely.centroid(sites + others)
    cells = shapely.get_parts(shapely.voronoi_polygons(shapely.MultiPoint(points)))
    owner = shapely.STRtree(points).query(cells, predicate="contains")
    ways = shapely.union_all([g.buffer(list(STREETS.values())[k] / 2 + 1.2, cap_style="flat") for k, bridge, g in lines if g.intersects(area)])
    free = land.difference(shapely.union_all([ways, blocked]))
    shapely.prepare(free)
    cut = area.boundary.buffer(1.5)  # where the land ends only because the map does
    hedges, trees, beds, rows = [], [], [], []
    solid = shapely.STRtree(walls)
    for c, i in owner.T:
        if i >= len(sites) or cells[c].area > 3000:
            continue
        house = sites[i]
        plot = max(shapely.get_parts(cells[c].intersection(free).buffer(0)), key=lambda p: p.area, default=None)
        if plot is None or plot.area < 60 or not plot.intersects(house):
            continue
        rim = plot.exterior.simplify(0.8)
        gate = shapely.ops.nearest_points(house.centroid, ways)[1].buffer(2.4)
        near = house.buffer(11 if house.area < 60 else 20)  # no hedges out in the open, far from any house
        hedges.append(rim.intersection(near).difference(gate).difference(cut))
        if plots.contains(house.centroid):
            # Beds side by side, square to the cottage, on whichever side of it has room; now and then a row of berry bushes.
            *_, a = boxes(house, 0)[0]
            u = np.array([np.cos(np.radians(a)), np.sin(np.radians(a))])
            v, middle = np.array([-u[1], u[0]]), np.array(house.centroid.coords[0])
            long, room = random.uniform(4, 7), plot.buffer(-1.5).difference(house.buffer(2))
            for i in range(-8, 9):
                for side in (-1, 1):
                    at = middle + u * i * 2.1 + v * side * (6 + long / 2)
                    line = shapely.LineString([at - v * long / 2, at + v * long / 2])
                    if room.contains(line) and random.random() < 0.8:
                        (rows if random.random() < 0.2 else beds).append(line)
        for _ in range(1 if plot.area < 500 else 2):
            spot = shapely.Point(random.uniform(plot.bounds[0], plot.bounds[2]), random.uniform(plot.bounds[1], plot.bounds[3]))
            if plot.contains(spot) and spot.distance(rim) > 2 and not len(solid.query(spot, predicate="dwithin", distance=6)):
                trees.append(spot.coords[0])
    # Neighbours share a hedge; one in three has none, or a fence too thin to see from here.
    parts = shapely.get_parts(shapely.line_merge(shapely.union_all(hedges, grid_size=0.5)))
    tight = shapely.union_all([g.buffer(0.8) for g in walls])
    kept = [p for h in parts if h.length > 4 and random.random() > 0.33 for p in shapely.get_parts(h.difference(tight)) if p.length > 3]
    clear = lambda lines: [g for g in lines if not len(solid.query(g, predicate="dwithin", distance=1.2))]
    return [p.simplify(0.8) for p in kept] + clear(rows), clear(beds), np.array(trees)


def boxes(shape, depth=2):
    """Rectangles (x, y, long side, short side, angle) that together cover about what the shape covers."""
    r = shapely.minimum_rotated_rectangle(shape)
    if r.geom_type != "Polygon" or r.area < 4:
        return []
    c = np.asarray(r.exterior.coords)
    a, b = c[1] - c[0], c[2] - c[1]
    if np.hypot(*a) < np.hypot(*b):
        a, b = b, a
    long, short = np.hypot(*a), np.hypot(*b)
    if depth and shape.area < 0.72 * r.area and shape.area > 150:
        m, u, v = c[:4].mean(0), a / 2, b / 2
        halves = [shapely.Polygon([m - v * 1.01, m + v * 1.01, m + v * 1.01 + s * u * 1.01, m - v * 1.01 + s * u * 1.01]) for s in (1, -1)]
        return [x for h in halves for p in shapely.get_parts(shape.intersection(h)) if p.geom_type == "Polygon" and p.area > 12 for x in boxes(p, depth - 1)]
    k = min(1, np.sqrt(shape.area / r.area * 1.1))  # a rectangle with the area of the shape
    return [(*c[:4].mean(0), long * k, short * k, np.degrees(np.arctan2(a[1], a[0])) % 180)]


def main(raw, data):
    T = json.loads((data / "terrain.json").read_text())
    west, south, east, north = json.loads((data / "meta.json").read_text())["extent_m"]
    x0, top = T["x0"] - REACH, -T["z0"] + REACH
    x1, bottom = T["x0"] + (T["cols"] - 1) * T["cell"] + REACH, -T["z0"] - (T["rows"] - 1) * T["cell"] - REACH
    k = np.array([M_PER_DEG_LON, M_PER_DEG_LAT])
    lo, hi = np.array([x0, bottom]) / k + ORIGIN, np.array([x1, top]) / k + ORIGIN
    fetch(raw / "outer")

    def raster(shapes, step, w, h, touched=False):
        shapes = [s for s in shapes if not s.is_empty]
        return rasterize(shapes, (h, w), transform=Affine(step, 0, x0, 0, -step, top), all_touched=touched, dtype="uint8")

    # ---- ground map
    W, H = int((x1 - x0) / PIXEL), int((top - bottom) / PIXEL)
    land, use, cover, water, roads = (table(raw, n) for n in ("land", "land_use", "land_cover", "water", "segments"))
    ground = np.zeros((H, W), np.uint8)
    wet = [g for g, c in zip(water["geometry"], water["class"]) if g.area > 400 and c not in ("swimming_pool", "bay", "strait", "cape")]
    classes = lambda t, wanted, key="class": [g for g, c in zip(t["geometry"], t[key]) if c in wanted and g.area > 0]
    for kind, shapes in [("yard", classes(use, YARD)), ("grass", classes(use, {"grass"})), ("meadow", classes(use, MEADOW) + classes(land, MEADOW) + classes(cover, {"crop"}, "subtype")),
                         ("wood", classes(land, {"forest", "wood"})),
                         ("rock", classes(land, {"bare_rock", "rock"})), ("water", wet)]:
        ground[raster(shapes, PIXEL, W, H) > 0] = KINDS.index(kind)
    SUB = 4  # of roads, how much of a pixel they cover
    play = shapely.box(west, south, east, north)
    lines, rest = streets(roads, play, shapely.box(x0 + 10, bottom + 10, x1 - 10, top - 10))
    strips = [g.buffer(WIDTH[c] / 2, cap_style="flat") for c, g in rest]
    share = raster(strips, PIXEL / SUB, W * SUB, H * SUB).reshape(H, SUB, W, SUB).mean(axis=(1, 3))
    ground |= np.round(share * 3).astype(np.uint8) << 3
    # Beside the lines there are verges, not trees.
    verges = raster([g.buffer(list(STREETS.values())[k] / 2 + 3, cap_style="flat") for k, bridge, g in lines if not bridge], PIXEL, W, H)
    ground[(verges > 0) & ((ground & 7) == KINDS.index("wood"))] &= 0b11111000
    trees = shapely.get_coordinates([g for g, c in zip(land["geometry"], land["class"]) if c == "tree" and g.geom_type == "Point"])
    houses = table(raw, "buildings")
    around = play.buffer(GARDENS).difference(play)
    hedges, beds, planted = gardens(houses, use, shapely.union_all([g for g in classes(land, {"forest", "wood", "bare_rock"}) + wet if g.intersects(around)]), lines, around)
    lines += [(list(STREETS).index("hedge"), False, h) for h in hedges] + [(list(STREETS).index("bed"), False, b) for b in beds]
    trees = np.concatenate([trees, planted])
    c, r = ((trees[:, 0] - x0) / PIXEL).astype(int), ((top - trees[:, 1]) / PIXEL).astype(int)
    ok = (c >= 0) & (r >= 0) & (c < W) & (r < H)
    ground[r[ok], c[ok]] |= 32
    ground[(ground & 7) == KINDS.index("wood")] &= 31  # those are filled up anyway
    col, row = x0 + (np.arange(W) + 0.5) * PIXEL, top - (np.arange(H) + 0.5) * PIXEL
    # The city itself, but for a strip along the edge, where the game's own map of the woods fades out.
    inside = np.outer((row > south + STRIP) & (row < north - STRIP), (col > west + STRIP) & (col < east - STRIP))
    ground[inside] = 0

    # ---- heights, on the 16 m grid of terrain.bin and then thinned out
    cell, step = T["cell"], int(CELL / T["cell"])
    cols, rows = int((x1 - x0) / cell) + 1, int((top - bottom) / cell) + 1
    X, Y = np.meshgrid(x0 + np.arange(cols) * cell, top - np.arange(rows) * cell)
    dsm, tr = merge([rasterio.open(p) for p in sorted((raw / "dem").glob("*.tif"))], bounds=(*(lo - 0.01), *(hi + 0.01)))
    c, r = ~tr * (ORIGIN[0] + X / k[0], ORIGIN[1] + Y / k[1])
    z = ndi.map_coordinates(dsm[0].astype(float), [r - 0.5, c - 0.5], order=1, mode="nearest")
    built = rasterize(houses["geometry"], (rows * 4, cols * 4), transform=Affine(cell / 4, 0, x0 - cell / 2, 0, -cell / 4, top + cell / 2), dtype="uint8")
    built = built.reshape(rows, 4, cols, 4).mean(axis=(1, 3))
    h = np.maximum(bare_ground(z, built) - QUAY, 0)
    sea = rasterize([g for g in wet if g.area > 1e5], (rows, cols), transform=Affine(cell, 0, x0 - cell / 2, 0, -cell, top + cell / 2), dtype="uint8") > 0
    sea &= h < 3  # lakes lie higher
    h = np.minimum(h, np.maximum(ndi.distance_transform_edt(~sea) * cell - 1.5 * cell, 0) * 0.5)
    inner = read_heights(T, data)
    m = int(REACH / cell)
    fixed = np.zeros((rows, cols), bool)
    fixed[m:-m, m:-m] = True
    away, (i, j) = ndi.distance_transform_edt(~fixed, return_indices=True)
    known = np.zeros((rows, cols))
    known[m:-m, m:-m] = inner
    miss = ndi.gaussian_filter(np.where(fixed, known - h, 0)[i, j], 4)
    miss = np.where(away < 3, (known - h)[i, j], miss)
    fade = np.clip(1 - away * cell / BLEND, 0, 1)
    h = np.where(fixed, known, np.maximum(h + miss * fade * fade * (3 - 2 * fade), 0))
    at = lambda a, x, y: ndi.map_coordinates(a, [(top - y) / cell, (x - x0) / cell], order=1)
    thin = np.round(h[::step, ::step] / SCALE).astype("<i2")

    # ---- houses
    out = []
    raised = ndi.maximum_filter(z - QUAY - h, 3)  # what the radar saw above the ground: roofs
    for g, cls, tall, floors in zip(houses["geometry"], houses["class"], houses["height"], houses["num_floors"]):
        g = max(shapely.get_parts(g), key=lambda p: p.area) if g.geom_type != "Polygon" else g
        if g.geom_type != "Polygon" or cls in ("roof", "shelter", "carport"):
            continue
        x, y = g.centroid.coords[0]
        if not (x0 + 30 < x < x1 - 30 and bottom + 30 < y < top - 30) or in_city(g):
            continue
        d = np.hypot(max(west - x, x - east, 0), max(south - y, y - north, 0))
        if g.area < SMALL and d > NEAR or g.area < 12:
            continue
        ground_here = ground[int((top - y) / PIXEL), int((x - x0) / PIXEL)]
        if ground_here & 7 == KINDS.index("water"):
            continue
        if cls == "storage_tank":
            # As high as wide when small; the widest are some 18 m high.
            wide = 2 * np.sqrt(g.area / np.pi)
            out.append((x, y, wide, wide, 0, tall or np.clip(wide * 0.9, 5, 9 + wide * 0.17), 3))
            continue
        if not tall:
            n = floors or CLASS_FLOORS.get(cls)
            if g.area < 60:
                n = 1
            tall = n * 3.0 + 0.5 if n else 5.5 if g.area < 260 else float(np.clip(at(raised, np.array([x]), np.array([y]))[0], 4, 36))
        for bx, by, w, t, a in boxes(g):
            large = t > 17 or cls in ("industrial", "warehouse", "commercial", "retail") or g.area > 2500
            kind = 2 if large else 0 if tall < 8 and g.area < 400 else 1
            out.append((bx, by, w, t, a, tall, kind))
    out = np.array(out)
    q = lambda v, unit: np.clip(np.round(v / unit), 1, 255).astype(np.uint8)
    hx, hz = np.round((out[:, 0] - x0) / UNIT).astype(np.int64), np.round((top - out[:, 1]) / UNIT).astype(np.int64)
    order = np.lexsort((hz, hx // 400))
    out, hx, hz = out[order], hx[order], hz[order]
    two = lambda v: (v.astype("<u2") & 255).astype(np.uint8).tobytes() + (v.astype("<u2") >> 8).astype(np.uint8).tobytes()
    columns = [two(hx), two(np.diff(hz, prepend=0) & 65535), *(a.tobytes() for a in (q(out[:, 2], UNIT), q(out[:, 3], UNIT),
               (np.round(out[:, 4] / 180 * 256).astype(int) & 255).astype(np.uint8), q(out[:, 5], 0.25), out[:, 6].astype(np.uint8)))]

    # ---- streets
    pieces = []
    for kind, bridge, line in lines:
        xy = shapely.get_coordinates(line)
        q2 = np.round(np.stack([xy[:, 0] - x0, top - xy[:, 1]], 1) / UNIT).astype(np.int64)
        pieces += [(kind | bridge << 4, q2[i:i + 255]) for i in range(0, max(len(q2) - 1, 1), 254)]
    pieces = [pieces[i] for i in np.lexsort(([p[0][1] for _, p in pieces], [p[0][0] // 800 for _, p in pieces]))]
    step2 = np.diff(np.concatenate([p for _, p in pieces]), axis=0, prepend=0)
    zigzag = lambda v: (v << 1) ^ (v >> 63)
    street = [bytes(k for k, _ in pieces), bytes(len(p) for _, p in pieces), two(zigzag(step2[:, 0])), two(zigzag(step2[:, 1]))]

    head = {"x0": x0, "z0": -top, "cell": CELL, "cols": thin.shape[1], "rows": thin.shape[0], "scale": SCALE, "pixel": PIXEL, "width": W, "height": H,
            "houses": len(out), "streets": len(pieces), "points": len(step2), "widths": list(STREETS.values()), "unit": UNIT, "kinds": KINDS, "source": f"Overture Maps {RELEASE}, Copernicus DEM GLO-30"}
    parts = [json.dumps(head, separators=(",", ":")).encode() + b"\n", pack_heights(thin), ground.tobytes(), *columns, *street]
    whole = pack(b"".join(parts))
    (data / "outskirts.bin").write_bytes(whole)
    print(f"{len(whole) / 1e3:.0f} kB: heights {len(gzip.compress(parts[1])) / 1e3:.0f}, ground {len(gzip.compress(parts[2])) / 1e3:.0f}, "
          f"{len(out)} house boxes {len(gzip.compress(b''.join(columns))) / 1e3:.0f}; kinds {np.bincount(out[:, 6].astype(int))}, "
          f"{len(pieces)} streets of {len(step2)} points {len(gzip.compress(b''.join(street))) / 1e3:.0f}")
    print("ground, share outside the city:", dict(zip(KINDS, (np.bincount(ground[~inside] & 7, minlength=6) / (~inside).sum()).round(3))), "trees", ok.sum())


def read_heights(T, data):
    """The heights of terrain.bin, m."""
    b = gzip.decompress((data / "terrain.bin").read_bytes())
    n = T["cols"] * T["rows"]
    z = np.frombuffer(b, np.uint8, n).astype(np.int64) | np.frombuffer(b, np.uint8, n, n).astype(np.int64) << 8
    d = (z >> 1) ^ -(z & 1)
    return d.reshape(T["rows"], T["cols"]).cumsum(0).cumsum(1) * T["scale"]


if __name__ == "__main__":
    a = sys.argv[1:]
    main(pathlib.Path(a[0] if a else "data-raw"), pathlib.Path(a[1] if len(a) > 1 else "public/data"))
