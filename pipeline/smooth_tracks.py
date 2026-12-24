"""Lay tram tracks as one smooth curve: maps put a switch where two lines meet, at an angle no tram could take (T10).

Usage: python3 -I pipeline/smooth_tracks.py public/data/roads.json           fix the file in place, then run pack.py
       python3 -I pipeline/smooth_tracks.py public/data/roads.json --check   only report; exit 1 if it needs fixing

1. A branch that leaves its main track at an angle gets the curve of a real switch: it starts further back on the main
   track, in the same direction, and reaches its own line some metres after the mapped corner.
2. All tracks together are bent as little as possible while staying near where they are mapped (least squares). Points
   shared by several tracks stay shared, and what bends on through a switch or from one segment to the next counts too.
build_city.py calls fix() after separate_tracks.py. A file that is already smooth is left alone.
"""
import collections, json, math, pathlib, sys

import numpy as np

RADIUS = 25.0   # m; the curve of a street switch
SHARP = 6.0     # degrees; a branch that leaves at a smaller angle is smooth enough for step 2
STEP = 2.5      # m between points where a track bends
NEAR = 10.0     # m on either side of a bend that get such points
BEND = 3.0      # degrees; what counts as a bend
STIFF = 60.0    # m^4; how much smoothness is worth: wiggles shorter than about 4 x its fourth root disappear
EASE = 15.0     # m of a branch that may give way so that it leaves its main track smoothly
CAP = 0.7       # m; no mapped point ends up further from its place
FLAT = 0.03     # m; points this close to the line between their neighbours are left out
KINK = 14.0     # degrees; --check counts bends sharper than this
ENOUGH = 12     # of those may stay: places where short pieces meet


def turn(a, b, c):
    """Degrees by which a line from a over b to c changes direction."""
    return abs(math.degrees(math.remainder(math.atan2(c[1] - b[1], c[0] - b[0]) - math.atan2(b[1] - a[1], b[0] - a[0]), math.tau)))


def arms_of(tracks):
    """node -> [(neighbouring point, track, True if the track goes on from here by index + 1), index]"""
    arms = collections.defaultdict(list)
    for t, p in enumerate(tracks):
        for i, q in enumerate(p):
            if i:
                arms[q].append((p[i - 1], t, -1, i))
            if i < len(p) - 1:
                arms[q].append((p[i + 1], t, 1, i))
    return arms


def pairs(q, arms):
    """The ways through a point: every arm with the one that carries on most nearly straight."""
    out = set()
    for i, a in enumerate(arms):
        best = min(((turn(a[0], q, b[0]), j) for j, b in enumerate(arms) if j != i), default=(180, 0))
        if best[0] < 60:
            out.add((min(i, best[1]), max(i, best[1]), best[0]))
    return out


def lines(q, arms):
    """Of these, the ones without branches: each of the two arms goes on best into the other."""
    ways = pairs(q, arms)
    count = collections.Counter(i for w in ways for i in w[:2])
    best = {i: min(w[2] for w in ways if i in w[:2]) for i in count}
    return {w for w in ways if w[2] == best[w[0]] == best[w[1]]}


def walk(track, i, way, dist):
    """The place dist metres from point i along a track: (point, direction, index of the last point passed), or None beyond its end."""
    while 0 <= i + way < len(track):
        a, b = track[i], track[i + way]
        l = math.dist(a, b)
        if l >= dist:
            u = ((b[0] - a[0]) / l, (b[1] - a[1]) / l)
            return (a[0] + u[0] * dist, a[1] + u[1] * dist), u, i
        dist -= l
        i += way
    return None


def far(tracks, t, i, way, dist):
    """The same, but carrying on into the next track where this one ends. Returns (track, what walk returns) or None."""
    for _ in range(6):
        there = walk(tracks[t], i, way, dist)
        if there:
            return t, way, there
        p = tracks[t]
        end = len(p) - 1 if way > 0 else 0
        if i == end:
            return None
        rest = p[i:] if way > 0 else p[i::-1]
        dist -= sum(math.dist(a, b) for a, b in zip(rest, rest[1:]))
        on = [(turn(p[end - way], p[end], a[0]), a) for a in arms_of_node(tracks, p[end]) if a[0] != p[end - way]]
        if not on or min(on)[0] > SHARP * 2:
            return None
        _, t, way, i = min(on)[1]
    return None


