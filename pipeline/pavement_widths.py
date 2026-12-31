"""How wide the pavements are, from the city's survey (T45).

Usage: python3 -I pipeline/pavement_widths.py data-raw public/data    sets "pv" on streets in roads.json, in place 
(build_city.py calls fix(), after no_pavements.py; lay_bys.py after it takes "pv" along)

"pv" is [left, right], dm from the edge of the asphalt to the back of the pavement, kerb included; 0: not measured, then it is as wide as everywhere.
Measured at every STEP: from the kerb line (3066) to the far edge of the footpath (3071) or cycle path (3072), or to a garden wall, fence or hedge if that comes
first. It ends before a cycle path or lane that is drawn along a good part of it: on top of that no pavement is laid, see sideState() in src/features/street-details.js. A path of its own, behind a strip of grass, has two edges and is left out: then the first line is the back of the grass and not of a pavement.
"""
import collections, json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import shapely
from shapely import STRtree
from shapely.geometry import LineString

import pack
import seen_streets
from cycle_paths import line_of
from no_pavements import BEYOND, LEFT, PAVED, RIGHT, Survey, plots, said_before
from street_setts import heading

INNER = 1500.0       # m round Gustaf Adolfs torg: there a pavement runs on to the houses, and the lines in between are of cafés and cycle paths
BESIDE = {"cycleway": 2.6, "service": 4.0}  # m wide without a width of their own, as in road-width.js; a path with a width counts too
ALONGSIDE = 0.8      # cosine of the angle between such a one and the street
GAP = 0.1            # m between it and the pavement
PART = 0.25          # of a side: along less of it such a one only comes near, at a junction for instance, and the pavement ends there
USUAL = 21           # dm: a pavement that is not measured, in street-details.js; one that a path leaves no room for reaches no further
STEP = 3.0           # m between the places looked at
LEAST, MOST = 1.0, 4.2  # m: anything else is no pavement, or not the back of one
OWN = 5.0            # m behind the first line: a second one there belongs to the same path
ENOUGH, SHARE = 4, 0.4  # places that are measured, at least, and their share of all
LITTLE = 40.0        # m: a piece no longer than this
STEADY = 0.5         # m: half of the places lie at most this far from the middle one


def fix(segs, kerbs, walls):
    """Returns the metres of street side measured, by width in half metres."""
    survey, found = Survey(kerbs, walls), {}
    drawn = [(line_of(s["p"], 0.1), s["w"] / 20 if s.get("w") else BESIDE[s["c"]] / 2) for s in segs
             if s["t"] == "road" and not s.get("tu") and not s.get("br") and (s["c"] in BESIDE or s["c"] == "path" and s.get("w"))]
    tree = STRtree([line for line, _ in drawn])
    for s in segs:
        s.pop("pv", None)
        if s["t"] != "road" or s["c"] not in PAVED or s.get("tu") or s.get("br"):
            continue
        line, half = line_of(s["p"], 0.1), s.get("w", 65) / 20
        if math.hypot(*line.centroid.coords[0]) < INNER:
            continue
        n = max(1, round(line.length / STEP))
        both = [side_width(survey, line, side, half, [at for i in range(n) for at in [(i + 0.5) * line.length / n] if not said_before(s.get("np", []), at) & bit])
                for side, bit in ((1, LEFT), (-1, RIGHT))]
        if any(both):
            s["pv"] = [round(w * 10) for w in both]
    fill(segs)
    for s in segs:
        if "pv" in s:
            line, half = line_of(s["p"], 0.1), s.get("w", 65) / 20
            s["pv"] = [w and before_path(drawn, tree, line, side, half, w, lambda at: said_before(s.get("np", []), at) & bit) for w, side, bit in zip(s["pv"], (1, -1), (LEFT, RIGHT))]
    for s in segs:
        for w in s.get("pv", ()):
            if w:
                found[round(w / 5) / 2] = found.get(round(w / 5) / 2, 0) + line_of(s["p"], 0.1).length
    seen_streets.pavements(segs, "pv")
    return found


