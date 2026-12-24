"""Highways and their ramps bend smoothly, not corner by corner (T24).

Usage: python3 -I pipeline/round_bends.py public/data/roads.json           fix the file in place, then run pack.py
       python3 -I pipeline/round_bends.py public/data/roads.json --check   only report

Maps draw a bend as a few straight lines. On a ramp ten metres wide every corner shows in the edge line, the asphalt and
the railing. New points go on the smooth curve through the mapped ones (centripetal Catmull-Rom). Mapped points stay where
they are, so roads still meet; a road that goes on in the next piece bends through the joint. build_city.py calls fix().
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
        print("added %d points, up to %.2f m from the old line" % fix(data["segments"]))
        print("now:", report(data["segments"]))
        path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
