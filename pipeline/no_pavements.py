"""Say where a street has no pavement (T16, T45).

Usage: python3 -I pipeline/no_pavements.py data-raw public/data    sets "np" on streets in roads.json, in place
data-raw holds osm_ways.json and kerbs.json of extract_layout.py. build_city.py calls fix() if it is there. Run lay_bys.py after it: they take "np" along.

Without it every ordinary street gets a pavement on both sides, a lane between wooden houses too. OpenStreetMap says for each side whether there is one
(sidewalk=no, left, right; sidewalk:left=no), or that the pavement is a path of its own. Where the map says nothing, the city's survey answers: between a kerb
and a garden wall, fence or hedge (plot-edges.json) less than TIGHT behind it nobody can walk. That is decided for a whole side of a street, for drives and gates
leave gaps, but where the far edge of a pavement is measured it stays. A lane of NARROW needs no wall for that. Nor does anybody
walk between a street and a busway beside it where the map says nothing, or on the island in the middle of a roundabout. Of the length that the
survey alone would call bare and that has a tag, the tag says so too for 93 in 100, or 85 if pavements that are paths of their own count against it.
Between the two carriageways of a street there is grass, tracks, trees or a barrier, and no pavement, unless the map says that there is one (between()).
"np" is a list of pairs: dm along the street, as it is drawn, and which sides have no pavement from there on: 1 the left, 2 the right, 3 both, 0 neither.
A lane (LANE) without any has no kerb either, nor has a road built like a highway: 7. src/features/street-index.js reads it.
"""
import collections, itertools, json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from shapely import STRtree, polygonize, union_all
from shapely.geometry import LineString

import pack, seen_streets
from cycle_paths import Lines, line_of
from street_access import ONLY_BUSES
from street_setts import NOT_DRIVEN, heading, nearest_way
from street_widths import EDGE, Kerbs

