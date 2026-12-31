"""Cycle paths whose line jogs to one side and back within a few metres lose the point that makes them do so (T49).

Usage: python3 -I pipeline/calm_paths.py public/data [--list]     in place; a second run finds nothing more. --list: only say where
After path_room.py, path_edges.py, whole_paths.py and streets_off_paths.py, which move every point of a line by itself, and leave such jogs.

A path is built in smooth lines, and its white line shows every one of them. Only points go that no other way shares and that lie near the straight line between their neighbours; ends stay, as
other scripts know a way by them.
"""
import collections, json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack

TURN = 6.0    # degrees to one side, and then to the other
NEAR = 8.0    # m between the two
OFF = 0.3     # m that a point may lie beside the straight line that takes its place
KEEP = {(20304, 21092, 20560, 21427)}  # ends, dm: under the railway at Marieholm it does wind, between the piers (src/bridges/marieholm-steel.js, whose test measures the room)


def turns(p):
    """Degrees to the left at every point of the flat line p, 0 at its ends."""
    way = [math.atan2(p[i + 3] - p[i + 1], p[i + 2] - p[i]) for i in range(0, len(p) - 3, 2)]
    return [0.0] + [math.degrees(math.remainder(b - a, math.tau)) for a, b in zip(way, way[1:])] + [0.0]


def beside(p, k):
    """m from point k of p to the line between its neighbours."""
    ax, ay, x, y, bx, by = p[2 * k - 2 : 2 * k + 4]
    return abs((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / (math.hypot(bx - ax, by - ay) or 1) / 10


def fix(segs):
    """Changes the lines of cycle paths in segs. Returns [(x, y in dm of a point that went)]."""
    shared = collections.Counter(pt for s in segs for pt in set(zip(s["p"][::2], s["p"][1::2])))
    gone = []
    for s in segs:
        if s["t"] != "road" or s["c"] != "cycleway" or s.get("br") or s.get("tu") or tuple(s["p"][:2] + s["p"][-2:]) in KEEP:
            continue
        p = s["p"]
        while True:
            turn, jogs = turns(p), set()
            for k in range(1, len(turn) - 2):
                if turn[k] * turn[k + 1] < 0 and min(abs(turn[k]), abs(turn[k + 1])) > TURN and math.dist(p[2 * k : 2 * k + 2], p[2 * k + 2 : 2 * k + 4]) < NEAR * 10:
                    jogs |= {k, k + 1}
            loose = [(beside(p, k), k) for k in jogs if shared[tuple(p[2 * k : 2 * k + 2])] == 1]
            off, k = min(loose, default=(math.inf, 0))
            if off > OFF:
                break
            gone.append(tuple(p[2 * k : 2 * k + 2]))
            del p[2 * k : 2 * k + 2]
    return gone


if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1]) / "roads.json"
    layer = json.loads(path.read_text())
    gone = fix(layer["segments"])
    print(f"{len(gone)} points of cycle paths")
    if "--list" in sys.argv:
        print(*(f"({x / 10}, {-y / 10})" for x, y in gone), sep="\n")
    else:
        pack.write_layer(path, layer)
