"""Streets that are narrower than drawn on a part of their length, and there lie over the cycle path beside them (T49).

street_widths.py gives a street one width, the one along most of its length. Where it is narrower for a while, at a tram stop or a crossing, it covers the path beside it, and no step to the side helps.
Here such a street is cut where that begins and ends, and kerbs_by_paths.py measures the part between like a street of its own. streets_off_paths.py and build_city.py call fix().
"""
import copy, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import kerbs_by_paths, seen_streets
from cycle_paths import Lines, line_of, marks
from shapely.geometry import Point
from street_widths import KNOWN, REACH, USUAL, beyond

NARROWER = 0.8  # m: by less than this a street may be drawn too wide
GAIN = 0.4      # m: a part that would become narrower by less than this is not cut out
SHORT = 18.0    # m: no shorter part, narrow or not
NEAR = 4.0      # m: a cut goes to a point of the street that is so near


def lasting(there, least):
    """The same without gaps, and then without places, that last for fewer than so many."""
    for what in (False, True):
        i = 0
        while i < len(there):
            j = i
            while j < len(there) and there[j] == there[i]:
                j += 1
            if there[i] is what and j - i < least and (what or i > 0 and j < len(there)):
                there[i:j] = [not what] * (j - i)
            i = j
    return there


def narrow(segs, kerbs):
    """{index of a street: [(from, to, m along it)]} where it has less room beside the path than it is wide."""
    kerbs = Lines([line_of(g) for code, _, g in kerbs if str(code) in kerbs_by_paths.EDGES])
    streets = Lines([line_of(s["p"], 0.1) for s in segs if s["t"] == "road" and s["c"] in USUAL and not s.get("tu")])
    path, out, stay = kerbs_by_paths.path_edges(segs), {}, seen_streets.by_eye(segs)

    def edge(mark, side, begins):
        d, o = kerbs.beside(mark, side, REACH), beyond(streets, mark, side)
        if d is not None and (o is not None and o <= d or d <= kerbs_by_paths.NEAREST and (begins is None or abs(d - begins) > kerbs_by_paths.TOUCHING)):
            d = None
        return min((v for v in (d, begins) if v is not None), default=None)

    for k, s in enumerate(segs):
        if s["t"] != "road" or s["c"] not in USUAL or kerbs_by_paths.above(s) or s.get("sc") == "link" or s.get("n") in KNOWN or id(s) in stay or "bs" in s:  # what "bs" says is counted along the street too
            continue
        line = line_of(s["p"], 0.1)
        if line.length < SHORT or kerbs_by_paths.ring(s, line):
            continue
        half, there, at = s.get("w", USUAL[s["c"]] * 10) / 20, [], marks(line)
        for m in at:
            paths = path(m, 1), path(m, -1)
            edges = [edge(m, side, begins) for side, begins in zip((1, -1), paths)]
            there.append(any(p is not None and half - p > kerbs_by_paths.OVER for p in paths) and None not in edges and 2 * half - sum(edges) >= NARROWER)
        step = line.length / len(at)
        there = lasting(there, SHORT / step)
        parts = []
        for i, v in enumerate(there):
            if v and (i == 0 or not there[i - 1]):
                parts.append([i * step, 0])
            if v:
                parts[-1][1] = (i + 1) * step
        if parts:
            out[k] = [(a if a >= SHORT else 0, b if line.length - b >= SHORT else line.length) for a, b in parts]
    return out


def cut(s, d):
    """Shortens a street to d, m along it. Returns the rest, which begins at the same point."""
    line, flat = line_of(s["p"], 0.1), s["p"]
    along = [line.project(Point(x / 10, y / 10)) for x, y in zip(flat[2:-2:2], flat[3:-2:2])]
    near = [j for j, a in enumerate(along) if abs(a - d) < NEAR]
    if near:
        n = 2 * min(near, key=lambda j: abs(along[j] - d)) + 2
        new, rest = flat[n:n + 2], flat[n + 2:]
    else:
        p, n = line.interpolate(d), 2 * sum(a < d for a in along) + 2
        new, rest = [round(p.x * 10), round(p.y * 10)], flat[n:]
    other = {**s, "p": new + rest}
    s["p"] = flat[:n] + new
    if "np" in s:  # from where on, dm along the street, which side has no pavement: no_pavements.py
        length = round(line_of(s["p"], 0.1).length * 10)
        rows = list(zip(s["np"][::2], s["np"][1::2]))
        s["np"] = [v for a, side in rows if a < length for v in (a, side)]
        other["np"] = [0, s["np"][-1]] + [v for a, side in rows if a >= length for v in (a - length, side)]
        if len(other["np"]) > 2 and other["np"][2] == 0:
            del other["np"][:2]
    if "e" in s:  # its ends: 1 the first, 2 the last
        s["e"], other["e"] = s["e"] & 1, other["e"] & 2
    return other


def cut_out(segs, parts):
    """Cuts the streets. Returns {id() of a narrow part: (index of its street before, its from and to)}."""
    out = {}
    for k in sorted(parts, reverse=True):  # from the last on: the indices before it stay
        s, length = segs[k], line_of(segs[k]["p"], 0.1).length
        made = [s]
        for a, b in reversed(parts[k]):
            if b < length:
                made.insert(1, cut(s, b))
            if a > 0:
                made.insert(1, cut(s, a))
            out[id(made[1] if a > 0 else s)] = k, (a, b)
        segs[k:k + 1] = made
    return out


def fix(segs, kerbs, solid=()):
    """Cuts the streets and moves the edges of the narrow parts. Returns {index of a part: its new edges}, and the function of street_middles.move()."""
    trial = copy.deepcopy(segs)  # first to see which parts get another width: only those are cut out
    made, parts = cut_out(trial, narrow(segs, kerbs)), {}
    for k, edges in kerbs_by_paths.fix(trial, kerbs, solid, made)[0].items():
        street, part = made[id(trial[k])]
        if segs[street].get("w", USUAL[segs[street]["c"]] * 10) / 10 - sum(edges) >= GAIN:
            parts.setdefault(street, []).append(part)
    return kerbs_by_paths.fix(segs, kerbs, solid, cut_out(segs, {k: sorted(v) for k, v in parts.items()}))