PAVED = {"primary", "secondary", "tertiary", "residential", "unclassified"}  # KERBED in street-index.js
LEFT, RIGHT, BARE = 1, 2, 4
LANE = 5.5       # m: in a wider street the asphalt ends at a kerb, with or without a pavement
LANES = {"residential", "unclassified"}
LIKE_HIGHWAY = {"Dag Hammarskjöldsleden"}  # as in src/core/road-width.js: gravel beside the asphalt
NARROW = 4.0     # m: along a lane for both directions that is no wider, the map has none on more than 90 of 100 m of side that it says anything about
STEP = 2.0       # m between the places looked at
TIGHT = 0.8      # m from the kerb to a wall, fence or hedge: no pavement
ON = 0.4         # m: a hedge may be measured this much before the kerb
WALK = 1.1, 4.0  # m from the kerb: the far edge of a pavement, if it is measured
OWN = 5.0        # m from the kerb to a pavement that the map has as a path of its own
BEYOND = 3.0     # m from where the kerb is drawn: as far as it is looked for
BUSES = 5.0      # m between the asphalt of a street and that of a busway beside it: nobody walks there
ALONGSIDE = 0.9  # cosine of the angle between the two
RING = 0.97      # how round a ring of streets is, 1 a circle and 0.79 a square: from here on a roundabout,
LOOP = 0.83      # ... and from here on if one may drive round it in one direction only
AROUND = 250.0   # m: a longer ring is no roundabout
ACROSS = 25.0    # m from the middle of one carriageway to that of the other direction: they are one street
SEEN_PAVED = 35.0  # m round each of these places [x, z] the ground between the carriageways is paved in the aerial photo of 2025, mostly at junctions (or there is no photo: in Mölndal):
PAVED_BETWEEN = [  # the slabs stay as they are
    (-3685, 759), (-3752, 783), (-3820, 809), (-3629, 2770), (-3007, 3450), (-3296, 585), (-2926, 1302), (-3104, 1777), (-3155, 1724), (-2901, 1376), (-2769, 345), (-2672, 80),
    (-2739, 105), (-2674, 60), (-2636, -261), (-2590, 1272), (-2322, 2245), (-2424, 2243), (-2388, 2626), (-2491, 2688), (-2244, 3315), (-2230, 3082), (-2175, 3017),
    (-2199, 2531), (-1926, 862), (-1907, 10), (-1814, -182), (-1863, -129), (-1669, 875), (-1893, 3071), (-1280, 2941), (-1396, -117), (-1117, 1492), (-918, 721), (-1106, 1808),
    (520, 2567), (359, 2499), (-25, 1998), (-671, 1633), (-359, 944), (-230, 1072), (-670, 473), (-539, 274), (-741, 405), (-11, -273), (761, 834), (766, 844), (787, 1067),
    (747, 1092), (629, 942), (628, 946), (131, 789), (161, 946), (91, 967), (20, 988), (1487, 1094), (1417, 1109), (1580, 1089), (1130, 771), (1065, 316), (990, 325),
    (820, 451), (876, 406), (2272, 1879), (2272, 1965), (2290, 1887), (2355, 1856), (2415, 1811), (2240, 2039), (1984, 2577), (1803, 2251), (1711, 1948), (1519, 1733),
    (997, 2346), (995, 2367), (1030, 2415), (1121, 2317), (1133, 2226), (1165, 2255), (1230, 2944), (1923, 2602), (1998, 2593), (2089, 2582), (2267, 2497), (2180, 3006),
    (2640, 2486), (2935, 721), (2969, 728), (1773, 2180), (1791, 2203), (5, -222), (-2916, -289), (-2611, -322), (-2598, -280), (-2676, -1059), (-310, -2203), (-1234, -1849), (-1063, -2498), (-1925, -1516),
    (-1295, -857), (-1336, -765), (-1386, -670), (-1337, -733), (-1410, -453), (-1429, -511), (-1236, -574), (-1125, -1049), (-1291, -1462), (-412, -1004), (-256, -294),
    (-34, -409), (320, -484), (277, -544), (521, -645), (504, -713), (131, -2210), (220, -2274), (450, -2413), (1259, -2187), (1285, -2254), (1322, -2315), (1410, -1132),
    (839, -1115), (881, -1056), (919, -995), (1257, -449), (1322, -508), (2163, -885), (2244, -883), (2400, -399), (2485, -1870), (1944, -2214), (2003, -2169), (2145, -2308),
    (2383, -2523), (2322, -2446), (2416, -2457), (2228, -2459), (2173, -2292), (2523, -1898), (3572, -1203), (3409, -626), (-4176, -602), (-2901, -2552), (-4350, -1724),
    (-4315, -2829), (-4330, -2842), (777, -2689), (877, -2666), (949, -2624), (1175, -2708), (1363, -2586), (1997, 5049), (1901, 5031), (3003, 4680), (3000, 4520), (3010, 4592),
    (2779, 5044), (2960, 4736), (2996, 4803), (3015, 4767), (3035, 4731), (401, -3026), (377, -3092), (-1481, -3003), (-1466, -2925), (-4206, 5057), (-4083, 5027),
]
SHORT = 10.0     # m: a shorter stretch is a gap in the map, not in the pavement


def plots(data):
    """The walls, fences and hedges, once plot_edges.py has run."""
    path = data / "plot-edges.json"
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}


def without(tags):
    """The sides of a way that have no pavement, seen along the way."""
    both, whole = tags.get("sidewalk:both"), tags.get("sidewalk")
    sides = LEFT if tags.get("junction") in ("roundabout", "circular") else 0  # the island, also where a street cuts through it: they are drawn as one drives
    for name, bit, other in (("left", LEFT, "right"), ("right", RIGHT, "left")):
        said = tags.get(f"sidewalk:{name}") or both or whole
        if said in ("no", "none") or said == other:
            sides |= bit
    return sides


def silent(tags):
    """The sides of a way that the map says nothing about."""
    both = tags.get("sidewalk:both") or tags.get("sidewalk")
    return 0 if both else sum(bit for name, bit in (("left", LEFT), ("right", RIGHT)) if not tags.get(f"sidewalk:{name}"))


