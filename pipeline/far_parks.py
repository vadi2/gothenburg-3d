"""Ponds, lakes and brooks beyond the city's own streets, and the golf course at Hökälla: public/data/far-parks.json (T46).

Usage: python3 -I pipeline/far_parks.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
Run after build_terrain.py, build_outskirts.py and basins.py. Running it again moves a few points of the coarse grid at small ponds, no more (then pack the two .bin files as pack.py does). Sources: Overture Maps (OpenStreetMap, ODbL) for the shores and the mown ground;
the city's survey (Baskarta, CC0) for paths and trees, its aerial photo of 2025 (Ortofoto, CC0) for the long grass; heights of the trees from space (Meta and World Resources Institute, CC BY 4.0).

1. The ground map of outskirts.bin has water in pixels of 8 m, which the game showed as blue grass. Here is each shore as a line.
2. A lake is level: the height models leave many uneven, so the corners of every square it reaches into go to the height of the middle one under it, in terrain.bin and outskirts.bin.
"""
import gzip, json, pathlib, sys

import numpy as np
import pyarrow.dataset as ds
import pyarrow.fs as pafs
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import canopy
from build_city import CLIP, M_PER_DEG_LAT, M_PER_DEG_LON, ORIGIN, dm, polys, proj_geom
from extract_overture import RELEASE, THEMES
from far_cemeteries import LAYERS, flat, packed_trees, paths_between, survey
from level_streets import WIDTH
from measure_heights import M_LAT, M_LON, Remote

STILL, RUNNING = {"lake", "pond", "water", "reservoir"}, {"stream", "river"}
LEAST = 150    # m2 of water
JETTY = 2.5  # half the width of what is no shore: the map leaves jetties out of the water, and they would be tongues of grass
ALIKE = 8      # m that the heights of two lakes in one square of the coarse grid may differ for the smaller to take that of the larger
GRAZED = 0.1   # of a square: with less water in it its corners stay, or paths and houses beside a lake would tilt; the lake ends there
BESIDE = 0.2  # the steepest slope beside a lake that was levelled, for four cells and no further than the lake is wide: a path along the shore would lie askew
VERGE = 0.6    # m of ground on each side of a way across a water
ISLAND = 600   # m2: a smaller one is left out, for the ground map has water there
KNOWN = 0.3    # of a water that is in water.json: then the game has it
# The mown ground, the first on top, as in golf_grounds.py: its surface in features/pitches.js.
MOWN = {"bunker": "bunker", "green": "putting", "tee": "teeing", "fairway": "fairway"}
COLLAR = 1.5   # m round a green that are mown like a fairway
ROUND = 1.5    # m, the bends of a mower
BANK = 3       # m, those of a shore
COURSE = (-1800, -5152, -500, -3300)  # m, x east and z south; the land the game draws ends at z -5152
# Long yellow grass between the holes, x and z in m, off the city's aerial photo of 2025, to about 2 m.
LONG = [
    [(-1344, -5127), (-1322.5, -5128.5), (-1318.5, -5105), (-1322.5, -5077.5), (-1330, -5050), (-1316, -5030), (-1315, -5005), (-1325, -5010), (-1339, -5017.5), (-1344, -5030), (-1339, -5060), (-1330, -5085), (-1339, -5105)],
    [(-1300, -4835), (-1285, -4835), (-1255, -4805), (-1257.5, -4795), (-1275, -4797.5), (-1300, -4810)],
    [(-1350, -4767.5), (-1337.5, -4775), (-1317.5, -4760), (-1310, -4745), (-1322.5, -4727.5), (-1345, -4737.5), (-1351, -4752.5)],
    [(-1545, -4800), (-1515, -4785), (-1485, -4760), (-1465, -4735), (-1472.5, -4725), (-1495, -4735), (-1525, -4757.5), (-1540, -4780)],
    [(-1591, -4790), (-1575, -4801), (-1561, -4785), (-1565, -4757.5), (-1570, -4720), (-1581, -4696), (-1591, -4710), (-1595, -4750)],
    [(-1374, -5022.5), (-1365, -5022.5), (-1357.5, -5010), (-1360, -5000), (-1370, -5001)],
    [(-1350, -4965), (-1337.5, -4971), (-1322.5, -4950), (-1327.5, -4940), (-1342.5, -4947.5)],
]


