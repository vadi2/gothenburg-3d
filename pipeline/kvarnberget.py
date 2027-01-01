"""Sankt Eriksgatan along the north side of Kvarnberget, and the stair from there up the rock.

Until the station of Västlänken was dug the street lay on a bank 4 to 5 m up, and went down to the south-west: the city's aerial photo of 2015 shows its wall and the grass below,
and the scan of 2022 still has the rim of the pit at that height. Between them the scan has the pit itself, which real_ground.py fills to the level of the low land: the street came
to lie at 0.9 m, at the foot of a cliff on which no stair fits. In terrain-fine.bin this raises the street and what lies between it and the rock, and cuts the rock back below the stair.
South-west of there the scan has a ridge of the building site, 5 m high and 60 m long, over and beside the new tunnels: heap() takes it away.
Beyond that, between the street in the south and the foot of Gunnar Carlssons Trappor, it has a heap 5 m high and beside it a hole 2 m deep, both across the path: foot_path() lays that evenly.
In roads.json it gives the stair its real line and width (src/landmarks/kvarnberget-stair-plan.js). A second run changes nothing. level_streets.py runs ground() and heap() before sharp_steps.py, which takes the scan again, and foot_path() after it.

Usage: python3 -I pipeline/kvarnberget.py public/data
"""
import json, pathlib, re, sys
import numpy as np
import shapely
import shapely.ops
from shapely.geometry import LineString

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack  # noqa: E402
from fine_change import finer, read, write  # noqa: E402
from level_streets import N, heights  # noqa: E402

PLAN = json.loads(re.search(r"KVARNBERGET = (.*);", (pathlib.Path(__file__).parents[1] / "src/landmarks/kvarnberget-stair-plan.js").read_text())[1])
# The middle of the street, x, z, and how high it lies, m: as today at both ends, between them the rim of the pit in the scan.
STREET = [(-206.0, -270.2, 4.4), (-224.0, -259.5, 4.4), (-242.6, -248.2, 4.4), (-262.4, -232.3, 4.2), (-273.0, -216.7, 2.8), (-283.0, -201.9, 1.5), (-296.0, -182.6, 0.2)]
# The same for its first metres in the east, where the scan still has the rim of the pit across it, 1 m high; m from the middle that are level; and how much the ground may rise or fall from there, for each metre.
RIM, LEVEL, SIDE = [(-197.0, -260.0, 4.9), (-197.7, -263.0, 4.7), (-201.4, -270.4, 4.5), (-206.0, -270.2, 4.4), (-212.0, -266.6, 4.4)], 5.0, 0.5
BANK, ROCK = 0.5, 16.0  # how much the bank falls for each metre; and m from there to the foot of the rock on the other side
PATH, BESIDE = (-3189, 1118), 3.5  # dm, where the cycle path below begins; m from its middle to where the bank begins: the path lies on it, as level as the street
DOWN, WIDE = 0.055, 2.5  # where the bank ends in the east the path goes down to its old height: m for each metre; and m from its middle to where the ground falls away there
CORNER = [-2397, 2357]  # dm, x and north
UNDER, ENDS, CLEAR = 0.4, 2.0, 2.4  # m that the ground lies below the steps; m at both ends along which that begins; m beside the stair to where the rock may rise again, 1 m for each metre, as it does right from the top of the stair on
LAST = 1.5  # m beyond the top that stay as high as the last step: with less the grid of 3.2 m lifts the rock through it

# Round the foot of the ridge, x, z: inside, the ground runs evenly from edge to edge, as high as it lies there on both sides
HEAP = [(-320, -187), (-308, -181), (-307, -166), (-312, -152), (-313, -136), (-317, -127), (-319, -117), (-327, -112), (-337, -120), (-338, -130), (-333, -142), (-329, -149), (-326, -160), (-324, -174)]

# The path from the street to the foot of Gunnar Carlssons Trappor, x, z, and how high it lies, m: at both ends as today
LOWER = [(-299.4, -107.1, 2.6), (-302.4, -132.4, 2.3)]
HALF, BANK_UP, FALL, REACH = 1.2, 1.2, (0.6, 0.1), 15.0  # m from its middle that are level; m that the rock's foot may rise there for each metre, and the ground fall: by the stair and towards the rock, and on the open side from 6 m before the stair; and m to where that ends


