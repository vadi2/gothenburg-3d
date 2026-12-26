"""Highways and their ramps bend smoothly, not corner by corner (T24).

Usage: python3 -I pipeline/round_bends.py public/data/roads.json           fix the file in place, with its packed copy
       python3 -I pipeline/round_bends.py public/data/roads.json --flow    only the ends of ramps, see flow(): fine on a file that was rounded before
       python3 -I pipeline/round_bends.py public/data/roads.json --check   only report

Maps draw a bend as a few straight lines. On a ramp ten metres wide every corner shows in the edge line, the asphalt and
the railing. New points go on the smooth curve through the mapped ones (centripetal Catmull-Rom). Mapped points stay where
they are, so roads still meet; a road that goes on in the next piece bends through the joint. flow() then moves the last stretch of
a ramp; only its ends and the points it shares with other roads stay. build_city.py calls fix() and flow().
Run it once on fresh data: a second run rounds what is left a little more.
Points are stored in decimetres, so they stay far enough apart that rounding them does not show as a new kink.
"""
import collections, json, math, pathlib, sys

HIGH = {"motorway", "trunk"}
CORNER = 3    # degrees; smaller bends are left alone
TURN = 4      # degrees that may be left between two points
APART = 2.5   # m between new points, at least
TIGHT = 10    # degrees; next to a sharper corner than this
CLOSE = 1.5   # m is enough: there the corner shows more than the rounding
SHARP = 60    # degrees; a sharper corner is a real one
MEET = 12     # degrees between a ramp and the road it runs into or comes from; more is a corner
MOVE = 3      # m that a ramp may move for that
LEFT = 15     # degrees; no corner sharper than this may come of it
WIDE = 50     # dm between the middles of a ramp and of a road beside it: closer, and they lie over each other
REACH = 1000  # dm of a ramp that may bend
SINK = 1200   # dm that a cutting is long: RAMP in src/core/trenches.js. Where a mouth moves out it is longer; tests/tunnel-mouths.mjs would tell
CLEAR = 35    # dm from the middle of a ramp to a house or a wall
STREETS = {"primary", "secondary", "tertiary", "residential", "unclassified", "living_street", "service"}
BACK = range(100, 801, 50)  # dm that the place where a ramp leaves a road (or joins it) may move along that road, if the ramp has no room to bend
REST = 200    # dm of that road that must be left
MOVE_IN = 7   # m at a highway: a ramp that runs beside it starts to come nearer (or leaves) further away


def bends(s):
    return s["t"] == "road" and (s["c"] in HIGH or s.get("sc") == "link")


def angle(a, b, c):
    return abs(math.degrees(math.remainder(math.atan2(c[1] - b[1], c[0] - b[0]) - math.atan2(b[1] - a[1], b[0] - a[0]), math.tau)))


def beyond(lines):
    """For every end of every line: the next point on the road that goes straight on from there, or None."""
    ends = collections.defaultdict(list)
    for i, l in enumerate(lines):
        ends[l[0]].append((i, 0, l[1]))
        ends[l[-1]].append((i, 1, l[-2]))
    out = {}
    for at, here in ends.items():
        pairs = sorted((angle(p[2], at, q[2]), n, m) for n, p in enumerate(here) for m, q in enumerate(here[:n]))
        for turn, n, m in pairs:
            p, q = here[n], here[m]
            if turn < SHARP / 2 and p[:2] not in out and q[:2] not in out:
                out[p[:2]], out[q[:2]] = q[2], p[2]
    return out


def curve(a, b, c, d, n):
    """n - 1 points between b and c, on the curve through a, b, c, d."""
    t1 = math.dist(a, b) ** 0.5
    t2 = t1 + math.dist(b, c) ** 0.5
    t3 = t2 + math.dist(c, d) ** 0.5
    mix = lambda p, q, u, v, t: tuple((p[k] * (v - t) + q[k] * (t - u)) / (v - u) for k in (0, 1))
    for k in range(1, n):
        t = t1 + (t2 - t1) * k / n
        e, f, g = mix(a, b, 0, t1, t), mix(b, c, t1, t2, t), mix(c, d, t2, t3, t)
        yield mix(mix(e, f, 0, t2, t), mix(f, g, t1, t3, t), t1, t2, t)


