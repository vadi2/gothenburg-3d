"""Move opposite tram tracks apart where they are mapped too close for two trams to pass (T11).

Usage: python3 -I pipeline/separate_tracks.py public/data/roads.json           fix the file in place
       python3 -I pipeline/separate_tracks.py public/data/roads.json --check   only report; exit 1 if it needs fixing

OpenStreetMap draws some double tracks as little as 1 m apart; real ones need about 3 m. Each track of such
a pair moves sideways by half of what is missing, easing in and out along the line (also through switches), so
rails, wires, kerbs and trams all agree. Curves that are mapped as a few straight lines are rounded. build_city.py calls fix() on fresh data;
after fixing a file by hand, run pack.py too. A file that is already
fixed is left alone: what stays close is within 25 m of a switch, where tracks have to meet.
"""
import collections, json, math, pathlib, sys

GAP = 2.95      # m between the centre lines of two passing trams
STEP = 5.0      # m between points where a track has to move
PASSES = 30     # push apart, smooth, repeat
SMOOTH = 2      # rounds of averaging with the neighbours, per pass
SAME = 0.9      # cosine: tracks at a sharper angle than this cross or join, they do not run side by side
CELL = 10.0
CAP = 1.2       # m; no point ends up further than this from where it is mapped (junctions would drift apart)
ENOUGH = 1800   # m of track closer than 2.5 m that switches account for (since smooth_tracks.py their branches curve away slowly)
CORNER = 5      # degrees; sharper bends than this are rounded
KEEP = 0.05     # m; smaller moves are not worth extra points


