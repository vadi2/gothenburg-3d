"""Cycle paths that a line divides: where the side to walk on is of slabs, beside the asphalt for bikes (T49).

Usage: python3 -I pipeline/walk_sides.py data-raw public/data [--list]     marks them in place. --list: say which
data-raw holds osm_ways.json of extract_layout.py. build_city.py calls fix() once the paths lie where they are.

OpenStreetMap says of most divided paths what either side is made of. Those get "s": 2, as in path_surfaces.py; src/features/roads.js lays the slabs. Setts count as slabs: seen from the air the
city lays its footways in rows of slabs with setts between or beside them. A path that is of slabs on both sides is left alone. In the city's aerial photo of 2025 the side to walk on is paler and
greyer than the asphalt beside it on most of them. Where it is red instead it is a reddish asphalt, "s": 7: a photo from the street shows it on the east side of Linnégatan (28 April 2025), without any joints.
"""
import collections, json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack
from cycle_paths import line_of
from shapely import STRtree
from shapely.geometry import Point

STONE = {"paving_stones", "sett", "concrete:plates"}
NEAR = 4.5      # m from the map's line: the game has moved some paths to where the city measured them
LOOK = 1.0      # m along either line, to see where it leads
ALONG = 0.85    # cosine: they lead the same way
RED = [(-857, 1424), (-864, 1515), (-760, 1747), (1044, 1088)]  # x, z of a place on a path: Linnégatan east and west, Övre Husargatan by Linnéplatsen, Södra Vägen by Burgårdsgatan
PLACES = 0.1, 0.3, 0.5, 0.7, 0.9


def leads(line, d):
    a, b = line.interpolate(max(0, d - LOOK)), line.interpolate(min(line.length, d + LOOK))
    q = a.distance(b) or 1
    return (b.x - a.x) / q, (b.y - a.y) / q


def fix(segs, ways):
    """Returns the numbers of the segments that got either."""
    ways = [w for w in ways if w["t"].get("segregated") == "yes"]
    shapes = [line_of(w["g"]) for w in ways]
    tree, found = STRtree(shapes), []
    for k, s in enumerate(segs):
        if s["t"] != "road" or s["c"] != "cycleway":
            continue
        s.pop("s", None)
        if s.get("f", 0) < 2:
            continue
        line, votes = line_of(s["p"], 0.1), collections.Counter()
        for f in PLACES:
            d = f * line.length
            p, (ux, uy) = line.interpolate(d), leads(line, d)
            beside = []
            for i in tree.query(p, predicate="dwithin", distance=NEAR):
                vx, vy = leads(shapes[i], shapes[i].project(p))
                if abs(ux * vx + uy * vy) > ALONG:
                    beside.append((shapes[i].distance(p), i))
            if beside:
                t = ways[min(beside)[1]]["t"]
                votes[t.get("footway:surface") in STONE and (t.get("cycleway:surface") or t.get("surface")) not in STONE] += 1
        red = any(line.distance(Point(x, -z)) < 3 for x, z in RED)
        if red or votes[True] > len(PLACES) / 2:
            s["s"] = 7 if red else 2
            found.append(k)
    return found


def main(raw, folder, only_list=False):
    roads = json.loads((folder / "roads.json").read_text(encoding="utf-8"))
    segs = roads["segments"]
    found = fix(segs, json.loads((raw / "osm_ways.json").read_text(encoding="utf-8")))
    long = {k: line_of(segs[k]["p"], 0.1) for k in found}
    print(f"{len(found)} paths, {sum(g.length for g in long.values()) / 1000:.1f} km, have a side to walk on of slabs or red asphalt")
    if only_list:
        for k, g in sorted(long.items(), key=lambda i: -i[1].length):
            p = g.interpolate(0.5, normalized=True)
            print(f"{k} ({p.x:.0f}, {-p.y:.0f}): {g.length:.0f} m")
        return
    pack.write_layer(folder / "roads.json", roads)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--list"]
    main(*map(pathlib.Path, args), only_list="--list" in sys.argv)