def fix(segments):
    """Adds points to "p" of highways and ramps, in place. Returns (points added, furthest from the old line in m)."""
    todo = [s for s in segments if bends(s) and len(s["p"]) >= 4]
    lines = [list(zip(s["p"][::2], s["p"][1::2])) for s in todo]
    lines = [[p for i, p in enumerate(l) if not i or p != l[i - 1]] for l in lines]
    todo, lines = zip(*[(s, l) for s, l in zip(todo, lines) if len(l) > 1])
    on = beyond(lines)
    added = furthest = 0
    for i, (s, l) in enumerate(zip(todo, lines)):
        out = [l[0]]
        for k, (b, c) in enumerate(zip(l, l[1:])):
            a = l[k - 1] if k else on.get((i, 0))
            d = l[k + 2] if k + 2 < len(l) else on.get((i, 1))
            turns = [angle(a, b, c) if a else 0, angle(b, c, d) if d else 0]
            n = 1
            if CORNER < max(turns) and max(turns) < SHARP:
                apart = CLOSE if max(turns) > TIGHT else APART
                n = max(1, min(int(math.dist(b, c) / 10 / apart), math.ceil(sum(turns) / 2 / TURN)))
            new = [(round(x), round(y)) for x, y in curve(a or (2 * b[0] - c[0], 2 * b[1] - c[1]), b, c,
                                                         d or (2 * c[0] - b[0], 2 * c[1] - b[1]), n)] if n > 1 else []
            for p in new:
                off = abs((c[0] - b[0]) * (p[1] - b[1]) - (c[1] - b[1]) * (p[0] - b[0])) / math.dist(b, c) / 10
                furthest = max(furthest, off)
            added += len(new)
            out += [*new, c]
        s["p"] = [v for p in out for v in p]
    return added, furthest


def solid(houses):
    """What a ramp must not be bent into: the outlines of the houses, and the walls, fences and hedges of plot_edges.py."""
    districts = json.loads((pathlib.Path(__file__).parent.parent / "public/data/plot-edges.json").read_text(encoding="utf-8"))
    flat = [ring + ring[:2] for b in houses for ring in b["r"][:1]] + [l[len(l) % 2:] for d in districts.values() for kind, lines in d.items() if kind not in ("area", "look") for l in lines]  # a wall begins with its height
    return [list(zip(l[::2], l[1::2])) for l in flat]


