"""Lawns, pitches, allotments, woods and trees just beyond the edge of the map, round the houses of beyond_edge.py (T46).

Usage: python3 -I pipeline/beyond_edge_green.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
Run after crowns.py; pitches.py then takes the pitches out there from the same file. Running it again changes nothing: it replaces what it
added before. Needs what crowns.py needs, and fetches the land of Overture Maps for the wider area into RAW_DIR/edge.

build_city.py cuts everything off along a straight line, right through allotments and school yards, and beyond it outskirts.js sowed a coarse
wood. Within ROUND m of the line, and in the strips with real houses, the ground now lies as it does in the city. In the strips the trees do too:
those that are mapped, those the city has surveyed, one under each crown seen from space, and woods for trees.js to fill. outskirts.js sows
none there: see REAL in src/core/beyond-edge.js.
"""
import json, pathlib, sys, time
from concurrent.futures import ProcessPoolExecutor

import numpy as np
import pyarrow.dataset as ds
import pyarrow.fs as pafs
import pyarrow.parquet as pq
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage
from scipy.spatial import cKDTree

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import asphalt_yards, beyond_edge, canopy, crowns, pack
from build_city import CLIP, M_PER_DEG_LAT, M_PER_DEG_LON, ORIGIN, polys, proj_geom, rings
from build_trees import ROW_STEP, kind
from extract_overture import RELEASE, THEMES
from measure_heights import Remote

ROUND = 150                                 # m beyond the line all around: the other half of what it cuts through
STRIPS = {name: shapely.box(*area).difference(CLIP) for name, (area, _) in beyond_edge.STRIPS.items()}
NEAR = shapely.union_all([CLIP.buffer(ROUND, join_style="mitre"), *STRIPS.values()]).difference(CLIP)
WIDE = -4300, -4600, 4800, 2700             # m west, south, east, north: what is fetched
SMALL = 20                                  # m2, as in build_city.py
WOOD = 150                                  # m2, as in build_trees.py
# canopy.json: m east and south of its first square, and how many squares of 10 m a row has. trees.js has the same numbers. crowns.py fills those of the city
WEST, NORTH, ACROSS = -4200, -3000, 884
SQUARES = {"east": (3700, 1920, 2120), "southwest": (-4200, -3030, 2610)}  # west, north and side of a square round each strip, m
TILES = {"east": (3000, -1000, 5000, 2000), "southwest": (-5000, -5000, -1000, -3000)}  # and whole km round it: west, south, east, north
# Sand in the yard of the school at (3870, 430), traced from the city's aerial photo of 2025, m
SAND = [[(3855.6, 405.4), (3861.5, 403.9), (3876.5, 411.3), (3880.4, 407.0), (3888.3, 403.1), (3890.6, 401.5), (3890.2, 394.4), (3883.5, 388.9), (3883.5, 375.5), (3863.9, 375.5), (3859.1, 380.2), (3856.0, 390.5), (3852.8, 403.1)],
        [(3876.9, 459.8), (3885.9, 459.0), (3889.8, 462.1), (3885.5, 474.7), (3896.1, 475.5), (3896.9, 466.9), (3906.4, 463.7), (3904.8, 447.2), (3900.9, 451.9), (3893.0, 455.0), (3887.5, 453.5), (3882.0, 445.6)],
        [(3848.9, 418.0), (3859.1, 422.0), (3867.0, 426.7), (3876.5, 419.6), (3876.5, 412.5), (3862.3, 403.9), (3852.8, 407.8)]]
FULL = {"pitch", "sand", "plaza", "pedestrian", "playground", "construction"}       # no tree by a guess from space there