def too_close(tracks):
    """For every point of every track: how far (m) it must move to the right. tracks: lists of (x, y) in m."""
    grid = collections.defaultdict(set)
    for ti, t in enumerate(tracks):
        for i, (a, b) in enumerate(zip(t, t[1:])):
            n = int(math.dist(a, b) / 4) + 1
            for k in range(n + 1):
                x, y = a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n
                grid[int(x // CELL), int(y // CELL)].add((ti, i))
    out = []
    for ti, t in enumerate(tracks):
        need = []
        for i, (x, y) in enumerate(t):
            a, b = t[max(0, i - 1)], t[min(len(t) - 1, i + 1)]
            l = math.dist(a, b) or 1
            dx, dy = (b[0] - a[0]) / l, (b[1] - a[1]) / l
            worst = 0
            cx, cy = int(x // CELL), int(y // CELL)
            for key in {e for u in (-1, 0, 1) for v in (-1, 0, 1) for e in grid.get((cx + u, cy + v), ())}:
                p, q = tracks[key[0]][key[1]], tracks[key[0]][key[1] + 1]
                ex, ey = q[0] - p[0], q[1] - p[1]
                m = math.hypot(ex, ey)
                if key[0] == ti or not m or (ex * dx + ey * dy) / m > -SAME:
                    continue
                k = ((x - p[0]) * ex + (y - p[1]) * ey) / (m * m)
                if not -0.01 <= k <= 1.01:
                    continue
                left = (p[0] + k * ex - x) * -dy + (p[1] + k * ey - y) * dx  # traffic keeps right
                if 0 < left < GAP:
                    worst = max(worst, (GAP - left) / 2)
            need.append(worst)
        out.append(need)
    return out


def densify(track):
    out = [track[0]]
    for a, b in zip(track, track[1:]):
        n = max(1, math.ceil(math.dist(a, b) / STEP))
        out += [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(1, n)] + [b]
    return out


def spread(tracks):
    """Returns the tracks (already densified) moved apart. Points shared by several tracks stay shared."""
    node = lambda p: (round(p[0] * 10), round(p[1] * 10))
    keys = [[node(p) for p in t] for t in tracks]
    home = {k: p for ks, t in zip(keys, tracks) for k, p in zip(ks, t)}
    links = collections.defaultdict(set)
    for ks in keys:
        for j, k in zip(ks, ks[1:]):
            if j != k:
                links[j].add(k); links[k].add(j)
    shift = {k: (0.0, 0.0) for k in home}
    place = lambda: [[(home[k][0] + shift[k][0], home[k][1] + shift[k][1]) for k in ks] for ks in keys]
    for _ in range(PASSES):
        now = place()
        push = {}
        for ks, t, need in zip(keys, now, too_close(now)):
            for i, (k, n) in enumerate(zip(ks, need)):
                a, b = t[max(0, i - 1)], t[min(len(t) - 1, i + 1)]
                l = math.dist(a, b) or 1
                if n > push.get(k, (0,))[0]:
                    push[k] = n, (b[1] - a[1]) / l, (a[0] - b[0]) / l
        for k, (n, nx, ny) in push.items():
            shift[k] = shift[k][0] + nx * n, shift[k][1] + ny * n
        for _ in range(SMOOTH):  # no kinks: every point follows its neighbours
            shift = {k: tuple(v / 2 + sum(shift[j][c] for j in links[k]) / (2 * len(links[k])) if links[k] else v
                              for c, v in enumerate(s)) for k, s in shift.items()}
        for k, (x, y) in shift.items():
            d = math.hypot(x, y)
            if d > CAP:
                shift[k] = x * CAP / d, y * CAP / d
    return place()


def rounded(track):
    """Maps draw a curve as a few straight lines; put points on the smooth curve through them (centripetal Catmull-Rom)."""
    def angle(i):
        if not 0 < i < len(track) - 1:
            return 0
        (ax, ay), (bx, by), (cx, cy) = track[i - 1:i + 2]
        return abs(math.degrees(math.remainder(math.atan2(cy - by, cx - bx) - math.atan2(by - ay, bx - ax), math.tau)))
    out = track[:1]
    for i, (b, c) in enumerate(zip(track, track[1:])):
        l = math.dist(b, c)
        turn = max(angle(i), angle(i + 1))
        n = min(math.ceil(l / 2), math.ceil(turn / 4)) if CORNER < turn < 60 else 1
        if n > 1:
            a = track[i - 1] if i and math.dist(track[i - 1], b) > 0.2 else (2 * b[0] - c[0], 2 * b[1] - c[1])
            d = track[i + 2] if i + 2 < len(track) and math.dist(track[i + 2], c) > 0.2 else (2 * c[0] - b[0], 2 * c[1] - b[1])
            t1 = math.dist(a, b) ** 0.5; t2 = t1 + l ** 0.5; t3 = t2 + math.dist(c, d) ** 0.5
            mix = lambda p, q, u, v, t: tuple((p[k] * (v - t) + q[k] * (t - u)) / (v - u) for k in (0, 1))
            for k in range(1, n):
                t = t1 + (t2 - t1) * k / n
                e, f, g = mix(a, b, 0, t1, t), mix(b, c, t1, t2, t), mix(c, d, t2, t3, t)
                out.append(mix(mix(e, f, 0, t2, t), mix(f, g, t1, t3, t), t1, t2, t))
        out.append(c)
    return out


def fix(segments):
    """Changes the "p" of tram segments in place. Returns (metres of track moved, largest move)."""
    todo = [s for s in segments if s["t"] == "rail" and s["c"] == "tram"]
    old = [rounded([(s["p"][i] / 10, s["p"][i + 1] / 10) for i in range(0, len(s["p"]), 2)]) for s in todo]
    dense = [densify(t) for t in old]
    length = largest = 0
    for s, corners, a, b in zip(todo, map(set, old), dense, spread(dense)):
        off = [math.dist(p, q) for p, q in zip(a, b)]
        line = [q for i, (p, q) in enumerate(zip(a, b))  # new points only where the track moved
                if p in corners or max(off[max(0, i - 1):i + 2]) >= KEEP]
        flat = [(round(x * 10), round(y * 10)) for x, y in line]
        s["p"] = [v for i, p in enumerate(flat) if not i or p != flat[i - 1] for v in p]
        length += sum(math.dist(a[i - 1], a[i]) for i in range(1, len(a)) if off[i] >= KEEP)
        largest = max(largest, max(off))
    return length, largest


def report(segments):
    tracks = [densify([(s["p"][i] / 10, s["p"][i + 1] / 10) for i in range(0, len(s["p"]), 2)])
              for s in segments if s["t"] == "rail" and s["c"] == "tram"]
    close = [(math.dist(a, b), GAP - 2 * max(m, n)) for t, need in zip(tracks, too_close(tracks)) for a, b, m, n in zip(t, t[1:], need, need[1:])]
    return {limit: sum(l for l, gap in close if gap < limit) for limit in (1, 2, 2.5, 2.8)}


if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1])
    data = json.loads(path.read_text())
    before = report(data["segments"])
    print("metres of tram track closer to the opposite one than 1 / 2 / 2.5 / 2.8 m:", [round(v) for v in before.values()])
    if "--check" in sys.argv or before[2.5] <= ENOUGH:
        sys.exit(before[2.5] > ENOUGH)
    print("moved %.0f m of track, by up to %.2f m" % fix(data["segments"]))
    print("now:", [round(v) for v in report(data["segments"]).values()])
    path.write_text(json.dumps(data, separators=(",", ":"), ensure_ascii=False))