def overture(name, box):
    """[(class, shape in m, y north)] of one theme in the box."""
    k = np.array([M_PER_DEG_LON, M_PER_DEG_LAT])
    lo, hi = np.array(box[:2]) / k + ORIGIN, np.array(box[2:]) / k + ORIGIN
    f = lambda side: ds.field("bbox", side)
    where = (f("xmax") >= lo[0]) & (f("xmin") <= hi[0]) & (f("ymax") >= lo[1]) & (f("ymin") <= hi[1])
    s3 = pafs.S3FileSystem(anonymous=True, region="us-west-2")
    t = ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme={THEMES[name]}", filesystem=s3, format="parquet").to_table(filter=where, columns=["id", "geometry", "class"]).sort_by("id")
    shapes = proj_geom(np.array([shapely.make_valid(g) for g in shapely.from_wkb(t["geometry"].to_pylist())], dtype=object))
    return [(c, g) for c, g in zip(t["class"].to_pylist(), shapes) if g.area > 0]


def heights(whole, first, head):
    """A grid of heights of outskirts.bin or terrain.bin that begins at a byte, in steps of head["scale"] m."""
    n, shape = head["cols"] * head["rows"], (head["rows"], head["cols"])
    z = np.frombuffer(whole, np.uint8, n, first).astype(np.int32) | np.frombuffer(whole, np.uint8, n, first + n).astype(np.int32) << 8
    return np.cumsum(np.cumsum(((z >> 1) ^ -(z & 1)).reshape(shape), axis=0), axis=1)


def head_of(whole):
    """The head of outskirts.bin, and the byte where its heights begin."""
    first = whole.index(b"\n") + 1
    return json.loads(whole[:first]), first


