"""Streets as wide as they are between their kerbs (T45).

Usage: python3 -I pipeline/street_widths.py data-raw public/data/roads.json    sets them in place, once
Then, because what stands beside and under a street follows its width: clear_streets.mjs, level_streets.py and pack.py.
data-raw holds osm_ways.json and kerbs.json of extract_layout.py.

src/core/road-width.js has one width for every class of street. This looks to both sides of the middle, every few metres, for the edge of the
carriageway that the city has measured, and gives the street a "w" (dm) of its own. A junction, a lay-by or a bus bay is wider: the street
gets the width that it has along most of its length, not those. Where the other direction runs beside it without a kerb between, only the
outer kerb counts. A one-way street without such lines is as wide as its lanes need. Highways and ramps have theirs from road_widths.py; streets that street_room.py squeezed between two houses keep that.
"ln" is the number of lanes of both directions together, where OpenStreetMap has it. In a street for both directions a 2 is left out: that is the usual.
A bridge is not measured, for the kerbs of the street below would count: it is as wide as the street that it carries on.
A one-way bridge with more or fewer lanes than that street is as wide as its own lanes need.
build_city.py calls fix() if data-raw has the files.
"""
import collections, json, math, pathlib, sys

from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon

from cycle_paths import Lines, line_of, marks, read

EDGE = "3066"                       # the code of the edge of a carriageway in the city's base map
NO_CODE = "0"                       # some edges have none: those of carriageways, by the aerial photo, unless another line lies before them
OTHERS = "3067", "3068", "3071", "3072"   # islands, yards and bays, footpaths, cycle paths
USUAL = {"primary": 11, "secondary": 10, "tertiary": 8, "residential": 6.5, "unclassified": 6}   # as in road-width.js
WIDEST = {"primary": 15, "secondary": 14, "tertiary": 13, "residential": 10, "unclassified": 11}
ONE_WAY_WIDEST = 11.0
NARROWEST = {"primary": 6, "secondary": 5.5, "tertiary": 4.5, "residential": 3.6, "unclassified": 3.6}
ONE_WAY_NARROWEST = 3.4
VILLA, VILLA_LANE = 4.0, 3.0        # m: a street for both directions that is narrower than the first for most of its way is a lane between gardens or
                                    # in the woods, and may be as narrow as the second
REACH = 12.0                        # m, to either side
SHARE = 0.4                         # of the places along a street that must have an edge
SEEN = 3                            # places with an edge on either side, for a street that seldom has both at the same place
SAME = 0.4                          # m: closer to the usual width than this is left as it is
LANE = 3.4                          # m, for one-way streets without kerbs that are known: so much for each lane, and half a metre beside them
LEAST = 2.7                         # m: a lane is no narrower than this, as in road-width.js: a kerb nearer than that is another one
STEADY = 1.2                        # m: pieces of a street that differ less than this are equally wide
FREE = 0.3                          # m between a wall and a street that gets wider
NOSE = 0.2                          # m between a street and the bays beside it: a long car sticks out a little
KNOWN = {"Tyska Bron"}              # bridges with a width in road-width.js
ON_EDGE = 0.3                       # m: another line so near to it is the same edge
AHEAD = 2.0                         # m: another line nearer than this is the street itself, or meets it here


