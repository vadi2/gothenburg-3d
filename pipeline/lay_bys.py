"""Bus bays, lay-bys and extra lanes: where the kerb of a street steps back for a while (T45).

Usage: python3 pipeline/lay_bys.py RAW_DIR [DATA_DIR]   (default: public/data; after street_widths.py; twice changes nothing)

street_widths.py gives a street one width from junction to junction. Here every kerb of the city's base map (CC0) is measured against that:
where it lies further out by an even depth, a piece of road of class "layby" swings out of the edge of the street and back, "w" wide
and with the name, the setts and the pavements ("np", "pv") of the street. It overlaps the street, so that no kerb is left between them (sideState in
src/features/street-details.js). build_city.py calls fix().
"""
import json, math, pathlib, sys

from shapely import STRtree
from shapely.geometry import LineString, Polygon

from cycle_paths import Lines, line_of, read
import pack
from no_pavements import BARE, LEFT, RIGHT
from street_widths import USUAL, Edges, kerb, rings

STEP = 2.0                  # m between two measurements
DEEP = (1.6, 4.2)           # m: narrower is a fault of the map or of the drawing, wider the mouth of a yard
SHORT = 14                  # m: a bay for two cars, or for a bus
EVEN, SHARE = 0.45, 0.75    # so much of it lies within so many metres of the usual depth: the mouth of a drive is round
GAP = 3                     # so many places without a kerb may lie in between: drives and gates
UNDER = 1.0                 # m that it reaches in under the edge of the street
SLOPE = 1.6                 # m along the street for every metre it swings out
WALL = 1.2                  # m to the next house, at least
RAMPS = {(-28975, -14284)}  # corners in dm of streets that climb to a bridge further on: Kustgatan to Taubegatan's
SHAPED = {(4073, -10915): [(4000, -10918), (4063, -10903), (4117, -10884), (4147, -10869), (4253, -10830), (4358, -10778), (4409, -10778)]}  # the first corner in dm, and the line off the aerial photo: the kerb of Engelbrektsgatan runs in one bend
OTHERS = {"service", "cycleway", "motorway", "trunk", "pedestrian", "living_street", *USUAL}


def fix(segs, kerbs, solid=(), bays=()):
    """Adds the pieces to segs, in place of those from before. Returns them."""
    segs[:] = [s for s in segs if s["c"] != "layby"]
    edges = Edges(kerbs, bays)
    streets = Lines([line_of(s["p"], 0.1) for s in segs if s["t"] == "road" and s["c"] in USUAL and not s.get("tu")])
    walls = [Polygon([(x / 10, y / 10) for x, y in zip(r[::2], r[1::2])]).buffer(0) for r in solid if len(r) >= 6]
    others = [(k, line_of(s["p"], 0.1).buffer(1.5 if s["t"] == "rail" else (s.get("w") or (80 if s.get("br") else 30)) / 20, cap_style="flat"))
              for k, s in enumerate(segs) if len(s["p"]) >= 4 and not s.get("tu") and (s["t"] == "rail" or s["c"] in OTHERS or s.get("br"))]
    near_walls, near = STRtree(walls), STRtree([g for _, g in others])
    ends = lambda s: (tuple(s["p"][:2]), tuple(s["p"][-2:]))
    ramps = RAMPS | {q for s in segs if s["t"] == "road" and s.get("br") for q in ends(s)}  # the street before a bridge climbs to it: src/bridges/plan.js
    out = []
    for k, s in enumerate(segs):
        if s["t"] != "road" or s["c"] not in USUAL or not s.get("w") or s.get("tu") or s.get("br") or s.get("no") or s.get("sc") == "link" or ramps.intersection(ends(s)):
            continue
        line, half = line_of(s["p"], 0.1), s["w"] / 20
        if line.length < SHORT + 6:
            continue
        at = [(i + 0.5) * STEP for i in range(int(line.length / STEP))]
        marks = [mark(line, m) for m in at]
        for side in (1, -1):
            found = [kerb(edges, streets, m, side) for m in marks]
            for a, b, deep in stretches([d and d - half for d in found]):
                piece = swing(line, at[a] - STEP / 2, at[b] + STEP / 2, side, half, deep)
                if piece is None:
                    continue
                room = LineString(piece).buffer((deep + UNDER) / 2, cap_style="flat")
                if any(walls[j].distance(room) < WALL for j in near_walls.query(room.buffer(WALL))):
                    continue
                beyond = room.difference(line.buffer(half + 0.2, cap_style="flat"))
                if any(others[j][0] != k and others[j][1].intersection(beyond).area > 1.5 for j in near.query(beyond)):
                    continue
                bay = {"t": "road", "c": "layby", "p": [round(v * 10) for q in piece for v in q], "w": round((deep + UNDER) * 10), **{f: s[f] for f in ("n", "s", "pv") if s.get(f)}}
                bare = without_pavement(s.get("np", []), (at[a] + at[b]) / 2) & ((LEFT if side == 1 else RIGHT) | BARE)
                if bare:
                    bay["np"] = [0, bare]
                if tuple(bay["p"][:2]) in SHAPED:
                    bay["p"] = [v for q in SHAPED[tuple(bay["p"][:2])] for v in q]
                out.append(bay)
    segs += out
    return out


