"""Bridges that the map leaves out over a street in an open cutting, which it calls a tunnel (T17).

Usage: python3 -I pipeline/bridges_over_streets.py public/data    in place; running it twice changes nothing
Then level_streets.py, which lays the street below at its measured height.

On the city's laser scan (Höjdmodell 2022, CC0) Södra Sälöfjordsgatan lies level at 18.5 m between open slopes, and Hjalmar Brantingsgatan, two cycle paths
and the tram tracks cross it 4 m higher, each on a bridge of its own.
"""
import json, pathlib, sys
import numpy as np
from shapely.geometry import LineString

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from pack import write_layer  # noqa: E402

# The name of the street below, its box x0, y0, x1, y1 in m, how far to each side of its middle the bridges reach, m: beyond the slopes, onto level ground; and how
# high they lie above it, dm: "cl" of the street. With the usual room below, the trams would come down to the stop beside the cutting on a ramp, and its platforms were gone.
CUTTINGS = [("Södra Sälöfjordsgatan", (-3860, 700, -3820, 760), 19.0, 43)]
# Road bridges that lie lower above what passes below than bridges usually do: a box x0, y0, x1, y1 in m round their middles, and dm of room above tracks, "cl" of the bridge; above streets
# they have 1.2 m less, as others do (src/bridges/raised.js). It isn't on what passes below: that has other bridges elsewhere. Heights off the scan.
LOW = [((-2060, -3410, -1965, -3330), 56),  # Högsboleden, level from bank to bank at 22.0 to 22.8 m, over trams at 16.8 and a street at 17.5: its ramps came down in the roundabout beside it
       ((2325, 1665, 2375, 1735), 52)]  # the motorway and the cycle path beside it over Ånäsvägen: from the bank at 4.5 m over trams at -1.3 m
# Where the map leads a cycle path into the lift of a stair tower of Hisingsbron: where it ends, and how many dm of it, the lift, the ramp to its door and a few steps before it, are for walking.
INTO_LIFT = [((-355, 9616), 95)]
# Bridges that the map begins over the path below, not at their abutment: where, and where the abutment is on the scan, on the street before the bridge.
ABUTMENTS = [((-8491, -22944), (-8570, -22867)),  # the busway over the cycle path by Per Dubbsgatan
             ((25290, -8495), (25274, -8515))]  # the footbridge over the trams at Lillkullegatan, which held up the ground below the outer rail
CLIMB = 600  # dm: longer footways are out on level ground for most of their way


def line_of(s):
    return LineString(np.reshape(s["p"], (-1, 2)))


def within(s, box):
    return all(box[0] * 10 < x < box[2] * 10 and box[1] * 10 < y < box[3] * 10 for x, y in np.reshape(s["p"], (-1, 2)))


def at_foot(s):
    """A footway at the foot of the slope of one of CUTTINGS, or a short one that climbs out of it: level_streets.py lays it as even as a cycle path, or it would fall over the edge."""
    ends = [{"p": s["p"][:2]}, {"p": s["p"][-2:]}]
    return s.get("c") == "footway" and line_of(s).length < CLIMB and any(within(end, box) for end in ends for _, box, *_ in CUTTINGS)


def over_cutting(s):
    """A bridge over one of CUTTINGS: the scan has the ground on both sides right up to it, so level_streets.py need not keep off its ends."""
    x, y = line_of(s).interpolate(0.5, normalized=True).coords[0]
    return bool(s.get("br")) and any(x0 * 10 < x < x1 * 10 and y0 * 10 < y < y1 * 10 for _, (x0, y0, x1, y1), *_ in CUTTINGS)


def piece(s, a, b):
    """The part of street s from a to b, dm along it."""
    line, p, at = line_of(s), np.reshape(s["p"], (-1, 2)), 0
    ends, inner = ([round(v) for v in line.interpolate(d).coords[0]] for d in (a, b)), []
    for k, q in enumerate(p):
        at += np.hypot(*(q - p[k - 1])) if k else 0
        if a + 10 < at < b - 10:
            inner += q.tolist()
    first, last = ends
    part = {**s, "p": first + inner + last}
    if "np" in s:  # pairs: dm along the street, and which side has no pavement from there on
        pairs = list(zip(s["np"][::2], s["np"][1::2]))
        start = [v for d, v in pairs if d <= a][-1:]
        part["np"] = [v for pair in [(0, *start)] * bool(start) + [(round(d - a), v) for d, v in pairs if a < d < b] for v in pair]
    return part


def fix(segments):
    """Returns how many bridges it made."""
    made = 0
    for name, (x0, y0, x1, y1), half, high in CUTTINGS:
        inside = [s for s in segments if s["t"] == "road" and s.get("tu") and within(s, (x0, y0, x1, y1))]
        below = [s for s in inside if s.get("n") == name]
        if not below:  # done before
            continue
        # as wide as the open piece of the street that begins or ends where it does
        ends = {tuple(q) for s in below for q in (s["p"][:2], s["p"][-2:])}
        below += [s for s in segments if s.get("n") == name and not s.get("tu") and within(s, (x0, y0, x1, y1))]  # what the map has in the open between two tunnels
        beside = next((s for s in segments if s.get("n") == name and s.get("w") and ends & {tuple(s["p"][:2]), tuple(s["p"][-2:])}), {})
        for street in below:
            way = line_of(street)
            for s in [s for s in segments if s["t"] in ("road", "rail") and s.get("c") != "steps" and not s.get("tu") and not s.get("br") and len(s["p"]) >= 4]:
                line = line_of(s)
                if not line.crosses(way):
                    continue
                at = line.project(line.intersection(way).centroid)
                a, b = at - half * 10, at + half * 10
                assert 0 < a and b < line.length and "e" not in s, "a bridge at the end of a street, or a street with a loose end: not needed so far"
                if s["t"] == "rail":
                    spans = sorted([s["bs"][i:i + 2] for i in range(0, len(s.get("bs", [])), 2)] + [[round(a), round(b)]])
                    s["bs"] = [v for span in spans for v in span]
                else:
                    rest = piece(s, b, line.length)
                    segments += [{**piece(s, a, b), "lv": 1, "br": 1}, rest]
                    s.update(piece(s, 0, a))
                made += 1
        for street in below:
            street["cl"] = high
            if "w" in beside:
                street["w"] = beside["w"]
        for s in inside:  # the street and the footways beside it lie in the open, on the ground
            s.pop("tu"), s.pop("lv", None)
    for box, room in LOW:
        for s in segments:
            if s.get("br") and s["t"] == "road" and within({"p": [round(v) for v in line_of(s).interpolate(0.5, normalized=True).coords[0]]}, box):
                s["cl"] = room
    for end, long in INTO_LIFT:
        for s in [s for s in segments if s.get("c") == "cycleway" and tuple(s["p"][:2]) == end]:
            segments.append({k: v for k, v in {**piece(s, 0, long), "c": "footway"}.items() if k != "f"})
            s.update(piece(s, long, line_of(s).length))
    for old, new in ABUTMENTS:
        for s in segments:
            if s.get("br") and tuple(s["p"][:2]) == old:
                s["p"] = [*new, *s["p"]]
            elif tuple(s["p"][-2:]) == old:
                s["p"][-2:] = new if tuple(s["p"][-4:-2]) != new else ()
    return made


if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1]) / "roads.json"
    layer = json.loads(path.read_text())
    print(fix(layer["segments"]), "bridges")
    write_layer(path, layer)
