"""Car parks as areas: the asphalt between the rows and round them, where the ground would show as grass or yard -> public/data/car-parks.json (T16).

Usage: python3 -I pipeline/extract_overture.py data-raw infrastructure
       python3 -I pipeline/car_park_ground.py data-raw public/data          after all that changes houses, lawns and roads
Needs pyarrow and shapely. src/traffic/parked.js lays the asphalt. Left out: garages, roofs, bays along a street (bays.py has those), and what
the map calls gravel, sand or stone. What the map does not call anything is taken for asphalt. Cut out: houses, lawns, water, rails, streets with a pavement.

{"areas": [[outer ring, holes...], ...]}, rings as flat x, y in dm (x east, y north).
"""
import json, pathlib, sys
import pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union
from shapely.strtree import STRtree

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build_city import CLIP, dm, proj_geom
from car_parks import in_court

KINDS = {None, "surface"}                       # tag parking=
MADE = {None, "asphalt", "paved", "concrete"}   # surface
GREEN = {"grass", "garden", "flowerbed", "meadow", "pitch", "playground", "plaza", "pedestrian", "gravel", "sand", "allotments", "cemetery", "grave_yard"}
STREETS = {"motorway": 5, "trunk": 5, "primary": 8, "secondary": 7.5, "tertiary": 6.5, "residential": 5.6, "unclassified": 5.5, "living_street": 3}  # m from the middle: half the street, and its pavement
RAIL = 1.9
LEAST, THIN = 40, 0.8                           # m2; m: half the width of slivers that go


def shape(rings):
    """Outer ring and holes: some car parks lie in the court of a house or the gap of a lawn."""
    outer, *holes = [[(r[i] / 10, r[i + 1] / 10) for i in range(0, len(r), 2)] for r in rings if len(r) >= 6] or [[]]
    return Polygon(outer, holes).buffer(0)


def line(s):
    return LineString([(s["p"][i] / 10, s["p"][i + 1] / 10) for i in range(0, len(s["p"]), 2)])


def polygons(g):
    return [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon"]


def find(raw, out, wanted):
    """The areas of the car parks in raw/infrastructure.parquet that wanted() says yes to, and their size in m2."""
    out = pathlib.Path(out)
    read = lambda name, key: json.loads((out / f"{name}.json").read_text(encoding="utf-8"))[key]
    blocks = [shape(b["r"]) for b in read("buildings", "buildings")]
    blocks += [shape(a["r"]) for a in read("landuse", "landuse") if a["c"] in GREEN]
    blocks += [shape(w["r"]) for w in read("water", "water") if w.get("r")]
    for s in read("roads", "segments"):
        if s.get("tu") or s.get("br") or len(s["p"]) < 4:
            continue
        half = RAIL if s["t"] == "rail" else STREETS.get(s["c"])
        if half:
            blocks.append(line(s).buffer(half, cap_style="flat"))
    tree, areas, total = STRtree(blocks), [], 0
    for r in pq.read_table(pathlib.Path(raw) / "infrastructure.parquet", columns=["class", "geometry", "level", "surface", "source_tags"]).to_pylist():
        tags = dict(r["source_tags"] or [])
        if r["class"] != "parking" or r["level"] or tags.get("parking") not in KINDS or r["surface"] not in MADE or tags.get("location") == "underground" or tags.get("covered", "no") != "no":
            continue
        g = proj_geom(wkb.loads(r["geometry"]))
        if g.geom_type not in ("Polygon", "MultiPolygon") or not wanted(g) or in_court(g):
            continue
        g = g.buffer(0)
        left = g.difference(unary_union([blocks[k] for k in tree.query(g)])).buffer(-THIN, join_style="mitre").buffer(THIN, join_style="mitre").simplify(0.15)
        for p in polygons(left):
            if p.area >= LEAST:
                p = p.normalize()
                areas.append([dm(list(ring.coords)[:-1]) for ring in (p.exterior, *p.interiors)])
                total += p.area
    return sorted(areas), total


def main(raw, out):
    areas, total = find(raw, out, CLIP.contains)
    text = '{"areas":[\n' + ",\n".join(json.dumps(a, separators=(",", ":")) for a in areas) + "\n]}\n"
    (pathlib.Path(out) / "car-parks.json").write_text(text, encoding="utf-8")
    print(f"{len(areas)} areas, {total / 1e4:.1f} ha, {len(text) / 1e3:.0f} kB")


if __name__ == "__main__":
    main(*sys.argv[1:3])
