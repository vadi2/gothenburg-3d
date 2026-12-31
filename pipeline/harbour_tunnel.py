"""The harbour railway's tunnel under Eriksberg and Sannegården: its two tracks lie at their measured height in the troughs before both mouths, and the ground beside them is as high as it is (T10).

Usage: python3 -I pipeline/harbour_tunnel.py public/data    (needs numpy, scipy, shapely, tifffile, pyproj)
Source: Göteborgs Stad, Höjdmodell 2022, CC0: one height every 0.5 m, measured while the tunnel was being built. docs/reference/harbour-tunnel.md
1. roads.json: a track is cut where another one branches off it, the western mouth lies where the aerial photo of 2025 has it, and the open tracks get "fl", their height at the first and the last point in dm:
   src/core/trenches.js digs the trough by it. From x -3973 on (the old edge of the map) the ground itself has the trough.
2. terrain-fine.bin: patches with steps of 1 m along the western trough and above the first stretch of the tunnel at both ends. The pit that was open in 2022 is filled up to the ground on both sides of it.
3. landuse.json, trees.json, soil.json: the sand-coloured bank, the pale concrete between the stairs, and nothing grows on them or on the plates of src/features/harbour-tunnel.js.
Run it again after level_streets.py and slope_soil.py, which write the whole of terrain-fine.bin and soil.json: then 1 and the surfaces of 3 are there already, and stay.
"""
import json, pathlib, sys

import numpy as np
from scipy.ndimage import median_filter, uniform_filter1d
from shapely import LineString, Point, Polygon, unary_union

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack  # noqa: E402
from fine_change import finer, read, write  # noqa: E402
from level_streets import N, heights, smooth  # noqa: E402
from sharp_steps import N as FINE  # noqa: E402
from skate_park import measured  # noqa: E402

WEST, EDGE = -3771, -3973         # x of the western mouth (on the northern track) and of the last point of the tracks, m
SQUARE = 0.36                     # m east for each m south, along the edge of the plate over that mouth
# Height of the track above the quay by x, m: read off the scan, which has the bed of the tracks in the west and the bottom of the pit in the east
RAIL = {"west": ([-3973, -3940, -3914, -3885, -3840, -3800, WEST], [8.05, 7.8, 7.5, 7.2, 6.8, 6.4, 6.1]), "east": ([-2911, -2831, -2820], [1.4, 3.9, 4.2])}
JOINTS = [(-37998, -7640), (-38850, -7959), (-38877, -7919), (-38018, -7595)]  # dm: about where the crossovers in the west branch off
EAST_TOP = [(-28314, -428), (-28196, -240)]  # dm: about where the tracks in the east come up to the ground
HALF, SIDE = 7.0, 13.5            # m from the middle between the tracks: to behind the walls of the trough (harbour-tunnel.js), and to where the ground was not dug up
KEEP, SOFT = 16.0, 9.0            # m from there that get the new height in full, and m in which that ends
LAST, FILLED = -4062, -3700       # x where it begins and ends
LAP = 4.0                         # m of the filled ground that the trough of trenches.js reaches over, and the open one begins in


# x, z in m, off the city's aerial photo of 2025 (CC0): the bank of sand-coloured gravel north of the eastern trough, up to the fence of the petrol station (its other side follows the tracks), and the pale concrete between the stairs over the western mouth
BANK = [(-2926.5, 107.2), (-2836, 30), (-2827, 21), (-2822, 28), (-2916, 110)]
BESIDE = 3.9                      # m from the middle of the northern track to where the bank begins
SLAB = [(-3736.8, 727.8), (-3727.9, 727.2), (-3727.7, 746.2), (-3732.8, 751.8), (-3746.3, 760), (-3749.2, 756.4), (-3740.8, 747.5), (-3738.1, 731.8)]