def ground(data):
    head, below = heights(data)
    size, cols, fine = head["cell"], head["cols"], head["cell"] / N
    patches, _ = read(data / "terrain-fine.bin")
    sharp, m = read(data / "terrain-fine.bin", sharp=True)
    street, rise = LineString([p[:2] for p in STREET]), np.array([p[2] for p in STREET])
    along = np.array([street.project(shapely.Point(p[:2])) for p in STREET])
    foot, corner, top = (np.array(PLAN[k]) for k in ("foot", "corner", "top"))
    stair = LineString([foot, corner, top])
    path = LineString([(x / 10, -y / 10) for x, y in next(np.reshape(s["p"], (-1, 2)) for s in roads(data)["segments"] if tuple(s["p"][:2]) == PATH)])
    stops = np.arange(0, street.length + 1, 2.0)
    to_path = lambda s: np.interp(s, stops, [path.distance(street.interpolate(v)) for v in stops])  # noqa: E731
    start = path.project(shapely.Point(STREET[0][:2]))
    ramp = shapely.ops.substring(path, start, start + 40)
    x0, z0, x1, z1 = street.buffer(ROCK + 4).union(ramp.buffer(8)).bounds
    c0, c1, r0, r1 = (int((v - o) // size) for v, o in ((x0, head["x0"]), (x1, head["x0"]), (z0, head["z0"]), (z1, head["z0"])))
    X, Z = np.meshgrid(head["x0"] + c0 * size + np.arange((c1 - c0 + 1) * N + 1) * fine, head["z0"] + r0 * size + np.arange((r1 - r0 + 1) * N + 1) * fine)
    big = below(np.stack([X.ravel(), -Z.ravel()], axis=1)).reshape(X.shape)
    old = big.copy()
    cells = [(r, c, np.s_[(r - r0) * N:(r - r0 + 1) * N + 1, (c - c0) * N:(c - c0 + 1) * N + 1]) for r in range(r0, r1 + 1) for c in range(c0, c1 + 1)]
    for r, c, at in cells:
        if r * cols + c in patches:
            old[at] = big[at] + patches[r * cols + c] / 100
    p = shapely.points(X, Z)
    s, d = shapely.line_locate_point(street, p), shapely.distance(street, p)
    ahead, here = (shapely.get_coordinates(shapely.line_interpolate_point(street, np.clip(s + o, 0, street.length))).reshape(*X.shape, 2) for o in (0.5, -0.5))
    rock = (ahead[..., 0] - here[..., 0]) * (Z - here[..., 1]) - (ahead[..., 1] - here[..., 1]) * (X - here[..., 0]) < 0  # the side of the street on which the hill is
    beyond = np.where(rock, np.maximum(d - ROCK, 0) * 2, np.maximum(d - to_path(s) - BESIDE, 0) * BANK)
    ends = np.maximum(shapely.distance(shapely.Point(STREET[0][:2]), p) * (s <= 0), shapely.distance(shapely.Point(STREET[-1][:2]), p) * (s >= street.length))
    new = np.maximum(old, np.interp(s, along, rise) - beyond - ends)
    rim = LineString([q[:2] for q in RIM])
    u, off = shapely.line_locate_point(rim, p), shapely.distance(rim, p)
    flat, away = np.interp(u, [rim.project(shapely.Point(q[:2])) for q in RIM], [q[2] for q in RIM]), np.maximum(off - LEVEL, 0) * SIDE
    new = np.where((u > 0) & (u < rim.length) & (off < 12), np.clip(new, flat - away, flat + away), new)
    u, off = shapely.line_locate_point(ramp, p), shapely.distance(ramp, p)
    new = np.where((u > 0) & (u < ramp.length), np.maximum(new, STREET[0][2] - u * DOWN - np.maximum(off - WIDE, 0) * BANK), new)

    t, far = shapely.line_locate_point(stair, p), shapely.distance(stair, p)
    first = np.hypot(*(corner - foot))
    steps = np.interp(t, [0, first - PLAN["west"], first + PLAN["half"], stair.length], [PLAN["low"], PLAN["platform"], PLAN["platform"], PLAN["high"]])
    on = (top - corner) / np.hypot(*(top - corner))
    past = np.maximum((X - top[0]) * on[0] + (Z - top[1]) * on[1], 0)  # m beyond the top
    beside = np.where(past > 0, np.abs((Z - top[1]) * on[0] - (X - top[0]) * on[1]), far)
    clear = CLEAR * np.clip((stair.length - t) / 4, 0.7, 1)  # less towards the top, where the street ends beside it
    room = UNDER * np.clip(np.minimum(t, stair.length - t) / ENDS, 0, 1)
    new = np.where(far < 12, np.minimum(new, steps - room + np.maximum(past - LAST, 0) + np.maximum(beside - PLAN["half"] - clear, 0)), new)
    for r, c, at in cells:
        v = np.round((new[at] - big[at]) * 100).astype(int)
        if r * cols + c in patches or np.abs(v).max() > 3:
            cell = r * cols + c
            patches[cell] = np.where(np.abs(new[at] - old[at]) > 0.01, v, np.round((old[at] - big[at]) * 100).astype(int))
            if cell in sharp:
                sharp[cell] = np.round(sharp[cell] + finer(patches[cell] - (old[at] - big[at]) * 100, N, m)).astype(int)
    write(data / "terrain-fine.bin", patches, N, sharp, m)
    print(f"Kvarnberget: raised by {(new - old).max():.1f} m at most, cut by {(old - new).max():.1f} m")


def heap(data):
    head, below = heights(data)
    size, cols, fine = head["cell"], head["cols"], head["cell"] / N
    patches, _ = read(data / "terrain-fine.bin")
    sharp, m = read(data / "terrain-fine.bin", sharp=True)
    c0, c1 = (int((f(x for x, _ in HEAP) - head["x0"]) // size) for f in (min, max))
    r0, r1 = (int((f(z for _, z in HEAP) - head["z0"]) // size) for f in (min, max))
    X, Z = np.meshgrid(head["x0"] + c0 * size + np.arange((c1 - c0 + 1) * N + 1) * fine, head["z0"] + r0 * size + np.arange((r1 - r0 + 1) * N + 1) * fine)
    big = below(np.stack([X.ravel(), -Z.ravel()], axis=1)).reshape(X.shape)
    old = big.copy()
    cells = [(r * cols + c, np.s_[(r - r0) * N:(r - r0 + 1) * N + 1, (c - c0) * N:(c - c0 + 1) * N + 1]) for r in range(r0, r1 + 1) for c in range(c0, c1 + 1)]
    for cell, at in cells:
        if cell in patches:
            old[at] = big[at] + patches[cell] / 100
    inside, even = shapely.contains_xy(shapely.Polygon(HEAP), X, Z), old.copy()
    assert not inside[[0, -1]].any() and not inside[:, [0, -1]].any()  # every node inside has its four neighbours
    for _ in range(2000):  # each node the mean of its neighbours, until nothing moves
        even[1:-1, 1:-1] = np.where(inside[1:-1, 1:-1], (even[:-2, 1:-1] + even[2:, 1:-1] + even[1:-1, :-2] + even[1:-1, 2:]) / 4, even[1:-1, 1:-1])
    new = np.where(old - even > 0.03, even, old)
    for cell, at in cells:
        if (new[at] == old[at]).all():
            continue
        assert cell not in sharp, "a patch with steps of 1 m: take the ridge out of that, too"
        patches[cell] = np.round((new[at] - big[at]) * 100).astype(int)
    write(data / "terrain-fine.bin", patches, N, sharp, m)
    print(f"Kvarnberget: the heap cut by {(old - new).max():.1f} m at most")


def foot_path(data):
    head, below = heights(data)
    size, cols, fine = head["cell"], head["cols"], head["cell"] / N
    patches, _ = read(data / "terrain-fine.bin")
    sharp, m = read(data / "terrain-fine.bin", sharp=True)
    path = LineString([q[:2] for q in LOWER])
    most = [0, 0]

    def even(cell, patch, steps):
        """The patch of a cell, with the ground beside the path no higher and no lower than it may be."""
        x, z = head["x0"] + cell % cols * size, head["z0"] + cell // cols * size
        X, Z = np.meshgrid(x + np.arange(steps + 1) * size / steps, z + np.arange(steps + 1) * size / steps)
        big = below(np.stack([X.ravel(), -Z.ravel()], axis=1)).reshape(X.shape)
        old, p = big + patch / 100, shapely.points(X, Z)
        s, d = shapely.line_locate_point(path, p), shapely.distance(path, p)
        level, away = np.interp(s, [0, path.length], [q[2] for q in LOWER]), np.maximum(d - HALF, 0)
        (x0, z0), (x1, z1) = path.coords
        rock = (x1 - x0) * (Z - z0) - (z1 - z0) * (X - x0) > 0
        new = np.where(rock, np.clip(old, level - away * FALL[0], level + away * BANK_UP), np.clip(old, level - away * np.interp(path.length - s, [0, 6], FALL), level))
        new = np.where((s > 0) & (s < path.length) & (d < REACH), new, old)
        most[:] = max(most[0], (new - old).max()), max(most[1], (old - new).max())
        return np.where(np.abs(new - old) > 0.01, np.round((new - big) * 100), patch).astype(int)

    x0, z0, x1, z1 = path.buffer(REACH).bounds
    for r in range(int((z0 - head["z0"]) // size), int((z1 - head["z0"]) // size) + 1):
        for c in range(int((x0 - head["x0"]) // size), int((x1 - head["x0"]) // size) + 1):
            cell = r * cols + c
            patches[cell] = even(cell, patches.get(cell, np.zeros((N + 1, N + 1), int)), N)
            if cell in sharp:
                sharp[cell] = even(cell, sharp[cell], m)
                border = np.round(finer(patches[cell], N, m)).astype(int)
                for beyond, at in ((cell - cols, np.s_[0]), (cell + cols, np.s_[-1]), (cell - 1, np.s_[:, 0]), (cell + 1, np.s_[:, -1])):
                    if beyond not in sharp:  # no crack there
                        sharp[cell][at] = border[at]
    write(data / "terrain-fine.bin", patches, N, sharp, m)
    print(f"Kvarnberget: the path to the lower stair raised by {most[0]:.1f} m, cut by {most[1]:.1f} m at most")


def roads(data):
    return json.loads((data / "roads.json").read_text(encoding="utf-8"))


def way(data):
    layer = roads(data)
    dm = lambda *points: [round(v * 10) for x, z in points for v in (x, -z)]
    foot, corner, top = (PLAN[k] for k in ("foot", "corner", "top"))
    line = dm(foot, corner, top)
    rest = dm(top, (-230.8, -229.6), (-229.0, -231.8))
    for s in layer["segments"]:
        if s["t"] == "road" and s["c"] == "steps" and s["p"][:2] == [-2369, 2392]:
            s["p"], s["w"] = line, round(PLAN["half"] * 20)
            layer["segments"].append({"t": "road", "c": "footway", "p": rest})
            pack.write_layer(data / "roads.json", layer)
            print("Kvarnberget: the stair has its line")


def yard(data):
    """The gravel between the street and the rock had one corner up on the rock, behind the stair."""
    land = json.loads((data / "landuse.json").read_text(encoding="utf-8"))
    for a in land["landuse"]:
        ring = a["r"][0]
        at = next((i for i in range(0, len(ring), 2) if ring[i:i + 2] == CORNER), None) if a["c"] == "bare" else None
        if at is not None:
            del ring[at:at + 2]
            pack.write_layer(data / "landuse.json", land)
            print("Kvarnberget: the gravel ends at the foot of the rock")
            return


if __name__ == "__main__":
    folder = pathlib.Path(sys.argv[1])
    ground(folder)
    heap(folder)
    foot_path(folder)
    way(folder)
    yard(folder)
