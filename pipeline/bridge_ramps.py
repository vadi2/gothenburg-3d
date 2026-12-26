"""Ramps of bridges that stand between walls on level land (T17).

Usage: python3 -I pipeline/bridge_ramps.py public/data    marks their streets and tracks in roads.json as raised, in place; running it twice changes nothing
Then level_streets.py, which lays the ground beside them (beside()).

Overture gives the ramp of Hisingsbron in Nordstan no level, though the bridge begins only at its top. The big height grid made a heap of 20 m wide of it, with
a dip before the bridge. On the city's laser scan (Höjdmodell 2022, CC0) it is an even slope from 2.0 to 5.8 m, 12 m wide, and the ground beside it is flat.
"""
import json, math, pathlib, sys
import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from pack import write_layer  # noqa: E402

# The name of its street (another one may run through below), its middle, from its foot to a few metres under the bridge, m; how far to each side it reaches; how many metres from its foot the ground itself climbs, as a street
RAMPS = [("Hisingsbron", [(241.4, 256.0), (229.9, 293.0), (214.8, 351.5), (209.9, 367.4)], 6.0, 21.0)]  # by Nordstan
OUT = 4.0    # m beyond its edge where the ground is measured: nearer the scan shows the wall itself
SOFT = 6.0   # m beyond that along which this ends
ONLY_BUSES = 2  # the field "no" of a street, see street_access.py
DROP = 3.0   # m along which the ground falls away below it: one step of the fine grid


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def part_ways(segments, area):
    """Cuts a busway that starts on a ramp and leaves it further down, so that its first part can go up with the ramp."""
    for s in list(segments):
        points = list(zip(s["p"][::2], s["p"][1::2]))
        if s.get("no") != ONLY_BUSES or s.get("br") or s.get("tu"):
            continue
        on = [area.covers(shapely.Point(x / 10, y / 10)) for x, y in points]
        n = on.index(False) if False in on else 0
        if n >= 2 and not any(on[n:]):
            segments.append({**s, "p": [v for q in points[:n] for v in q]})
            s["p"] = [v for q in points[n - 1:] for v in q]


def fix(segments):
    """Marks what lies on a ramp, as a street or track of a bridge on land. Returns how many."""
    done = 0
    for name, middle, half, _ in RAMPS:
        area = shapely.LineString(middle).buffer(half, cap_style="flat")
        part_ways(segments, area)
        for s in segments:
            if s["t"] != "rail" and s.get("no") != ONLY_BUSES and s.get("n") != name or s.get("br") or s.get("bs") or s.get("tu") or not area.covers(shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10)):
                continue
            s["lv"] = 1
            if s["t"] == "road":
                s["br"] = 1
            else:
                p = np.reshape(s["p"], (-1, 2))
                s["bs"] = [0, round(sum(math.dist(a, b) for a, b in zip(p, p[1:])))]
            done += 1
    return done


def beside(Q, height):
    """How much each place of Q, (n, 2), belongs to the flat ground beside and below a ramp, 0..1, and how high that lies. height(points): the measured ground."""
    much, y = np.zeros(len(Q)), np.zeros(len(Q))
    points = shapely.points(Q)
    for _, middle, half, climbs in RAMPS:
        line = shapely.LineString(middle)
        near = np.flatnonzero(shapely.distance(line, points) < half + OUT + SOFT)
        along = shapely.line_locate_point(line, points[near])
        foot = shapely.get_coordinates(shapely.line_interpolate_point(line, along))
        ahead = shapely.get_coordinates(shapely.line_interpolate_point(line, np.minimum(along + 1, line.length))) - shapely.get_coordinates(shapely.line_interpolate_point(line, np.minimum(along, line.length - 1)))
        across = np.stack([ahead[:, 1], -ahead[:, 0]], axis=1) / np.hypot(*ahead.T)[:, None]
        off = ((Q[near] - foot) * across).sum(axis=1)
        left, right = (height(foot + across * side * (half + OUT)) for side in (-1, 1))
        share = np.clip(off / (half + OUT) / 2 + 0.5, 0, 1)
        y[near] = left + (right - left) * share
        ends = np.clip((along - climbs) / DROP, 0, 1) * smooth((line.length - along) / SOFT)
        much[near] = ends * smooth(1 - (np.abs(off) - half - OUT) / SOFT)
    return much, y


if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1]) / "roads.json"
    layer = json.loads(path.read_text())
    print(fix(layer["segments"]), "streets and tracks raised")
    write_layer(path, layer)
