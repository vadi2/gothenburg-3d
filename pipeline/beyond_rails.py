"""The railways and tramways beyond the edge of the map, as far as the land there reaches (T24).

Usage: python3 -I pipeline/beyond_rails.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
Run after build_city.py. Writes beyond-rails.json, which src/features/beyond-rails.js draws: {"tracks": [{"c": "standard_gauge" or "tram", "p": [x, y, ...],
"br": [[from, to], ...]}]}, coordinates as in roads.json, br: numbers of the points between which it is on a bridge. From Overture Maps, only
standard gauge and trams: no narrow gauge, no tracks of unknown gauge (mostly sidings), no tunnels, nothing that is being built, abandoned or disused. A track that goes on from one of the city begins exactly where that one ends.
"""
import json, math, pathlib, sys

import pyarrow.dataset as ds
import pyarrow.fs as pafs
import pyarrow.parquet as pq
import shapely
import shapely.ops
from shapely import wkb
from shapely.geometry import LineString, MultiLineString, box

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from beyond_edge import lonlat
from build_city import CLIP, dm, proj_geom
from extract_overture import RELEASE, THEMES

LAND = box(-6580, -6730, 6350, 5140)   # m, what outskirts.bin covers, y to the north
CLASSES = ("standard_gauge", "tram")
# Here a tunnel begins earlier than it does really: at the foot of the hill in Kortedala, where the land of the game has no cutting and the track would climb by a fifth, and before the streets at Frölunda torg and at the last stop in Kortedala (far-tunnels.js).
EARLY = shapely.union_all([shapely.Point(x, y).buffer(r) for x, y, r in ((3757, 4099, 40), (3740, 4318, 16), (3801, 4600, 40), (-3568, -6236, 17), (3922, 5049, 13))])
JOIN, EASE = 8.0, 60.0                 # m that the city's end of a track may lie beside ours (it was smoothed), and the length over which ours goes over to it
SHORT = 15.0                           # m: a shorter piece that touches nothing is left out
JOG = 1.0                              # m: points of a line that lie nearer together than this are one
# Tracks of the trams that the map calls a tunnel, though the game shows them: below the station of Mölndal, and below two streets that the land here has at the height of the track (Biskopsgården, Nymånegatan).
OPEN = shapely.union_all([shapely.Point(x, y).buffer(r) for x, y, r in ((3012, -5752, 30), (-4176, 602, 30), (3754, 4018, 32))])
FINE = 0.1                             # m that a line may differ from the map's


def fetch(path):
    f = lambda k: ds.field("bbox", k)
    x0, y0, x1, y1 = LAND.bounds
    (west, south), (east, north) = lonlat(x0, y0), lonlat(x1, y1)
    where = (f("xmax") >= west) & (f("xmin") <= east) & (f("ymax") >= south) & (f("ymin") <= north) & (ds.field("subtype") == "rail")
    s3 = pafs.S3FileSystem(anonymous=True, region="us-west-2")
    rows = ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme={THEMES['segments']}", filesystem=s3, format="parquet").to_table(filter=where)
    path.parent.mkdir(parents=True, exist_ok=True)
    pq.write_table(rows, path, compression="zstd")


def pieces(rows):
    """{(class, on a bridge?): [line]} beyond the city, without tunnels."""
    out = {}
    for r in rows:
        if r["class"] not in CLASSES:
            continue
        g = proj_geom(wkb.loads(r["geometry"]))
        if CLIP.contains(g):
            continue
        rules = [(*(f.get("between") or (0, 1)), set(f.get("values") or ())) for f in r.get("rail_flags") or []]
        cuts = sorted({0, 1, *(v for a, b, _ in rules for v in (a, b))})
        for a, b in zip(cuts, cuts[1:]):
            here = set().union(*(v for c, d, v in rules if c <= a and b <= d))
            piece = shapely.ops.substring(g, a, b, normalized=True)
            if here & {"is_under_construction", "is_abandoned", "is_disused"} or "is_tunnel" in here and not OPEN.contains(piece):
                continue
            for line in shapely.get_parts(piece.intersection(LAND).difference(CLIP).difference(EARLY)):
                if line.geom_type == "LineString" and line.length > 0.5:
                    out.setdefault((r["class"], "is_bridge" in here), []).append(line)
    return out