def without_pavement(np, m):
    """What "np" of no_pavements.py says m metres along the street."""
    return next((np[i + 1] for i in range(len(np) - 2, -1, -2) if np[i] <= m * 10), 0)


def mark(line, m):
    """Where the line is after m metres, and to its left: x, y, nx, ny."""
    p, a, b = line.interpolate(m), line.interpolate(max(0, m - 1)), line.interpolate(min(line.length, m + 1))
    l = math.dist(a.coords[0], b.coords[0]) or 1
    return p.x, p.y, -(b.y - a.y) / l, (b.x - a.x) / l


def stretches(extra):
    """[first, last, depth in m] of every stretch that is a lay-by. extra: how much further out the kerb lies at each place, or None."""
    i, n = 0, len(extra)
    while i < n:
        if extra[i] is None or extra[i] < DEEP[0]:
            i += 1
            continue
        j = i
        for q in range(i, n):
            if extra[q] is not None and extra[q] < DEEP[0] or q - j > GAP:
                break
            if extra[q] is not None:
                j = q
        known = sorted(e for e in extra[i:j + 1] if e is not None)
        deep = known[len(known) // 2]
        if (j - i + 1) * STEP >= SHORT and DEEP[0] <= deep <= DEEP[1] and sum(abs(e - deep) <= EVEN for e in known) >= SHARE * (j - i + 1):
            yield i, j, deep
        i = j + 1


def swing(line, start, end, side, half, deep):
    """The middle of a lay-by from start to end (m along the street): out of its edge and back in."""
    slope, out, home = SLOPE * deep, half + (deep - UNDER) / 2, half - (deep + UNDER) / 2 - 0.2
    a, b = start - slope / 2, end + slope / 2
    if a < 1 or b > line.length - 1 or b - a < 2 * slope + 2:
        return None
    places = {a: home, a + slope: out, b - slope: out, b: home}
    m = 0.0
    for p, q in zip(line.coords, line.coords[1:]):  # with the bends of the street
        m += math.dist(p, q)
        if a + slope + 1.5 < m < b - slope - 1.5:
            places[m] = out
    return [(x + nx * side * off, y + ny * side * off) for m, off in sorted(places.items()) for x, y, nx, ny in [mark(line, m)]]


if __name__ == "__main__":
    folder = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "public/data")
    load = lambda name: json.loads((folder / f"{name}.json").read_text(encoding="utf-8"))
    data = load("roads")
    new = fix(data["segments"], read(pathlib.Path(sys.argv[1]))[1], rings(load("buildings")["buildings"], load("water")["water"]), load("bays")["rows"])
    print(f"{len(new)} lay-bys, {sum(line_of(s['p'], 0.1).length for s in new) / 1000:.1f} km")
    pack.write_layer(folder / "roads.json", data)
