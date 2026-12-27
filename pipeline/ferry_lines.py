"""The three ferry lines of the map, so that one can travel on them: the hull stops right at the pontoon, the bends are wide
enough to stand on deck in, and one of the two boats between Stenpiren and Lindholmspiren leaves every four minutes.

Usage: python3 -I pipeline/ferry_lines.py     (needs shapely + numpy)

Changes only `ferries` and the phase of the sightseeing boats in src/features/boats.data.json, and leaves the loop and what is
moored as they are: run it again after build_boats.py. `timetable` there and `gaps` here check, second by second, that no two hulls meet.
"""
import importlib.util, json, math, pathlib
import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

HERE = pathlib.Path(__file__).parent
spec = importlib.util.spec_from_file_location("build_boats", HERE / "build_boats.py")
b = importlib.util.module_from_spec(spec); spec.loader.exec_module(b)

DWELL = 40.0        # s at each side: enough to walk aboard from the far end of the pontoon
CLEAR = .3          # m between the bow and the pontoon
SPEED = {"A": 7.2, "B": 7.2, "C": 5.2}  # m/s at most: 14 and 10 knots
BEND = {"A": 34, "B": 40, "C": 45}      # m: a corner of the map is rounded over this much to both sides
STENPIREN = (-610, -125)
STAGES = [["Lindholmspiren", "Stenpiren"], ["Lindholmspiren", "Stenpiren"], ["Pumpgatan", "Stenpiren"]]  # as they are called ashore: first and last point of each line
# Where the map turns on the spot: the way out from the western side of the pontoon at Lindholmspiren, and that to Pumpgatan. First and last points; the map's own go on from there for A.
ROUND = {
    "A": ([(-1610.1, -184.0), (-1640, -198), (-1662, -224), (-1654, -264), (-1614, -302), (-1568, -334), (-1515.3, -372)], []),
    "C": ([(-904.1, 365.9)], [(-760, 312), (-690, 268), (-672, 200), (-690, 60), (-712, -30), (-716, -75), (-700, -115), (-668, -129.5), (-612.2, -111.8)]),
}


def smooth(line, bend):
    """Evenly spaced points, each the mean of its surroundings; straight for the last 24 m at both ends."""
    n = round(line.length / 2)
    p = np.array([line.interpolate(i / n, normalized=True).coords[0] for i in range(n + 1)])
    s = np.linspace(0, line.length, n + 1)
    out = p.copy()
    for i in range(n + 1):
        w = min(bend, max(0, s[i] - 24), max(0, line.length - s[i] - 24))
        near = np.abs(s - s[i]) <= w + .01
        out[i] = p[near].mean(0)
    return LineString(out)


def dock(line, pontoons):
    """Shortened at both ends until the hull lies clear of the pontoon there."""
    m = b.FERRY[0] * .35
    def end(l):
        d = m
        while Polygon(b.hull(*b.pose(l, d, b.FERRY[0]), b.FERRY)).distance(pontoons) < CLEAR or d < m + 4.5:
            d += .1
            assert d < 40, "no room at the pontoon"
        return d - m
    a, z = end(line), end(LineString(line.coords[::-1]))
    return shapely.ops.substring(line, a, line.length - z)


def gaps(ferries, loop):
    """As in build_boats.timetable: per ferry against the sightseeing boats, and between each two ferries."""
    P, lap = int(b.PERIOD), int(b.PERIOD) * b.LOOP_PERIODS
    every = lap // b.N_TOURS
    # Double-ended: a blunt outline at both ends
    f = [np.array([full(*b.pose(f["line"], b.ferry_at(f, t), b.FERRY[0])) for t in range(P)]) for f in ferries]
    t = np.array([b.hull(*b.pose(loop, t / lap * loop.length, b.TOUR[0], True), b.TOUR) for t in range(lap)])
    T, tour = np.arange(P), []
    for h in f:
        near = shapely.distance(h[:, None], t[None, :]).reshape(P, b.N_TOURS, every).min(1)
        tour.append(np.array([near[T, (T + d) % every].min() for d in range(every)]))
    pair = {(i, j): np.array([shapely.distance(f[i], np.roll(f[j], -d)).min() for d in range(P)]) for i in range(3) for j in range(i)}
    return tour, pair