def flow(segments, things):
    """Ramps that meet another road at a corner run into its direction instead, in place, clear of the things from solid(). Returns (ends bent, joints moved along the road for that, ends that met at a corner, furthest from the old line in m)."""
    lines = {i: list(zip(s["p"][::2], s["p"][1::2])) for i, s in enumerate(segments) if s["t"] == "road"}
    used = collections.Counter(p for l in lines.values() for p in set(l))
    streets = {p for i, l in lines.items() if not bends(segments[i]) and segments[i]["c"] in STREETS for p in l}
    level = [i for i in lines if (bends(segments[i]) or segments[i]["c"] in STREETS) and not raised(segments[i])]
    ends = collections.defaultdict(list)
    for i, l in lines.items():
        if bends(segments[i]) and len(l) > 1 and l[0] != l[-1]:
            ends[l[0]].append((i, 0))
            ends[l[-1]].append((i, 1))
    below = sinking(segments, lines)
    met = bent = moved = furthest = 0
    for at, here in ends.items():
        if at in streets:
            continue  # a crossing: there everybody turns
        for i, end in here:
            if segments[i].get("sc") != "link" or raised(segments[i]):
                continue
            q = lines[i][-2 if end else 1]
            turn, on, j = min(((angle(q, at, o), o, j) for j, e in here if j != i and e != end for o in [lines[j][-2 if e else 1]]), default=(0, None, None))
            if not MEET < turn < SHARP:
                continue
            met += 1
            l = lines[i] if end else lines[i][::-1]  # now it ends at the joint
            if at in below:
                continue  # the joint lies in a cutting
            sunk = SINK - below.get(l[0], SINK)  # so much of the ramp's other end lies in one: that stays
            move = MOVE if segments[j].get("sc") == "link" else MOVE_IN
            shared = next((k for k in range(len(l) - 2, 0, -1) if used[l[k]] > 1), 0)  # a point of another road too: it stays
            beside = [lines[k] for k in level if k not in [h for h, _ in here] and near(lines[k], l)]
            room = [min(WIDE, gap(l, o), *(apart(at, *s) for s in zip(o, o[1:]))) for o in beside]  # the joint itself may be closer
            walls = [w for w in things if near(w, l, 100)]
            free = [min(CLEAR, clear(l, w)) for w in walls]
            own = set(zip(l, l[1:], l[2:]))  # corners that it had before don't count

            def best(l, on):
                """The smoothest way for l to run into the direction of on, or None."""
                tries = [(max(angle(*c) for c in zip(new, new[1:], [*new[2:], on]) if c not in own), off, new)
                         for reach in range(100, min(REACH, int(length(l) - sunk)), 50) for new, off in [arrive(l, shared, on, reach)] if new and off < move]
                return next(((new, off) for worst, off, new in sorted(tries) if worst <= min(turn * 0.6, LEFT)
                             and all(gap(new, o) >= r - 1 for o, r in zip(beside, room)) and all(clear(new, w) >= r for w, r in zip(walls, free))), None)

            def put(k, l):
                lines[k] = l
                segments[k]["p"] = [v for p in l for v in p]

            found = best(l, on)
            after = [k for k, e in here if e == end and k != i]
            if not found and used[at] == 3 and len(after) == 1 and alike(segments[j], segments[after[0]]) and at not in below:
                # No room: the ramp leaves (or joins) further along the road instead, as real ones do.
                go = lines[j] if end else lines[j][::-1]  # the road that runs on from the joint, seen from the ramp
                for back in BACK:
                    part, rest = cut(go, back)
                    if not rest or length(rest) < REST or any(used[p] > 1 for p in part[1:]) or below.get(go[-1], SINK) + length(rest) < SINK:
                        break
                    if found := best(l + part[1:], rest[1]):
                        put(j, rest if end else rest[::-1])
                        other = lines[after[0]]
                        put(after[0], other + part[1:] if end else part[:0:-1] + other)
                        used.update(part[1:])
                        used[part[-1]] += 1
                        moved += 1
                        break
            if found:
                put(i, found[0] if end else found[0][::-1])
                bent, furthest = bent + 1, max(furthest, found[1])
                if at not in (lines[i][0], lines[i][-1]):
                    break  # the joint has moved away: nothing meets here any more
    return bent, moved, met, furthest


def sinking(segments, lines):
    """How far the ends of highways and ramps are from a tunnel along the road, dm, up to SINK. src/core/trenches.js digs cuttings there, and
    the walls fit the lines as they are."""
    at = collections.defaultdict(list)
    for i, l in lines.items():
        if bends(segments[i]):
            for p in (l[0], l[-1]):
                at[p].append(i)
    reach = {p: 0 for i, l in lines.items() if bends(segments[i]) and segments[i].get("tu") for p in (l[0], l[-1])}
    todo = list(reach)
    while todo:
        p = todo.pop()
        for i in at[p]:
            if segments[i].get("tu"):
                continue
            l = lines[i]
            far = reach[p] + length(l)
            other = l[-1] if p == l[0] else l[0]
            if far < min(SINK, reach.get(other, SINK)):
                reach[other] = far
                todo.append(other)
    return reach


def alike(a, b):
    """Is it the same road on both sides of a joint? Then the joint may lie anywhere along it."""
    return not raised(a) and not raised(b) and all(a.get(k) == b.get(k) for k in {*a, *b} - {"p", "n"})


def cut(l, far):
    """Line l in two, `far` dm from its start; no rest if it is too short."""
    for k, (a, b) in enumerate(zip(l, l[1:])):
        d = math.dist(a, b)
        if d >= far:
            at = tuple(round(a[c] + (b[c] - a[c]) * far / d) for c in (0, 1))
            if math.dist(at, b) < 10:
                return [*l[:k + 1], b], l[k + 1:]
            if math.dist(at, a) < 10 and k:
                return l[:k + 1], l[k:]
            return [*l[:k + 1], at], [at, *l[k + 1:]]
        far -= d
    return l, None


