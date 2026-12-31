"""Plan where boats may float: src/features/boats.data.json, bundled with boats.js.

Usage: python3 -I pipeline/build_boats.py [DATA_DIR]     (default public/data; needs shapely + numpy)

Input is the already built water/buildings/roads layers. Everything here is checked with the real hull
outline against water minus buildings, so "boats move on water only" holds by construction:
  loop    closed sightseeing route Vallgraven -> river -> Stora Hamnkanalen, points about 4 m apart
  ferries the ferry lines Overture maps from Stenpiren, trimmed so the hull stops at the pier
  moored  flat [type, x, y, heading in 1/100 rad, ...] berths alongside quays; type + 4 = quay to starboard. Take those out again that
          lie among the ships of src/landmarks/gullberg-ships.js and ringon-ships.js: tests/old-ships.mjs names them
Afterwards run pipeline/ferry_lines.py: it lays the ferries at their pontoons, with time to go aboard, and names the stages.
All boats follow one timetable (period/offsets below); `timetable` proves they never meet.
Units as in build_city.py: decimetres, x = east, y = north. Headings: atan2(east, north).
"""
import heapq, json, math, pathlib, random, sys
import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import substring, unary_union

TOUR = (15.0, 3.6)       # sightseeing boat length, beam (m) the course was planned for; the boat drawn is 16.8 x 4.2 (tests/tour-boat.mjs)
FERRY = (30.0, 8.0)      # double-ended: shuttles without turning
MOORED = [(4.2, 1.6), (7.0, 2.5), (10.0, 3.2), (18.0, 5.4)]  # rowing boat, motorboat, sailing yacht, harbour tug
PERIOD = 480.0           # s, ferry there-and-back
LOOP_PERIODS = 3         # one tour lap = 3 ferry periods, so tours cross the ferry lines at fixed phases
N_TOURS = 9
FERRY_SPEED = 5.5
DWELL = 18.0
WAYPOINTS = [(-815, -480), (-700, -330), (-705, -120), (-630, -15), (-480, -70), (0, -60), (285, 18),
             (444, 26), (446, 0), (480, -65), (355, -240), (170, -470), (-60, -580), (-400, -765), (-720, -590)]


def ring(flat):
    return [(flat[i] / 10, flat[i + 1] / 10) for i in range(0, len(flat), 2)]


def poly(rs):
    return Polygon(ring(rs[0]), [ring(h) for h in rs[1:]]).buffer(0)


def biggest(g):
    return max(g.geoms, key=lambda p: p.area) if hasattr(g, "geoms") else g


def hull(x, y, heading, size):
    """Boat outline with a pointed bow, heading measured from north towards east."""
    l, w = size[0] / 2, size[1] / 2
    s, c = math.sin(heading), math.cos(heading)
    pts = [(-w, -l), (w, -l), (w, l * .5), (0, l), (-w, l * .5)]
    return Polygon([(x + a * c + b * s, y - a * s + b * c) for a, b in pts])


def pose(line, s, length, closed=False):
    """Same as boats.js: bow and stern both ride on the path."""
    L = line.length
    f = (lambda v: v % L) if closed else (lambda v: min(max(v, 0), L))
    a, b = line.interpolate(f(s - length * .35)), line.interpolate(f(s + length * .35))
    return (a.x + b.x) / 2, (a.y + b.y) / 2, math.atan2(b.x - a.x, b.y - a.y)


def shortest(area, a, b, step=3.0):
    """Grid Dijkstra that prefers mid-channel."""
    x0, y0, x1, y1 = box(*Point(a).union(Point(b)).bounds).buffer(180).bounds
    xs, ys = np.arange(x0, x1, step), np.arange(y0, y1, step)
    X, Y = np.meshgrid(xs, ys)
    pts = shapely.points(X, Y)
    shapely.prepare(area)
    ok = shapely.contains(area, pts)
    banks = area.boundary.intersection(box(x0, y0, x1, y1).buffer(20))
    shapely.prepare(banks)
    clear = np.zeros(ok.shape)
    clear[ok] = shapely.distance(banks, pts[ok])
    cost = 1 + 60 / (1 + clear) ** 2
    near = lambda p: min(zip(*np.nonzero(ok)), key=lambda q: (xs[q[1]] - p[0]) ** 2 + (ys[q[0]] - p[1]) ** 2)
    start, goal = near(a), near(b)
    dist, prev, heap = {start: 0}, {}, [(0, start)]
    while heap:
        d, u = heapq.heappop(heap)
        if u == goal:
            break
        if d > dist[u]:
            continue
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                v = (u[0] + di, u[1] + dj)
                if v == u or not (0 <= v[0] < len(ys) and 0 <= v[1] < len(xs)) or not ok[v]:
                    continue
                nd = d + math.hypot(di, dj) * cost[v]
                if nd < dist.get(v, 1e18):
                    dist[v], prev[v] = nd, u
                    heapq.heappush(heap, (nd, v))
    if goal not in dist:
        raise SystemExit(f"no water route {a} -> {b}")
    out, u = [], goal
    while u != start:
        out.append(u); u = prev[u]
    return [(xs[j], ys[i]) for i, j in reversed(out)]


