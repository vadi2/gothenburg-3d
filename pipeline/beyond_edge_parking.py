"""Car parks, parking bays and cars along the kerb beyond the old edge of the map, between the real houses and streets there (T14).

Usage: python3 -I pipeline/beyond_edge_parking.py [RAW_DIR] [DATA_DIR [listed]]   (defaults: data-raw public/data; `listed`: only on the ground in LISTED)
Run after beyond_edge_streets.py, bays.py, torpa_bays.py, car_park_ground.py and asphalt_yards.py, then car_park_bays.mjs and
car_park_fill.py with "new". It only adds: what is traced by
hand there stays, and running it again changes nothing. Fetches what Overture Maps has of car parks into RAW_DIR/beyond.

The same steps as in the city: car_parks.py marks the aisles in roads.json, bays.py finds the other bays for bays.json, and
car_park_ground.py the asphalt for car-parks.json. The cars along the kerb come from kerb_parking.py, which knows these strips too.
"""
import bisect, json, pathlib, subprocess, sys

import pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union
from shapely.strtree import STRtree

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import bays, car_park_ground, car_parks, extract_overture, pack
from beyond_edge import lonlat
from beyond_edge_streets import STRIPS, line_of
from build_city import CLIP, proj_geom

# x, y in metres: ground beyond the strips whose houses come from a list of their own, biskopsgarden-west.json (T66); its streets are those of outskirts.js
LISTED = [box(-5005, -300, -4500, 1000)]
BEYOND = unary_union([*STRIPS.values(), *LISTED])
ALL = unary_union([CLIP, BEYOND.buffer(0.1)])  # a car park across the old edge is in neither part by itself
SAME = 2.2  # m: a bay whose middle is so near one that the game has is that one
# src/features/far-yards.js lays yards and fills bays of its own, traced by hand: its lists are read too, and come first. So are those of the places with a file of their own.
FAR = ["far-yards-plan.js", "far-yards-south.js"]
CLEAR = 4.6  # m from the middle of one of its bays to one from here: nose to nose it is 5
DECK = box(-2220, -4425, -2170, -4375)  # m: the deck by the hospital, which deck-cars.js fills
ON = 3.0    # m: and so is a whole row, if most of its bays are so near: traced a little beside where the map has it


def fetch(raw):
    folder = raw / "beyond"
    if not (folder / "infrastructure.parquet").exists():
        x0, y0, x1, y1 = ALL.bounds
        (west, south), (east, north) = lonlat(x0, y0), lonlat(x1, y1)
        extract_overture.BBOX = dict(xmin=west, xmax=east, ymin=south, ymax=north)
        extract_overture.main(folder, {"infrastructure"})
    return folder


def middles(row):
    """The middle of every bay of a row of bays.json, in metres."""
    x0, y0, x1, y1 = (v / 10 for v in row[:4])
    n = row[4]
    return [Point(x0 + (x1 - x0) * k / max(1, n - 1), y0 + (y1 - y0) * k / max(1, n - 1)) for k in range(n)]


def far_yards():
    """The middles of the bays of far-yards.js, and its yards as one shape. Needs node: some rows are worked out there."""
    yards = pathlib.Path(__file__).resolve().parents[1] / "src/yards"
    files = json.dumps([f.as_uri() for f in [*(yards / name for name in FAR), *sorted((yards / "far").glob("*.js"))]])
    ask = f"const all = await Promise.all({files}.map((f) => import(f))); console.log(JSON.stringify([all.flatMap((m) => m.ROWS ?? []), all.flatMap((m) => m.YARDS ?? [])]))"
    rows, yards = json.loads(subprocess.run(["node", "--input-type=module", "-e", ask], capture_output=True, text=True, check=True).stdout)
    found = [p for x0, z0, x1, z1, n, *_ in rows for p in middles([x0 * 10, -z0 * 10, x1 * 10, -z1 * 10, n])]
    return STRtree(found), unary_union([Polygon(outer, holes).buffer(0) for outer, *holes in ([[(x, -z) for x, z in ring] for ring in yard] for yard in yards)])


def main(raw, data, ground=ALL):
    folder = fetch(raw)
    read = lambda name: json.loads((data / f"{name}.json").read_text(encoding="utf-8"))
    rows = read("bays")["rows"]
    have = STRtree([p for r in rows for p in middles(r)])
    near = lambda p, far: len(have.query(p, predicate="dwithin", distance=far)) > 0
    theirs, yards = far_yards()
    new = lambda p: BEYOND.contains(p) and ground.contains(p) and not near(p, SAME) and not DECK.contains(p) and not len(theirs.query(p, predicate="dwithin", distance=CLEAR))
    marks = [(r, g) for r, g in ((r, proj_geom(wkb.loads(r["geometry"]))) for r in pq.read_table(folder / "infrastructure.parquet", columns=["class", "geometry"]).to_pylist()) if new(g.centroid)]
    roads = read("roads")
    print(f"{car_parks.fix([s for s in roads['segments'] if len(s['p']) > 3 and not CLIP.contains(line_of(s))], marks)} service roads are aisles of a car park")
    pack.write_layer(data / "roads.json", roads)
    found = [r for r in bays.find(folder, data, lambda g: new(g.centroid)) if not any(near(p, SAME) for p in middles(r)) and sum(near(p, ON) for p in middles(r)) <= r[4] / 2]
    print(f"{sum(r[4] for r in found)} bays in {len(found)} rows are new")
    for r in found:
        bisect.insort(rows, r)  # rows that others wrote keep their place, so that two branches don't meet
    bays.write(data, rows)
    areas = read("car-parks")["areas"]
    old = unary_union([yards, *(car_park_ground.shape(a) for a in areas)])
    more = [a for a in car_park_ground.find(folder, data, lambda g: ground.contains(g) and not CLIP.contains(g))
            if car_park_ground.shape(a).intersection(old).area < car_park_ground.shape(a).area / 2]
    print(f"{len(more)} car parks are new")
    car_park_ground.write(data, areas + more)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "data-raw"), pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "public/data"), *([unary_union(LISTED)] if "listed" in sys.argv[3:] else []))
