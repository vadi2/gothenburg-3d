"""Cycle paths as they are signed and as wide as they are (T45).

Usage: python3 -I pipeline/cycle_paths.py data-raw public/data/roads.json    sets them in place, then run pack.py
data-raw holds osm_ways.json and kerbs.json of extract_layout.py.

Most cycle paths of Gothenburg are for walking too. OpenStreetMap calls those "path" with a sign for both, and so does Overture, so that they came
out as footpaths 1.8 m wide. This makes them "cycleway", with "f" for the walkers:
  1  they share the whole width with the bikes
  2  they have the left side to themselves, behind a white line, seen the way the line is drawn
  3  the right side
Gravel ones stay paths. "w" is the width in dm: between the edges that the city has measured where both are found, else as tagged, else what the
city's technical handbook asks for (shared 3.0 m; 2.0 m to walk and 2.6 m to ride). "ow" marks those for one direction: they have no centre line.
On which side people walk is not mapped. They get the side away from the street, as is usual, and paths that go on from there the same.
build_city.py calls fix() if data-raw has the two files.
"""
import collections, json, math, pathlib, sys

from shapely import STRtree
from shapely.geometry import LineString

SHARED, DIVIDED, ONLY = 3.0, 4.6, 2.6          # m, where nothing else is known
LIMITS = {1: (2.2, 6.0), 2: (3.2, 7.0), None: (1.6, 5.0)}
NEAR = 0.8                                     # m between a path here and the same one in OpenStreetMap
REACH, STEP = 7.0, 6.0                         # m: how far from the middle an edge is looked for, and how often
WAYS = {"path", "footway", "cycleway", "pedestrian"}
CARS = {"primary", "secondary", "tertiary", "unclassified", "residential", "trunk", "motorway"}
LOOSE = {"gravel", "fine_gravel", "compacted", "ground", "dirt", "earth", "unpaved", "grass", "sand", "wood", "woodchips"}


def line_of(p, k=1.0):
    return LineString([(p[i] * k, p[i + 1] * k) for i in range(0, len(p), 2)])


def metres(text):
    try:
        return float(text.replace(",", ".").removesuffix("m"))
    except (AttributeError, ValueError):
        return None


def marks(line):
    """Places along a line: [(x, y, nx, ny)], n to the left. Not close to its ends, where another path begins."""
    n, out = max(1, round(line.length / STEP)), []
    for i in range(n):
        d = line.length * (i + 0.5) / n
        a, b = line.interpolate(max(0, d - 0.5)), line.interpolate(min(line.length, d + 0.5))
        l = math.hypot(b.x - a.x, b.y - a.y)
        if l:
            out.append(((a.x + b.x) / 2, (a.y + b.y) / 2, -(b.y - a.y) / l, (b.x - a.x) / l))
    return out


class Lines:
    """Finds the nearest of many lines to the side of a place."""

    def __init__(self, lines):
        self.lines, self.tree = lines, STRtree(lines)

    def beside(self, mark, side, reach):
        x, y, nx, ny = mark
        ray = LineString([(x, y), (x + nx * side * reach, y + ny * side * reach)])
        at = LineString([(x, y), (x, y)])
        return min((self.lines[i].intersection(ray).distance(at) for i in self.tree.query(ray, predicate="intersects")), default=None)


def signs(segs, ways):
    """{index of a segment: tags} for the paths with a sign for bikes, or for them alone."""
    ways = [w for w in ways if w["t"]["highway"] in WAYS]
    shapes = [line_of(w["g"]) for w in ways]
    tree, out = STRtree(shapes), {}
    for k, s in enumerate(segs):
        if s["t"] != "road" or s["c"] not in ("path", "footway", "cycleway") or s.get("sc") == "sidewalk":
            continue
        line, votes = line_of(s["p"], 0.1), collections.Counter()
        for f in (0.1, 0.3, 0.5, 0.7, 0.9):
            p = line.interpolate(f, normalized=True)
            i = tree.nearest(p)
            if shapes[i].distance(p) < NEAR:
                votes[i] += 1
        if votes:
            i, n = votes.most_common(1)[0]
            t = ways[i]["t"]
            if sum(v for j, v in votes.items() if ways[j]["t"].get("bicycle") == t.get("bicycle") and ways[j]["t"]["highway"] == t["highway"]) >= 3 and (
                    t["highway"] == "cycleway" or t.get("bicycle") == "designated"):
                out[k] = t
    return out


