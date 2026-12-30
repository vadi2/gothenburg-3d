"""Streets in the middle between their kerbs (T45).

Usage: python3 -I pipeline/street_middles.py data-raw public/data    moves them in place, and the crossings and signals on them; then run pack.py
It sets "ln", the lanes, before it moves anything. Run it before street_widths.py, which sets "w". A street that already has a width from street_room.py, which goes by
the walls, stays where that put it, corners and all, unless the kerbs are known: then it moves, and loses that width.
data-raw holds kerbs.json of extract_layout.py.

A street on the map is a line that somebody has drawn by eye, often along the lane or the tram track. This measures how far the kerbs are on
either side, as street_widths.py does, and moves the line to the middle where it is off, by the same distance all along or by more here than there. The
corners it shares with other streets and paths move with it, so that everything that was joined stays joined, but no path is pushed into a house. Highways, ramps, bridges and
tunnels stay where they are, and a street that ends at one runs back to it.
build_city.py calls fix() if data-raw has the files.
"""
import collections, heapq, json, math, pathlib, sys

from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon

from cycle_paths import Lines, line_of, marks, read
from street_widths import FREE, ONE_WAY_WIDEST, USUAL, WIDEST, Edges, kerb, lanes, plain, rings

LEAST = 0.7       # m: less than this is left alone
MOST = 4.0
WINDOW = 20.0     # m: where a street lies off the middle by more here than there, the places so near to one agree within STEADY
GAP = 45.0        # m without a measured place, over which such a street goes on as before
ALIKE = 1.5       # m: of such a street only the places count that are so nearly as wide as it usually is; where a tram's lane or bays come in at the side the middle is another's
STEADY = 1.2      # m: four of five places along a street agree within this
SHARE = 0.4       # of the places along it that must have a kerb on both sides
FADE = 40.0       # m along which a street that has not been measured runs back to its own place
SLANT = 15       # m along the street for each metre that it moves to the side, near what stays
ON_TRACK = 0.5    # m
TRAM = 1.6        # m from the middle of a track to the kerb: closer, and the game leaves the kerb out
BEND = 0.08        # how much further one place may move than the next, for each metre between them
PINNED = {"motorway", "trunk"}
RIGHT = {"Basargatan"}   # runs over Kungstorget without kerbs, in the middle between the cars that src/traffic/kungstorget.js has from the aerial photo
CLOSE = 1.5       # m from a path's middle to a wall: it moves no nearer than this
INSIDE = 1.0      # m of a path that may come to lie in a house as its street moves
ON_STREETS = ("crossing", "bike_crossing", "red_crossing", "plain_crossing", "traffic_signals", "bus_stop")   # the points of furniture.json that lie on the middle of a street


def on_ground(s):
    return plain(s) and not s.get("br")


def points(s):
    return [tuple(s["p"][i:i + 2]) for i in range(0, len(s["p"]), 2)]


