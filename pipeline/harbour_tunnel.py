"""The harbour railway's tunnel under Eriksberg and Sannegården: its two tracks lie at their measured height in the troughs before both mouths, and the ground beside them is as high as it is (T10).

Usage: python3 -I pipeline/harbour_tunnel.py public/data    (needs numpy, scipy, shapely, tifffile, pyproj)
Source: Göteborgs Stad, Höjdmodell 2022, CC0: one height every 0.5 m, measured while the tunnel was being built. docs/reference/harbour-tunnel.md
1. roads.json: a track is cut where another one branches off it, the western mouth lies where the aerial photo of 2025 has it, and the open tracks get "fl", their height at the first and the last point in dm:
   src/core/trenches.js digs the trough by it. From x -3973 on (the old edge of the map) the ground itself has the trough.
2. terrain-fine.bin: patches with steps of 1 m along the western trough and above the first stretch of the tunnel. The pit that was open in 2022 is filled up to the ground on both sides of it.
Running it again changes nothing. Run it after level_streets.py, which writes the whole of terrain-fine.bin.
"""
import json, pathlib, sys

import numpy as np
from scipy.ndimage import median_filter, uniform_filter1d

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack  # noqa: E402
from fine_change import finer, read, write  # noqa: E402
from level_streets import N, heights, smooth  # noqa: E402
from sharp_steps import N as FINE  # noqa: E402
from skate_park import measured  # noqa: E402

WEST, EDGE = -3771, -3973         # x of the western mouth and of the last point of the tracks, m
# Height of the track above the quay by x, m: read off the scan, which has the bed of the tracks in the west and the bottom of the pit in the east
RAIL = {"west": ([-3973, -3940, -3914, -3885, -3840, -3800, WEST], [8.05, 7.8, 7.5, 7.2, 6.8, 6.4, 6.1]), "east": ([-2911, -2831], [1.4, 3.9])}
JOINTS = [(-37998, -7640), (-38850, -7959), (-38877, -7919), (-38018, -7595)]  # dm: about where the crossovers in the west branch off
EAST_TOP = [(-28314, -428), (-28196, -240)]  # dm: about where the tracks in the east come up to the ground
HALF, SIDE = 4.9, 13.5            # m from the middle between the tracks: to the walls of the trough, and to where the ground was not dug up
KEEP, SOFT = 16.0, 9.0            # m from there that get the new height in full, and m in which that ends
LAST, FILLED = -4062, -3700       # x where it begins and ends
LAP = 2.0                         # m of the filled ground that the trough of trenches.js reaches over, and the open one begins in


def split(p, i):
    return p[:2 * i + 2], p[2 * i:]


def tracks(roads):
    """Cuts the tracks at the joints and gives the open ones their height. Returns the middles of both tracks in the west, x and z in m."""
    segs = roads["segments"]

    def rails():
        return [s for s in segs if s["t"] == "rail" and s["c"] == "standard_gauge"]

    def cut(s, i):
        a, b = split(s["p"], i)
        k = segs.index(s)
        segs[k:k + 1] = [{**s, "p": a}, {**s, "p": b}]

    # The mouth in the west: what lies between it and the old one is tunnel now.
    for s in rails():
        p = s["p"]
        for first in (True, False):
            q = p if first else [v for i in range(len(p) - 2, -1, -2) for v in p[i:i + 2]]
            if s.get("tu") or not (abs(q[0] / 10 - WEST) < 14 and abs(q[1] / 10 + 750) < 8 and q[2] < WEST * 10 and q[0] > WEST * 10):
                continue
            old, k = tuple(q[:2]), next(k for k in range(2, len(q), 2) if q[k] < WEST * 10)
            t = (WEST * 10 - q[k - 2]) / (q[k] - q[k - 2])
            new = [WEST * 10, round(q[k - 1] + (q[k + 1] - q[k - 1]) * t)]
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
    ends = {(tuple(s["p"][i:i + 2] if i == 0 else s["p"][-2:])) for s in rails() if s.get("tu") for i in (0, 1)}
    for place, (xs, ys) in RAIL.items():
        for s in rails():
            p, reach = s["p"], (min(s["p"][::2]) / 10, max(s["p"][::2]) / 10)
            if s.get("tu") or not (reach[0] > xs[0] - 5 and reach[1] < xs[-1] + 12) or not all(0 < -v < 8400 if place == "west" else -1200 < v < -200 for v in p[1::2]):
                continue
            s["fl"] = [round(10 * float(np.interp(x / 10, xs, ys))) for x in (p[0], p[-2])]
            s.pop("lv", None)
    assert ends
    lines = []
    for s in sorted((s for s in rails() if s.get("fl") and s["p"][0] < -37000 or s.get("tu") and min(s["p"][::2]) == WEST * 10), key=lambda s: min(s["p"][::2])):
        lines.append(np.array(s["p"], float).reshape(-1, 2) / 10 * [1, -1])
    return lines


def middle(lines):
    """z of the middle between the two tracks as a function of x."""
    x = np.arange(LAST - 40, FILLED + 41, 1.0)
    along = []
    pts = np.vstack([p for p in lines])
    for at in x:  # the mean of what lies there
        near = [np.interp(at, *(p[np.argsort(p[:, 0])].T)) for p in lines if p[:, 0].min() <= at <= p[:, 0].max()]
        along.append(np.mean([min(near), max(near)]) if near else np.nan)
    along = np.array(along)
    known = np.flatnonzero(~np.isnan(along))
    slope = (along[known[30]] - along[known[0]]) / 30  # straight on beyond the old edge
    along[:known[0]] = along[known[0]] + slope * (np.arange(known[0]) - known[0])
    assert len(pts)
    return x, uniform_filter1d(along, 9, mode="nearest")


def ground(data, lines):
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
            old = base(np.stack([x.ravel(), -z.ravel()], axis=1)).reshape(x.shape)
            cell = r * cols + c
            patch = sharp[cell] if cell in sharp else finer(fine.get(cell, none), N, m)
            # Along the edge of what changes the patch stays as it is.
            whole[cell] = np.round(patch + ((new - old) * 100 - patch) * much).astype(int)
    return fine, whole, m


def main(data):
    data = pathlib.Path(data)
    path = data / "roads.json"
    roads = json.loads(path.read_text(encoding="utf-8"))
    if any(s["t"] == "rail" and s.get("fl") for s in roads["segments"]):
        sys.exit("done before: the tracks have their heights")
    lines = tracks(roads)
    for s in roads["segments"]:
        if s["t"] == "rail" and s.get("fl"):
            print(s["p"][:2], s["p"][-2:], s["fl"])
    fine, whole, m = ground(data, lines)
    pack.write_layer(path, roads)
    write(data / "terrain-fine.bin", fine, N, whole, m)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "public/data")