def fix(segs, ways, kerbs):
    """Returns how many there are of each kind, in km."""
    found = signs(segs, ways)
    edges = Lines([line_of(g) for code, _, g in kerbs])
    streets = Lines([line_of(s["p"], 0.1) for s in segs if s["t"] == "road" and s["c"] in CARS and not s.get("tu")])
    count, sides, measured = collections.Counter(), {}, 0
    for k, t in found.items():
        s = segs[k]
        line = line_of(s["p"], 0.1)
        walkers = t["highway"] != "cycleway" or t.get("foot") in ("designated", "yes") or "segregated" in t
        f = None if not walkers else 2 if t.get("segregated") == "yes" else 1
        at = marks(line)
        both = sorted(a + b for a, b in ((edges.beside(m, 1, REACH), edges.beside(m, -1, REACH)) for m in at) if a and b)
        low, high = LIMITS[f]
        if len(both) >= 0.4 * len(at) and low * 0.8 <= both[len(both) // 2] <= high * 1.3:
            w = both[len(both) // 2]
            measured += line.length
        else:
            w = metres(t.get("width")) or {1: SHARED, 2: DIVIDED, None: ONLY}[f]
        s["w"] = round(max(low, min(high, w)) * 10)
        if t.get("surface") in LOOSE or s.get("s", 1) > 1:
            count["gravel or slabs, still a path"] += line.length / 1000
            continue
        s["c"] = "cycleway"
        s.pop("s", None)
        s.pop("f", None)
        if t.get("oneway") == "yes" and not f:
            s["ow"] = 1
        if f:
            s["f"] = f
        if f == 2:
            votes = 0
            for m in at:
                l, r = (streets.beside(m, side, 18) or 99 for side in (1, -1))
                votes += (l > r) - (r > l)
            sides[k] = votes / len(at)
        count[{1: "shared", 2: "divided", None: "bikes only"}[f]] += line.length / 1000
    spread(segs, sides)
    count["width measured"] = measured / 1000
    return count


def spread(segs, sides):
    """People keep to one side from one part of a path to the next: the clearest parts decide. sides: segment -> 1 left ... -1 right."""
    ends = collections.defaultdict(list)
    for k in sides:
        p = segs[k]["p"]
        ends[p[0], p[1]].append((k, 0))
        ends[p[-2], p[-1]].append((k, 1))
    done = {}
    todo = collections.deque()
    for k in sorted(sides, key=lambda k: (-abs(sides[k]), k)):
        if k in done:
            continue
        done[k] = 1 if sides[k] >= 0 else -1  # nothing near: left of the line
        todo.append(k)
        while todo:
            a = todo.popleft()
            p = segs[a]["p"]
            for end, pt in ((0, (p[0], p[1])), (1, (p[-2], p[-1]))):
                there = ends[pt]
                if len(there) != 2:
                    continue
                b, other = there[0] if there[1] == (a, end) else there[1]
                if b not in done and abs(sides[b]) < 0.5:
                    done[b] = done[a] if other != end else -done[a]
                    todo.append(b)
    for k, side in done.items():
        segs[k]["f"] = 2 if side > 0 else 3


def read(raw):
    """The two files, or None if somebody has not fetched them."""
    paths = [pathlib.Path(raw) / f"{n}.json" for n in ("osm_ways", "kerbs")]
    return [json.loads(p.read_text(encoding="utf-8")) for p in paths] if all(p.exists() for p in paths) else None


def main(raw, path):
    data = json.loads(path.read_text(encoding="utf-8"))
    for kind, km in fix(data["segments"], *read(raw)).most_common():
        print(f"{kind:32} {km:6.1f} km")
    path.write_text(json.dumps(data, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]))