def length(l):
    return sum(math.dist(*q) for q in zip(l, l[1:]))


def raised(s):
    return any(s.get(k) for k in ("br", "tu", "lv"))


def near(a, b, r=150):
    """Do the bounds of two lines come within r dm?"""
    return all(min(p[c] for p in a) - r < max(p[c] for p in b) and min(p[c] for p in b) - r < max(p[c] for p in a) for c in (0, 1))


def gap(a, b):
    """How close the points of line a come to line b, dm; where they meet doesn't count."""
    return min((apart(p, *q) for p in a[1:-1] if math.dist(p, b[0]) > WIDE and math.dist(p, b[-1]) > WIDE for q in zip(b, b[1:])), default=WIDE)


def clear(a, b):
    """How close line a comes to line b, dm."""
    return min(apart(p, *q) for one, other in ((a, b), (b, a)) for p in one for q in zip(other, other[1:]))


def arrive(l, first, on, reach):
    """Line l with its last `reach` dm bent so that it ends in the direction of `on`, and how far it moves in m; not before point `first`."""
    k, left = len(l) - 1, reach
    while k > first and math.dist(l[k - 1], l[k]) <= left:
        left -= math.dist(l[k - 1], l[k])
        k -= 1
    if k == first and (k or left):
        return (None, 0) if k == len(l) - 1 or k == 0 else bow(l, k, l[k], on)
    f = left / math.dist(l[k - 1], l[k])
    return bow(l, k, tuple(l[k][c] + (l[k - 1][c] - l[k][c]) * f for c in (0, 1)), on)


def bow(l, k, start, on):
    a, b, far = unit(l[k - 1], l[k]), unit(l[-1], on), math.dist(start, l[-1])
    n, new = max(3, round(far / 10 / APART)), []
    for m in range(n + 1):  # Hermite: leaves in the direction the line had there, arrives in that of the road ahead
        t = m / n
        h = 2 * t**3 - 3 * t**2 + 1, (t**3 - 2 * t**2 + t) * far, 3 * t**2 - 2 * t**3, (t**3 - t**2) * far
        new.append(tuple(round(h[0] * start[c] + h[1] * a[c] + h[2] * l[-1][c] + h[3] * b[c]) for c in (0, 1)))
    old = [start, *l[k:]]
    keep = l[:k] if k < 2 or math.dist(l[k - 1], new[0]) > 10 else l[:k - 1]
    return [*keep, *new], max(min(apart(p, *q) for q in zip(old, old[1:]) if q[0] != q[1]) for p in new) / 10


def unit(a, b):
    d = math.dist(a, b)
    return (b[0] - a[0]) / d, (b[1] - a[1]) / d


def apart(p, a, b):
    """From p to the stretch between a and b."""
    x, y = b[0] - a[0], b[1] - a[1]
    t = max(0, min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / ((x * x + y * y) or 1)))
    return math.dist(p, (a[0] + x * t, a[1] + y * t))


def report(segments):
    """How many corners sharper than 3, 5, 10 and 20 degrees there are on highways and ramps."""
    turns = [angle(*q) for s in segments if bends(s) for l in [list(zip(s["p"][::2], s["p"][1::2]))]
             for q in zip(l, l[1:], l[2:]) if q[0] != q[1] != q[2]]
    return [sum(t > limit for t in turns) for limit in (3, 5, 10, 20)]


if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1])
    data = json.loads(path.read_text(encoding="utf-8"))
    print("corners sharper than 3 / 5 / 10 / 20 degrees:", report(data["segments"]))
    if "--check" not in sys.argv:
        if "--flow" not in sys.argv:
            print("added %d points, up to %.2f m from the old line" % fix(data["segments"]))
        print("%d ends of ramps (%d with their joint moved) of %d that met a road at a corner now run into it, up to %.2f m from the old line" % flow(data["segments"], solid(json.loads(path.with_name("buildings.json").read_text(encoding="utf-8"))["buildings"])))
        print("now:", report(data["segments"]))
        sys.path.insert(0, str(pathlib.Path(__file__).parent))
        import pack
        pack.write_layer(path, data)
