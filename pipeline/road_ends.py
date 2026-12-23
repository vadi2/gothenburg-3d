"""Mark where streets and driveways come to an end, so that the game can round them off (T24).

Usage: python3 -I pipeline/road_ends.py public/data/roads.json           mark the ends in place
       python3 -I pipeline/road_ends.py public/data/roads.json --check   exit 1 if they are out of date

Adds "e" to a street for cars that meets no other one: 1 at its first point, 2 at its last, 3 at both. Not where it leaves
the map, enters a tunnel or ends at a bridge. build_city.py calls fix(); after running this by hand, run pack.py too.
"""
import collections, json, pathlib, sys

CARS = {"motorway", "trunk", "primary", "secondary", "tertiary", "residential", "unclassified", "living_street", "service", "unknown", "track"}


def fix(segs):
    """Sets "e" on every segment with a loose end. Returns the number of changes."""
    roads = [s for s in segs if s["t"] == "road" and s["c"] in CARS]
    met = collections.Counter(q for s in roads for q in zip(s["p"][::2], s["p"][1::2]))
    xs, ys = [q[0] for q in met], [q[1] for q in met]
    west, east, south, north = min(xs) + 20, max(xs) - 20, min(ys) + 20, max(ys) - 20
    ends = {}
    for s in roads:
        if s.get("tu") or s.get("br"):
            continue
        p = s["p"]
        loose = [met[x, y] == 1 and west < x < east and south < y < north for x, y in ((p[0], p[1]), (p[-2], p[-1]))]
        ends[id(s)] = loose[0] + 2 * loose[1]
    changes = 0
    for s in segs:
        e = ends.get(id(s)) or None
        if s.get("e") != e:
            changes += 1
            s.pop("e", None)
            if e:
                s["e"] = e
    return changes


if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1])
    data = json.loads(path.read_text(encoding="utf-8"))
    changes = fix(data["segments"])
    print(f"{changes} changes, {sum((s['e'] + 1) // 2 for s in data['segments'] if 'e' in s)} loose ends")
    if "--check" in sys.argv:
        sys.exit(1 if changes else 0)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