def split(segments, todo, tracks):
    """A track that bends in a switch, while another one goes straight on from there, becomes two: its second part is a branch."""
    for q in [q for q, arms in arms_of(tracks).items() if len(arms) > 2]:
        arms = arms_of_node(tracks, q)
        for t in sorted({a[1] for a in arms}):
            p = tracks[t]
            i = p.index(q)
            if not 0 < i < len(p) - 1 or "bs" in todo[t] or turn(p[i - 1], q, p[i + 1]) < SHARP:
                continue
            if min(turn(n, q, a[0]) for n in (p[i - 1], p[i + 1]) for a in arms if a[1] != t) < turn(p[i - 1], q, p[i + 1]) - 3:
                todo.append(dict(todo[t]))
                segments.append(todo[-1])
                tracks.append(p[i:])
                tracks[t] = p[:i + 1]


def dm(p):
    return (round(p[0] * 10) / 10, round(p[1] * 10) / 10)


def along(track, d):
    """The point d metres from the start of a track."""
    there = walk(track, 0, 1, max(0, d))
    return there[0] if there else track[-1]


def reach(track, q):
    """The other way round: how far along a track its closest point to q is."""
    best, at = (math.inf, 0), 0
    for a, b in zip(track, track[1:]):
        l = math.dist(a, b) or 1e-9
        k = max(0, min(1, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / (l * l)))
        best = min(best, (math.dist(q, (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)), at + l * k))
        at += l
    return best[1]


def switches(tracks, bridges):
    """Step 1, in place. bridges: for each track the points where its bridges begin and end. Returns how many branches it moved."""
    def free(t, q):  # not on a bridge or right beside one: decks are made for the track as it is mapped
        ends = [reach(tracks[t], e) for e in bridges[t]]
        d = reach(tracks[t], q) if ends else 0
        return not any(a - 20 < d < b + 20 for a, b in zip(ends[::2], ends[1::2]))
    moved = 0
    for q in list(arms_of(tracks)):
        for _ in range(3):
            arms = arms_of_node(tracks, q)
            if len(arms) < 3:
                break
            job = None
            for i, a in enumerate(arms):
                p = tracks[a[1]]
                if a[3] not in (0, len(p) - 1) or not free(a[1], q):
                    continue
                th, j = min((turn(a[0], q, b[0]), j) for j, b in enumerate(arms) if j != i)
                main = arms[j]
                if not SHARP < th < 60 or not free(main[1], q) or main[1] == a[1]:
                    continue
                if min(turn(main[0], q, b[0]) for k, b in enumerate(arms) if k not in (i, j)) >= th:
                    continue  # this one is the straight way
                job = max(job or (0,), (th, i, j))
            if not job:
                break
            branch, main = arms[job[1]], arms[job[2]]
            b = tracks[branch[1]]
            most = 0.45 * sum(math.dist(u, v) for u, v in zip(b, b[1:]))
            t = 6.0
            for _ in range(4):
                hit, Q = far(tracks, main[1], main[3], main[2], t), walk(b, branch[3], branch[2], t)
                if not hit or not Q:
                    break
                P = hit[2]
                bend = math.degrees(math.acos(max(-1, min(1, -P[1][0] * Q[1][0] - P[1][1] * Q[1][1]))))
                t = min(most, 15.0, max(3.0, RADIUS * math.tan(math.radians(bend) / 2)))
            hit, Q = far(tracks, main[1], main[3], main[2], t), walk(b, branch[3], branch[2], t)
            if not hit or not Q or t < 2 or hit[0] == branch[1] or not free(hit[0], hit[2][0]):
                break
            m, way, P = tracks[hit[0]], hit[1], hit[2]
            at, k = dm(P[0]), P[2]
            near = min((m[k], m[k + way]), key=lambda v: math.dist(v, at))
            if math.dist(near, at) < 1:
                at = near  # a point is there already
            else:
                m.insert(max(k, k + way), at)
            # From there, in the direction of the main track, into the direction of the branch.
            g = 0.55 * math.dist(at, Q[0])
            c1, c2 = (at[0] - P[1][0] * g * .67, at[1] - P[1][1] * g * .67), (Q[0][0] - Q[1][0] * g * .67, Q[0][1] - Q[1][1] * g * .67)
            n = max(2, round(2 * t / STEP))
            curve = [tuple(at[c] * (1 - s) ** 3 + 3 * c1[c] * s * (1 - s) ** 2 + 3 * c2[c] * s * s * (1 - s) + Q[0][c] * s ** 3 for c in (0, 1))
                     for s in (k / n for k in range(n + 1))]
            curve = [at] + [dm(p) for p in curve[1:]]
            if branch[2] > 0:
                b[:] = curve + b[Q[2] + 1:]
            else:
                b[:] = b[:Q[2]] + curve[::-1]
            moved += 1
    return moved