def level(data, lakes):
    """One height for each lake, in the city's grid and in that of the land around: that of the middle point of the finer grid. Returns the lakes, without the strips where the ground is not level."""
    grids = []
    for name in ("terrain", "outskirts"):
        whole = bytearray(gzip.decompress((data / f"{name}.bin").read_bytes()))
        head, first = head_of(whole) if name == "outskirts" else (json.loads((data / "terrain.json").read_text()), 0)
        q = heights(whole, first, head)
        at = shapely.points(*np.meshgrid(head["x0"] + np.arange(head["cols"]) * head["cell"], -head["z0"] - np.arange(head["rows"]) * head["cell"]))
        grids.append((name, whole, head, first, q, q.copy(), at, np.ones(q.shape, bool)))
    # Where the two grids meet, the land around takes the city's height near a lake: edge-seam.js would carry the difference into the water.
    (_, _, city, _, own, *_), (_, _, head, _, q, _, at, free) = grids
    x, z = shapely.get_x(at) - city["x0"], -shapely.get_y(at) - city["z0"]
    wide, deep = (city["cols"] - 1) * city["cell"], (city["rows"] - 1) * city["cell"]
    seam = (x >= 0) & (x <= wide) & (z >= 0) & (z <= deep) & ((x == 0) | (x == wide) | (z == 0) | (z == deep))
    free &= ~seam
    lakes = sorted(lakes, key=lambda p: -p.area)  # a point between two lakes belongs to the larger one
    shapely.prepare(lakes)
    levels = []
    for lake in lakes:
        c, height = lake.representative_point(), None
        for name, _, head, _, _, before, at, free in grids:
            under = free & shapely.dwithin(lake, at, 0.4 * head["cell"])
            here = before[under] * head["scale"]
            if len(here) < 3:  # a small pond, between them
                px, pz = (c.x - head["x0"]) / head["cell"], (-c.y - head["z0"]) / head["cell"]
                if not (0 <= px < head["cols"] - 1 and 0 <= pz < head["rows"] - 1):
                    continue
                corners = before[int(pz):int(pz) + 2, int(px):int(px) + 2]
                here = np.array([[1 - pz % 1, pz % 1] @ corners @ [1 - px % 1, px % 1] * head["scale"]])
            height = float(np.median(here))
            print(f"{name}: lake at ({c.x:.0f}, {-c.y:.0f}): {len(here)} points from {here.min():.1f} to {here.max():.1f} m, now {height:.1f}")
            break
        near = [h for h, other in zip(levels, lakes) if abs(h - height) < ALIKE and shapely.dwithin(lake, other, grids[1][2]["cell"])]
        levels.append(near[0] if near else height)
        for _, _, head, _, q, _, at, free in grids:
            under = free & shapely.dwithin(lake, at, 0.4 * head["cell"])
            free &= ~under
            q[under] = round(levels[-1] / head["scale"])
    # So do all corners of the squares that a lake reaches into, or its water would climb the bank in them. The city's own ground stays.
    def squares(lake, at, side):
        """Which squares of a grid the lake reaches into, the shapes of these, and what each holds of it."""
        mx, my = shapely.get_x(at[:-1, :-1]) + side, shapely.get_y(at[:-1, :-1]) - side
        x0, y0, x1, y1 = lake.bounds
        hit = np.nonzero((mx > x0 - side) & (mx < x1 + side) & (my > y0 - side) & (my < y1 + side))
        boxes = shapely.box(mx[hit] - side, my[hit] - side, mx[hit] + side, my[hit] + side)
        water = shapely.intersection(lake, boxes)
        there = shapely.area(water) > 0
        return tuple(i[there] for i in hit), boxes[there], water[there]

    corners = [(0, 0), (0, 1), (1, 0), (1, 1)]
    def around(lake, at, side):
        """The corners of the squares that hold enough of the lake."""
        (row, col), _, water = squares(lake, at, side)
        full = shapely.area(water) > min(GRAZED * (2 * side) ** 2, 0.2 * lake.area)
        under = np.zeros(at.shape, bool)
        for a, b in corners:
            under[row[full] + a, col[full] + b] = True
        return under

    for name, _, head, _, q, _, at, free in grids:
        if name == "terrain":
            free &= ~shapely.intersects(CLIP, at)
        for lake, height in zip(lakes, levels):
            under = around(lake, at, head["cell"] / 2)
            if name == "terrain":  # where the grids meet, the squares of the land around stand on points of this one
                joint = seam & around(lake, grids[1][6], grids[1][2]["cell"] / 2)
                under[(z[joint] / head["cell"]).astype(int), (x[joint] / head["cell"]).astype(int)] = True
            under &= free
            free &= ~under
            q[under] = round(height / head["scale"])
        for lake, height in zip(lakes, levels):
            bank = free & shapely.dwithin(lake, at, min(4 * head["cell"], lake.area ** 0.5))  # a pond on a slope digs no pit in it
            rise = BESIDE * shapely.distance(lake, at[bank])
            q[bank] = np.round(np.clip(q[bank], (height - rise) / head["scale"], (height + rise) / head["scale"]))
    _, _, head, _, q, _, at, _ = grids[1]
    seam &= shapely.dwithin(shapely.union_all(lakes), at, 4 * head["cell"])
    q[seam] = np.round(own[(z[seam] / city["cell"]).astype(int), (x[seam] / city["cell"]).astype(int)] * city["scale"] / head["scale"])
    # What is left of each lake: where all corners of a square are level.
    city_box, out = shapely.box(city["x0"], -city["z0"] - deep, city["x0"] + wide, -city["z0"]), []
    for lake, height in zip(lakes, levels):
        parts = []
        for name, _, head, _, q, _, at, _ in grids:
            part = lake.intersection(city_box) if name == "terrain" else lake.difference(city_box)
            if part.is_empty:
                continue
            (row, col), boxes, _ = squares(part, at, head["cell"] / 2)
            flat = np.max([np.abs(q[row + a, col + b] * head["scale"] - height) for a, b in corners], axis=0) < 0.2
            parts.append(part.intersection(shapely.union_all(boxes[flat])))
        rest = shapely.union_all(parts)
        if rest.area < lake.area - min(1000, 0.1 * lake.area):
            print(f"lake at ({lake.representative_point().x:.0f}, {-lake.representative_point().y:.0f}): {lake.area - rest.area:.0f} of {lake.area:.0f} m2 left out, for the ground is steep there")
        out += [p for p in polys(rest) if p.area >= min(LEAST, lake.area / 2)]
    for name, whole, _, first, q, before, *_ in grids:
        if (q == before).all():
            continue
        d = np.diff(np.diff(q, axis=1, prepend=0), axis=0, prepend=0)
        z, n = (d << 1) ^ (d >> 31), q.size
        whole[first:first + 2 * n] = (z & 255).astype(np.uint8).tobytes() + (z >> 8).astype(np.uint8).tobytes()
        (data / f"{name}.bin").write_bytes(gzip.compress(bytes(whole), 9, mtime=0))
    return out


