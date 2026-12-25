"""How deep the city's underpasses for bikes and walkers lie: "fl" of a tunnel in the roads layer, the height of its floor at its first and its last point in dm.

The city's laser scan (Hojdmodell 2022, see real_ground.py) has the road on top, and the path right in front of either mouth. Where the path does not lie
clearly lower there than what it passes under, the scan is older than the underpass, or there is none: no "fl", and the game leaves the path out as before.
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
QUAY = 2.0        # m above the sea that is y = 0, as in build_terrain.py
FRONT = np.arange(0, 7, 1.0)  # m before a mouth where the path lies as low as inside: the nearest metres may still show the wall
LEAST = 1.7       # m from the floor up to the road: less is no underpass
STEEP = 0.12      # of the floor, from one mouth to the other
LONGEST = 60.0    # m: more is a tunnel
STEP, JOIN = 2.0, 1.5  # m between the places looked at; m between the end of a path and one that it joins
REACH, FADE = 60.0, 20.0  # m from a mouth, as in src/core/underpasses.js; m of those along which the ground comes back to what it was
CLIMB = 0.12


def line_of(s):
    return LineString(np.reshape(s["p"], (-1, 2)) / 10)


def ways_down(segments, real):
    """Places every STEP m on the paths that lead away from the mouths, up to REACH from there: where, half the width of the path, the height it was measured
    at (but never steeper than CLIMB up from the floor), and how much that counts, fading out at the far end."""
    tunnels = [s for s in segments if s.get("fl")]
    near = shapely.union_all([shapely.Point(np.array(p) / 10) for s in tunnels for p in (s["p"][:2], s["p"][-2:])]).buffer(REACH + 10)
    shapely.prepare(near)
    P, W, rows, cols, dist, tips, n = [], [], [], [], [], [], 0
    for s in segments:
        if s["t"] != "road" or s["c"] not in ON_FOOT | {"steps"} or s.get("tu") or s.get("br") or len(s["p"]) < 4 or not near.intersects(line_of(s)):
            continue
        line = line_of(s)
        m = max(1, round(line.length / STEP))
        P.append(shapely.get_coordinates(shapely.line_interpolate_point(line, np.linspace(0, line.length, m + 1))))
        W.append(np.full(m + 1, s.get("w", 25) / 20))
        if s["c"] != "steps":  # they climb by themselves from what lies at their foot
            rows += range(n, n + m); cols += range(n + 1, n + m + 1); dist += [line.length / m] * m
            tips += [n, n + m]
        n += m + 1
    P, W = np.concatenate(P), np.concatenate(W)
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
    return P[on], W[on], np.minimum(z - QUAY, cap)[on], much[on]


def main(data, raw):
    layer = json.loads((data / "roads.json").read_text())
    segments, real = layer["segments"], Ground(raw, json.loads((data / "meta.json").read_text())["origin"])
    lines = [line_of(s) if len(s["p"]) > 2 else None for s in segments]
    ends = {}
    for k, s in enumerate(segments):
        if s["t"] == "road" and s["c"] in ON_FOOT and not s.get("tu") and lines[k] is not None:
            for at, line in ((tuple(s["p"][:2]), lines[k]), (tuple(s["p"][-2:]), lines[k].reverse())):
                ends.setdefault(at, []).append(line)
    above = [k for k, s in enumerate(segments) if lines[k] is not None and not s.get("tu") and (s["t"] == "rail" or s["c"] not in ON_FOOT | {"steps"})]
    tree = shapely.STRtree([lines[k] for k in above])

    def height(points):
        z, known = real.at(*np.reshape(points, (-1, 2)).T, soft=False)
        return np.where(known, z - QUAY, np.nan)

    done = 0
    for k, s in enumerate(segments):
        s.pop("fl", None)
        if not (s.get("tu") and s["t"] == "road" and s["c"] in ON_FOOT and lines[k] is not None and lines[k].length < LONGEST):
            continue
        over = [lines[k].intersection(lines[above[j]]).centroid for j in tree.query(lines[k], predicate="crosses")]
        fronts = [ends.get(at, []) for at in (tuple(s["p"][:2]), tuple(s["p"][-2:]))]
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
    write_layer(data / "roads.json", layer)
    print(done, "underpasses")


if __name__ == "__main__":
    main(*(pathlib.Path(a) for a in sys.argv[1:3]))
