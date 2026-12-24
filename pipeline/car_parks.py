"""Mark the aisles of car parks that the map calls plain service roads (T24), and take away car parks that are not there (T14).

Usage: python3 -I pipeline/car_parks.py RAW_DIR public/data/roads.json     then run road_ends.py and pack.py

RAW_DIR holds infrastructure.parquet from extract_overture.py, with every parking bay as an area of its own. A service road with
bays along at least half its length on one side gets "sc": "parking_aisle", as most aisles have already. The game then paves and
fills the bays (src/traffic/parked.js), where it used to draw a road that stops in the middle of a lawn. build_city.py calls fix().
Before that, uncar() removes the service roads inside COURTS; car_park_ground.py lays no asphalt there.
"""
import json, pathlib, sys

from shapely.geometry import LineString, Polygon
from shapely.strtree import STRtree

NEAR = 8.5    # m from the middle of the aisle to the middle of a bay: 3 m of aisle, half a bay of 5 m, and some slack
BAY = 2.5     # m along the aisle that a bay takes
LEAST = 4     # bays
# Paved courts that the map has as car parks, corners in metres (x east, y north), after the city's aerial photo of 2025:
COURTS = [
    [(2550, -2675), (2592, -2675), (2592, -2742), (2550, -2742)],  # Kallebäck, south of Gräddgatan: slabs, a lawn and beds
]


def in_court(shape):
    return any(Polygon(c).covers(shape) for c in COURTS)


def uncar(segs):
    """Returns how many roads were removed."""
    gone = [s for s in segs if s["t"] == "road" and s["c"] == "service" and len(s["p"]) >= 4
            and in_court(LineString([(x / 10, y / 10) for x, y in zip(s["p"][::2], s["p"][1::2])]))]
    segs[:] = [s for s in segs if s not in gone]
    return len(gone)


def fix(segs, rows):
    """rows: pairs of (row of the infrastructure table, its shape in metres). Returns how many roads were marked."""
    bays = [shape.centroid for row, shape in rows if row["class"] == "parking_space"]
    tree = STRtree(bays)
    count = 0
    for s in segs:
        if s["t"] != "road" or s["c"] != "service" or s.get("sc") or s.get("tu") or s.get("br"):
            continue
        line = LineString([(x / 10, y / 10) for x, y in zip(s["p"][::2], s["p"][1::2])])
        beside = 0
        for k in tree.query(line, predicate="dwithin", distance=NEAR):
            beside += 0 < line.project(bays[k]) < line.length  # not beyond an end
        if beside >= LEAST and beside * BAY >= line.length / 2:
            s["sc"] = "parking_aisle"
            count += 1
    return count


def main(raw, path):
    import pyarrow.parquet as pq
    from shapely import wkb
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
    from build_city import proj_geom
    data = json.loads(path.read_text(encoding="utf-8"))
    rows = [(r, proj_geom(wkb.loads(r["geometry"]))) for r in pq.read_table(raw / "infrastructure.parquet", columns=["class", "geometry"]).to_pylist()]
    print(f"{uncar(data['segments'])} service roads lay in a court")
    print(f"{fix(data['segments'], rows)} service roads are aisles of a car park")
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "public/data/roads.json"))