def beside(lines, line, at, side, reach):
    """How far off the nearest of these lines is, on this side (1 the left, -1 the right) of a street, at metres along it. None: further than reach."""
    p, (ux, uy) = line.interpolate(at), heading(line, at)
    return lines.beside((p.x, p.y, -uy, ux), side, reach)


class Survey:
    """What the city has measured beside its streets."""

    def __init__(self, kerbs, walls):
        self.kerbs = Kerbs(kerbs)
        self.paths = Lines([line_of(g) for code, _, g in kerbs if not str(code).startswith(EDGE)])
        self.walls = Lines([line_of(g[1:] if kind in ("wall", "blocks") else g, 0.1)  # these two begin with their height
                            for d in walls.values() for kind, rows in d.items() if kind not in ("area", "look") for g in rows])

    def tight(self, line, side, half, places, narrow):
        """Those of these places (m along a street) where there is no pavement on this side (1 the left, -1 the right): none, unless the garden begins at the kerb
        at a fifth of them, and at most of those that have a wall, fence or hedge at all, or the lane is narrow."""
        near = far = 0
        walks = [False] * len(places)
        for k, at in enumerate(places):
            p, (ux, uy) = line.interpolate(at), heading(line, at)
            mark = p.x, p.y, -uy, ux
            kerb = self.kerbs.beside(mark, side, half + BEYOND)
            if kerb is None:
                continue
            past = -ON if self.kerbs.sure.beside(mark, side, half + BEYOND) == kerb else 0.1  # a kerb without a code is among the paths too: look past it
            ahead = lambda lines, off: lines.beside((p.x - uy * side * (kerb + off), p.y + ux * side * (kerb + off), -uy, ux), side, WALK[1] - off)
            wall, path = ahead(self.walls, -ON), ahead(self.paths, past)
            near += wall is not None and wall < TIGHT + ON
            far += wall is not None and wall >= TIGHT + ON
            walks[k] = path is not None and path + past >= WALK[0] and not (wall is not None and wall < TIGHT + ON)
        open_ = near < 3 or near < len(places) * 0.2 or near < 3 * far
        if open_ and not narrow or sum(walks) > len(places) * 0.3:
            return []
        return [at for walk, run in itertools.groupby(zip(walks, places), lambda q: q[0]) for run in [[at for _, at in run]]
                if not walk or len(run) * STEP < SHORT for at in run]


def steady(sides, step):
    """[[value, first place, places]]; what is shorter than SHORT goes with what comes before it, or after it at the start."""
    out, at = [], 0
    for value, places in ((v, len(list(g))) for v, g in itertools.groupby(sides)):
        if out and (value == out[-1][0] or places * step < SHORT):
            out[-1][2] += places
        elif len(out) == 1 and out[0][2] * step < SHORT:
            out[0] = [value, 0, at + places]
        else:
            out.append([value, at, places])
        at += places
    return out


def said_before(np, metres):
    """The sides that "np" has at this distance along the street."""
    return next((np[i + 1] & (LEFT | RIGHT) for i in range(len(np) - 2, -1, -2) if np[i] <= metres * 10), 0)


class Busways:
    """Those of busways.py with a width of their own; the others share the trams' tracks, are as wide as any service road, or nobody knows where they end."""

    def __init__(self, segs):
        own = [s for s in segs if s["t"] == "road" and s["c"] == "service" and s.get("no") == ONLY_BUSES and s.get("w")]
        self.lines, self.halves = [line_of(s["p"], 0.1) for s in own], [s["w"] / 20 for s in own]
        self.tree = STRtree(self.lines)

    def beside(self, line, at, side, half):
        """Does one run along this side (1 the left, -1 the right) of a street, at metres along it?"""
        p, (ux, uy) = line.interpolate(at), heading(line, at)
        far = half + BUSES + max(self.halves, default=0)
        ray = LineString([(p.x, p.y), (p.x - uy * side * far, p.y + ux * side * far)])
        for i in self.tree.query(ray, predicate="intersects"):
            other = self.lines[i]
            q = other.intersection(ray).centroid
            vx, vy = heading(other, other.project(q))
            if q.distance(p) - half - self.halves[i] < BUSES and abs(ux * vx + uy * vy) > ALONGSIDE:
                return True
        return False


