"""Keep cycle paths out of the houses, streets and tracks beside them (T49).

Usage: python3 -I pipeline/path_room.py public/data/buildings.json public/data/roads.json     move them in place, once: a second run moves some 20 of them again, by up to 1.2 m

OpenStreetMap draws a path that a line divides as one line, often a metre from the wall, while the path is 4 to 5 m wide with its
part to walk on. The line goes to where the whole path fits between the wall on one side and the kerb or track on the other: no further than
needed, by FAR at most and with a taper. Where there is less room than that it goes to the middle of the room, and a path whose width nobody measured
gets the width that is there. What meets the path comes along; a point that it shares with a street stays. For paths beside houses only: elsewhere
the kerbs are less certain than the line. WIDTHS has what was read from the city's aerial photos. build_city.py calls fix().
"""
import collections, json, math, pathlib, statistics, sys

from shapely.geometry import LineString, Point
from shapely.strtree import STRtree

import pack
from cycle_paths import LIMITS
from street_room import WIDTH, outlines

KERB = {**WIDTH, "motorway": 9, "trunk": 8.5, "service": 4}  # as in road-width.js
GUESSED = {None: 26, 1: 30, 2: 46, 3: 46}                   # "w" where the city has not measured, as in cycle_paths.py
WALL = 0.15      # m to keep between a path and a wall
DEEP = 0.3       # m that a wall may stand in the path: less is left as it is
FAR = 2.5        # m that a path may move
TAPER = 8        # m along the path for each metre sideways
STEP = 2.0       # m between the places that are measured
SIGHT = 8.0      # m
SMALL = 15       # m2: a bus shelter stands on the path, people pass it on either side
SLIGHT = 0.1     # m: smaller moves are not worth extra points

# Ends of a path in dm -> (its width in dm, [(m along it, m to the left)]), from the aerial photos of 2021.
WIDTHS = {
    (1740, -32305, 11216, -41411): (32, [(0, 0), (440, 0), (465, 0.4), (520, 0.4), (640, 0.8), (740, 0.9), (775, 0)]),  # Toltorpsgatan: fence on its right
}


def steps(want, room):
    """The offsets with a taper before and after, inside the room (lowest, highest) where that is known."""
    slope, n = STEP / TAPER, len(want)
    out = list(want)
    for sign in (1, -1):
        for order in (range(1, n), range(n - 2, -1, -1)):
            back = -1 if order.step > 0 else 1
            for i in order:
                near = sign * out[i + back] - slope
                if near > 0 and near > sign * out[i]:
                    out[i] = sign * near
    for _ in range(3):
        out = [out[0]] + [(out[i - 1] + out[i] + out[i + 1]) / 3 for i in range(1, n - 1)] + [out[-1]] if n > 2 else out
        out = [min(max(o, r[0]), r[1]) if r else o for o, r in zip(out, room)]
    return out


