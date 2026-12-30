"""Cycle paths on which bikes may ride in one direction only (T49).

Usage: python3 -I pipeline/one_way_paths.py data-raw public/data [--list]     marks them in place. --list: say which
data-raw holds osm_ways.json of extract_layout.py. build_city.py calls fix() once the paths lie where they are.

On either side of most main streets lies a path for one direction. OpenStreetMap says so with "oneway:bicycle", about as often yes as no, and with "oneway" where only bikes may go.
Those get "ow": 1, as cycle_paths.py gives it to paths for bikes only: no line down the middle, arrows, signs at one end, and everybody rides the way the line is drawn.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack
from cycle_paths import line_of
from walk_sides import ALONG, NEAR, leads
from shapely import STRtree

EVERY = 5      # m between the places along a path that are looked at
MOST = 0.75    # of them that must lie beside such a way
NOT = {  # by their ends, dm: stay as they are
    (-31033, -17419, -29381, -15814),   # Karl Johansgatan, by (-3020, 1662): the path on the other side has the same direction there, and this one would run against the cars beside it
}


def one_way(tags):
    says = tags.get("oneway:bicycle", tags.get("oneway") if tags.get("highway") == "cycleway" else None)
    return says in ("yes", "1")


def fix(segs, ways):
    """Returns the numbers of the segments that it marks."""
    ways = [w for w in ways if w["t"].get("highway") in ("cycleway", "path", "footway") and (w["t"]["highway"] == "cycleway" or w["t"].get("bicycle") in ("yes", "designated"))]
    shapes = [line_of(w["g"]) for w in ways]
    tree, found = STRtree(shapes), []
    for k, s in enumerate(segs):
        if s["t"] != "road" or "ow" in s or (*s["p"][:2], *s["p"][-2:]) in NOT or not (s["c"] == "cycleway" or s["c"] == "path" and s.get("w")):
            continue
        line = line_of(s["p"], 0.1)
        n = max(3, int(line.length / EVERY))
        votes = 0
        for i in range(n):
            d = line.length * (i + 0.5) / n
            p, (ux, uy) = line.interpolate(d), leads(line, d)
            beside = []
            for j in tree.query(p, predicate="dwithin", distance=NEAR):
                vx, vy = leads(shapes[j], shapes[j].project(p))
                if abs(ux * vx + uy * vy) > ALONG:
                    beside.append((shapes[j].distance(p), one_way(ways[j]["t"]) and ux * vx + uy * vy > 0))
            votes += min(beside, default=(0, False))[1]
        if votes >= MOST * n:
            s["ow"] = 1
            found.append(k)
    return found


def main(raw, folder, only_list=False):
    roads = json.loads((folder / "roads.json").read_text(encoding="utf-8"))
    segs = roads["segments"]
    found = fix(segs, json.loads((raw / "osm_ways.json").read_text(encoding="utf-8")))
    long = lambda k: line_of(segs[k]["p"], 0.1).length
    for k in sorted(found, key=long, reverse=True) if only_list else ():
        p = line_of(segs[k]["p"], 0.1).interpolate(0.5, normalized=True)
        print(f"{k} ({p.x:.0f}, {-p.y:.0f}): {long(k):.0f} m")
    print(f"{len(found)} paths, {sum(map(long, found)) / 1000:.1f} km, are for bikes in one direction only")
    if not only_list and found:
        pack.write_layer(folder / "roads.json", roads)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--list"]
    main(*map(pathlib.Path, args), only_list="--list" in sys.argv)
