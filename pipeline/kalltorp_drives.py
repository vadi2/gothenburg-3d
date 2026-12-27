"""Drives, forecourts and patios between the houses of Kålltorp, x 3400 to 3816, z -1000 to -430 (T68): traced by eye off the city's aerial photo of 2025 (CC0) and
added to public/data/garden-paving.json. garden_paving.py finds too little here: the gardens are narrow, and most drives lie in the shade between two houses.

Usage: python3 -I pipeline/kalltorp_drives.py [DATA_DIR]       (default: public/data) As often as you like: it takes away what it laid before.
kalltorp-drives.json has [kind, [x, z], ...] for each piece, in metres, z to the south; the kinds are those of garden_paving.py. What of a piece a house or a way covers is left out.
"""
import json, pathlib, sys

import numpy as np
import shapely

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
from car_park_ground import line, polygons, shape
from garden_paving import WIDTH
from pack import in_lines

AREA = shapely.box(3399, 430, 3816, 1001)  # m east and north: all paving with its middle in here is this script's
LEAST = 1.5  # m2 of a piece
NARROW = 0.8  # m: slivers beside a wall or a street go


def main(out="public/data"):
    out = pathlib.Path(out)
    load = lambda name: json.loads((out / f"{name}.json").read_text(encoding="utf-8"))
    pieces = [(kind, shapely.Polygon([(x, -z) for x, z in ring])) for kind, *ring in json.loads((ROOT / "kalltorp-drives.json").read_text())]
    assert all(p.is_valid for _, p in pieces), [p.wkt for _, p in pieces if not p.is_valid]
    ground = shapely.union_all([p for _, p in pieces])
    near = lambda shapes: [g for g in shapes if g.intersects(ground)]
    data = load("garden-paving")
    assert all(AREA.covers(p.centroid) for _, p in pieces)
    kept = [r for r in data["paved"] if not AREA.covers(shape(r[1:]).centroid)]
    over = near([shape(b["r"]) for b in load("buildings")["buildings"] if b.get("c") not in ("roof", "carport")])
    over += near([line(s).buffer(WIDTH.get(s["c"], 1.2), cap_style="flat") for s in load("roads")["segments"] if s["t"] == "road" and not s.get("tu") and len(s["p"]) >= 4])
    over = shapely.union_all(over + near([shape(r[1:]) for r in kept]))
    dm = lambda ring: [int(v) for v in np.round(np.array(ring.coords)[:-1] * 10).ravel()]
    rows = []
    for kind, piece in pieces:
        left = piece.difference(over).buffer(-NARROW / 2, join_style="mitre").buffer(NARROW / 2, join_style="mitre")
        for p in polygons(shapely.set_precision(left & piece, 0.1)):
            if p.area > LEAST:
                rows.append([kind, dm(p.exterior), *(dm(r) for r in p.interiors)])
        over = over | piece
    paved = kept[:]
    for r in sorted(rows):  # what was there keeps its place, so that two pull requests can meet
        paved.insert(next((i for i, old in enumerate(paved) if old > r), len(paved)), r)
    (out / "garden-paving.json").write_text(in_lines({**data, "paved": paved}))
    print(f"{len(rows)} pieces of {len(pieces)}, {sum(shape(r[1:]).area for r in rows):.0f} m2")


if __name__ == "__main__":
    main(*sys.argv[1:])
