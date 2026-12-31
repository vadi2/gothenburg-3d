"""How deep the city's underpasses for bikes and walkers, and the short tunnels of its streets, lie: "fl" of a tunnel in the roads layer, the height of its
floor at its first and its last point in dm.

The city's laser scan (Hojdmodell 2022, see real_ground.py) has the road on top, and the path right in front of either mouth. Where the path does not lie
clearly lower there than what it passes under, the scan is older than the underpass, or there is none: no "fl", and the game leaves the path out as before.
A street that the map has in a tunnel, but that lies on level ground below a bridge, is a street like any other: it loses its "tu".
Run level_streets.py afterwards: it digs the ways down. src/core/underpasses.js builds the rest.

Usage: python3 -I pipeline/underpasses.py public/data data-raw
"""
import json, pathlib, sys
import numpy as np
import shapely
from scipy import sparse
from scipy.sparse import csgraph
from scipy.spatial import cKDTree
from shapely.geometry import LineString

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from pack import write_layer  # noqa: E402
from real_ground import Ground  # noqa: E402

ON_FOOT = {"cycleway", "path", "footway", "pedestrian"}
STREETS = {"secondary", "tertiary", "unclassified", "residential", "living_street"}  # as in src/core/underpasses.js
QUAY = 2.0        # m above the sea that is y = 0, as in build_terrain.py
FRONT = np.arange(0, 7, 1.0)  # m before a mouth where the path lies as low as inside: the nearest metres may still show the wall
STREET_FRONT = np.arange(0, 13, 1.0)  # the same for a street: its walls are larger
LEAST = 1.7       # m from the floor up to the road: less is no underpass
STREET_LEAST = 4.0  # m from a street's floor up to the road or the hill
STREET_ROOM = 4.05  # m from a street's floor up to the road above in the game: STREET_HEADROOM and ROOF in src/core/underpasses.js
LEVEL = 1.0       # m that the ground rises at most over a street that only passes below a bridge
STEEP = 0.12      # of the floor, from one mouth to the other
LONGEST = 60.0    # m: more is a tunnel
STEP, JOIN = 2.0, 1.5  # m between the places looked at; m between the end of a path and one that it joins
REACH, FADE = 60.0, 20.0  # m from a mouth, as in src/core/underpasses.js; m of those along which the ground comes back to what it was
CLIMB = 0.12
WALL = 0.6        # m between a street's asphalt and the wall of its way down, as in src/core/trenches.js
WALK = 2.6        # m of pavement beside a street, as in level_streets.py


def line_of(s):
    return LineString(np.reshape(s["p"], (-1, 2)) / 10)


def ways_down(segments, real):
    """The ways of the paths and of the streets, see ways_of(), and for each place the number of the street whose ground it is, -1 for a path."""
    foot, street = (ways_of(segments, real, kind) for kind in (ON_FOOT, STREETS))
    foot = (*foot[:4], np.full(len(foot[4]), -1))
    return [np.concatenate(pair) for pair in zip(foot, street)]