def offsets(segs, kerbs, solid, bays):
    """{index of a segment: m that its middle lies to the left of it}, 0 for those that lie right, or where that changes on the way [(m along it, m to the left)].
    And for the streets where it is not known {index: what it is by its first and its last corner, None if unknown}."""
    edges = Edges(kerbs, bays)
    streets = Lines([line_of(s["p"], 0.1) for s in segs if s["t"] == "road" and s["c"] in USUAL and not s.get("tu")])
    walls = [line_of(list(r) + list(r[:2]), 0.1) for r in solid if len(r) >= 6]
    rails = Lines([line_of(s["p"], 0.1) for s in segs if s["t"] == "rail" and not s.get("tu")])
    near, out, ends = STRtree(walls), {}, {}

    def walled(by, half, at):
        """Would a street run through a wall, or closer to one, that far to the side? So it is where the houses do not fit the kerbs."""
        free = lambda m, by: (lambda p: walls[near.nearest(p)].distance(p))(Point(m[0] + m[2] * by, m[1] + m[3] * by))
        return abs(by) >= LEAST and walls and any(free(m, by) < min(half + FREE, free(m, 0)) for m in at)

    def by_corner(found, at, corner):
        """How far the middle lies to the left near this end of a street, or None if fewer than three places there have kerbs."""
        here = sorted(f[0] for f in found if corner.distance(Point(f[2][:2])) < FADE)
        if len(here) < 3 or abs(here[len(here) // 2]) > MOST:
            return None
        half, at = half_of(found), [m for m in at if corner.distance(Point(m[:2])) < FADE]
        off = room_for_trams(here[len(here) // 2], half, at, rails)
        return 0.0 if walled(off, half, at) else off

    def winding(found, half, line, at):
        """[(m along the street, how far the middle lies to the left there)], from the places within WINDOW and as far as the walls let it, or None if that is not known well enough."""
        steps = sorted((line.project(Point(f[2][:2])), f[0]) for f in found if abs(f[1] - half * 2) <= ALIKE)
        known = []  # (m along the street, how far to the left), None where the places near it do not agree
        for d, _ in steps:
            offs = sorted(o for e, o in steps if abs(e - d) <= WINDOW)
            sure = len(offs) >= 5 and offs[int(len(offs) * 0.8)] - offs[int(len(offs) * 0.2)] <= STEADY and abs(offs[len(offs) // 2]) <= MOST
            known.append((d, offs[len(offs) // 2] if sure else None))
        sure = [i for i, (_, off) in enumerate(known) if off is not None]
        if not sure or any(known[j][0] - known[i][0] > GAP and abs(known[i][1] - known[j][1]) > STEADY for i, j in zip(sure, sure[1:])):
            return None
        first, last = sure[0], sure[-1]
        # before the first and after the last it runs back to nothing, by the next place that says something else or within GAP
        start = known[first - 1][0] if first else known[first][0] - GAP
        stop = known[last + 1][0] if last + 1 < len(known) else known[last][0] + GAP
        along, out = [(line.project(Point(m[:2])), m) for m in at], []
        for i in sure:
            d, off = known[i]
            near_it = [m for e, m in along if (start if i == first else d - WINDOW) <= e <= (stop if i == last else d + WINDOW)]
            off = room_for_trams(off, half, near_it, rails)
            out.append((d, next(off * f for f in (1, 0.75, 0.5, 0.25, 0) if not walled(off * f, half, near_it))))
        out = [(start, 0.0)] * (start > 0) + out + [(stop, 0.0)] * (stop < line.length)
        return out if any(abs(off) >= LEAST for _, off in out) else 0.0

    for k, s in enumerate(segs):
        if not on_ground(s):
            continue
        line, found, widest = line_of(s["p"], 0.1), [], min(WIDEST[s["c"]], ONE_WAY_WIDEST) if s.get("ow") else WIDEST[s["c"]]
        at = marks(line)
        for m in at:
            d = [kerb(edges, streets, m, side) for side in (1, -1)]
            if all(d) and sum(d) <= widest * 1.15:
                found.append(((d[0] - d[1]) / 2, sum(d), m))
        by = ends[k] = [by_corner(found, at, Point(c)) for c in (line.coords[0], line.coords[-1])]
        if not found or len(found) < SHARE * len(at):
            continue
        found.sort(key=lambda f: f[0])
        off, half = found[len(found) // 2][0], half_of(found)
        if found[int(len(found) * 0.8)][0] - found[int(len(found) * 0.2)][0] > STEADY or abs(off) > MOST or any(e is not None and abs(e - off) > STEADY for e in by):
            along = winding(found, half, line, at)
            if along is not None:
                out[k] = along
                del ends[k]
            continue
        off = room_for_trams(off, half, at, rails)
        if walled(off, half, at):
            along = winding(found, half, line, at)
            if along is None:
                ends[k] = [0.0, 0.0]
                continue
            off = along
        out[k] = off if isinstance(off, list) or abs(off) >= LEAST else 0.0
        del ends[k]
    return out, ends


def there(off, d):
    """How far the middle lies to the left, d m along the street."""
    if not isinstance(off, list):
        return off
    after = next((i for i, (at, _) in enumerate(off) if at >= d), len(off))
    if after in (0, len(off)):
        return off[min(after, len(off) - 1)][1]
    (a, x), (b, y) = off[after - 1:after + 1]
    return x + (y - x) * (d - a) / (b - a)


def half_of(found):
    """Half the usual width, m."""
    return sorted(f[1] for f in found)[len(found) // 2] / 2


def room_for_trams(off, half, at, rails):
    """Moves a street with a track on it less far, if the track would come too close to its kerb. The kerbs are measured, the tracks drawn by eye."""
    fits = []  # how far it may move, at every place along it
    for x, y, nx, ny in at:
        across, may = LineString([(x - nx * half, y - ny * half), (x + nx * half, y + ny * half)]), off
        for i in rails.tree.query(across, predicate="intersects"):
            t, room = across.project(rails.lines[i].intersection(across).centroid) - half, half - TRAM  # t: how far the track lies to the left
            if abs(t) <= room:  # it fits as it is
                may = min(t + room, max(t - room, may))
        fits.append(may)
    return sorted(fits, key=abs)[len(fits) // 5]


def normals(p, i):
    """The normals (to the left) of the pieces of a line that meet at its point i, with their lengths."""
    for a, b in ((i - 1, i), (i, i + 1)):
        if a >= 0 and b < len(p):
            dx, dy = p[b][0] - p[a][0], p[b][1] - p[a][1]
            l = math.hypot(dx, dy)
            if l:
                yield -dy / l, dx / l, min(l, 300)


def solve(wishes):  # in dm
    """The shift that comes nearest to all wishes (nx, ny, how far, how much it counts)."""
    a = b = c = u = v = 0.0
    for nx, ny, off, w in wishes:
        a += w * nx * nx; b += w * nx * ny; c += w * ny * ny; u += w * nx * off; v += w * ny * off
    hold = 0.02 * (a + c)  # nothing asks for it along the street: stay
    a, c = a + hold, c + hold
    det = a * c - b * b
    x, y = ((c * u - b * v) / det, (a * v - b * u) / det) if det else (0.0, 0.0)
    l = math.hypot(x, y)
    most = MOST * 10
    return (x * most / l, y * most / l) if l > most else (x, y)


def split(p, most):
    """More points on a line, at most `most` dm apart."""
    out = [p[0]]
    for a, b in zip(p, p[1:]):
        n = math.ceil(math.dist(a, b) / most)
        out += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n)] + [b]
    return out


def fix(segs, kerbs, solid=(), bays=()):
    """Moves the streets. Returns the km moved, by class, and a function that takes along points [x, y, x, y ...] that lie on them, such as crossings."""
    return move(segs, *offsets(segs, kerbs, solid, bays), solid)


def move(segs, off, by_corners, solid=(), stay=()):
    """Moves the streets as far as offsets() says, and what is joined to them, but not the places `stay`: see fix() for what it returns."""
    roads = [k for k, s in enumerate(segs) if s["t"] == "road"]
    users = collections.defaultdict(set)
    for k in roads:
        for p in points(segs[k]):
            users[p].add(k)
    pinned = {p for p, ks in users.items() if any(segs[k]["c"] in PINNED or segs[k].get("n") in RIGHT or segs[k].get("sc") == "link" or segs[k].get("tu") or segs[k].get("br")
                                              or segs[k]["c"] in USUAL and "w" in segs[k] and k not in off for k in ks)}
    pinned.update(stay)
    tracks = [line_of(s["p"], 0.1) for s in segs if s["t"] == "rail"]
    rails = STRtree(tracks)
    for k in roads:  # a road that a tram drives on goes on as a track
        if not on_ground(segs[k]):
            ps = points(segs[k])
            if any(len(rails.query(Point(p[0] / 10, p[1] / 10), predicate="dwithin", distance=ON_TRACK)) for p in (ps[0], ps[-1])):
                pinned.update(ps)
    houses = [Polygon([r[i:i + 2] for i in range(0, len(r), 2)]).buffer(0) for r in solid if len(r) >= 6]
    inside = STRtree(houses)

    def driven_in(k, p):
        """Does a path get into a house, or out of a courtyard into one, or up to a wall, on its new line p?"""
        was, now = line_of(segs[k]["p"]), line_of(p)
        if any(houses[i].distance(now) < min(CLOSE * 10, houses[i].distance(was) - 1) for i in inside.query(now, predicate="dwithin", distance=CLOSE * 10)):
            return True
        return any(abs(houses[i].intersection(now).length - houses[i].intersection(was).length) > INSIDE * 10 for i in inside.query(now, predicate="intersects"))

    for whole in (False, False, True, True, True):  # what would run into a house holds its place: first between its corners with streets, then those too
        done, moved, new = lay(segs, roads, off, by_corners, users, pinned)
        bad = [k for k, p in new.items() if not on_ground(segs[k]) and driven_in(k, p)]
        if not bad:
            break
        pinned |= {p for k in bad for p in points(segs[k]) if whole or not any(on_ground(segs[j]) for j in users[p])}
    else:
        print("still in a house:", len(bad), "paths")
    old = [line_of(segs[k]["p"]) for k in roads]
    tree, streets = STRtree(old), {k: (line_of(segs[k]["p"]), line_of(new[k])) for k in new if on_ground(segs[k])}
    for k, p in new.items():
        segs[k]["p"] = p
        if off.get(k):
            segs[k].pop("w", None)  # street_widths.py measures it

    def take_along(pts):
        for i in range(0, len(pts), 2):
            p = (pts[i], pts[i + 1])
            v = moved.get(p)
            if v is None:
                there = [roads[j] for j in tree.query_nearest(Point(p), max_distance=15) if roads[j] in streets]
                if not there:
                    continue
                was, now = streets[there[0]]
                a = was.interpolate(was.project(Point(p)))
                b = now.interpolate(now.project(a))
                v = (b.x - a.x, b.y - a.y)
            pts[i], pts[i + 1] = round(p[0] + v[0]), round(p[1] + v[1])

    return done, take_along


def lay(segs, roads, off, by_corners, users, pinned):
    """Where everything goes if `pinned` stays: (km moved by class, {place: how far it goes}, {index of a segment: its new line})."""
    wishes = collections.defaultdict(list)
    for k in roads:
        s = segs[k]
        if not on_ground(s):
            continue
        ps, known = points(s), k in off
        d = 0.0
        for i, p in enumerate(ps):
            d += math.dist(ps[i - 1], p) / 10 if i else 0
            if known or len(users[p]) > 1:
                here = there(off[k], d) if known else by_corners.get(k, (None, None))[i > 0] if i in (0, len(ps) - 1) else None
                for nx, ny, l in normals(ps, i):
                    wishes[p].append((nx, ny, (here or 0.0) * 10, l * 0.05 if here is None else l))
    shift = {p: solve(w) for p, w in wishes.items() if p not in pinned and any(o[2] for o in w)}
    shift = {p: v for p, v in shift.items() if math.hypot(*v) >= 1}
    spread(shift, pinned | set(wishes), [points(segs[k]) for k in roads if not on_ground(segs[k])])

    done, moved, places = collections.Counter(), {}, {}  # moved: how far each place goes; places: along each street, [its key in moved, where it was]
    for k in roads:
        s, ps = segs[k], points(segs[k])
        if not any(p in shift for p in ps):
            continue
        if on_ground(s):
            ends = [shift.get(ps[0], (0, 0)), shift.get(ps[-1], (0, 0))]
            rough = k not in off or isinstance(off[k], list) or ps[0] in pinned or ps[-1] in pinned
            whole = split(ps, 100) if rough else ps
            along = [0.0]
            for a, b in zip(whole, whole[1:]):
                along.append(along[-1] + math.dist(a, b))
            full, own, places[k] = along[-1], off.get(k), []
            fades = [min(full, max(1.0, SLANT * math.hypot(*v)) if e is not None and abs(e) < LEAST else FADE * 10) for v, e in zip(ends, by_corners.get(k, (None, None)))]
            for i, (p, d) in enumerate(zip(whole, along)):
                v = shift.get(p)
                if v is None and p in users and (len(users[p]) > 1 or p in pinned):
                    v = (0, 0)
                elif v is None and own is not None:
                    v = solve([(nx, ny, there(own, d / 10) * 10, l) for nx, ny, l in normals(whole, i)])
                elif v is None:
                    f, g = max(0, 1 - d / fades[0]), max(0, 1 - (full - d) / fades[1])
                    v = (ends[0][0] * f + ends[1][0] * g, ends[0][1] * f + ends[1][1] * g)
                if own is not None and len(users.get(p, ())) < 2:  # back to what stays, at a slant
                    room = min([d] * (ps[0] in pinned) + [full - d] * (ps[-1] in pinned) + [1e9]) / SLANT
                    l = math.hypot(*v)
                    if l > room:
                        v = (v[0] * room / l, v[1] * room / l)
                key = p if p in users else ("added", k, i)
                moved[key] = v
                places[k].append((key, p))
            if own:
                done[s["c"]] += full / 10000
        else:
            places[k] = [(p, p) for p in ps]
            moved.update((p, shift.get(p, (0, 0))) for p in ps)
    even(moved, pinned | {p for k in roads if k not in places for p in points(segs[k])}, places.values())
    new = {}
    for k, at in places.items():
        out = thin([(p[0] + moved[key][0], p[1] + moved[key][1]) for key, p in at], [p for _, p in at], users)
        new[k] = [round(v) for p in out for v in p]
    return done, moved, new


def spread(shift, stay, ways):
    """What joins a street that moves, a path say, bends towards it at a slant and not all at its last point. Adds those points to shift."""
    beside = collections.defaultdict(list)
    for ps in ways:
        for a, b in zip(ps, ps[1:]):
            beside[a].append(b)
            beside[b].append(a)
    todo = [(-math.hypot(*v), p, v) for p, v in shift.items() if p in beside]
    heapq.heapify(todo)
    while todo:  # the largest shift first
        l, a, v = heapq.heappop(todo)
        if shift[a] != v:
            continue
        for b in beside[a]:
            left = -l - math.dist(a, b) / SLANT
            if b in stay or left < 1 or b in shift:
                continue
            shift[b] = (v[0] * left / -l, v[1] * left / -l)
            heapq.heappush(todo, (-left, b, shift[b]))


def even(moved, stay, streets):
    """Two places that are close to each other move about as far, or the line between them would turn or even fold back."""
    pairs = [(a, b, math.dist(p, q) * BEND) for at in streets for (a, p), (b, q) in zip(at, at[1:])]
    for _ in range(200):
        calm = True
        for a, b, most in pairs:
            (ax, ay), (bx, by) = moved[a], moved[b]
            far = math.hypot(bx - ax, by - ay)
            if far <= most + 0.5 or a in stay and b in stay:
                continue
            calm, share = False, (far - most) / far
            f, g = (0, share) if a in stay else (share, 0) if b in stay else (share / 2, share / 2)
            moved[a] = ax + (bx - ax) * f, ay + (by - ay) * f
            moved[b] = bx - (bx - ax) * g, by - (by - ay) * g
        if calm:
            break


def thin(out, was, users):
    """Without the points that split() added and that turned out to lie on a straight line."""
    line = line_of([v for p in out for v in p]).simplify(1.0)
    keep = set(line.coords)
    return [p for p, w in zip(out, was) if w in users or p in keep]


def main(raw, folder):
    def load(name):
        return json.loads((folder / f"{name}.json").read_text(encoding="utf-8"))
    roads, furniture = load("roads"), load("furniture")
    if any("ln" in s for s in roads["segments"]):
        sys.exit(f"the streets in {folder} have moved already: start from a roads.json without street_widths.py and this")
    pts = furniture["points"]
    ways, kerbs = read(raw)
    lanes(roads["segments"], ways)
    done, take_along = fix(roads["segments"], kerbs, rings(load("buildings")["buildings"], load("water")["water"]), load("bays")["rows"])
    for name in ON_STREETS:
        take_along(pts.get(name, []))
    for c, km in done.most_common():
        print(f"{c}: {km:.1f} km")
    for name, data in (("roads", roads), ("furniture", furniture)):
        (folder / f"{name}.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]))