def full(x, y, heading):
    s, c = math.sin(heading), math.cos(heading)
    pts = [(-2.4, -15), (2.4, -15), (4, -8), (4, 8), (2.4, 15), (-2.4, 15), (-4, 8), (-4, -8)]
    return Polygon([(x + u * c + v * s, y - u * s + v * c) for u, v in pts])


def main():
    data = HERE.parent / "public/data"
    load = lambda n: json.loads((data / f"{n}.json").read_text())
    path = HERE.parent / "src/features/boats.data.json"
    out = json.loads(path.read_text())
    wet = unary_union([b.poly(w["r"]) for w in load("water")["water"] if w.get("r") and w["c"] in ("river", "canal")]).buffer(.1)
    lines = [LineString(b.ring(s["p"])) for s in load("roads")["segments"] if s["t"] == "water" and len(s["p"]) > 3]
    lines = [l for l in lines if Point(l.coords[-1]).distance(Point(STENPIREN)) < 40]
    lines.sort(key=lambda l: -l.length)
    ends = unary_union([Point(p) for l in lines for p in (l.coords[0], l.coords[-1])])
    rings = [Polygon(b.ring(l["p"])).buffer(0) for l in load("furniture")["lines"] if l["c"] == "pier" and len(l["p"]) > 6 and l["p"][:2] == l["p"][-2:]]
    pontoons = unary_union([r for r in rings if r.distance(ends) < 3])
    solid = unary_union([p for p in (b.poly(q["r"]) for q in load("buildings")["buildings"]) if p.distance(ends) < 1500 and wet.intersects(p)] + rings)
    room = wet.difference(solid)
    shapely.prepare(room)
    ferries = []
    for name, l in zip("ABC", lines):
        if name in ROUND:
            first, last = ROUND[name]
            l = LineString(first + (last or [p for p in l.coords if p[0] > first[-1][0] + 1]))
        l = dock(smooth(l, BEND[name]), pontoons)
        aground = [d for d in np.arange(10.5, l.length - 10.5, 1.0) if not room.contains(full(*b.pose(l, d, b.FERRY[0])))]
        assert not aground, f"{name} aground at {aground} m"
        run = max(l.length - 21, 0)
        dwell = max(DWELL, b.PERIOD / 2 - run / SPEED[name] / .88)
        f = {"line": l, "dwell": dwell}
        turn = [b.pose(l, b.ferry_at(f, t), b.FERRY[0])[2] for t in range(int(b.PERIOD / 2))]
        turn = [abs((q - p + math.pi) % (2 * math.pi) - math.pi) for p, q in zip(turn, turn[1:])]
        print(name, f"{l.length:.0f} m, {run / (b.PERIOD / 2 - dwell) / .88:.1f} m/s, {dwell:.0f} s at the pontoon, turns at most {math.degrees(max(turn)):.1f} degrees a second")
        ferries.append(f)
    loop = b.ring(out["loop"]["p"])
    loop = LineString(loop + loop[:1])
    tour, pair = gaps(ferries, loop)
    every, P, best = int(b.PERIOD) * b.LOOP_PERIODS // b.N_TOURS, int(b.PERIOD), []
    ph = np.arange(every)
    for o1 in range(228, 253, 2):
        for o2 in range(0, P, 2):
            ff = min(pair[1, 0][-o1 % P], pair[2, 0][-o2 % P], pair[2, 1][(o1 - o2) % P])
            g = np.minimum.reduce([tour[k][(ph - o) % every] for k, o in enumerate((0, o1, o2))])
            best.append((round(float(min(ff, g.max())), 1), -abs(o1 - 240), round(float(ff), 1), o1, o2, int(g.argmax())))
    top = max(best)
    same = [q for q in best if q[:2] == top[:2]]
    gap, _, ff, o1, o2, phase = same[len(same) // 2]
    print(f"offsets 0/{o1}/{o2}, phase {phase}: never closer than {gap} m, ferries {ff} m")
    assert gap > 3, "boats would collide"
    out["ferries"] = [{"p": [round(v * 10) for p in f["line"].simplify(.05).coords for v in p], "dwell": round(f["dwell"], 1), "offset": o, "stages": s} for f, o, s in zip(ferries, (0, o1, o2), STAGES)]
    out["loop"]["phase"] = phase / (P * b.LOOP_PERIODS)
    path.write_text(json.dumps(out, separators=(",", ":")))
    print([len(f["p"]) // 2 for f in out["ferries"]], "points")


if __name__ == "__main__":
    main()