def ways(data):
    """Every street and path of roads.json and of outskirts.bin, as wide as it is and VERGE more."""
    segments = json.loads((data / "roads.json").read_text())["segments"]
    out = [shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10).buffer(WIDTH.get(s["c"], 3) / 2 + VERGE) for s in segments if s["t"] == "road" and not s.get("br") and not s.get("tu")]
    text, columns = gzip.decompress((data / "outskirts.bin").read_bytes()).split(b"\n", 1)
    head = json.loads(text)
    streets, points = head["streets"], head["points"]
    last = np.frombuffer(columns, np.uint8)[-2 * streets - 4 * points:]  # as far_lanes.py reads them
    rest = last[2 * streets:].reshape(4, points).astype(np.uint16)
    zigzag = rest[[0, 2]] | rest[[1, 3]] << 8
    x, z = np.cumsum((zigzag >> 1).astype(np.int64) ^ -(zigzag & 1).astype(np.int64), 1) & 65535
    xy = np.c_[head["x0"] + x * head["unit"], -head["z0"] - z * head["unit"]]
    kinds, wide, green = last[:streets] & 15, head["widths"], (11, 12)  # hedges and beds, by their places in STREETS of build_outskirts.py
    return out + [shapely.LineString(p).buffer(wide[k] / 2 + VERGE) for k, p in zip(kinds, np.split(xy, np.cumsum(last[streets:2 * streets])[:-1])) if k not in green and len(p) > 1]


def rings(p):
    return [dm(r.coords[:-1]) for r in (p.exterior, *p.interiors)]


def smooth(g, bend):
    """Without the corners of a line drawn by hand; as it was if that takes something away."""
    for b in (bend, bend / 2):
        s = g.buffer(-b).buffer(2 * b).buffer(-b)
        if s.symmetric_difference(g).area < 0.05 * g.area:
            return s
    return g


def water(data, frame):
    known = [shapely.make_valid(shapely.Polygon(np.reshape(w["r"][0], (-1, 2)) / 10)) for w in json.loads((data / "water.json").read_text())["water"] if "r" in w]
    known = shapely.union_all(known)
    out = []
    for c, g in overture("water", frame.bounds):
        kind = "lake" if c in STILL else "stream" if c in RUNNING else None
        if not kind or g.area < LEAST or g.intersection(known).area > KNOWN * g.area or not g.difference(CLIP).intersects(frame):
            continue
        g = shapely.union_all([shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > ISLAND]) for p in polys(g)])
        g = smooth(g.buffer(JETTY).buffer(-JETTY), BANK).intersection(frame).difference(known).simplify(0.2 if g.area < 1e4 else 0.5)
        out += [(kind, p) for p in polys(g) if p.area >= LEAST]
    return out


