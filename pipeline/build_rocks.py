"""Bare rock: the outcrops and cliffs mapped in OpenStreetMap (T01).

Usage: python3 -I pipeline/extract_overture.py data-raw land
       python3 -I pipeline/build_rocks.py data-raw public/data

Writes rocks.json: {rocks: [{r: rings}]}, decimetres like every layer. terrain.js paints them into its map of the woods.
And cliffs.json: {cliffs: [[x, y, room, x, y, room, ...]]}, the foot of every mapped cliff with the hill on its left, for
terrain-crags.js. room: how far back from the foot rock may go before it meets a street or a house. Run after
build_terrain.py: a cliff is left out where the ground does not rise behind it.
"""
import gzip, json, math, pathlib, sys
import numpy as np
import pyarrow.parquet as pq
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from build_city import CLIP, lines, polys, proj_geom, rings, write

CLIFF = 3.0   # m of rock on either side of a mapped cliff, which is only a line
STEP = 4.0    # m between points along a cliff
FOOT = 1.5    # m from the mapped line, its upper edge, out to the foot
DEEP = 11.0   # m that a cliff takes up, from its foot back to where the ground has caught up with it
SHALLOW = 3.5 # m; with less room than this there is no cliff
SHORT = 10    # m
HALF = {"path": 1.6, "footway": 1.8, "steps": 1.8, "cycleway": 2.2, "track": 2.0, "service": 3.0, "residential": 5.0}  # m, half a street; others:
WIDE, RAIL = 7.0, 2.6
BY_HAND = [(1280, 760, 1480, 850), (-780, -1285, -625, -1190)]  # Skansen Lejonet and Skansen Kronan have theirs in terrain-crags.js
SMALL = 40    # m2; less than a pixel or so of the map in the game


def ground(out):
    """The height of the ground at (x, y), from terrain.bin."""
    head = json.loads((out / "terrain.json").read_text())
    cols, rows, n = head["cols"], head["rows"], head["cols"] * head["rows"]
    b = np.frombuffer(gzip.decompress((out / "terrain.bin").read_bytes()), np.uint8)
    z = b[n:2 * n].astype(np.int32) << 8 | b[:n]
    h = np.cumsum(np.cumsum(((z >> 1) ^ -(z & 1)).reshape(rows, cols), 0), 1) * head["scale"]

    def at(x, y):
        u, v = (x - head["x0"]) / head["cell"], (-y - head["z0"]) / head["cell"]
        i, j = int(u), int(v)
        f, g = u - i, v - j
        return (h[j, i] * (1 - f) + h[j, i + 1] * f) * (1 - g) + (h[j + 1, i] * (1 - f) + h[j + 1, i + 1] * f) * g
    return at


def in_the_way(out):
    """What a cliff has to keep clear of: streets and tracks, houses, water."""
    points = lambda flat: [(flat[i] / 10, flat[i + 1] / 10) for i in range(0, len(flat), 2)]
    area = lambda rs: shapely.Polygon(points(rs[0]), [points(r) for r in rs[1:]]).buffer(0)
    load = lambda name: json.loads((out / f"{name}.json").read_text())[{"roads": "segments"}.get(name, name)]
    found = [area(b["r"]).buffer(1.5) for b in load("buildings")] + [area(w["r"]) for w in load("water") if "r" in w]
    for s in load("roads"):
        if not s.get("tu"):
            found.append(shapely.LineString(points(s["p"])).buffer(RAIL if s["t"] == "rail" else HALF.get(s["c"], WIDE)))
    return shapely.STRtree(found), found


def feet(line, at, tree, things):
    """The pieces of one mapped cliff that have room, as lists of (x, y, room)."""
    def clear(x, y, lx, ly):
        """Nothing here, nor halfway to the points beside it: a path is narrower than a step."""
        w = STEP / 2 + 0.2
        bar = shapely.LineString([(x - ly * w, y + lx * w), (x + ly * w, y - lx * w)])
        return not any(things[i].intersects(bar) for i in tree.query(bar))
    n = max(2, round(line.length / STEP))
    found = []
    for i in range(n + 1):
        d = line.length * i / n
        p, a, b = line.interpolate(d), line.interpolate(max(0, d - 4)), line.interpolate(min(line.length, d + 4))
        long = math.hypot(b.x - a.x, b.y - a.y) or 1
        lx, ly = -(b.y - a.y) / long, (b.x - a.x) / long  # to the left: up
        x, y = p.x - lx * FOOT, p.y - ly * FOOT
        room = 0.0
        while room < DEEP and clear(x + lx * (room - 1), y + ly * (room - 1), lx, ly):
            room += 0.5
        rises = at(x + lx * 8, y + ly * 8) - at(x, y)
        found.append((x, y, room if rises > 0.4 else 0))
    room = [f[2] for f in found]
    found = [(x, y, min(room[max(0, i - 1):i + 2])) for i, (x, y, _) in enumerate(found)]
    pieces, piece = [], []
    for f in found + [(0, 0, 0)]:
        if f[2] >= SHALLOW:
            piece.append(f)
        else:
            if len(piece) * STEP > SHORT:
                pieces.append(piece)
            piece = []
    return pieces


def cliffs(raw, out):
    at, (tree, things), found, total = ground(out), in_the_way(out), [], 0
    for r in pq.read_table(raw / "land.parquet", columns=["class", "geometry"]).to_pylist():
        if r["class"] != "cliff":
            continue
        for line in lines(proj_geom(shapely.from_wkb(r["geometry"])).intersection(CLIP.buffer(-20))):
            total += line.length
            if not any(line.intersects(shapely.box(*b)) for b in BY_HAND):
                found += feet(line, at, tree, things)
    (out / "cliffs.json").write_text(json.dumps({"cliffs": [[round(v * 10) for f in p for v in f] for p in found]}, separators=(",", ":")))
    print(f"{len(found)} pieces of cliff, {sum(len(p) for p in found) * STEP / 1000:.1f} of {total / 1000:.1f} km")


def main(raw, out):
    found = []
    for r in pq.read_table(pathlib.Path(raw) / "land.parquet", columns=["subtype", "class", "geometry"]).to_pylist():
        if r["subtype"] != "rock" and r["class"] != "cliff":
            continue
        g = proj_geom(shapely.from_wkb(r["geometry"])).intersection(CLIP)
        found += [ln.buffer(CLIFF) for ln in lines(g)] if r["class"] == "cliff" else polys(g)
    whole = shapely.union_all([p.buffer(0) for p in found]).simplify(1.0).intersection(CLIP)
    rocks = [{"r": rings(p)} for p in polys(whole) if p.area > SMALL]
    write(pathlib.Path(out) / "rocks.json", {"rocks": rocks})
    print(f"{len(rocks)} rocks, {whole.area / 1e4:.1f} ha")
    cliffs(pathlib.Path(raw), pathlib.Path(out))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
