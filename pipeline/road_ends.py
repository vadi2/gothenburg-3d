"""Mark where streets and driveways come to an end, so that the game can round them off (T24).

Usage: python3 -I pipeline/road_ends.py public/data/roads.json           mark the ends in place
       python3 -I pipeline/road_ends.py public/data/roads.json --check   exit 1 if they are out of date

Adds "e" to a street for cars that meets no other one: 1 at its first point, 2 at its last, 3 at both. Not where it leaves
the map, enters a tunnel or ends at a bridge. build_city.py calls fix(); after running this by hand, run pack.py too.
A main street that runs on a little past its last junction and then stops, a leftover of a road that has moved, is cut back to
that junction.
"""
import collections, json, math, pathlib, sys

CARS = {"motorway", "trunk", "primary", "secondary", "tertiary", "residential", "unclassified", "living_street", "service", "unknown", "track"}


MAIN = {"motorway", "trunk", "primary", "secondary", "tertiary"}
STUB = 200  # dm


def cut_stubs(segs):
    """Shortens main streets that end less than STUB beyond their last junction with another street. Returns their number."""
    roads = [s for s in segs if s["t"] == "road"]
    met = collections.Counter(q for s in roads for q in set(zip(s["p"][::2], s["p"][1::2])))
    xs, ys = [q[0] for q in met], [q[1] for q in met]
    west, east, south, north = min(xs) + 50, max(xs) - 50, min(ys) + 50, max(ys) - 50
    cars = collections.Counter(q for s in roads if s["c"] in CARS for q in set(zip(s["p"][::2], s["p"][1::2])))
    changes = 0
    for s in roads:
        if s["c"] not in MAIN or s.get("tu") or s.get("br"):
            continue
        for back in (False, True):
            p = list(zip(s["p"][::2], s["p"][1::2]))[::-1 if back else 1]
            if met[p[-1]] > 1 or not (west < p[-1][0] < east and south < p[-1][1] < north):
                continue
            k, far = len(p) - 1, 0
            while k > 1 and cars[p[k]] < 2:
                far += math.dist(p[k], p[k - 1])
                k -= 1
            if cars[p[k]] < 2 or far > STUB:
                continue
            p = p[:k + 1][::-1 if back else 1]
            s["p"] = [v for q in p for v in q]
            changes += 1
    return changes


def loose_ends(segs):
    """The "e" of every street for cars, by the id() of its segment; 0 where both ends meet another."""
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
    return ends


def fix(segs):
    """Cuts back stubs and sets "e" on every segment with a loose end. Returns the number of changes."""
    stubs = cut_stubs(segs)
    ends = loose_ends(segs)
    changes = 0
    for s in segs:
        e = ends.get(id(s)) or None
        if s.get("e") != e:
            changes += 1
            s.pop("e", None)
            if e:
                s["e"] = e
    return changes + stubs


if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1])
    data = json.loads(path.read_text(encoding="utf-8"))
    changes = fix(data["segments"])
    print(f"{changes} changes, {sum((s['e'] + 1) // 2 for s in data['segments'] if 'e' in s)} loose ends")
    if "--check" in sys.argv:
        sys.exit(1 if changes else 0)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