def course(raw):
    """The golf course: its land, mown ground, paths and trees."""
    x0, z0, x1, z1 = COURSE
    frame, found = shapely.box(x0, -z1, x1, -z0), {}
    for c, g in overture("land_use", frame.bounds):
        found.setdefault(c, []).append(g.intersection(frame))
    shapes = {c: shapely.union_all(found[c] if c in ("tee", "bunker") else [smooth(g, ROUND) for g in found[c]]) for c in MOWN}
    shapes["fairway"] = shapes["fairway"].union(shapes["green"].buffer(COLLAR))
    land = shapely.union_all([*shapes.values(), *found["rough"]]).buffer(12).buffer(-10)
    ground, taken = [], shapely.Polygon()
    for c, surface in [*MOWN.items(), ("rough", "roughgrass")]:
        g = shapes[c] if c in MOWN else shapely.union_all([shapely.Polygon([(x, -z) for x, z in ring]).buffer(-6).buffer(12).buffer(-6) for ring in LONG])
        ground += [(surface, p) for p in polys(g.difference(taken).simplify(0.15)) if p.area > 4]
        taken = taken.union(g)
    south = shapely.transform(land, lambda v: v * [1, -1])
    here = {t: [] for sorts in LAYERS.values() for t in sorts}
    for layer in LAYERS:
        for t, g in survey(raw, layer, COURSE):
            here[t].append(g)
    paths = paths_between([g for t in LAYERS["kommunikation"] for g in here[t]], south)
    tall = canopy.heights(raw, -7000, 6000, 14000, ORIGIN, M_LON, M_LAT, Remote, "heights-outer")
    return {"land": [rings(p) for p in polys(land.simplify(0.5))], "ground": [[s, *rings(p)] for s, p in ground],
            "paths": [[flat(r)[:-2] for r in (p.exterior, *p.interiors)] for p in polys(paths)], "trees": packed_trees(here, south, paths, tall)}


def main(raw="data-raw", data="public/data"):
    raw, data = pathlib.Path(raw), pathlib.Path(data)
    head = head_of(gzip.decompress((data / "outskirts.bin").read_bytes()))[0]
    x0, y1 = head["x0"], -head["z0"]
    frame = shapely.box(x0, y1 - (head["rows"] - 1) * head["cell"], x0 + (head["cols"] - 1) * head["cell"], y1)
    wet = water(data, frame)
    wet = [("lake", p) for p in level(data, [p for c, p in wet if c == "lake"])] + [(c, p) for c, p in wet if c != "lake"]
    golf = course(raw)
    # A way goes across on a dam, with the water in a pipe below it: no bridge out there is on the map.
    lines = shapely.STRtree(across := ways(data) + [shapely.Polygon(np.reshape(p[0], (-1, 2)) / 10).buffer(VERGE) for p in golf["paths"]])
    dry = []
    for kind, p in wet:
        over = [across[i] for i in lines.query(p, "intersects")]
        dry += [(kind, q) for q in polys(p.difference(shapely.union_all(over)) if over else p) if q.area >= (LEAST / 5 if over else LEAST)]
        if over:
            print(f"ways across the {kind} at ({p.representative_point().x:.0f}, {-p.representative_point().y:.0f}): {len(over)}")
    wet = dry
    text = lambda v: json.dumps(v, separators=(",", ":"))
    listed = lambda items: "[\n" + ",\n".join(map(text, items)) + "\n]"
    path = data / "far-parks.json"
    path.write_text(f'{{"water":{listed([[c, *rings(p)] for c, p in wet])},\n"land":{listed(golf["land"])},\n"ground":{listed(golf["ground"])},\n"paths":{listed(golf["paths"])},\n"trees":{text(golf["trees"])}}}\n')
    print(f"{len(wet)} waters, {sum(p.area for _, p in wet) / 1e4:.0f} ha; {len(golf['ground'])} pieces of mown ground, {len(golf['paths'])} paths, {len(golf['trees']) // 4} trees; {path.stat().st_size / 1e3:.0f} kB")


if __name__ == "__main__":
    main(*sys.argv[1:])