def fix(segs, ways, kerbs, solid=(), bays=()):
    """Sets "w" on the streets with kerbs that are known, and "ln". Returns the length in km of the streets whose width is known now, per class: those
    about as wide as usual get no "w".
    solid: rings (dm) of houses and water. bays: the rows of bays.json, which the game paves by itself beside the carriageway."""
    edges = Edges(kerbs, bays)
    walls = [line_of(list(r) + list(r[:2]), 0.1) for r in solid if len(r) >= 6]
    near = STRtree(walls)
    streets = Lines([line_of(s["p"], 0.1) for s in segs if s["t"] == "road" and s["c"] in USUAL and not s.get("tu")])
    if not any("ln" in s for s in segs):  # street_middles.py has read them already, before it moved the streets away from their ways
        lanes(segs, ways)
    done, widths, tight = collections.Counter(), {}, {}  # tight: those between two kerbs that leave their lanes less than is usual
    for k, s in enumerate(segs):
        if not ordinary(s):
            continue
        line, low, high = line_of(s["p"], 0.1), NARROWEST[s["c"]], WIDEST[s["c"]]
        if s.get("ow"):
            low, high = ONE_WAY_NARROWEST, min(high, ONE_WAY_WIDEST)
        whole, outer, sides = [], [], ([], [])
        at = marks(line)
        for m in at:
            a, b = (kerb(edges, streets, m, side) for side in (1, -1))
            for d, side in zip((a, b), sides):
                if d:
                    side.append(d)
            if a and b:
                whole.append(a + b)
            elif (a or b) and edges.beside(m, 1 if a else -1, REACH, sure=True) == (a or b):
                outer.append(2 * (a or b))
        found, enough = whole, SHARE * len(at)
        if s.get("ow") and len(whole) < enough:
            found = whole + outer
        elif not s.get("ow") and len(whole) < enough and len(whole) + len(outer) >= enough and min(map(len, sides)) >= SEEN:
            w = sum(sorted(d)[len(d) // 2] for d in sides)  # drives and gates leave gaps in the kerbs, now here, now there
            found = [w] * len(at) if w <= USUAL[s["c"]] else []  # wider: one side is known only where a corner rounds off
        if not found or len(found) < enough:
            continue
        found.sort()
        w = found[int(len(found) * 0.4)]
        if s["c"] == "residential" and not s.get("ow") and not s.get("no") and found[int(len(found) * 0.6)] < VILLA:
            low, w = VILLA_LANE, found[len(found) // 2]
        if not low * 0.9 <= w <= high * 1.15:
            continue
        if s.get("ow") and w < s.get("ln", 0) * LEAST:
            if len(whole) > len(at) / 2:
                tight[k] = w
            continue
        widths[k] = max(low, min(high, w)), line.length
        done[s["c"]] += line.length / 1000
    ends = junctions(segs)
    todo = collections.deque(sorted(widths, key=lambda k: (-widths[k][1], k)))
    while todo:  # a piece without kerbs of its own, a stretch between two junctions of paths say, is as wide as the one it goes on from
        a = todo.popleft()
        for b in follows(segs, ends, a):
            if b not in widths and (ordinary(segs[b]) or carries_on(segs[a], segs[b])):
                widths[b] = widths[a][0], line_of(segs[b]["p"], 0.1).length
                done[segs[b]["c"]] += widths[b][1] / 1000
                todo.append(b)
    for k, s in enumerate(segs):
        if k not in widths and (ordinary(s) or bridge(s)) and s.get("ow") and "ln" in s:
            widths[k] = min(USUAL[s["c"]], 1 + LANE * s["ln"], tight.get(k, 99)), line_of(s["p"], 0.1).length
            done["one-way, by its lanes"] += widths[k][1] / 1000
    for run in runs(segs, widths, ends):
        w = sum(widths[k][0] * widths[k][1] for k in run) / sum(widths[k][1] for k in run)
        for k in run:
            usual, line = USUAL[segs[k]["c"]], line_of(segs[k]["p"], 0.1)
            mine = w
            if w > usual and walls and not segs[k].get("br"):  # the drawn middle may be off: rather too narrow than through a front door
                i = near.query_nearest(line, max_distance=REACH)
                if len(i):
                    mine = max(usual, min(w, 2 * (walls[i[0]].distance(line) - FREE)))
            if abs(mine - usual) >= SAME:
                segs[k]["w"] = round(mine * 10)
    return done


class Kerbs:
    """The edges of carriageways in the survey. A line without a code is one of them unless another line lies before it."""

    def __init__(self, kerbs):
        self.sure, self.unknown, self.others = (Lines([line_of(g) for code, _, g in kerbs if str(code).startswith(codes)]) for codes in (EDGE, NO_CODE, OTHERS))

    def beside(self, mark, side, reach):
        unknown, other = self.unknown.beside(mark, side, reach), self.others.beside(mark, side, reach)
        if unknown and other and other < unknown - ON_EDGE:
            unknown = None
        return min((d for d in (self.sure.beside(mark, side, reach), unknown) if d), default=None)


class Edges:
    """The edges of carriageways: kerbs, and rows of parking bays."""

    def __init__(self, kerbs, bays):
        self.kerbs = Kerbs(kerbs)
        self.bays = [Polygon(front(row)) for row in bays]
        self.tree = STRtree(self.bays)

    def beside(self, mark, side, reach, sure=False):
        """How far away the edge is on that side, or None. A row drawn across the middle of the street itself tells nothing: the game moves it."""
        x, y, nx, ny = mark
        ray, start = LineString([(x, y), (x + nx * side * reach, y + ny * side * reach)]), Point(x, y)
        away = [self.bays[i].distance(start) and self.bays[i].boundary.intersection(ray).distance(start) for i in self.tree.query(ray, predicate="intersects")]
        kerbs = self.kerbs.sure if sure else self.kerbs
        return min((d for d in (kerbs.beside(mark, side, reach), *away) if d), default=None)


def lanes(segs, ways):
    ways = [w for w in ways if w["t"]["highway"] in USUAL and w["t"].get("lanes", "").isdigit()]
    shapes = [line_of(w["g"]) for w in ways]
    tree = STRtree(shapes)
    for s in segs:
        if s["t"] != "road" or s["c"] not in USUAL or s.get("sc") == "link":
            continue
        s.pop("ln", None)
        line, votes = line_of(s["p"], 0.1), collections.Counter()
        for f in (0.1, 0.3, 0.5, 0.7, 0.9):
            p = line.interpolate(f, normalized=True)
            i = tree.nearest(p)
            if shapes[i].distance(p) < 0.8:
                votes[int(ways[i]["t"]["lanes"])] += 1
        if votes:
            n, sure = votes.most_common(1)[0]
            if sure >= 3 and 0 < n < 7 and (s.get("ow") or n != 2):
                s["ln"] = n


def front(row):
    """The outline of a row of parking bays: from the middle of the first (m x 10) to that of the last, how long and wide each is, and its turn."""
    ax, ay, bx, by, n, long, wide, turn = row
    dx, dy = bx - ax, by - ay
    l = math.hypot(dx, dy)
    a = math.radians(turn)
    lx, ly = math.cos(a), math.sin(a)
    dx, dy = (dx / l, dy / l) if l else (-ly, lx)
    end = (long * abs(lx * dx + ly * dy) + wide * abs(lx * dy - ly * dx)) / 2
    deep = (long * abs(lx * dy - ly * dx) + wide * abs(lx * dx + ly * dy)) / 2 + NOSE
    ax, ay, bx, by = ax - dx * end, ay - dy * end, bx + dx * end, by + dy * end
    return line_of([v for x, y, s in ((ax, ay, 1), (bx, by, 1), (bx, by, -1), (ax, ay, -1), (ax, ay, 1)) for v in (x - dy * deep * s, y + dx * deep * s)], 0.1)


def plain(s):
    return s["t"] == "road" and s["c"] in USUAL and s.get("sc") != "link" and not s.get("tu")


def ordinary(s):
    return plain(s) and not s.get("br") and "w" not in s


def bridge(s):
    return plain(s) and s.get("br") and "w" not in s and s.get("n") not in KNOWN


def carries_on(a, b):
    """Is b a bridge as wide as a? Not where it is one-way and known to have more or fewer lanes."""
    return bridge(b) and not (b.get("ow") and "ln" in b and b["ln"] != a.get("ln"))


def junctions(segs):
    ends = collections.defaultdict(list)
    for k, s in enumerate(segs):
        if s["t"] == "road" and s["c"] in USUAL:
            for e in (0, -2):
                ends[tuple(s["p"][e:][:2])].append(k)
    return ends


def follows(segs, ends, a):
    """The pieces that go on from piece a, of the same kind, where no other street joins."""
    for e in (0, -2):
        there = ends[tuple(segs[a]["p"][e:][:2])]
        if len(there) == 2:
            yield from (b for b in there if b != a and segs[b]["c"] == segs[a]["c"] and segs[b].get("ow", 0) == segs[a].get("ow", 0))


def runs(segs, widths, ends):
    """Pieces that follow each other and are about as wide: they get one width, or the kerb would jump at every piece."""
    left = set(widths)
    for k in sorted(widths, key=lambda k: (-widths[k][1], k)):  # the longest pieces set the width
        if k not in left:
            continue
        left.discard(k)
        run = [k]
        for a in run:
            for b in follows(segs, ends, a):
                if b in left and abs(widths[b][0] - widths[k][0]) < STEADY:
                    left.discard(b)
                    run.append(b)
        yield run


def kerb(edges, streets, mark, side, reach=REACH):
    """How far away the edge of this street is on that side. None without one, or if another street comes before it."""
    d, o = edges.beside(mark, side, reach), beyond(streets, mark, side)
    return d if d and (o is None or o > d) else None


def beyond(streets, mark, side):
    """How far away the next street is on that side, or None."""
    x, y, nx, ny = mark
    ray = LineString([(x + nx * side * AHEAD, y + ny * side * AHEAD), (x + nx * side * REACH, y + ny * side * REACH)])
    start = LineString([(x, y), (x, y)])
    return min((streets.lines[i].intersection(ray).distance(start) for i in streets.tree.query(ray, predicate="intersects")), default=None)


def rings(buildings, water):
    """What fix() wants as `solid`: not what hangs above the street."""
    return [r for b in buildings if not b.get("mh") for r in b["r"]] + [r for w in water for r in w.get("r", ())]


if __name__ == "__main__":
    raw, path = map(pathlib.Path, sys.argv[1:3])
    data = json.loads(path.read_text(encoding="utf-8"))
    if sum("w" in s for s in data["segments"] if plain(s)) > 100:  # a few have theirs from street_room.py, and keep it
        sys.exit(f"{path} has these widths already, and they would stay as they are: start from a file without them")
    beside = {n: json.loads((path.parent / f"{n}.json").read_text(encoding="utf-8")) for n in ("buildings", "water", "bays")}
    for c, km in fix(data["segments"], *read(raw), rings(beside["buildings"]["buildings"], beside["water"]["water"]), beside["bays"]["rows"]).items():
        print(f"{c}: {km:.0f} km")
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