def arms_of_node(tracks, q):
    return [(p[i + w], t, w, i) for t, p in enumerate(tracks) for i, v in enumerate(p) if v == q for w in (-1, 1) if 0 <= i + w < len(p)]


def densify(tracks):
    """More points near bends, so that there is something to bend."""
    bent = {q for q, arms in arms_of(tracks).items() if any(t > BEND for *_, t in pairs(q, arms))}
    out = []
    for p in tracks:
        at = [0.0]
        for a, b in zip(p, p[1:]):
            at.append(at[-1] + math.dist(a, b))
        bends = [d for d, q in zip(at, p) if q in bent]
        line = p[:1]
        for i, (a, b) in enumerate(zip(p, p[1:])):
            l = at[i + 1] - at[i]
            n = max(1, round(l / STEP))
            for k in range(1, n):
                d = at[i] + l * k / n
                if any(abs(d - e) <= NEAR for e in bends):
                    line.append((a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n))
            line.append(b)
        out.append(line)
    return out


def relax(tracks, free):
    """Step 2. Returns the tracks with their points moved. First every line by itself, then the branches, up to lines that stay put."""
    now = solve(tracks, free, False)
    return solve(tracks, free, True, now)


def solve(tracks, free, branches, start=None):
    index = {}
    ids = [[index.setdefault(q, len(index)) for q in p] for p in tracks]
    home = np.array(list(index))
    if start:
        for p, r in zip(ids, start):
            home[p] = r
    held = np.zeros(len(home), bool)
    for p, f in zip(ids, free):
        if not f:
            held[p] = True
    if branches:
        arms = arms_of(tracks)
        loose = np.zeros(len(home), bool)
        for p, r in zip(tracks, ids):
            for way in (1, -1):
                line, nr = p[::way], r[::way]
                if len(arms[line[0]]) < 3:
                    continue
                d = 0
                for a, b, k in zip(line, line[1:], nr[1:]):
                    d += math.dist(a, b)
                    if d > EASE or len(arms[b]) > 2:
                        break
                    loose[k] = True
        held |= ~loose
    A, B, C, wa, wc, size = [], [], [], [], [], np.zeros(len(home))
    for q, arms in arms_of(tracks).items():
        for i, j, t in pairs(q, arms) if branches else lines(q, arms):
            l, m = max(0.3, math.dist(arms[i][0], q)), max(0.3, math.dist(q, arms[j][0]))
            k = math.sqrt(2 / (l + m))
            A.append(index[arms[i][0]]); B.append(index[q]); C.append(index[arms[j][0]]); wa.append(k / l); wc.append(k / m)
        size[index[q]] = min(STEP, sum(math.dist(q, a[0]) for a in arms) / 2)
    if not A:
        return tracks
    A, B, C, wa, wc = map(np.array, (A, B, C, wa, wc))
    wa, wc = wa[:, None], wc[:, None]

    def bend(x):  # its square, summed, is the integral of the squared curvature
        r = wa * x[A] + wc * x[C] - (wa + wc) * x[B]
        out = np.zeros_like(x)
        np.add.at(out, A, wa * r); np.add.at(out, C, wc * r); np.add.at(out, B, -(wa + wc) * r)
        return out

    weight = size[:, None] + 1e-3
    go = (~held)[:, None].astype(float)
    for _ in range(6):
        diag = weight.copy()
        np.add.at(diag, A, STIFF * wa ** 2); np.add.at(diag, C, STIFF * wc ** 2); np.add.at(diag, B, STIFF * (wa + wc) ** 2)
        mul = lambda x: go * (weight * x + STIFF * bend(x))
        move = np.zeros_like(home)
        r = -go * STIFF * bend(home)
        z = r / diag; d = z.copy(); rz = (r * z).sum()
        for _ in range(3000):  # conjugate gradients
            Ad = mul(d); s = rz / max((d * Ad).sum(), 1e-30)
            move += s * d; r -= s * Ad; z = r / diag; new = (r * z).sum()
            if new < 1e-9:
                break
            d = z + new / rz * d; rz = new
        far = np.hypot(*move.T)
        if far.max() <= CAP:
            break
        weight[far > CAP] *= 4
    now = home + move
    return [[tuple(now[i]) for i in p] for p in ids]