def ways_of(segments, real, kind):
    """Places every STEP m on the paths or streets (kind) that lead away from the mouths, up to REACH from there: where, half the width (of a street with its
    pavements), the height it was measured at (but never steeper than CLIMB up from the floor), how much that counts, fading out at the far end, and the number of the segment."""
    tunnels = [s for s in segments if s.get("fl") and s["c"] in kind]
    near = shapely.union_all([shapely.Point(np.array(p) / 10) for s in tunnels for p in (s["p"][:2], s["p"][-2:])]).buffer(REACH + 10)
    shapely.prepare(near)
    P, W, K, rows, cols, dist, tips, n = [], [], [], [], [], [], [], 0
    for k, s in enumerate(segments):
        if s["t"] != "road" or s["c"] not in (kind | {"steps"} if kind is ON_FOOT else kind) or s.get("tu") or s.get("br") or len(s["p"]) < 4 or not near.intersects(line_of(s)):
            continue
        line = line_of(s)
        m = max(1, round(line.length / STEP))
        P.append(shapely.get_coordinates(shapely.line_interpolate_point(line, np.linspace(0, line.length, m + 1))))
        W.append(np.full(m + 1, s.get("w", 25) / 20 if kind is ON_FOOT else s.get("w", 65) / 20 + WALK))
        K.append(np.full(m + 1, k))
        if s["c"] != "steps":  # they climb by themselves from what lies at their foot
            rows += range(n, n + m); cols += range(n + 1, n + m + 1); dist += [line.length / m] * m
            tips += [n, n + m]
        n += m + 1
    P, W, K = np.concatenate(P), np.concatenate(W), np.concatenate(K)
    walked = np.unique(rows + cols)
    tree = cKDTree(P[walked])
    for t in tips:
        for j in tree.query_ball_point(P[t], JOIN):
            rows.append(t); cols.append(walked[j]); dist.append(max(np.hypot(*(P[t] - P[walked[j]])), 0.01))
    graph = sparse.csr_matrix((dist, (rows, cols)), (n, n))
    much, cap = np.zeros(n), np.full(n, np.inf)
    for s in tunnels:
        for p, floor in zip((s["p"][:2], s["p"][-2:]), s["fl"]):
            gap, j = tree.query(np.array(p) / 10)
            if gap > JOIN:
                continue
            d = csgraph.dijkstra(graph, directed=False, indices=walked[j], limit=REACH)
            much = np.maximum(much, np.clip((REACH - d) / FADE, 0, 1))
            cap = np.minimum(cap, floor / 10 + CLIMB * d)
    z, known = real.at(P[:, 0], P[:, 1], soft=False)
    on = (much > 0) & known
    return P[on], W[on], np.minimum(z - QUAY, cap)[on], much[on], K[on]


def ground_now(data):
    """The ground that the game has, terrain.bin and terrain-fine.bin, as a function of places x, y."""
    from fine_change import patches
    from level_streets import heights
    head, big = heights(data)
    patch_in = patches(data / "terrain-fine.bin")

    def at(points):
        out = big(np.asarray(points, float))
        for i, (x, y) in enumerate(points):
            c, r = (x - head["x0"]) / head["cell"], (-y - head["z0"]) / head["cell"]
            patch, n = patch_in(int(r) * head["cols"] + int(c))
            u, v = (c % 1) * n, (r % 1) * n
            a, b = min(int(u), n - 1), min(int(v), n - 1)
            out[i] += np.array([1 - v + b, v - b]) @ patch[b:b + 2, a:a + 2] @ np.array([1 - u + a, u - a]) / 100
        return out
    return at


def street(s, line, fronts, height, bridge, roads, ground):
    """Gives a street's tunnel its floor, through a hill or under another road, and says whether it did. roads: the ground that those above cover."""
    inside = height([line.interpolate(m).coords[0] for m in np.arange(0, line.length, STEP)])
    if bridge and np.ptp(inside) < LEVEL:
        s.pop("tu"), s.pop("lv", None)
        print("on the ground, below a bridge:", s.get("n"), s["p"][:2])
        return False
    if not all(fronts):
        return False
    floor = [np.nanmin([np.nanmin(height([way.interpolate(m).coords[0] for m in STREET_FRONT if m <= way.length])) for way in front]) for front in fronts]
    if not np.nanmax(inside) - max(floor) >= STREET_LEAST or abs(floor[0] - floor[1]) > STEEP * line.length:
        print("left out", s.get("n"), s["p"][:2], np.round(floor, 1), np.round(np.nanmax(inside), 1))
        return False
    # The game's ground is not everywhere as high as the road above is: then the floor lies lower too, and with it the way down.
    m = np.arange(0, line.length - 1, 0.5)
    middle, ahead = (np.array([line.interpolate(k + d).coords[0] for k in m]) for d in (0, 1))
    side = (ahead - middle)[:, ::-1] * (1, -1)
    half = s.get("w", 65) / 20 + 0.6
    points = [middle + side * o for o in (half, 0, -half)]
    under = np.any([shapely.contains_xy(roads, *p.T) for p in points], axis=0)  # wherever the road above reaches over a part of its width
    lower = max(0, *(floor[0] + (floor[1] - floor[0]) * m / line.length + STREET_ROOM - np.min([ground(p) for p in points], axis=0))[under]) if under.any() else 0
    floor = [v - lower for v in floor]
    s["fl"] = [int(np.floor(10 * v)) for v in floor]
    print(s.get("n"), "floor", s["fl"], "above", np.round(np.nanmax(inside), 1), f"{line.length:.0f} m")
    return True


