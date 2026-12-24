"""Roads and railways lie level from side to side: the hillside they cross is cut away above them and filled up below.

Usage: python3 -I pipeline/level_roads.py [DATA_DIR]   (default: public/data)
Needs: pip install numpy scipy shapely. build_terrain.py runs it at the end; running it again changes next to nothing.
Only the heights in terrain.bin change: see build_terrain.py for the format. On a grid of 16 m the land bends with the road,
so this moves it as little as it can. Water, its banks and the land round bridges stay where they are, and no street gets steeper than it may be.
"""
import gzip, json, pathlib, sys
import numpy as np
import shapely
from scipy import ndimage as ndi, sparse
from shapely.geometry import LineString, Polygon

HIGH, MAIN = {"motorway", "trunk"}, {"primary", "secondary", "tertiary"}
STREET = {"residential", "unclassified", "living_street", "service"}
ACROSS = {"rail": 0.03, "high": 0.04, "main": 0.05, "street": 0.07}  # steepest slope from one side to the other
ALONG = {"rail": 0.05, "high": 0.07, "main": 0.14, "street": 0.14}   # and along, where it is not steeper already
BEND = {"rail": 0.012, "high": 0.02, "main": 0.04, "street": 0.06}    # most that the slope along changes from one step to the next
SIDE = 5.0        # m from the middle to where the height is compared
STEP = 8.0        # m between those places
BANK, POND = 48.0, 32.0  # m round the river and canals, and round ponds, where nothing moves
BRIDGE = 60.0     # m round bridges where nothing moves: which ones are raised, and where their ramps land, hangs on that ground
MOST = 5.0        # m that the land may be raised or lowered
EASE = 0.05       # m that it may move for every metre from land that stays, so that no step is left at the edge
ROUNDS = 600


def kind(s):
    if s.get("tu") or s.get("br"):
        return None
    if s["t"] == "rail":
        return "rail"
    if s["t"] != "road":
        return None
    return "high" if s["c"] in HIGH else "main" if s["c"] in MAIN else "street" if s["c"] in STREET else None


def pairs(segments):
    """Places to compare, (n, 2, 2), x east and y north, with the steepest slope between them and whether it runs across.
    And bends: three places in a row, (n, 3, 2), with how far the middle one may lie off the line between the others, times two."""
    at, limit, over, bends, bent = [], [], [], [], []
    for s in segments:
        k = kind(s)
        if not k:
            continue
        line = LineString(np.reshape(s["p"], (-1, 2)) / 10)
        n = max(1, round(line.length / STEP))
        p = shapely.get_coordinates(shapely.line_interpolate_point(line, np.linspace(0, line.length, n + 1)))
        if n > 1:
            bends.append(np.stack([p[:-2], p[1:-1], p[2:]], axis=1))
            bent.append(np.full(n - 1, BEND[k] * line.length / n))
        d = p[1:] - p[:-1]
        l = np.hypot(*d.T)
        ok = l > 2
        a, b, d, l = p[:-1][ok], p[1:][ok], d[ok], l[ok]
        side = np.stack([-d[:, 1], d[:, 0]], axis=1) / l[:, None] * SIDE
        mid = (a + b) / 2
        at += [np.stack([mid - side, mid + side], axis=1), np.stack([a, b], axis=1)]
        limit += [np.full(len(a), ACROSS[k]), np.full(len(a), ALONG[k])]
        over += [np.ones(len(a), bool), np.zeros(len(a), bool)]
    return np.concatenate(at), np.concatenate(limit), np.concatenate(over), np.concatenate(bends), np.concatenate(bent)


