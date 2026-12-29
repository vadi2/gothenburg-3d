"""The drives of the garages at Håkansdal in Tuve, area "tuverows" of far_houses.py: asphalt from each gate to the edge of its lane (T73). The aerial photo has one before every garage.
Writes src/yards/far/tuve-rows.js. Usage: python3 -I pipeline/tuve_drives.py [data-raw]   (after far_houses.py, which fetches the lanes; again when the garages change)
"""
import json, math, pathlib, sys

import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import beyond_edge as edge
import far_houses, far_layers

HALF_LANE, LONGEST = 2.6, 25  # m
raw, area = pathlib.Path((sys.argv[1:] or ["data-raw"])[0]), far_houses.AREAS["tuverows"]
far_houses.DRIVEN = {"residential"}  # not the drives themselves, which the map has as service roads
lanes = shapely.union_all(far_houses.lanes(raw / "streets-tuverows.parquet", area)).buffer(HALF_LANE)
yards = []
far_layers.main()
for b in json.loads(pathlib.Path("public/data/far-houses.json").read_text())["buildings"]:
    home = edge.outline(b)
    if b.get("c") != "garage" or not shapely.box(*area).contains(home.centroid):
        continue
    ring, way = list(home.exterior.coords)[:-1], b["d"] * math.pi / 4
    walls = [(p, q) for p, q in zip(ring, ring[1:] + ring[:1])]
    p, q = max(walls, key=lambda w: ((w[0][0] + w[1][0]) / 2 - home.centroid.x) * math.cos(way) + ((w[0][1] + w[1][1]) / 2 - home.centroid.y) * math.sin(way))  # the one with the gate
    long = math.dist(p, q)
    out = max(((q[1] - p[1]) / long, (p[0] - q[0]) / long), ((p[1] - q[1]) / long, (q[0] - p[0]) / long), key=lambda n: n[0] * math.cos(way) + n[1] * math.sin(way))
    ends = [shapely.LineString([c, (c[0] + LONGEST * out[0], c[1] + LONGEST * out[1])]).intersection(lanes) for c in (p, q)]
    if any(e.is_empty for e in ends):
        print("no lane before the garage at", round(home.centroid.x), round(-home.centroid.y))
        continue
    far = [shapely.Point(c).distance(e) for c, e in zip((p, q), ends)]
    corners = [p, q, *((c[0] + f * out[0], c[1] + f * out[1]) for c, f in ((q, far[1]), (p, far[0])))]
    yards.append("[[" + ", ".join(f"[{x:.1f}, {-y:.1f}]" for x, y in corners) + "]]")
west, south, east, north = area
pathlib.Path("src/yards/far/tuve-rows.js").write_text(f"""// The ten rows of steep gables at Håkansdal, north-east of the hill in Tuve: the area "tuverows" of pipeline/far_houses.py. Written by pipeline/tuve_drives.py.
export const BUILT = [[{west}, {-north}, {east}, {-south}]];
export const YARDS = [ // the drives before the garages
  {f",{chr(10)}  ".join(yards)},
];
""")
print(len(yards), "drives")