def fix(segs, buildings):
    """Returns (paths moved, of these narrower)."""
    line_of = lambda s: LineString([(s["p"][i] / 10, s["p"][i + 1] / 10) for i in range(0, len(s["p"]), 2)])
    ground = lambda s: not s.get("tu") and not s.get("br") and not s.get("lv")
    walls = [q for q in outlines(buildings) if q.area > SMALL]
    kerbs = [line_of(s).buffer((s["w"] / 10 if s.get("w") else KERB[s["c"]]) / 2, cap_style="flat") for s in segs if s["t"] == "road" and s["c"] in KERB and ground(s)]
    kerbs += [line_of(s).buffer(1.3, cap_style="flat") for s in segs if s["t"] == "rail" and ground(s)]
    shapes, solid = walls + kerbs, len(walls)
    tree = STRtree(shapes)
    users = collections.defaultdict(set)
    for k, s in enumerate(segs):
        for i in range(0, len(s["p"]), 2):
            users[s["p"][i], s["p"][i + 1]].add(k)
    moves, moved, narrowed, plans = {}, 0, 0, {}

    def free(p, n, side):
        """Metres from p to the nearest wall and to the nearest kerb on one side; None: p is on a street or in a house."""
        ray, out = LineString([(p.x, p.y), (p.x + n[0] * SIGHT * side, p.y + n[1] * SIGHT * side)]), [SIGHT, SIGHT]
        for i in tree.query(ray, predicate="intersects"):
            d = shapes[i].distance(p)
            if d == 0:
                return None
            kind = int(i >= solid)
            out[kind] = min(out[kind], ray.intersection(shapes[i]).distance(p))
        return out

    for k, s in enumerate(segs):
        if s["t"] != "road" or s["c"] != "cycleway" or not ground(s):
            continue
        line, w, f = line_of(s), s.get("w", 26) / 10, s.get("f")
        known = WIDTHS.get((*s["p"][:2], *s["p"][-2:]))
        if line.length < 2 * STEP:
            continue
        n = max(2, round(line.length / STEP))
        at = [line.length * i / n for i in range(n + 1)]
        rows = []
        for d in at:
            p, a, b = line.interpolate(d), line.interpolate(max(0, d - 1)), line.interpolate(min(line.length, d + 1))
            l = math.hypot(b.x - a.x, b.y - a.y) or 1
            left = (-(b.y - a.y) / l, (b.x - a.x) / l)
            sides = [free(p, left, side) for side in (1, -1)]
            rows.append((p, left, None if None in sides else sides))
        if known:
            if s.get("w") == known[0]:  # done before
                continue
            s["w"], along = known
            want = [next((o0 + (o1 - o0) * (d - d0) / (d1 - d0) for (d0, o0), (d1, o1) in zip(along, along[1:]) if d0 <= d <= d1), 0.0) for d in at]
            plans[k] = line, at, rows, want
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
                    want.append((l - r) / 2), room.append((want[-1], want[-1])), tight.append(l + r)
                else:
                    want.append(max(0, w / 2 - r) - max(0, w / 2 - l)), room.append((w / 2 - r, l - w / 2))
            return want, room, tight

        want, room, tight = ask(w)
        if not any(want):
            continue
        if s.get("w") == GUESSED[f] and tight and len(tight) * STEP > 0.3 * line.length and (fits := max(LIMITS[1 if f == 1 else 2 if f else None][0], statistics.median(tight))) < w - 0.2:
            s["w"], narrowed = round(fits * 10), narrowed + 1
            want, room, tight = ask(fits)
        want = [max(-FAR, min(FAR, o)) for o in want]
        plans[k] = line, at, rows, steps(want, room)

    # Ends and other points that a path shares: all that meet there move together, unless a street is among them.
    for k, (line, at, rows, off) in plans.items():
        p = segs[k]["p"]
        for i in range(0, len(p), 2):
            pt = p[i], p[i + 1]
            if len(users[pt]) < 2:
                continue
            j = min(range(len(at)), key=lambda j: rows[j][0].distance(Point(pt[0] / 10, pt[1] / 10)))
            stays = any(segs[u]["t"] != "road" or segs[u]["c"] in KERB or not ground(segs[u]) for u in users[pt])
            m = (0, 0) if stays else (rows[j][1][0] * off[j], rows[j][1][1] * off[j])
            if pt not in moves or math.hypot(*m) > math.hypot(*moves[pt]):
                moves[pt] = m
    to = {pt: (round(pt[0] + m[0] * 10), round(pt[1] + m[1] * 10)) for pt, m in moves.items()}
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
        if max(map(abs, off)) < SLIGHT:
            continue
        # The old points and the places in between, all moved; then only what the line needs.
        marks = sorted([(j, to[pt], True) for j, pt in pins.items()] + [(j, None, False) for j in range(len(at)) if not any(abs(j - i) < 0.8 for i in pins)])
        points = [xy or (round((rows[j][0].x + rows[j][1][0] * off[j]) * 10), round((rows[j][0].y + rows[j][1][1] * off[j]) * 10)) for j, xy, _ in marks]
        new, start = [], 0
        for i in range(1, len(marks)):
            if marks[i][2] or i == len(marks) - 1:
                part = points[start:i + 1]
                new += [(round(x), round(y)) for x, y in (LineString(part).simplify(0.7).coords if len(set(part)) > 1 else part)][1 if new else 0:]
                start = i
        segs[k]["p"], moved = [v for q in new for v in q], moved + 1
    for k, s in enumerate(segs):
        if k not in plans and s["t"] == "road":
            for i in range(0, len(s["p"]), 2):
                if (s["p"][i], s["p"][i + 1]) in to:
                    s["p"][i:i + 2] = to[s["p"][i], s["p"][i + 1]]
    return moved, narrowed


def main(houses, path):
    data = json.loads(path.read_text(encoding="utf-8"))
    print("%d cycle paths moved out of the houses beside them, %d narrower" % fix(data["segments"], json.loads(houses.read_text(encoding="utf-8"))["buildings"]))
    pack.write_layer(path, data)


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]))