def islands(streets):
    """Which side of a street lies towards the island of a roundabout or a turning loop: {its place in the list: LEFT or RIGHT}."""
    lines, sides = [line_of(s["p"], 0.1) for s in streets], {}
    tree = STRtree(lines)
    for ring in polygonize([union_all(lines)]).geoms:
        round_ = 4 * math.pi * ring.area / ring.length ** 2
        if round_ < LOOP or ring.length > AROUND:
            continue
        edge = ring.exterior.buffer(0.3)
        on = [i for i in tree.query(edge, "intersects") if lines[i].intersection(edge).length > lines[i].length / 2]
        if round_ < RING and not all(streets[i].get("ow") for i in on):
            continue
        for i in on:
            line, m = lines[i], ring.centroid
            p, (ux, uy) = line.interpolate(line.length / 2), heading(line, line.length / 2)
            sides[i] = LEFT if ux * (m.y - p.y) - uy * (m.x - p.x) > 0 else RIGHT
    return sides


def between(segs, ways):
    """Marks the side of a carriageway that lies towards the one of the other direction: the left, as one drives on the right. Its kerb stays, also where the other side has no pavement either. ways: those one drives on."""
    streets = [s for s in segs if s["t"] == "road" and s["c"] in PAVED and s.get("ow") == 1 and s.get("n") and not s.get("tu") and not s.get("br")]
    lines = [line_of(s["p"], 0.1) for s in streets]
    tree = STRtree(lines)
    shapes = [line_of(w["g"]) for w in ways]
    mapped = STRtree(shapes)

    def other_way(s, line, at):
        p, (ux, uy) = line.interpolate(at), heading(line, at)
        if any(math.hypot(p.x - x, p.y + z) < SEEN_PAVED for x, z in PAVED_BETWEEN):
            return False
        ray = LineString([(p.x, p.y), (p.x - uy * ACROSS, p.y + ux * ACROSS)])
        for i in tree.query(ray, predicate="intersects"):
            if streets[i] is s or streets[i]["n"] != s["n"]:
                continue
            vx, vy = heading(lines[i], lines[i].project(lines[i].intersection(ray).centroid))
            if ux * vx + uy * vy < -ALONGSIDE:
                return True
        return False

    def walked(line, at):
        """The map says that there is a pavement on the left."""
        k = nearest_way(line, at / line.length, shapes, mapped)
        if k is None:
            return False
        (ux, uy), (vx, vy) = heading(line, at), heading(shapes[k], shapes[k].project(line.interpolate(at)))
        left, tags = "left" if ux * vx + uy * vy > 0 else "right", ways[k]["t"]
        return (tags.get(f"sidewalk:{left}") or tags.get("sidewalk:both") or tags.get("sidewalk")) in ("yes", "both", left)

    for s, line in zip(streets, lines):
        n = max(1, round(line.length / STEP))
        step, old = line.length / n, s.get("np", [])
        runs = steady([other_way(s, line, at) and not walked(line, at) for at in [(i + 0.5) * step for i in range(n)]], step)
        if not any(on for on, _, _ in runs):
            continue
        marks = []
        for on, first, _ in runs:
            at = round(first * step * 10)
            near = min(old[::2], key=lambda m: abs(m - at), default=at)
            marks.append((near if abs(near - at) < SHORT * 10 else at, on))  # no stub of a pavement between two stretches without one
        np = []
        for at in sorted({m for m, _ in marks} | set(old[::2])):
            bits = next((old[i + 1] for i in range(len(old) - 2, -1, -2) if old[i] <= at), 0)
            bits |= LEFT if [on for m, on in marks if m <= at][-1] else 0
            if not np or np[-1] != bits:
                np += [at, bits]
        s["np"] = np


