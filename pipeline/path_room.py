"""Keep cycle paths out of the houses, streets and tracks beside them (T49).

Usage: python3 -I pipeline/path_room.py public/data/buildings.json public/data/roads.json     move them in place, once: a second run moves some 20 of them again, by up to 1.2 m

OpenStreetMap draws a path that a line divides as one line, often a metre from the wall, while the path is 4 to 5 m wide with its
part to walk on. The line goes to where the whole path fits between the wall on one side and the kerb or track on the other: no further than
needed, by FAR at most and with a taper. Where there is less room than that it goes to the middle of the room, but never nearer to a wall, and a path
whose width nobody measured gets the width that is there if that is so for a NARROW part of its length. What meets the path comes along; a point that it shares with a street stays. For paths beside houses only: elsewhere
the kerbs are less certain than the line. WIDTHS has what was read from the city's aerial photos. build_city.py calls fix().
"""
import collections, json, math, pathlib, statistics, sys

import numpy as np
from shapely.geometry import LineString, Point
from shapely.strtree import STRtree

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack
from cycle_paths import LIMITS
from street_room import WIDTH, outlines

KERB = {**WIDTH, "motorway": 9, "trunk": 8.5, "service": 4}  # as in road-width.js
GUESSED = {None: 26, 1: 30, 2: 46, 3: 46}                   # "w" where the city has not measured, as in cycle_paths.py
WALL = 0.15      # m to keep between a path and a wall
DEEP = 0.3       # m that a wall may stand in the path: less is left as it is
FAR = 2.5        # m that a path may move
TAPER = 8        # m along the path for each metre sideways
NARROW = 0.3     # of its length
SWERVE = 5       # the same where there is no room for a long taper
STEP = 2.0       # m between the places that are measured
SIGHT = 8.0      # m
SMALL = 15       # m2: a bus shelter or shed of this size on the middle of a path, MIDDLE from its line, pushes it nowhere: people pass on either side
MIDDLE = 1.0     # m
SPIKE = 100      # degrees: no path turns back like this within SHORT m, but the inside of a sharp corner may when it moves
SHORT = 2.0      # m
STRAIGHT = 0.26  # sine of how much a street may bend where a path crosses it, for that place to slide along it

# Ends of a path in dm -> (its width in dm, [(m along it, m to the left)]), from the aerial photos of 2021 (Toltorpsgatan) and 2025.
WIDTHS = {
    (1740, -32305, 11216, -41411): (32, [(0, 0), (440, 0), (465, 0.4), (520, 0.4), (640, 0.8), (740, 0.9), (775, 0)]),  # Toltorpsgatan: fence on its right
    (19075, -24324, 19566, -25886): (42, [(0, 0), (25, 0), (35, 0.7), (56, 0.7), (72, 1.9), (90, 1.9), (108, 0)]),  # Mölndalsvägen: a new block right on the line
    (2979, 139, 4253, 195): (32, [(0, 0), (95, 0), (108, -0.4), (119, -0.9), (124, 0), (127.5, 0)]),  # the quay at Drottningtorget: room between the parked bicycles under the trees and the parked cars
}


def points(s):
    """The points of a segment, in dm."""
    return list(zip(s["p"][::2], s["p"][1::2]))


def line_of(s):
    return LineString([(x / 10, y / 10) for x, y in points(s)])


def ground(s):
    return not s.get("tu") and not s.get("br") and not s.get("lv")


def along_it(line):
    """Every STEP: m along the line, and there (the place, the direction to its left)."""
    n = max(2, round(line.length / STEP))
    at, places = [line.length * i / n for i in range(n + 1)], []
    for d in at:
        a, b = line.interpolate(max(0, d - 1)), line.interpolate(min(line.length, d + 1))
        l = math.hypot(b.x - a.x, b.y - a.y) or 1
        places.append((line.interpolate(d), (-(b.y - a.y) / l, (b.x - a.x) / l)))
    return at, places


def without_spikes(line, shared):
    """The points of the line without those where it doubles back."""
    out, i = list(line), 1
    while i < len(out) - 1:
        a, b, c = out[i - 1:i + 2]
        u, v = (b[0] - a[0], b[1] - a[1]), (c[0] - b[0], c[1] - b[1])
        turn = abs(math.degrees(math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])))
        if turn > SPIKE and min(math.hypot(*u), math.hypot(*v)) < SHORT * 10 and b not in shared:
            del out[i]
            i = max(1, i - 1)
        else:
            i += 1
    return out


