"""Streets that only buses use (T45).

Usage: python3 -I pipeline/busways.py data-raw public/data    marks them in roads.json, in place; running it twice changes nothing
Then no_pavements.py, pavement_widths.py and lay_bys.py: nobody walks between a street and the busway beside it. build_city.py calls fix().
data-raw holds osm_ways.json and kerbs.json of extract_layout.py.

OpenStreetMap has bus lanes with a carriageway of their own as highway=service, with bus or psv allowed and cars not. Overture leaves out for whom they are, so
they were driveways of 4 m. They stay in the class "service", and get "no" (2, only buses) and "ow" as in street_access.py, and a "w" from the kerbs that the
city has measured: a busway for both directions is mostly 7 m wide. Where the buses share the trams' tracks the width stays, for the track bed is the street there.
"""
import collections, json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from shapely import STRtree
from shapely.ops import unary_union

import pack
from cycle_paths import Lines, line_of, marks, read
from street_access import ONLY_BUSES, heading
from street_widths import EDGE, USUAL, kerb

NEAR = 3.0            # m between the street and its way on the map: street_middles.py has moved some
ON_TRACKS = 2.5, 0.7  # m from the middle of a track, and the share of the street that lies so near
REACH = 9.0           # m from the middle to the kerb, at most
SHARE, LEAST = 0.4, 3 # of the places along it that must have both kerbs, and how many at least
OVER, ALONG = 0.3, 4  # m that the asphalt may lie over the nearer kerb for so many places on end: the drawn line wanders off the middle
ISLAND = 0.3          # m: a kerb nearer than this is that of a refuge in the middle
WIDTH = {True: (3.2, 5.5), False: (5.5, 9.0)}  # m, one-way or not: anything else is a bus station or another street's kerb
USUALLY = 40          # dm: a service road in road-width.js
SAME = 4              # dm: closer to that than this is left as it is


def for_buses(tags):
    """Is this way for buses and not for cars?"""
    if tags.get("highway") != "service" or not any(tags.get(k) in ("yes", "designated") for k in ("psv", "bus")):
        return False
    cars = next((tags[k] for k in ("motor_vehicle", "motorcar", "vehicle", "access") if k in tags), "yes")
    return cars in ("no", "private")


def fix(segs, ways, kerbs):
    """Returns the metres of busway by what is known of its width."""
    ways = [w for w in ways if "highway" in w["t"]]
    shapes = [line_of(w["g"]) for w in ways]
    tree = STRtree(shapes)
    tracks = unary_union([line_of(s["p"], 0.1) for s in segs if s["t"] == "rail" and s["c"] == "tram" and not s.get("tu")]).buffer(ON_TRACKS[0])
    edges = Lines([line_of(g) for code, _, g in kerbs if str(code).startswith((EDGE, "3067"))])  # 3067: islands
    streets = Lines([line_of(s["p"], 0.1) for s in segs if s["t"] == "road" and (s["c"] in USUAL or s["c"] == "service") and not s.get("tu")])
    found = collections.Counter()
    for s in segs:
        if s["t"] != "road" or s["c"] != "service" or s.get("tu"):
            continue
        line, votes = line_of(s["p"], 0.1), collections.Counter()
        for f in (0.1, 0.3, 0.5, 0.7, 0.9):
            m = line.interpolate(f, normalized=True)
            i = tree.nearest(m)
            tags = ways[i]["t"]
            if shapes[i].distance(m) > NEAR or not for_buses(tags):
                continue
            (ax, ay), (bx, by) = heading(line, m), heading(shapes[i], m)
            way = {"yes": 1, "1": 1, "-1": -1}.get(tags.get("oneway"), 0) * (ax * bx + ay * by)
            votes[1 if way > 0 else 2 if way < 0 else 0] += 1
        if votes.total() < 3:
            continue
        s["no"], ow = ONLY_BUSES, votes.most_common(1)[0][0]
        if ow:
            s["ow"] = ow
        if line.intersection(tracks).length > ON_TRACKS[1] * line.length:
            found["on tracks"] += line.length
            continue
        w = None if s.get("br") else s.get("w") or width(line, edges, streets, bool(ow))
        found["measured" if w else "as usual"] += line.length
        if w and abs(w - USUALLY) >= SAME:
            s["w"] = w
    return found


def width(line, edges, streets, one_way):
    """dm from kerb to kerb, or None if it cannot be told."""
    at = marks(line)
    both = [(a, b) for m in at for a, b in [[kerb(edges, streets, m, side, REACH) for side in (1, -1)]] if a and b]
    if len(both) < max(LEAST, SHARE * len(at)):
        return None
    near = [min(m) for m in both if min(m) > ISLAND]
    room = min(max(near[i:i + ALONG]) for i in range(max(1, len(near) - ALONG + 1))) if near else 0
    w = sorted(a + b for a, b in both)[int(len(both) * 0.4)]
    if w > USUALLY / 10:
        w = max(USUALLY / 10, min(w, 2 * (room + OVER)))
    low, high = WIDTH[one_way]
    return round(w * 10) if low <= w <= high else None


if __name__ == "__main__":
    raw, data = map(pathlib.Path, sys.argv[1:])
    path = data / "roads.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    for what, metres in fix(layer["segments"], *read(raw)).most_common():
        print(f"{what}: {metres / 1000:.1f} km")
    pack.write_layer(path, layer)