def resample(line, step):
    n = round(line.length / step)
    return [line.interpolate(i / n, normalized=True).coords[0] for i in range(n)]


def make_loop(water):
    inner = water.buffer(-TOUR[1] / 2 - .5)
    pts = []
    for a, b in zip(WAYPOINTS, WAYPOINTS[1:] + WAYPOINTS[:1]):
        pts += shortest(inner, a, b)
    p = np.array(resample(LineString(pts + pts[:1]), 4))
    banks = water.boundary
    room = np.zeros(len(p))
    for _ in range(150):  # round the corners, but never closer to a bank than 6 m (or than it already was)
        q = p + .5 * ((np.roll(p, 1, 0) + np.roll(p, -1, 0)) / 2 - p)
        d = shapely.distance(banks, shapely.points(q))
        good = d >= np.minimum(room, 6)
        p[good], room[good] = q[good], d[good]
    return LineString(resample(LineString(np.vstack([p, p[:1]])), 4) + [tuple(p[0])])


def through_trough(loop):
    """Stora Hamnkanalen is dammed by Residenset: the boats keep to the north side there, through the trough and under the working bridge of
    src/landmarks/canal-dam.js. u runs along the canal from the road bridge, v from its north quay to the south, as over there (which has v to the north).
    Before that, under Stora Bommens bro, they pass north of the wide drum it stands on (src/bridges/bommen.js)."""
    c, s, middle = math.cos(math.radians(16)), math.sin(math.radians(16)), 8
    ease = lambda t: (lambda k: k * k * (3 - 2 * k))(min(max(t, 0), 1))
    out = []
    for x, y in loop.coords:
        u, v = (x + 415.4) * c - (y + 78.3) * s, -(x + 415.4) * s - (y + 78.3) * c
        if -52 < u < 95 and -5 < v < 38:
            v += (middle - v) * ease((u + 52) / 50) * ease((95 - u) / 48)
            x, y = -415.4 + u * c - v * s, -78.3 - u * s - v * c
        north, town = (x + 475.1) * .533 + (y + 82.8) * .846, (x + 475.1) * .846 - (y + 82.8) * .533
        if abs(town) < 36 and 0 < north < 20:
            by = (12.7 + .14 * town - north) * ease((36 - abs(town)) / 24)
            x, y = x + by * .533, y + by * .846
        out.append((x, y))
    return LineString(out)


ARCHES = [  # where the course needs a particular opening: its middle under the bridge (m, east and north), the way it runs (degrees from east), how far on either side the course bends
    (-232.6, -142.8, 13.1, 45),  # Kämpebron, one arch
    (217.0, -408.4, 36.8, 45),   # Kungsportsbron, the south-eastern of two
    (-64.0, -592.2, 65.0, 45),   # Vasabron, the north-western of two
]


def through_arches(loop):
    """Moves the course sideways into the openings of ARCHES: straight through the middle for 14 m on either side, then back to where it was."""
    ease = lambda t: (lambda k: k * k * (3 - 2 * k))(min(max(t, 0), 1))
    out = []
    for x, y in loop.coords:
        for e, n, turn, reach in ARCHES:
            c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
            u, v = (x - e) * c + (y - n) * s, (y - n) * c - (x - e) * s
            if abs(u) < reach and abs(v) < 25:
                v *= 1 - ease((reach - abs(u)) / (reach - 14))
                x, y = e + u * c - v * s, n + u * s + v * c
        out.append((x, y))
    return LineString(out)


def ferry_at(f, t):
    """Metres along the line at time t: there and back within PERIOD, easing in and out of the piers."""
    t = (t + f.get("offset", 0)) % PERIOD
    half = PERIOD / 2
    k = min(max((t % half - f["dwell"] / 2) / (half - f["dwell"]), 0), 1)
    e = .12  # fraction of the run spent accelerating / braking
    v = 1 / (1 - e)
    d = v * k * k / (2 * e) if k < e else 1 - v * (1 - k) ** 2 / (2 * e) if k > 1 - e else v * (k - e / 2)
    m = FERRY[0] * .35
    return m + (f["line"].length - 2 * m) * (d if t < half else 1 - d)