def thin(p, keep):
    """Leave out points that lie on the line between the others (Douglas-Peucker); those in keep stay."""
    stay, todo = {0, len(p) - 1} | {i for i, k in enumerate(keep) if k}, []
    order = sorted(stay)
    todo = list(zip(order, order[1:]))
    while todo:
        i, j = todo.pop()
        a, b = p[i], p[j]
        l = math.dist(a, b) or 1
        off = [(abs((q[0] - a[0]) * (b[1] - a[1]) - (q[1] - a[1]) * (b[0] - a[0])) / l, k) for k, q in enumerate(p[i + 1:j], i + 1)]
        if off and max(off)[0] > FLAT:
            k = max(off)[1]
            stay.add(k); todo += [(i, k), (k, j)]
    return sorted(stay)


def read(segments):
    todo = [s for s in segments if s["t"] == "rail" and s["c"] == "tram"]
    return todo, [[(s["p"][i] / 10, s["p"][i + 1] / 10) for i in range(0, len(s["p"]), 2)] for s in todo]


def fix(segments):
    """Changes the "p" of tram segments in place. Returns (branches moved, largest move of a mapped point in metres)."""
    todo, tracks = read(segments)
    split(segments, todo, tracks)
    bridges = [[along(p, d / 10) for d in s.get("bs", [0, 1e6] if s.get("br") or s.get("tu") else [])] for s, p in zip(todo, tracks)]
    moved = switches(tracks, bridges)
    dense = densify(tracks)
    # The ends of the network stay: tunnels and the border of the map are there.
    now = relax(dense, [not s.get("tu") for s in todo])
    uses = collections.Counter(q for p in dense for q in p)
    largest = max(math.dist(a, b) for p, r in zip(dense, now) for a, b in zip(p, r))
    for s, p, r, ends in zip(todo, dense, now, bridges):
        if s.get("tu"):
            continue
        flat = [(round(r[i][0] * 10), round(r[i][1] * 10)) for i in thin(r, [uses[q] > 1 for q in p])]
        s["p"] = [v for i, q in enumerate(flat) if not i or q != flat[i - 1] for v in q]
        if s.get("bs"):
            s["bs"] = [round(reach(r, e) * 10) for e in ends]
    return moved, largest


def kinks(segments):
    _, tracks = read(segments)
    return sorted(((round(t, 1), q) for q, arms in arms_of(tracks).items() for *_, t in pairs(q, arms) if t > 7), reverse=True)


if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1])
    data = json.loads(path.read_text())
    say = lambda found: print("bends of more than 7 / 14 / 20 / 30 degrees:", [sum(t > k for t, _ in found) for k in (7, 14, 20, 30)], "sharpest:", found[:6])
    before = kinks(data["segments"])
    say(before)
    sharp = sum(t > KINK for t, _ in before)
    if "--check" in sys.argv or sharp <= ENOUGH:
        sys.exit(sharp > ENOUGH)
    print("moved %d branches; points by up to %.2f m" % fix(data["segments"]))
    say(kinks(data["segments"]))
    path.write_text(json.dumps(data, separators=(",", ":"), ensure_ascii=False))