def fix(segs, ways, kerbs, walls):
    """kerbs: kerbs.json. walls: plot-edges.json. Marks the streets. Returns the metres of street side without a pavement by class, and those of lanes without a kerb."""
    own = Lines([line_of(w["g"]) for w in ways if w["t"].get("footway") == "sidewalk"])  # pavements that the map has as paths of their own
    ways = [w for w in ways if w["t"]["highway"] not in NOT_DRIVEN]
    shapes = [line_of(w["g"]) for w in ways]
    tree, none, survey = STRtree(shapes), collections.Counter(), Survey(kerbs, walls)
    busways = Busways(segs)
    streets = [s for s in segs if s["t"] == "road" and s["c"] in PAVED and not s.get("tu")]
    island = islands(streets)
    for number, s in enumerate(streets):
        line = line_of(s["p"], 0.1)
        n = max(1, round(line.length / STEP))
        sides, old, asks = [], s.pop("np", []), {LEFT: [], RIGHT: []}  # asks: the places where the map says nothing
        for i in range(n):
            share = (i + 0.5) / n
            k = nearest_way(line, share, shapes, tree)
            if k is None:
                sides.append(said_before(old, line.length * share) | island.get(number, 0))  # beyond the edge of these ways: as beyond_edge_streets.py has it
                continue
            bits, open_ = without(ways[k]["t"]), silent(ways[k]["t"])
            if bits in (LEFT, RIGHT) or open_ in (LEFT, RIGHT):
                at = line.interpolate(line.length * share)
                (ux, uz), (vx, vz) = heading(line, line.length * share), heading(shapes[k], shapes[k].project(at))
                if ux * vx + uz * vz < 0:  # drawn the other way round
                    bits, open_ = (b ^ (LEFT | RIGHT) if b in (LEFT, RIGHT) else b for b in (bits, open_))
            bits |= island.get(number, 0)  # whatever the map says: "separate" for both sides of a roundabout means the outer one
            open_ &= ~bits
            for bit, places in asks.items():
                side, half = 1 if bit == LEFT else -1, s.get("w", 65) / 20
                if not open_ & bit:
                    continue
                if busways.beside(line, line.length * share, side, half):
                    bits |= bit
                    none["beside a busway"] += line.length / n
                elif not beside(own, line, line.length * share, side, half + OWN):
                    places.append(i)
            sides.append(bits)
        narrow = s["c"] in LANES and not s.get("ow") and s.get("w", 99) / 10 <= NARROW
        for bit, places in asks.items():
            step = line.length / n
            for at in survey.tight(line, 1 if bit == LEFT else -1, s.get("w", 65) / 20, [(i + 0.5) * step for i in places], narrow) if places else ():
                none["by the survey"] += step
                sides[int(at / step)] |= bit
        lane, stretches = s["c"] in LANES and 0 < s.get("w", 99) / 10 <= LANE or s.get("n") in LIKE_HIGHWAY, []
        for bits, first, places in steady(sides, line.length / n):
            if bits:
                metres = line.length * places / n
                none[s["c"]] += metres * (2 if bits == LEFT | RIGHT else 1)
                if bits == LEFT | RIGHT and lane:
                    bits |= BARE
                    none["lanes"] += metres
            stretches += [round(line.length * 10 * first / n), bits]
        if any(stretches[1::2]):
            s["np"] = stretches
    between(segs, ways)
    seen_streets.pavements(segs)
    return none


if __name__ == "__main__":
    raw, data = map(pathlib.Path, sys.argv[1:])
    path = data / "roads.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    ways, kerbs = (json.loads((raw / f"{name}.json").read_text(encoding="utf-8")) for name in ("osm_ways", "kerbs"))
    none = fix(layer["segments"], ways, kerbs, plots(data))
    pack.write_layer(path, layer)
    lanes, survey, buses = (none.pop(k, 0) for k in ("lanes", "by the survey", "beside a busway"))
    print(f"{sum(none.values()) / 1000:.1f} km of street side without a pavement:", ", ".join(f"{c} {m / 1000:.1f}" for c, m in none.most_common()), f"; {lanes / 1000:.1f} km of lanes without a kerb. {survey / 1000:.1f} km of side by the survey alone, {buses / 1000:.1f} km beside a busway")