CLEAR = [(-2927, 108), (-2920, 98), (-2905, 84), (-2890, 72), (-2884, 78), (-2893, 101), (-2909, 126)]  # no tree or bush grows here: the plate and the slope over the eastern mouth, and the bank beside it
# In the west, by x: under the plates the ground is above the ceiling of the tunnel.
ROOF = {"height": 12.12, "half": 6.8, "soft": 1.5, "from": WEST - 1.5, "to": -3725}
# The ground on top of the first metres of the tunnel in the east, behind the plate and the wall there: x, z of the mouth, the way into the hill, the height, from where to where along it and how far to both sides, and over how many m it ends;
# from the mouth to there it is only as wide as the plate that hides its edges, and as high as leaves the rim of the walls below that plate; without it the pit would be seen inside the tunnel, below the ceiling.
COVERED = {"mouth": (-2912.3, 109.5), "into": (-0.805, 0.593), "height": 8.3, "from": 8.8, "long": 24.0, "half": 7.5, "soft": 10.0, "plate": 5.8, "beside": 0.6, "under": 7.5}


def bare(data):
    """Takes away what grows in CLEAR."""
    area = Polygon(CLEAR)
    path = data / "trees.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    n = 0
    for kind, flat in layer["trees"].items():
        kept = [p for p in zip(flat[::2], flat[1::2]) if not area.contains(Point(p[0] / 10, -p[1] / 10))]
        n += len(flat) // 2 - len(kept)
        layer["trees"][kind] = [v for p in kept for v in p]
    pack.write_layer(path, layer)
    path = data / "soil.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    kept = [b for b in layer["brush"] if not Polygon([(x / 10, -y / 10) for x, y in zip(b["r"][0][::2], b["r"][0][1::2])]).buffer(0).intersects(area)]
    print(n, "trees and", len(layer["brush"]) - len(kept), "patches of bushes gone")
    path.write_text(json.dumps({**layer, "brush": kept}, separators=(",", ":")))  # as slope_soil.py does: no packed layer


def surfaces(data, roads):
    path = data / "landuse.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    track = unary_union([LineString(np.array(s["p"], float).reshape(-1, 2) / 10 * [1, -1]) for s in roads["segments"] if s["t"] == "rail" and s["p"][0] > -30000 and s["p"][0] < -28000 and s["p"][1] < 0])
    bank = max(getattr(Polygon(BANK).difference(track.buffer(BESIDE)), "geoms", [Polygon(BANK).difference(track.buffer(BESIDE))]), key=lambda g: g.area)
    for kind, area in (({"c": "sand"}, bank), ({"c": "court", "yard": 1}, Polygon(SLAB))):
        layer["landuse"].append({"r": [[round(v * 10 * k) for x, z in list(area.simplify(0.1).exterior.coords)[:-1] for v, k in ((x, 1), (z, -1))]], **kind})
        print(layer["landuse"][-1])
    pack.write_layer(path, layer)


def split(p, i):
    return p[:2 * i + 2], p[2 * i:]