def city_ends(segs):
    """(class, x, y) of the ends on the edge, in metres."""
    edge = CLIP.exterior
    return [(s["c"], s["p"][i] / 10, s["p"][i + 1] / 10) for s in segs if s["t"] == "rail" and not s.get("tu") for i in (0, len(s["p"]) - 2)
            if edge.distance(shapely.Point(s["p"][i] / 10, s["p"][i + 1] / 10)) < 1]


def join(line, cls, ends):
    """The line, brought to where the city's track of its class ends. The shift fades out over EASE metres. Returns it and the ends it met."""
    met = []
    for last in (False, True):
        p = list(line.coords)[::-1 if last else 1]
        if CLIP.exterior.distance(shapely.Point(p[0])) > 1:
            continue
        gap, end = min(((math.dist(p[0], e[1:]), e) for e in ends if e[0] == cls), default=(math.inf, None))
        if gap > JOIN:
            continue
        met.append(end)
        dx, dy, d, moved = end[1] - p[0][0], end[2] - p[0][1], 0, []
        fine = shapely.segmentize(LineString(p), 10).coords
        for q, r in zip(fine, [fine[0], *fine]):
            d += math.dist(q, r)
            k = max(0, 1 - d / EASE) ** 2
            moved.append((q[0] + dx * k, q[1] + dy * k))
        line = LineString(moved[::-1] if last else moved)
    return line, met


def tracks(rows, segs):
    found, ends, out, met = pieces(rows), city_ends(segs), [], set()
    for cls in CLASSES:
        bridges = found.get((cls, True), [])
        deck = shapely.union_all(bridges).buffer(1.0, cap_style="flat")  # the lines move when they are joined, so with room beside it
        merged = shapely.get_parts(shapely.line_merge(MultiLineString(bridges + found.get((cls, False), []))))
        for n, line in enumerate(merged):
            linked = any(other.distance(line) < 0.1 for k, other in enumerate(merged) if k != n)
            line, here = join(line, cls, ends)
            met.update(here)
            if not here and not linked and line.length < SHORT:
                continue
            line = line.simplify(FINE)
            spans = [p for p in shapely.get_parts(line.intersection(deck)) if p.geom_type == "LineString" and p.length > 2]
            cuts = [sorted(line.project(shapely.Point(p.coords[i])) for i in (0, -1)) for p in spans]
            at = {round(line.project(shapely.Point(q)), 2): q for q in line.coords}
            for cut in cuts:
                for d in cut:
                    at.setdefault(round(d, 2), line.interpolate(d).coords[0])
            joints = {round(line.project(q), 2): q.coords[0] for k, other in enumerate(merged) if k != n for q in map(shapely.Point, (other.coords[0], other.coords[-1])) if line.distance(q) <= 1.5 * FINE}
            at.update(joints)  # where another track begins or ends on this one, both have the same point: the trams change tracks there
            keep, order = {round(d, 2) for cut in cuts for d in cut} | set(joints), []
            for d in sorted(at):  # without the jogs of a few centimetres where two ways meet
                if d in keep or not order or d - order[-1] > JOG or d == max(at):
                    order.append(d)
            if len(order) > 2 and order[-1] - order[-2] <= JOG and order[-2] not in keep:
                del order[-2]
            t = {"c": cls, "p": dm([at[d] for d in order])}
            if len(t["p"]) != 2 * len(order):  # dm() drops points that fall together
                order = [order[0], *(b for a, b in zip(order, order[1:]) if dm([at[a]]) != dm([at[b]]))]
            if cuts:
                t["br"] = sorted([min(range(len(order)), key=lambda k: abs(order[k] - d)) for d in cut] for cut in cuts)
            out.append(t)
    out.sort(key=lambda t: (t["c"], t["p"][:2]))
    return out, [e for e in ends if e not in met]


if __name__ == "__main__":
    raw = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "data-raw") / "rails-beyond.parquet"
    data = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "public/data")
    if not raw.exists():
        fetch(raw)
    out, alone = tracks(pq.read_table(raw).to_pylist(), json.loads((data / "roads.json").read_text())["segments"])
    (data / "beyond-rails.json").write_text('{"tracks":[\n' + ",\n".join(json.dumps(t, separators=(",", ":")) for t in out) + "\n]}\n")
    metres = sum(LineString(list(zip(t["p"][::2], t["p"][1::2]))).length for t in out) / 10
    print(f"{len(out)} tracks, {metres / 1000:.1f} km, {sum(len(t['p']) for t in out) // 2} points. The city's tracks that end on the edge with none beyond it: {alone or 'none'}")