def steps(want, room):
    """The offsets with a taper before and after, inside the room (lowest, highest) where that is known."""
    slope, n = STEP / TAPER, len(want)
    out = list(want)
    for sign in (1, -1):
        for order, back in ((range(1, n), -1), (range(n - 2, -1, -1), 1)):
            for i in order:
                near = sign * out[i + back] - slope
                if near > 0 and near > sign * out[i]:
                    out[i] = sign * near
    for _ in range(3):
        out = [out[0]] + [(out[i - 1] + out[i] + out[i + 1]) / 3 for i in range(1, n - 1)] + [out[-1]] if n > 2 else out
        out = [min(max(o, r[0]), r[1]) if r else o for o, r in zip(out, room)]
    # Where the limits themselves jump, a smooth line counts more: the larger offset gives way.
    parts = [[max(0, sign * o) for o in out] for sign in (1, -1)]
    for part in parts:
        for order, back in ((range(1, n), -1), (range(n - 2, -1, -1), 1)):
            for i in order:
                part[i] = min(part[i], part[i + back] + STEP / SWERVE)
    return [a - b for a, b in zip(*parts)]


def fix(segs, buildings):
    """Returns (paths moved, of these narrower)."""
    houses = outlines(buildings)
    walls, small = [q for q in houses if q.area > SMALL], [q for q in houses if q.area <= SMALL]
    kerbs = [line_of(s).buffer((s["w"] / 10 if s.get("w") else KERB[s["c"]]) / 2, cap_style="flat") for s in segs if s["t"] == "road" and s["c"] in KERB and ground(s)]
    kerbs += [line_of(s).buffer(1.3, cap_style="flat") for s in segs if s["t"] == "rail" and ground(s)]
    shapes, solid, limits = walls + kerbs + small, len(walls), len(walls) + len(kerbs)
    tree = STRtree(shapes)
    narrowed, plans = 0, {}

    def free(p, n, side, skip):
        """Metres from p to the nearest wall and to the nearest other limit on one side; None: p is in a house."""
        ray, out = LineString([(p.x, p.y), (p.x + n[0] * SIGHT * side, p.y + n[1] * SIGHT * side)]), [SIGHT, SIGHT]
        for i in tree.query(ray, predicate="intersects"):
            if i in skip:
                continue
            d = shapes[i].distance(p)
            if d == 0 and i < solid:
                return None
            if d == 0:  # on a crossing: this street is no limit
                continue
            kind = int(solid <= i < limits)
            out[kind] = min(out[kind], ray.intersection(shapes[i]).distance(p))
        return out

    for k, s in enumerate(segs):
        if s["t"] != "road" or s["c"] != "cycleway" or not ground(s):
            continue
        line, w, f = line_of(s), s.get("w", 26) / 10, s.get("f")
        known = WIDTHS.get((*s["p"][:2], *s["p"][-2:]))
        if line.length < 2 * STEP:
            continue
        at, places = along_it(line)
        on_it = {i for i in tree.query(line.buffer(MIDDLE), predicate="intersects") if i >= limits}
        rows = []
        for p, left in places:
            sides = [free(p, left, side, on_it) for side in (1, -1)]
            rows.append((p, left, None if None in sides else sides))
        if known:
            if s.get("w") == known[0]:  # done before
                continue
            s["w"], along = known
            plans[k] = line, at, rows, [float(o) for o in np.interp(at, *zip(*along))]
            continue

        def ask(w):
            want, room, tight = [], [], []
            for i in range(len(rows)):
                near = [r[2] for r in rows[max(0, i - 1):i + 2] if r[2]]
                if not rows[i][2]:
                    want.append(0.0), room.append(None)
                    continue
                (wl, kl), (wr, kr) = [[min(r[side][kind] for r in near) for kind in (0, 1)] for side in (0, 1)]
                l, r = min(wl - WALL, kl), min(wr - WALL, kr)
                if min(wl, wr) >= w / 2 - DEEP:                          # no wall in the path
                    want.append(0.0), room.append((min(0, w / 2 - r), max(0, l - w / 2)))
                elif l + r < w:
                    o = (l - r) / 2
                    if (wl < wr) == (o > 0):  # towards the nearer wall
                        o = 0.0
                    want.append(o), room.append((o, o)), tight.append(l + r)
                else:
                    want.append(max(0, w / 2 - r) - max(0, w / 2 - l)), room.append((w / 2 - r, l - w / 2))
            return want, room, tight

        want, room, tight = ask(w)
        if not any(want):
            continue
        if s.get("w") == GUESSED[f] and len(tight) * STEP > NARROW * line.length:
            narrowest = LIMITS[2 if f == 3 else f][0]
            fits = max(narrowest, statistics.median(tight))
            if fits < w - 0.2:
                s["w"], narrowed = round(fits * 10), narrowed + 1
                want, room, tight = ask(fits)
        want = [max(-FAR, min(FAR, o)) for o in want]
        plans[k] = line, at, rows, steps(want, room)
    return move(segs, plans), narrowed


