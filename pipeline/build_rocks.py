"""Bare rock: the outcrops and cliffs mapped in OpenStreetMap (T01).

Usage: python3 -I pipeline/extract_overture.py data-raw land
       python3 -I pipeline/build_rocks.py data-raw public/data

Writes rocks.json: {rocks: [{r: rings}]}, decimetres like every layer; run crowns.py afterwards, which takes the woods on its OVERGROWN hills out of them. The game does not read them itself: bare_rock.py does, for what of them is bare.
And cliffs.json: {cliffs: [[x, y, room, x, y, room, ...]]}, the foot of every mapped cliff with the hill on its left, for
terrain-crags.js. room: how far back from the foot rock may go before it meets a street or a house. Run after
build_terrain.py: a cliff is left out where the ground does not rise behind it, and where level_streets.py has already given it its measured shape.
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
SHORT = 16.0  # m; a cliff no longer than this is only its two ends, which dive into the slope: a smooth tooth
STEEP = 0.8   # slope over 4 m: ground that is as steep as this is a cliff itself
HALF = {"path": 1.6, "footway": 1.8, "steps": 1.8, "cycleway": 2.2, "track": 2.0, "service": 3.0, "residential": 5.0}  # m, half a street; others:
WIDE, RAIL = 7.0, 2.6
BY_HAND = [(1280, 760, 1480, 850), (-780, -1285, -625, -1190)]  # Skansen Lejonet and Skansen Kronan have theirs in terrain-crags.js
NO_FACE = [(388, -1042, 426, -998)]  # Vasaparken above Götabergsgatan: on the city's aerial photo of 2025 a slope grown over with bushes, no bare face (T42)
# Bare rock that the map lacks, outlined on the city's aerial photo of 2025, m, x, y, x, y, ..., north up (T46)
SEEN = [(-2780, -3102, -2750, -3094, -2712, -3100, -2690, -3113, -2677, -3134, -2685, -3150, -2693, -3172, -2707, -3170, -2711, -3149, -2735, -3146, -2760, -3138, -2776, -3129),  # the hilltop in the east of Västra kyrkogården
        (481, -3238, 483, -3239, 485, -3243, 490, -3246, 491, -3249, 490, -3255, 486, -3259, 484, -3265, 482, -3265, 480, -3261, 483, -3257, 482, -3250, 482, -3245), (487, -3269, 490, -3266, 493, -3266, 497, -3269, 501, -3273, 502, -3277, 500, -3278, 496, -3275, 493, -3274, 488, -3273)]  # two ridges in the court at (510,3255), Guldheden (T01)
# Rock on the map that is long grass on the aerial photos of 2021 and 2025, same order, and what does stick out of it: x, y, radius
GRASSED = [(1448, -2492, 1460, -2483, 1476, -2478, 1504, -2482, 1527, -2492, 1545, -2513, 1545, -2520, 1524, -2520, 1512, -2541, 1468, -2553, 1463, -2527, 1452, -2512)]
OUTCROPS = [(1512, -2512, 7), (1495, -2500, 4.2), (1503, -2536, 5)]
SMALL = 40    # m2; less than a pixel or so of the map in the game


def ground(out):
    """The height of the ground at (x, y), from terrain.bin and terrain-fine.bin."""
    head = json.loads((out / "terrain.json").read_text())
    cols, rows, n = head["cols"], head["rows"], head["cols"] * head["rows"]
    b = np.frombuffer(gzip.decompress((out / "terrain.bin").read_bytes()), np.uint8)
    z = b[n:2 * n].astype(np.int32) << 8 | b[:n]
    h = np.cumsum(np.cumsum(((z >> 1) ^ -(z & 1)).reshape(rows, cols), 0), 1) * head["scale"]

    b = gzip.decompress((out / "terrain-fine.bin").read_bytes())
    count, N = (int(v) for v in np.frombuffer(b, "<u4", 2))
    patch = {int(c): k for k, c in enumerate(np.cumsum(np.frombuffer(b, "<u4", count, 8)))}
    z = np.frombuffer(b, np.uint8, offset=8 + 4 * count).astype(np.int32)
    z = z[:len(z) // 2] | z[len(z) // 2:] << 8
    fine = np.cumsum(np.cumsum(((z >> 1) ^ -(z & 1)).reshape(count, N + 1, N + 1), 1), 2) / 100

    def between(h, u, v):
        i, j = min(int(u), h.shape[1] - 2), min(int(v), h.shape[0] - 2)
        f, g = u - i, v - j
        return (h[j, i] * (1 - f) + h[j, i + 1] * f) * (1 - g) + (h[j + 1, i] * (1 - f) + h[j + 1, i + 1] * f) * g

    def at(x, y):
        u, v = (x - head["x0"]) / head["cell"], (-y - head["z0"]) / head["cell"]
        k = patch.get(int(v) * cols + int(u))
        return between(h, u, v) + (between(fine[k], u % 1 * N, v % 1 * N) if k is not None else 0)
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
        real = max(at(x + lx * (k + 4), y + ly * (k + 4)) - at(x + lx * k, y + ly * k) for k in range(-6, 9)) / 4 > STEEP
        found.append((x, y, room if rises > 0.4 and not real else 0))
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
            if not any(line.intersects(shapely.box(*b)) for b in BY_HAND + NO_FACE):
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
    found += [shapely.Polygon(np.reshape(q, (-1, 2))) for q in SEEN]
    grass = shapely.union_all([shapely.Polygon(np.reshape(q, (-1, 2))) for q in GRASSED]) - shapely.union_all([shapely.Point(x, y).buffer(r, quad_segs=2) for x, y, r in OUTCROPS])
    whole = (shapely.union_all([p.buffer(0) for p in found]) - grass).simplify(1.0).intersection(CLIP)
    rocks = [{"r": rings(p)} for p in polys(whole) if p.area > SMALL]
    write(pathlib.Path(out) / "rocks.json", {"rocks": rocks})
    print(f"{len(rocks)} rocks, {whole.area / 1e4:.1f} ha")
    cliffs(pathlib.Path(raw), pathlib.Path(out))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
