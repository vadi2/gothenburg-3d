"""Car parks beyond the old edge of the map: their asphalt and their bays -> public/data/car-parks.json and bays.json (T16).

Usage: python3 -I pipeline/beyond_edge_car_parks.py RAW_DIR [DATA_DIR] [STRIP ...]   (defaults: public/data, and every strip)
Without names it also adds car parks in the strips that never had this done: east, hagen and southwest; and in the south,
where src/yards/far-yards-south.js has them, traced by hand.
Run after beyond_edge_streets.py, which fetches what the map has into RAW_DIR/streets-<strip>. As car_park_ground.py and bays.py do for the city. It only adds:
a car park that is there already, for the most part, or a row of bays, stays as it is, also one traced by hand. So running it again changes nothing.
"""
import json, pathlib, sys

from shapely.geometry import Point
from shapely.ops import unary_union

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import bays, car_park_ground
from beyond_edge_streets import STRIPS
from car_park_ground import LEAST, THIN, dm, polygons, shape

BAY = 2.5  # m between the middles of two bays


def places(row):
    """The middles of the bays of a row, in m."""
    x0, y0, x1, y1, n = row[:5]
    return [Point((x0 + (x1 - x0) * k / max(n - 1, 1)) / 10, (y0 + (y1 - y0) * k / max(n - 1, 1)) / 10) for k in range(n)]


def main(raw, out, only):
    path, strips = out / "car-parks.json", {name: STRIPS[name] for name in only or STRIPS}
    areas, rows = json.loads(path.read_text())["areas"], json.loads((out / "bays.json").read_text())["rows"]
    for name, strip in strips.items():
        folder = raw / f"streets-{name}"
        there, taken = unary_union([shape(a) for a in areas]), unary_union([p for r in rows for p in places(r)])
        new = [p for a in car_park_ground.find(folder, out, strip.contains)[0]
               for p in polygons(shape(a).difference(there).buffer(-THIN, join_style="mitre").buffer(THIN, join_style="mitre").simplify(0.15)) if p.area >= LEAST]
        areas += [[dm(list(ring.coords)[:-1]) for ring in (p.exterior, *p.interiors)] for p in (q.normalize() for q in new)]
        added = [r for r in bays.find(folder, out, strip.contains) if not any(taken.distance(p) < BAY / 2 for p in places(r))]
        rows += added
        print(f"{name}: {len(new)} areas of asphalt, {sum(p.area for p in new) / 1e4:.1f} ha, {sum(r[4] for r in added)} bays in {len(added)} rows")
    path.write_text('{"areas":[\n' + ",\n".join(json.dumps(a, separators=(",", ":")) for a in sorted(areas)) + "\n]}\n", encoding="utf-8")
    bays.write(out, rows)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "public/data"), sys.argv[3:])