def level(h, head, segments, fixed):
    cell, x0, top = head["cell"], head["x0"], -head["z0"]
    at, limit, across, bends, bent = pairs(segments)

    def weights(p):
        u, v = np.clip((p[:, 0] - x0) / cell, 0, h.shape[1] - 1.001), np.clip((top - p[:, 1]) / cell, 0, h.shape[0] - 1.001)
        c, r = u.astype(int), v.astype(int)
        fu, fv, i, rows = u - c, v - r, r * h.shape[1] + c, np.arange(len(p))
        return sparse.csr_matrix((np.concatenate([(1 - fu) * (1 - fv), fu * (1 - fv), (1 - fu) * fv, fu * fv]),
                                  (np.tile(rows, 4), np.concatenate([i, i + 1, i + h.shape[1], i + h.shape[1] + 1]))), (len(p), h.size))
    D = weights(at[:, 1]) - weights(at[:, 0])
    far = np.hypot(*(at[:, 1] - at[:, 0]).T)
    most = np.where(across, limit * far, np.maximum(limit * far, np.abs(D @ h.ravel())))
    pair = D
    D = sparse.vstack([D, weights(bends[:, 0]) + weights(bends[:, 2]) - 2 * weights(bends[:, 1])]).tocsr()
    most = np.concatenate([most, bent])
    norm = np.asarray(D.multiply(D).sum(axis=1)).ravel() + 1e-3
    size, free, out = abs(D), ~fixed, h.copy()
    before = np.abs(pair @ h.ravel()) / far
    room = np.minimum(MOST, ndi.distance_transform_edt(free) * cell * EASE)
    for _ in range(ROUNDS):
        d = D @ out.ravel()
        over = np.sign(d) * np.maximum(np.abs(d) - most, 0)
        hit = np.abs(over) > 0.02
        if not hit.any():
            break
        # What the pairs ask of each cell, on average; part of it spread, so that the hillside bends with the road.
        ask = (D.T @ np.where(hit, over / norm, 0)) / np.maximum(size.T @ hit, 0.3)
        # What stays, or has moved as far as it may, must not hand its share on to the land beside it.
        step = np.clip(out - ask.reshape(h.shape), h - room, h + room) - out
        moved = np.clip(out + (0.6 * step + 0.4 * ndi.gaussian_filter(step, 0.7)) * free, h - room, h + room)
        out = np.where(free, np.maximum(moved, 0), h)
    after = np.abs(pair @ out.ravel()) / far
    for name, g in (("before", before), ("after", after)):
        a, b = g[across], g[~across]
        print(f"{name}: across over 6/10/15%: " + " ".join(f"{(a > t).mean() * 100:.1f}" for t in (.06, .1, .15)) + "% of the way, "
              f"along over 10/14/16%: " + " ".join(f"{(b > t).mean() * 100:.2f}" for t in (.1, .141, .16)) + "%")
    print(f"moved {(np.abs(out - h) > 0.5).sum()} cells by more than 0.5 m, at most {np.abs(out - h).max():.1f} m")
    return out


def add(data):
    head, buf = json.loads((data / "terrain.json").read_text()), gzip.decompress((data / "terrain.bin").read_bytes())
    n = head["cols"] * head["rows"]
    low, high = np.frombuffer(buf, np.uint8, n).astype(np.int32), np.frombuffer(buf, np.uint8, n, n).astype(np.int32)
    z = low | high << 8
    q = np.cumsum(np.cumsum(((z >> 1) ^ -(z & 1)).reshape(head["rows"], head["cols"]), axis=0), axis=1)
    h = q * head["scale"]

    x, y = np.meshgrid(head["x0"] + np.arange(head["cols"]) * head["cell"], -head["z0"] - np.arange(head["rows"]) * head["cell"])
    points, fixed = shapely.points(x, y), np.zeros(h.shape, bool)
    tree = shapely.STRtree(points.ravel())
    water = [w for w in json.loads((data / "water.json").read_text())["water"] if "r" in w and w["c"] != "stream"]
    for wide, some in ((BANK, [w for w in water if w["c"] in ("river", "canal")]), (POND, [w for w in water if w["c"] not in ("river", "canal")])):
        shapes = [Polygon(np.reshape(w["r"][0], (-1, 2)) / 10, [np.reshape(r, (-1, 2)) / 10 for r in w["r"][1:]]).buffer(wide) for w in some]
        for g in shapes:
            fixed.ravel()[tree.query(g, predicate="intersects")] = True
    segments = json.loads((data / "roads.json").read_text())["segments"]
    bridges = [s for s in segments if s.get("br") and not s.get("tu") and len(s["p"]) > 2]
    fixed.ravel()[tree.query([LineString(np.reshape(s["p"], (-1, 2)) / 10) for s in bridges], predicate="dwithin", distance=BRIDGE)[1]] = True
    out = np.round(level(h, head, segments, fixed) / head["scale"]).astype(np.int32)
    d = np.diff(np.diff(out, axis=0, prepend=0), axis=1, prepend=0)
    z = ((d << 1) ^ (d >> 31)).astype("<u2")
    raw = (z & 255).astype(np.uint8).tobytes() + (z >> 8).astype(np.uint8).tobytes() + buf[2 * n:]
    (data / "terrain.bin").write_bytes(gzip.compress(raw, 9, mtime=0))


if __name__ == "__main__":
    add(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