def tracks(roads):
    """Cuts the tracks at the joints and gives the open ones their height."""
    segs = roads["segments"]

    def rails():
        return [s for s in segs if s["t"] == "rail" and s["c"] == "standard_gauge"]

    def cut(s, i):
        a, b = split(s["p"], i)
        k = segs.index(s)
        segs[k:k + 1] = [{**s, "p": a}, {**s, "p": b}]

    # The mouth in the west, square to the tracks: what lies between it and the old one is tunnel now.
    def inside(x, y):
        return x - WEST * 10 - SQUARE * (-y - 7484)
    for s in rails():
        p = s["p"]
        for first in (True, False):
            q = p if first else [v for i in range(len(p) - 2, -1, -2) for v in p[i:i + 2]]
            if s.get("tu") or not (abs(q[0] / 10 - WEST) < 14 and abs(q[1] / 10 + 750) < 8 and inside(*q[:2]) > 0 and inside(*q[-2:]) < 0):
                continue
            old, k = tuple(q[:2]), next(k for k in range(2, len(q), 2) if inside(*q[k:k + 2]) < 0)
            a, b = inside(*q[k - 2:k]), inside(*q[k:k + 2])
            t = a / (a - b)
            new = [round(q[k - 2] + (q[k] - q[k - 2]) * t), round(q[k - 1] + (q[k + 1] - q[k - 1]) * t)]
            tube = next(o for o in rails() if o.get("tu") and old in (tuple(o["p"][:2]), tuple(o["p"][-2:])))
            tube["p"] = new + tube["p"] if tuple(tube["p"][:2]) == old else tube["p"] + new
            q = new + q[k:]
            s["p"] = q if first else [v for i in range(len(q) - 2, -1, -2) for v in q[i:i + 2]]
    for x, y in JOINTS + EAST_TOP:
        for s in rails():
            p = s["p"]
            i = next((i for i in range(1, len(p) // 2 - 1) if abs(p[2 * i] - x) < 8 and abs(p[2 * i + 1] - y) < 8), None)
            if i and not s.get("tu"):
                cut(s, i)
    for place, (xs, ys) in RAIL.items():
        for s in rails():
            p, reach = s["p"], (min(s["p"][::2]) / 10, max(s["p"][::2]) / 10)
            if s.get("tu") or not (reach[0] > xs[0] - 5 and reach[1] < xs[-1] + 12) or not all(0 < -v < 8400 if place == "west" else -1200 < v < -200 for v in p[1::2]):
                continue
            s["fl"] = [round(10 * float(np.interp(x / 10, xs, ys))) for x in (p[0], p[-2])]
            s.pop("lv", None)


def western(roads):
    """The middles of both tracks in the west, x and z in m: the open pieces, and the tunnel that begins where they end."""
    rails = [s for s in roads["segments"] if s["t"] == "rail"]
    out = [s["p"] for s in rails if s.get("fl") and s["p"][0] < -37000]
    ends = {tuple(e) for p in out for e in (p[:2], p[-2:])}
    out += [s["p"] for s in rails if s.get("tu") and ends & {tuple(s["p"][:2]), tuple(s["p"][-2:])}]
    return [np.array(p, float).reshape(-1, 2) / 10 * [1, -1] for p in sorted(out, key=lambda p: min(p[::2]))]


def middle(lines):
    """z of the middle between the two tracks as a function of x."""
    x, along = np.arange(LAST - 40, FILLED + 41, 1.0), []
    for at in x:
        near = [np.interp(at, *p[np.argsort(p[:, 0])].T) for p in lines if p[:, 0].min() <= at <= p[:, 0].max()]
        along.append((min(near) + max(near)) / 2)
    return x, uniform_filter1d(np.array(along), 9, mode="nearest")


def ground(data, lines):
    beyond = json.loads((data / "beyond-rails.json").read_text(encoding="utf-8"))["tracks"]
    ends = [[round(p[i][0] * 10), round(p[i][1] * -10)] for p in lines for i in (0, -1)]
    lines = lines + [np.array(s["p"], float).reshape(-1, 2) / 10 * [1, -1] for s in beyond if any(s["p"][:2] == end for end in ends)]  # the same two tracks go on there
    xs, zs = middle(lines)
    turn = np.gradient(zs, xs)
    nx, nz = -turn / np.hypot(turn, 1), 1 / np.hypot(turn, 1)  # to the south
    real = measured((LAST - 50, 690, FILLED + 60, 960))
    # The ground on both sides, and the bed of the tracks where the trough is part of the ground.
    def beside(o):
        rows = np.array([real(xs + nx * (o + d), zs + nz * (o + d)) for d in np.arange(-1.5, 1.6, 0.5)])
        return uniform_filter1d(median_filter(np.median(rows, axis=0), 15, mode="nearest"), 9, mode="nearest")
    north, south, bed = beside(-SIDE), beside(SIDE), beside(0)
    head, base = heights(data)
    size, cols = head["cell"], head["cols"]
    (fine, _), (sharp, m) = read(data / "terrain-fine.bin"), read(data / "terrain-fine.bin", sharp=True)
    assert m == FINE
    whole, none = {**sharp}, np.zeros((N + 1, N + 1), int)
    box = (LAST, float(np.nanmin(zs)) - 40, FILLED, float(np.nanmax(zs)) + 40)
    c0, c1, r0, r1 = (int((v - o) // size) for v, o in ((box[0], head["x0"]), (box[2], head["x0"]), (box[1], head["z0"]), (box[3], head["z0"])))
    for r in range(r0 - 1, r1 + 2):
        for c in range(c0 - 1, c1 + 2):
            x, z = np.meshgrid(head["x0"] + c * size + np.arange(m + 1) * size / m, head["z0"] + r * size + np.arange(m + 1) * size / m)
            k = np.clip(np.round(x - xs[0]).astype(int), 0, len(xs) - 1)
            for _ in range(3):  # the place on the middle next to it
                o = (x - xs[k]) * nx[k] + (z - zs[k]) * nz[k]
                k = np.clip(np.round(x - nx[k] * o - xs[0]).astype(int), 0, len(xs) - 1)
            o, at = (x - xs[k]) * nx[k] + (z - zs[k]) * nz[k], xs[k]
            much = smooth(np.clip((KEEP + SOFT - np.abs(o)) / SOFT, 0, 1)) * smooth(np.clip((at - LAST) / 20, 0, 1)) * smooth(np.clip((FILLED - at) / 20, 0, 1))
            if not much.any():
                continue
            share = np.clip((o + SIDE) / (2 * SIDE), 0, 1)
            new = np.where(np.abs(o) < SIDE, north[k] + (south[k] - north[k]) * share, real(x, z))
            low = np.minimum(new, bed[k])
            new = np.where((at < EDGE + LAP) & (np.abs(o) < HALF), low, new)
            over = smooth(np.clip((ROOF["half"] + ROOF["soft"] - np.abs(o)) / ROOF["soft"], 0, 1)) * (at > ROOF["from"]) * smooth(np.clip((ROOF["to"] - at) / 10, 0, 1))
            new = new + np.maximum(ROOF["height"] - new, 0) * over
            old = base(np.stack([x.ravel(), -z.ravel()], axis=1)).reshape(x.shape)
            cell = r * cols + c
            patch = sharp[cell] if cell in sharp else finer(fine.get(cell, none), N, m)
            # Along the edge of what changes the patch stays as it is.
            whole[cell] = np.round(patch + ((new - old) * 100 - patch) * much).astype(int)
    # The hill over the tunnel in the east, where the scan still has the pit.
    (mx, mz), (ix, iz) = COVERED["mouth"], COVERED["into"]
    ex, ez = mx + ix * COVERED["long"] / 2, mz + iz * COVERED["long"] / 2
    for r in range(int((ez - 40 - head["z0"]) // size), int((ez + 40 - head["z0"]) // size) + 1):
        for c in range(int((ex - 40 - head["x0"]) // size), int((ex + 40 - head["x0"]) // size) + 1):
            x, z = np.meshgrid(head["x0"] + c * size + np.arange(m + 1) * size / m, head["z0"] + r * size + np.arange(m + 1) * size / m)
            on, off = (x - mx) * ix + (z - mz) * iz, np.abs((z - mz) * ix - (x - mx) * iz)
            wide = smooth(np.clip((COVERED["long"] + COVERED["soft"] - on) / COVERED["soft"], 0, 1)) * smooth(np.clip((COVERED["half"] + COVERED["soft"] - off) / COVERED["soft"], 0, 1))
            plate = smooth(np.clip((COVERED["plate"] + COVERED["beside"] - off) / COVERED["beside"], 0, 1)) * (on > -1.5)
            much = np.where(on > COVERED["from"], wide, plate)
            cell = r * cols + c
            patch = whole.get(cell, finer(fine.get(cell, none), N, m))
            now = base(np.stack([x.ravel(), -z.ravel()], axis=1)).reshape(x.shape) + patch / 100
            lift = np.maximum(np.where(on > COVERED["from"], COVERED["height"], COVERED["under"]) - now, 0) * much
            if lift.max() > 0.01:
                whole[cell] = np.round(patch + lift * 100).astype(int)
    return fine, whole, m


def main(data):
    data = pathlib.Path(data)
    path = data / "roads.json"
    roads = json.loads(path.read_text(encoding="utf-8"))
    first = not any(s["t"] == "rail" and s.get("fl") for s in roads["segments"])
    if first:
        tracks(roads)
    for s in roads["segments"]:
        if s["t"] == "rail" and s.get("fl"):
            print(s["p"][:2], s["p"][-2:], s["fl"])
    fine, whole, m = ground(data, western(roads))
    if first:
        pack.write_layer(path, roads)
        surfaces(data, roads)
    bare(data)
    write(data / "terrain-fine.bin", fine, N, whole, m)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "public/data")