def share_the_street(segments):
    """A path that the map leads through a street's tunnel, on its pavement, has no tunnel of its own: it ends in front of the mouth, beside the way down."""
    streets = [s for s in segments if s.get("fl") and s["c"] in STREETS]
    mouths = {tuple(p) for s in streets for p in (s["p"][:2], s["p"][-2:])}
    lanes = shapely.union_all([line_of(s).buffer(s.get("w", 65) / 20 + WALL) for s in segments if s in streets or (s["t"] == "road" and s["c"] in STREETS and mouths & {tuple(s["p"][:2]), tuple(s["p"][-2:])})])
    inside = [s for s in segments if s.get("tu") and s["t"] == "road" and s["c"] in ON_FOOT and not s.get("fl") and lanes.contains(line_of(s))]
    ends = {tuple(p) for s in inside for p in (s["p"][:2], s["p"][-2:])}
    for s in segments:
        if s["t"] != "road" or s["c"] not in ON_FOOT or s.get("tu"):
            continue
        for first in (True, False):
            at = slice(0, 2) if first else slice(-2, None)
            if tuple(s["p"][at]) not in ends:
                continue
            while len(s["p"]) > 4 and lanes.contains(shapely.Point(np.array(s["p"][at]) / 10)):
                del s["p"][at]
            print("ends beside the street:", s["c"], s["p"][at])


def main(data, raw):
    layer = json.loads((data / "roads.json").read_text())
    segments, real = layer["segments"], Ground(raw, json.loads((data / "meta.json").read_text())["origin"])
    lines = [line_of(s) if len(s["p"]) > 2 else None for s in segments]
    ends = {}
    for k, s in enumerate(segments):
        if s["t"] == "road" and s["c"] in ON_FOOT | STREETS and not s.get("tu") and lines[k] is not None:
            for at, line in ((tuple(s["p"][:2]), lines[k]), (tuple(s["p"][-2:]), lines[k].reverse())):
                ends.setdefault((s["c"] in STREETS, at), []).append(line)
    above = [k for k, s in enumerate(segments) if lines[k] is not None and not s.get("tu") and (s["t"] == "rail" or s["c"] not in ON_FOOT | {"steps"})]
    tree = shapely.STRtree([lines[k] for k in above])

    def height(points):
        z, known = real.at(*np.reshape(points, (-1, 2)).T, soft=False)
        return np.where(known, z - QUAY, np.nan)

    done, now = 0, ground_now(data)
    for k, s in enumerate(segments):
        if s["t"] == "road":  # those of the harbour railway are harbour_tunnel.py's
            s.pop("fl", None)
        if not (s.get("tu") and s["t"] == "road" and s["c"] in ON_FOOT | STREETS and lines[k] is not None and lines[k].length < LONGEST):
            continue
        drives, crossed = s["c"] in STREETS, [above[j] for j in tree.query(lines[k], predicate="crosses")]
        fronts = [ends.get((drives, at), []) for at in (tuple(s["p"][:2]), tuple(s["p"][-2:]))]
        if drives:
            roads = shapely.union_all([lines[j].buffer(segments[j].get("w", 100) / 20 + 0.5) for j in crossed])
            done += street(s, lines[k], fronts, height, any(segments[j].get("br") for j in crossed), roads, now)
            continue
        over = [lines[k].intersection(lines[j]).centroid for j in crossed]
        if not over or not all(fronts):
            continue
        floor = [np.nanmin([np.nanmin(height([line.interpolate(m).coords[0] for m in FRONT if m <= line.length])) for line in front]) for front in fronts]
        share = np.array([lines[k].project(p) for p in over]) / lines[k].length
        over = [p.coords[0] for p in over]
        if np.nanmax(height(over) - floor[0] - (floor[1] - floor[0]) * share) < LEAST or abs(floor[0] - floor[1]) > STEEP * lines[k].length:
            print("left out", s["c"], over[0], np.round(floor, 1), np.round(height(over), 1))
            continue
        s["fl"] = [int(round(10 * v)) for v in floor]
        done += 1
        print(s["c"], np.round(lines[k].centroid.coords[0]) * (1, -1), "floor", s["fl"], "above", np.round(height(over), 1), f"{lines[k].length:.0f} m")
    share_the_street(segments)
    write_layer(data / "roads.json", layer)
    print(done, "underpasses")


if __name__ == "__main__":
    main(*(pathlib.Path(a) for a in sys.argv[1:3]))