def fetch(raw, name):
    """A layer of Overture Maps for the wider area."""
    path = raw / "edge" / f"{name}.parquet"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        f, (x0, y0), (x1, y1) = (lambda k: ds.field("bbox", k)), beyond_edge.lonlat(*WIDE[:2]), beyond_edge.lonlat(*WIDE[2:])
        where = (f("xmax") >= x0) & (f("xmin") <= x1) & (f("ymax") >= y0) & (f("ymin") <= y1)
        s3 = pafs.S3FileSystem(anonymous=True, region="us-west-2")
        pq.write_table(ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme={THEMES[name]}", filesystem=s3, format="parquet").to_table(filter=where), path, compression="zstd")
    return pq.read_table(path).to_pylist()


def shape(ring_list):
    return shapely.make_valid(shapely.Polygon(np.reshape(ring_list[0], (-1, 2)) / 10, [np.reshape(h, (-1, 2)) / 10 for h in ring_list[1:]]))


def outside(item):
    return not CLIP.buffer(0.2).contains(shape(item["r"]).representative_point())


def lawns(raw):
    out, asphalt = [], shapely.union_all([asphalt_yards.outline(yard) for yard in asphalt_yards.YARDS.values()])
    for r in fetch(raw, "land_use"):
        ground = shapely.make_valid(proj_geom(shapely.from_wkb(r["geometry"]))).intersection(NEAR)
        # The yards were traced from the photo, so they know better than the map where a lawn ends; asphalt_yards.py would cut the lawn out of them
        for p in polys(ground if r["class"] in ("pitch", "playground") else ground.difference(asphalt)):
            if p.area >= SMALL and (rg := rings(p)):
                out.append({"r": rg, "c": r["class"], "new": 1})
    return out + [{"r": rings(shapely.Polygon(p)), "c": "sand", "new": 1} for p in SAND]


def mapped(raw, strip):
    """The trees that somebody has mapped in a strip, by kind, and the outlines of its woods."""
    trees, rows, woods = {}, [], []
    for r in fetch(raw, "land"):
        if r["class"] not in ("tree", "tree_row", "forest", "wood"):
            continue
        g = shapely.make_valid(proj_geom(shapely.from_wkb(r["geometry"]))).intersection(strip)
        if g.is_empty:
            continue
        sort = kind(dict(r["source_tags"] or []))
        if g.geom_type == "Point":
            trees.setdefault(sort, []).append((g.x, g.y))
        elif r["class"] == "tree_row":
            rows.append((g, "broad" if sort == "any" else sort))
        else:
            woods += [p for p in polys(g) if p.area > WOOD]
    for g, sort in rows:  # single trees, where nobody has drawn those one by one
        there = cKDTree(np.array([p for v in trees.values() for p in v]))
        found = [g.interpolate(i / n, normalized=True).coords[0][:2] for n in [max(1, round(g.length / ROW_STEP))] for i in range(n + 1)]
        trees.setdefault(sort, []).extend(p for p in found if there.query(p)[0] > ROW_STEP * 0.75)
    return trees, woods


def painted(shapes, west, north, side):
    """A mask with one square a metre."""
    im = Image.new("1", (side, side))
    d = ImageDraw.Draw(im)
    for g in shapes:
        for p in polys(g):
            for k, ring in enumerate([p.exterior, *p.interiors]):
                d.polygon([(x - west, north - y) for x, y in np.array(ring.coords)[:, :2]], fill=k == 0)
    return np.array(im)


def evergreens(raw, areas):
    """For each area (m, west, south, east, north, whole km) a mask with one square per crowns.FINE m: True where it is evergreen, if it is wood at all."""
    cut = {}
    tiles = {(i, j): None for x0, y0, x1, y1 in areas for j in range(y1 // 1000 - 1, y0 // 1000 - 1, -1) for i in range(x0 // 1000, x1 // 1000)}
    spots = {q: [(i, j) for i in range(q[0] // 1000, q[2] // 1000 + 1) for j in range(q[1] // 1000, q[3] // 1000 + 1)
                 if 1000 * i < q[2] and 1000 * j < q[3]] for q in (*crowns.GREEN, *crowns.BROWN)}
    wanted = list(dict.fromkeys([*tiles, *(t for ts in spots.values() for t in ts)]))
    with ProcessPoolExecutor(3) as pool:
        look = dict(zip(wanted, pool.map(crowns.colour, crowns.photo(raw, wanted))))
    for q, ts in spots.items():  # a place may lie across two tiles
        cut[q] = np.concatenate([crowns.patch(look[i, j], [max(q[0], 1000 * i), max(q[1], 1000 * j), min(q[2], 1000 * i + 1000), min(q[3], 1000 * j + 1000)], 1000 * i, 1000 * j + 1000) for i, j in ts])
    green = crowns.evergreen([cut[q] for q in crowns.GREEN], [cut[q] for q in crowns.BROWN])
    return [np.concatenate([np.concatenate([green(look[i, j]) for i in range(x0 // 1000, x1 // 1000)], 1) for j in range(y1 // 1000 - 1, y0 // 1000 - 1, -1)]) for x0, y0, x1, y1 in areas]


def main(raw="data-raw", out="public/data"):
    raw, out, t0 = pathlib.Path(raw), pathlib.Path(out), time.time()
    layer = lambda name: json.loads((out / f"{name}.json").read_text(encoding="utf-8"))
    land = [l for l in layer("landuse")["landuse"] if not outside(l)]
    beyond = lawns(raw)
    pack.write_layer(out / "landuse.json", {"landuse": land + beyond})

    data = layer("trees")
    margin = CLIP.buffer(0.3)  # places are stored to 4 dm
    for name, v in data["trees"].items():
        q = np.reshape(v, (-1, 2))
        data["trees"][name] = [int(k) for k in q[shapely.contains_xy(margin, q / 10)].ravel()]
    data["woods"] = [w for w in data["woods"] if not outside(w)]
    young = data["trees"].pop("young", None)
    left = (crowns.WEST - WEST) // canopy.SQUARE
    rows = [r["h"] if len(r["h"]) == ACROSS else "0" * left + r["h"] for r in layer("canopy")["rows"]]
    rows = np.array([list(r.ljust(ACROSS, "0")) for r in rows])
    x, y = np.meshgrid(WEST + (np.arange(ACROSS) + 0.5) * canopy.SQUARE, -NORTH - (np.arange(len(rows)) + 0.5) * canopy.SQUARE)
    rows[~shapely.contains_xy(CLIP, x, y)] = "0"

    city, needle = crowns.surveyed(raw)
    houses = [shape(b["r"]) for b in layer("buildings")["buildings"] if len(b["r"][0]) > 6]
    water = [shape(w["r"]) for w in layer("water")["water"] if "r" in w and len(w["r"][0]) > 6]
    streets = [(shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10), s) for s in layer("roads")["segments"] if s["t"] == "road" and not s.get("tu") and len(s["p"]) > 3]
    house_at, full = shapely.STRtree(houses), [shape(l["r"]) for l in beyond if l["c"] in FULL]
    dark = dict(zip(STRIPS, evergreens(raw, [TILES[name] for name in STRIPS])))
    for name, strip in STRIPS.items():
        found, woods = mapped(raw, strip)
        west, north, side = SQUARES[name]
        inside = lambda mask, p: mask[(north - p[:, 1]).astype(int).clip(0, side - 1), (p[:, 0] - west).astype(int).clip(0, side - 1)]
        tall = canopy.heights(raw, west, north, side, ORIGIN, M_PER_DEG_LON, M_PER_DEG_LAT, Remote, f"heights-{name}")
        forest = painted(woods, west, north, side)
        built = painted([houses[i] for i in house_at.query(strip.buffer(30))] + water, west, north, side)
        road = painted([g.buffer(s.get("w", 40) / 20) for g, s in streets if g.intersects(strip)], west, north, side)
        # Evergreens as in crowns.py: in woods every green patch, elsewhere only where the crowns are seen from space as well
        seen = np.kron(dark[name], np.ones((crowns.FINE,) * 2, bool))[TILES[name][3] - north:, west - TILES[name][0]:][:side, :side]
        green = np.pad(seen, [(0, side - n) for n in seen.shape]) & (forest | (tall >= canopy.LEAST)) & ~built & ~road
        green = ndimage.binary_opening(green, np.ones((4, 4)))
        parts, _ = ndimage.label(green)
        green &= (np.bincount(parts.ravel()) >= crowns.STANDS * crowns.FINE ** 2)[parts]
        under, conifers = ndimage.uniform_filter(green.astype(np.float32), 6) > 0.8, cKDTree(city[needle])
        for sort in ("any", "broad"):  # a trunk under a green crown, or beside a surveyed conifer, is that conifer
            q = np.array(found[sort])
            found[sort] = q[~((conifers.query(q)[0] <= crowns.SAME) | (inside(under, q) if sort == "any" else False))]
        old = np.concatenate([np.reshape(v, (-1, 2)) / 10 for v in data["trees"].values()])
        known = np.concatenate([old, *(np.array(v) for v in found.values())])
        # The city's surveyed trees, unless they are mapped or a house stands there by now
        mine = shapely.contains_xy(strip, city) & (cKDTree(known).query(city)[0] > crowns.SAME)
        mine[np.unique(house_at.query(shapely.points(city), "dwithin", crowns.WALL)[0])] = False
        found["city"], found["cityneedle"] = city[mine & ~needle], city[mine & needle]
        known = np.concatenate([known, city[mine]])
        rand, n = np.random.default_rng(1621), int(side / crowns.STAND)
        i, j = (v.ravel() for v in np.meshgrid(np.arange(n), np.arange(n)))
        spot = np.c_[west + (i + rand.uniform(0.15, 0.85, n * n)) * crowns.STAND, north - (j + rand.uniform(0.15, 0.85, n * n)) * crowns.STAND]
        spot = spot[inside(green, spot) & shapely.contains_xy(strip, spot)]
        found["scotspine"] = spot[cKDTree(known).query(spot)[0] > 3.4]
        known = np.concatenate([known, found["scotspine"]])
        # One under each crown that is on no map
        shut = forest | built | road | painted(full, west, north, side) | ~painted([strip], west, north, side)
        found["seen"] = canopy.tops(tall, known, shut, west, north)
        for sort, places in found.items():
            q = crowns.snapped(np.reshape(places, (-1, 2)))
            data["trees"].setdefault(sort, []).extend(int(v) for v in q[~shapely.contains_xy(margin, q / 10)].ravel())  # one that is now on the line would be the city's next time
        data["woods"] += [{"r": rg} for p in woods if (rg := rings(p.simplify(1.5)))]
        # Heights, only beyond the line
        letters = np.array([list(r["h"]) for r in canopy.squares(tall, np.concatenate([known, np.reshape(found["seen"], (-1, 2))]), forest, west, north)])
        n, a, b = len(letters), (-north - NORTH) // canopy.SQUARE, (west - WEST) // canopy.SQUARE
        x, y = np.meshgrid(west + (np.arange(n) + 0.5) * canopy.SQUARE, north - (np.arange(n) + 0.5) * canopy.SQUARE)
        r, c = np.nonzero(shapely.contains_xy(strip, x, y))
        rows[a + r, b + c] = letters[r, c]
        print(name, {k: len(v) for k, v in found.items()}, f"{len(woods)} woods, {sum(p.area for p in woods) / 1e4:.0f} ha")
    if young:
        data["trees"]["young"] = young  # last in the list
    pack.write_layer(out / "trees.json", data)
    pack.write_layer(out / "canopy.json", {"rows": [{"h": "".join(r)} for r in rows]})
    print(f"{len(beyond)} lawns, pitches and the like; {time.time() - t0:.0f} s")


if __name__ == "__main__":
    main(*sys.argv[1:])