def before_path(drawn, tree, line, side, half, w, bare):
    """dm: w, or less if a path is in the way along a good part of this side. bare(metres): has the street no pavement on this side there?"""
    reach = half + w / 10 + GAP
    near = [drawn[j] for j in tree.query(line.buffer(reach + max(BESIDE.values())))]
    n = max(1, round(line.length))
    offs, places = [], [at for i in range(n) for at in [(i + 0.5) * line.length / n] if not bare(at)] if near else []
    for at in places:
        p, (ux, uy) = line.interpolate(at), heading(line, at)
        ray = LineString([(p.x, p.y), (p.x - uy * side * (reach + 3), p.y + ux * side * (reach + 3))])
        off = min((p.distance(q) - wide for other, wide in near for q in shapely.get_parts(other.intersection(ray))
                   if p.distance(q) > half and abs(sum(a * b for a, b in zip((ux, uy), heading(other, other.project(q))))) > ALONGSIDE), default=reach)
        if off < reach:
            offs.append(off)
    if len(offs) <= len(places) * PART:
        return w
    left = int((sorted(offs)[len(offs) // 10] - half - GAP) * 10 + 0.001)
    return left if left >= LEAST * 10 else min(w, USUAL)


def fill(segs):
    """A short piece where too little is measured is like the next piece of its street."""
    at = collections.defaultdict(list)
    streets = [s for s in segs if s["t"] == "road" and s["c"] in PAVED and s.get("n") and not s.get("tu") and not s.get("br")]
    for s in streets:
        for end in (0, 1):
            at[tuple(s["p"][-2:] if end else s["p"][:2])].append((s, end))
    known = {id(s): s["pv"] for s in streets if "pv" in s}
    for s in streets:
        own = list(known.get(id(s), (0, 0)))
        if all(own) or line_of(s["p"], 0.1).length > LITTLE:
            continue
        for end in (0, 1):
            for o, other in at[tuple(s["p"][-2:] if end else s["p"][:2])]:
                if o is not s and o["n"] == s["n"] and o["c"] == s["c"] and id(o) in known:
                    pv = known[id(o)] if other != end else known[id(o)][::-1]
                    own = [a or b for a, b in zip(own, pv)]
        if any(own):
            s["pv"] = own


def side_width(survey, line, side, half, places):
    """m, 0 if it cannot be told."""
    widths = []
    for at in places:
        p, (ux, uy) = line.interpolate(at), heading(line, at)
        kerb = survey.kerbs.beside((p.x, p.y, -uy, ux), side, half + BEYOND)
        if kerb is None:
            continue
        ahead = lambda lines, off, reach: lines.beside((p.x - uy * side * (kerb + off), p.y + ux * side * (kerb + off), -uy, ux), side, reach)
        path, wall = ahead(survey.paths, 0.3, MOST + 1), ahead(survey.walls, 0.3, MOST + 1)
        if path is not None and (wall is None or path < wall - 0.3) and ahead(survey.paths, 0.3 + path + 0.3, OWN) is not None:
            continue
        ends = [d + 0.3 for d in (path, wall) if d is not None]
        if ends:
            widths.append(min(ends))
    if len(widths) < max(ENOUGH, len(places) * SHARE):
        return 0
    widths.sort()
    middle = widths[len(widths) // 2]
    steady = sum(abs(w - middle) <= STEADY for w in widths) >= len(widths) / 2
    return middle if steady and LEAST <= middle <= MOST else 0


if __name__ == "__main__":
    raw, data = map(pathlib.Path, sys.argv[1:])
    path = data / "roads.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    found = fix(layer["segments"], json.loads((raw / "kerbs.json").read_text(encoding="utf-8")), plots(data))
    pack.write_layer(path, layer)
    print(f"{sum(found.values()) / 1000:.0f} km of pavement measured:", ", ".join(f"{w} m {m / 1000:.0f}" for w, m in sorted(found.items())))