def slide(pt, m, streets):
    """The part of m (in m) by which a point of these streets can move along them, so that they stay as they are; they have to run straight on there."""
    ways = []
    for s in streets:
        at = points(s)
        ways += [at[j] for i, p in enumerate(at) if p == pt for j in (i - 1, i + 1) if 0 <= j < len(at)]
    ways = [((x - pt[0]) / l, (y - pt[1]) / l, l / 10) for x, y in ways if (l := math.dist((x, y), pt))]
    if not ways or any(abs(ways[0][0] * y - ways[0][1] * x) > STRAIGHT for x, y, _ in ways):
        return 0, 0
    x, y, l = max(ways, key=lambda w: w[0] * m[0] + w[1] * m[1])
    d = max(0, min(m[0] * x + m[1] * y, min(w[2] for w in ways) / 2 - 0.5))  # not past the next one, which may come nearer too
    return x * d, y * d


def move(segs, plans, slid=None):
    """Moves the paths in plans, segment -> (its line, m along it, [(place, to its left, ...)], m to move to the left there), and what meets them. Returns how many.
    slid: gets the points that a path shares with a street, old -> new (dm): they slide along the street. Without it they stay."""
    users, moves, moved = collections.defaultdict(set), {}, 0
    for k, s in enumerate(segs):
        for pt in points(s):
            users[pt].add(k)

    # Ends and other points that a path shares: all that meet there move together, unless a street is among them.
    for k, (line, at, rows, off) in plans.items():
        for pt in points(segs[k]):
            if len(users[pt]) < 2:
                continue
            j = min(range(len(at)), key=lambda j: rows[j][0].distance(Point(pt[0] / 10, pt[1] / 10)))
            m, met = (rows[j][1][0] * off[j], rows[j][1][1] * off[j]), [segs[u] for u in users[pt]]
            streets = [s for s in met if s["c"] in KERB]
            if any(s["t"] != "road" or not ground(s) for s in met) or streets and slid is None:
                m = 0, 0
            elif streets:
                m = slide(pt, m, streets)
            if pt not in moves or math.hypot(*m) > math.hypot(*moves[pt]):
                moves[pt] = m
    to = {pt: (round(pt[0] + m[0] * 10), round(pt[1] + m[1] * 10)) for pt, m in moves.items()}
    shared = set(to.values())
    if slid is not None:
        slid.update((pt, new) for pt, new in to.items() if pt != new and any(segs[u]["c"] in KERB for u in users[pt]))
    for k, (line, at, rows, off) in plans.items():
        p, pins = segs[k]["p"], {}
        for i in range(0, len(p), 2):
            if (p[i], p[i + 1]) in moves:
                pins[0 if i == 0 else len(at) - 1 if i == len(p) - 2 else line.project(Point(p[i] / 10, p[i + 1] / 10)) / line.length * (len(at) - 1)] = (p[i], p[i + 1])
        # Towards a shared point the offset becomes the one of that point.
        for j, pt in pins.items():
            left, m = rows[round(j)][1], moves[pt]
            there = left[0] * m[0] + left[1] * m[1]
            now = off[round(j)]
            reach = max(1, abs(there - now) * TAPER / STEP)
            for i in range(len(at)):
                if abs(i - j) < reach:
                    off[i] += (there - now) * (1 - abs(i - j) / reach)
        # The old points and the places in between, all moved; then only what the line needs.
        marks = sorted([(j, to[pt], True) for j, pt in pins.items()] + [(j, None, False) for j in range(len(at)) if not any(abs(j - i) < 0.8 for i in pins)])
        places = [xy or (round((rows[j][0].x + rows[j][1][0] * off[j]) * 10), round((rows[j][0].y + rows[j][1][1] * off[j]) * 10)) for j, xy, _ in marks]
        new, start = [], 0
        for i in range(1, len(marks)):
            if marks[i][2] or i == len(marks) - 1:
                part = places[start:i + 1]
                new += [(round(x), round(y)) for x, y in (LineString(part).simplify(0.7).coords if len(set(part)) > 1 else part)][1 if new else 0:]
                start = i
        segs[k]["p"], moved = [v for q in without_spikes(new, shared) for v in q], moved + 1
    for k, s in enumerate(segs):
        if k not in plans and s["t"] == "road":
            s["p"] = [v for pt in points(s) for v in to.get(pt, pt)]
    return moved


def main(houses, path):
    data = json.loads(path.read_text(encoding="utf-8"))
    print("%d cycle paths moved out of the houses beside them, %d narrower" % fix(data["segments"], json.loads(houses.read_text(encoding="utf-8"))["buildings"]))
    pack.write_layer(path, data)


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]))