def timetable(loop, ferries):
    """Exhaustive 1 s search for ferry offsets and tour phase with the widest gap between any two hulls.

    N_TOURS is a multiple of LOOP_PERIODS, so the picture repeats every PERIOD, and a ferry's gap to
    the tours depends only on (tour phase - ferry offset) modulo the interval between tours."""
    P, lap = int(PERIOD), int(PERIOD) * LOOP_PERIODS
    every = lap // N_TOURS
    fh = [np.array([hull(*pose(f["line"], ferry_at(f, t), FERRY[0]), FERRY) for t in range(P)]) for f in ferries]
    th = np.array([hull(*pose(loop, t / lap * loop.length, TOUR[0], True), TOUR) for t in range(lap)])
    T = np.arange(P)
    tour_gap = []
    for h in fh:
        near = shapely.distance(h[:, None], th[None, :]).reshape(P, lap // every, every).min(1)  # [t, lap second % every]
        tour_gap.append(np.array([near[T, (T + d) % every].min() for d in range(every)]))
    pair = {(i, j): np.array([shapely.distance(fh[i], np.roll(fh[j], -d)).min() for d in range(P)])
            for i in range(3) for j in range(i)}  # d = offset j - offset i
    best = (-1,)
    for o1 in range(0, P, 4):
        if pair[1, 0][-o1 % P] <= best[0]:
            continue
        for o2 in range(0, P, 4):
            ff = min(pair[1, 0][-o1 % P], pair[2, 0][-o2 % P], pair[2, 1][(o1 - o2) % P])
            if ff <= best[0]:
                continue
            ph = np.arange(every)
            g = np.minimum.reduce([tour_gap[k][(ph - o) % every] for k, o in enumerate((0, o1, o2))])
            best = max(best, (min(ff, g.max()), g.max(), o1, o2, int(g.argmax())))
    return best


def main(data):
    data = pathlib.Path(data)
    load = lambda n: json.loads((data / f"{n}.json").read_text())
    segs = load("roads")["segments"]
    everywhere = unary_union([poly(w["r"]) for w in load("water")["water"] if w.get("r") and w["c"] in ("river", "canal")]).buffer(.1)
    area = box(-3900, -2000, 2300, 1500)
    wet = everywhere.intersection(area)
    outlines = [ring(l["p"]) for l in load("furniture")["lines"] if l["c"] == "pier" and len(l["p"]) > 2]
    jetties = [Polygon(p).buffer(0) if p[0] == p[-1] else LineString(p).buffer(1.2, cap_style="flat") for p in outlines]  # as src/bridges/piers.js draws them
    jetties = [j for j in jetties if j.intersection(everywhere).area > j.area / 2]
    decked = unary_union(jetties)
    shapely.prepare(wet)
    blds = [p for p in (poly(b["r"]) for b in load("buildings")["buildings"]) if wet.intersects(p)]
    bridges, piers = [], []
    for s in segs:
        if s["t"] == "water" or s.get("tu") or len(s["p"]) < 4 or (s["t"] == "rail" and not s.get("br")):
            continue  # (untagged rail across the river is the Västlänken tunnel)
        l = LineString(ring(s["p"]))
        if not wet.intersects(l):
            continue
        w = 3.0 if s["t"] == "rail" else {"primary": 11, "secondary": 10, "tertiary": 8, "residential": 6.5}.get(s["c"], 5)
        if s["c"] == "cycleway" and l.distance(Point(-475.1, -82.8)) < 3:
            w = 13  # Stora Bommens bro: the map knows only the path in its middle (BOMMEN_HALF in src/bridges/bommen-place.js)
        # The gangways of the Stenpiren ferry berths are obstacles; everything else is passed under.
        (piers if l.distance(Point(-600, -128)) < 20 else bridges).append(l.buffer(w / 2, cap_style="flat"))
    solid = unary_union(blds + piers)
    water = wet.difference(solid.buffer(.5))
    water = biggest(water)

    # ---------------- ferries: the mapped routes that end at Stenpiren
    ferries = []
    room = water.buffer(-.4)
    shapely.prepare([room, water])
    for s in segs:
        if s["t"] != "water":
            continue
        l = LineString(ring(s["p"]))
        if Point(l.coords[-1]).distance(Point(-610, -125)) > 40:
            continue
        m = FERRY[0] * .35
        cur, best = [], []  # longest unbroken stretch where the hull fits
        for d in np.arange(m, l.length - m, 1.0):
            cur = cur + [d] if room.contains(hull(*pose(l, d, FERRY[0]), FERRY)) else []
            best = max(best, cur, key=len)
        line = substring(l, best[0] - m, best[-1] + m)
        print(f"ferry line {l.length:.0f} m -> {line.length:.0f} m afloat")
        ferries.append({"line": line, "dwell": max(DWELL, PERIOD / 2 - line.length / FERRY_SPEED * 1.14)})
    ferries.sort(key=lambda f: -f["line"].length)

    # ---------------- sightseeing loop
    m = FERRY[0] * .35
    berths = unary_union([hull(*pose(f["line"], e, FERRY[0]), FERRY).buffer(8)
                          for f in ferries for e in (m, f["line"].length - m)])
    loop = through_arches(through_trough(make_loop(biggest(water.difference(berths)))))
    for s in np.arange(0, loop.length, 1.0):
        assert water.contains(hull(*pose(loop, s, TOUR[0], True), TOUR)), f"tour boat aground at {loop.interpolate(s)}"
    print(f"loop {loop.length:.0f} m, speed {loop.length / PERIOD / LOOP_PERIODS:.2f} m/s")

    gap, tour, o1, o2, phase = timetable(loop, ferries)
    for f, o in zip(ferries, (0, o1, o2)):
        f["offset"] = o
    phase /= PERIOD * LOOP_PERIODS
    print(f"ferry offsets 0/{o1}/{o2} s: hulls always at least {gap:.1f} m apart, tours and ferries {tour:.1f} m")
    assert gap > 3, "boats would collide"

    # ---------------- moored boats alongside the quays
    rnd = random.Random(12)
    decks = unary_union(bridges)
    free = water.buffer(-.1).difference(unary_union(
        [loop.buffer(TOUR[1] / 2 + 1.5), decks.buffer(3)] + [f["line"].buffer(FERRY[0] / 2) for f in ferries] + [berths]))
    free = free.intersection(water.buffer(-4).buffer(4.2))  # no berths in slits a boat could not leave
    # Nothing small between the big moored ships and their quays (landmarks-river.js draws those).
    ships = [poly(b["r"]) for b in load("buildings")["buildings"] if b.get("n") in ("Barken Viking", "Eira")]
    free = free.difference(unary_union([p.buffer(6) for p in ships]))
    free = free.difference(decked.buffer(.1))
    # The terrace of Sjömagasinet on its piles, with the mooring posts in front (src/landmarks/sjomagasinet.js)
    terrace = Polygon([(-3421.3, -1705.0), (-3434.7, -1697.1), (-3446.1, -1716.5), (-3450.3, -1725.6), (-3460.0, -1742.0), (-3447.5, -1749.3)]).buffer(.5)
    free = free.difference(terrace)
    shapely.prepare(free)
    canal = unary_union([poly(w["r"]) for w in load("water")["water"] if w.get("r") and w["c"] == "canal"]
                        + [poly(w["r"]) for w in load("water")["water"] if w.get("r") and w["c"] == "river" and len(w["r"]) == 1]).buffer(1)
    marina = Point(-30, 560).buffer(190)  # Lilla Bommen guest harbour
    moored, placed = [], []
    for edge in [wet.exterior, *wet.interiors] if hasattr(wet, "exterior") else [r for g in wet.geoms for r in [g.exterior, *g.interiors]]:
        s = rnd.uniform(0, 20)
        while s < edge.length - 6:
            p = edge.interpolate(s)
            in_canal, in_marina = canal.contains(p), marina.contains(p)
            kinds, gap = (([0, 0, 1], (25, 90)) if in_canal else ([1, 2, 2], (2, 7)) if in_marina else ([1, 2, 2, 3], (25, 130)))
            k = rnd.choice(kinds)
            size = MOORED[k]
            a, b = edge.interpolate(s), edge.interpolate(s + size[0])
            h = math.atan2(b.x - a.x, b.y - a.y)
            if rnd.random() < .5:
                h += math.pi
            for side in (1, -1):
                o = side * (size[1] / 2 + .6)
                x, y = (a.x + b.x) / 2 + math.cos(h) * o, (a.y + b.y) / 2 - math.sin(h) * o
                g = hull(x, y, h, size)
                if free.contains(g) and not any(g.distance(q) < 1 for q in placed[-400:]):
                    placed.append(g)
                    moored += [k + (4 if side < 0 else 0), round(x * 10), round(y * 10), round((h % (2 * math.pi)) * 100)]
                    break
            s += size[0] + rnd.uniform(*gap)
    # ---------------- along the piers: close together at the narrow ones of the marinas, here and there at the broad ones
    baths = Point(-590, 1025).buffer(90)  # the pools in Frihamnen
    room = everywhere.difference(unary_union([loop.buffer(TOUR[1] / 2 + 1.5), decks.buffer(3), baths, decked.buffer(.1), terrace]
                                             + [p.buffer(1) for p in blds] + [p.buffer(6) for p in ships] + [f["line"].buffer(FERRY[0] / 2) for f in ferries] + [berths]))
    shapely.prepare(room)
    quays = len(placed)
    for part in getattr(decked, "geoms", [decked]):
        if part.centroid.y > 1900:
            continue  # the guide walls of the Marieholm bridges
        narrow = 2 * part.area / part.length < 6.5
        steamers = part.distance(Point(-3470, -1690)) < 10  # Klippans ångbåtsbrygga: larger, older boats
        kinds, gap = ([1, 2, 3, 3], (2, 12)) if steamers else ([1, 1, 2, 2, 2], (1, 9)) if narrow else ([2, 3], (30, 110))
        for edge in [part.exterior, *part.interiors]:
            s = rnd.uniform(0, 8)
            while s < edge.length - 5:
                k = rnd.choice(kinds)
                size = MOORED[k]
                a, b = edge.interpolate(s), edge.interpolate(min(s + size[0], edge.length))
                h = math.atan2(b.x - a.x, b.y - a.y)
                straight = a.distance(b) > size[0] * .97
                if rnd.random() < .5:
                    h += math.pi
                for side in (1, -1):
                    o = side * (size[1] / 2 + .35)
                    x, y = (a.x + b.x) / 2 + math.cos(h) * o, (a.y + b.y) / 2 - math.sin(h) * o
                    g = hull(x, y, h, size)
                    if straight and room.contains(g) and not any(g.distance(q) < 1 for q in placed):
                        placed.append(g)
                        moored += [k + (4 if side < 0 else 0), round(x * 10), round(y * 10), round((h % (2 * math.pi)) * 100)]
                        break
                s += size[0] + rnd.uniform(*gap)
    # Sannegårdshamnen has pontoons with boats of its own (src/bridges/pontoons.js)
    dock = Polygon([(-2475, -240), (-2466, -100), (-2436, 60), (-2388, 170), (-2296, 170), (-2296, -60), (-2340, -240)])
    dam = Polygon([(-418, -76.5), (-370.9, -90), (-380.7, -124.1), (-427.8, -110.6)])  # Stora Hamnkanalen by Residenset: src/landmarks/canal-dam.js
    # None lies in Fattighusån between the lock and Dämmet, nor in Mölndalsån and Gullbergsån (aerial photo of 2025)
    bare = unary_union([box(480, 10, 1345, 60), box(1335, -940, 1660, 640)])
    keep = [i for i, g in enumerate(placed) if not any(p.intersects(g) for p in (dock, dam, bare))]
    placed, moored = [placed[i] for i in keep], [v for i in keep for v in moored[4 * i:4 * i + 4]]
    # The low quay of Lejontrappan reaches 0.8 m out over the canal of the map (src/landmarks/lion-steps.js): the rowing boat there lies as much further out
    for i in range(0, len(moored), 4):
        if moored[i + 1:i + 3] == [524, -777]:
            moored[i + 1:i + 3] = [516, -779]
    print("at piers, about:", len(placed) - quays)
    print("moored:", len(placed), [sum(t % 4 == k for t in moored[::4]) for k in range(len(MOORED))])

    flat = lambda pts: [round(v * 10) for p in pts for v in p]
    out = {
        "period": PERIOD, "lapPeriods": LOOP_PERIODS,
        "loop": {"p": flat(loop.coords[:-1]), "len": round(loop.length, 2), "boats": N_TOURS, "phase": phase},
        "ferries": [{"p": flat(f["line"].simplify(.1).coords), "dwell": round(f["dwell"], 1), "offset": f["offset"]} for f in ferries],
        "moored": moored,
    }
    path = pathlib.Path(__file__).parent.parent / "src/features/boats.data.json"
    path.write_text(json.dumps(out, separators=(",", ":")))
    print(path, path.stat().st_size, "bytes")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "public/data")
