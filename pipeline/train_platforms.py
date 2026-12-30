"""The platforms of the railway stations, from OpenStreetMap -> public/data/train-platforms.json (T24).

Usage: python3 -I pipeline/train_platforms.py data-raw/goteborg.osm.pbf public/data        after all that changes the rails or the roofs there
The map has one area for each track; the two of an island share the line down its middle, and are one here.
{"platforms": [{"n": "1–2", "p": [x, z, l, r, ...], "roof": [from, to]}], "roofs": [[x, z], ...], "hall": [x, z, ...]}: every STEP m along that line, from the west, a point of it and
how far the platform reaches to the left and right of it (dm, as in the game: z to the south). roof: between which of those points one stands over it, if any.
roofs: a point in each roof of buildings.json that src/features/train-platforms.js draws instead; hall: what is left of the one that also covers the concourse.
"""
import json, pathlib, sys

import osmium
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import linemerge, unary_union
from shapely.strtree import STRtree

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build_city import proj_geom

STATIONS = {"Central": (330, -400, 830, -150), "Sävenäs": (3400, -2000, 3640, -1930)}  # x0, z0, x1, z1
STEP = 5       # m
CLEAR = 1.66   # m from the middle of a track to a platform for trains, at least
HALL = 438     # x: west of it the roof over the tracks 1 to 6 is that of the concourse, all in one piece


class Areas(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.found = []

    def way(self, w):
        t = w.tags
        if t.get("railway") == "platform" and t.get("train") == "yes" and w.is_closed() and not t.get("layer", "0").startswith("-"):
            ring = proj_geom(LineString([(n.lon, n.lat) for n in w.nodes]))
            self.found.append((t.get("ref", ""), Polygon([(x, -y) for x, y in ring.coords]).buffer(0)))


def ring(flat):
    return Polygon([(flat[i] / 10, -flat[i + 1] / 10) for i in range(0, len(flat), 2)]).buffer(0)


def middle(a, b):
    """The line that the halves a and b share, from the west."""
    shared = a.boundary.intersection(b.buffer(0.02))
    line = shared if shared.geom_type == "LineString" else linemerge([g for g in shared.geoms if g.geom_type == "LineString"])
    if line.geom_type != "LineString":
        line = max(line.geoms, key=lambda g: g.length)
    return line if line.coords[0][0] < line.coords[-1][0] else line.reverse()


def sections(area, line):
    """[(x, z, left, right)] every STEP m."""
    n, out = max(1, round(line.length / STEP)), []
    for k in range(n + 1):
        d = min(max(line.length * k / n, 0.2), line.length - 0.2)
        p, a, b = line.interpolate(d), line.interpolate(max(0, d - 1)), line.interpolate(min(line.length, d + 1))
        l = a.distance(b)
        nx, nz = (b.y - a.y) / l, -(b.x - a.x) / l  # to the left of who goes along it
        reach = []
        for side in (1, -1):
            cut = LineString([p, (p.x + nx * side * 12, p.y + nz * side * 12)]).intersection(area)
            parts = [g for g in getattr(cut, "geoms", [cut]) if g.distance(p) < 0.05]
            reach.append(max((g.length for g in parts), default=0))
        out.append((p.x, p.y, *reach))
    near = lambda k, side: [r[side] for r in out[max(0, k - 2):k + 3]]
    return [(x, z, *(min(r[side] + 0.05, sum(near(k, side)) / len(near(k, side))) for side in (2, 3))) for k, r in enumerate(out) for x, z in [r[:2]]]  # a straight edge, not one with every corner of the map


def main(pbf, out):
    out = pathlib.Path(out)
    read = lambda name, key: json.loads((out / f"{name}.json").read_text(encoding="utf-8"))[key]
    handler = Areas()
    handler.apply_file(pbf, locations=True)
    rails = [LineString([(s["p"][i] / 10, -s["p"][i + 1] / 10) for i in range(0, len(s["p"]), 2)]) for s in read("roads", "segments") if s["t"] == "rail" and not s.get("tu")]
    tree = STRtree(rails)
    roofs = [ring(b["r"][0]) for b in read("buildings", "buildings") if b.get("c") == "roof"]
    platforms, over, hall = [], [], None
    for x0, z0, x1, z1 in STATIONS.values():
        halves = [(ref, g) for ref, g in handler.found if x0 < g.centroid.x < x1 and z0 < g.centroid.y < z1]
        for i, (ref, a) in enumerate(halves):
            for other, b in halves[i + 1:]:
                if a.buffer(0.02).intersection(b.buffer(0.02)).area < 1:
                    continue
                line = middle(a, b)
                area = unary_union([a.buffer(0.05, join_style="mitre"), b.buffer(0.05, join_style="mitre")])
                area = area.difference(unary_union([rails[k].buffer(CLEAR) for k in tree.query(area.buffer(5))]))
                rows = sections(area, line)
                one = {"n": "–".join(sorted((ref, other), key=int)), "p": [round(v * 10) for r in rows for v in r]}
                for roof in roofs:
                    covered = [k for k, r in enumerate(rows) if roof.contains(Point(r[:2]))]
                    if roof.intersection(area).area > 300 and covered:
                        big = roof.area > 3000
                        one["roof"] = [min(k for k in covered if not big or rows[k][0] > HALL), max(covered)]
                        point = roof.representative_point()
                        over.append((round(point.x), round(point.y)))
                        if big:
                            hall = hall or roof.intersection(Polygon([(0, -500), (HALL, -500), (HALL, 0), (0, 0)]))
                platforms.append(one)
    platforms.sort(key=lambda p: (p["p"][0], p["n"]))
    text = '{"platforms":[\n' + ",\n".join(json.dumps(p, ensure_ascii=False, separators=(",", ":")) for p in platforms)
    text += '\n],\n"roofs":' + json.dumps(sorted(set(over))) + ',\n"hall":' + json.dumps([round(v * 10) for x, z in list(hall.normalize().exterior.coords)[:-1] for v in (x, z)]) + "}\n"
    (out / "train-platforms.json").write_text(text, encoding="utf-8")
    for p in platforms:
        q = p["p"]
        print(p["n"], len(q) // 4, "sections, width", min(q[i] + q[i + 1] for i in range(2, len(q), 4)) / 10, "to", max(q[i] + q[i + 1] for i in range(2, len(q), 4)) / 10, "m, roof", p.get("roof"))
    print("roofs", sorted(set(over)), "hall", round(hall.area), hall.geom_type)


if __name__ == "__main__":
    main(*sys.argv[1:3])
