"""Say which streets for cars are laid with granite setts (T16).

Usage: python3 -I pipeline/street_setts.py data-raw public/data   sets "s": 2 on them in roads.json, in place
data-raw holds osm_ways.json of extract_layout.py. build_city.py calls fix() if it is there.

OpenStreetMap says surface=sett or cobblestone. Overture calls that paving_stones, like the concrete pavers of new housing, so it is of no use here.
A street that changes from one to the other is cut there. src/core/street-stone.js decides how they are laid.
"""
import collections, itertools, json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from cycle_paths import line_of

NOT_DRIVEN = {"footway", "path", "steps", "cycleway", "pedestrian", "bridleway", "track"}  # as in street-stone.js
SETTS = {"sett", "cobblestone", "unhewn_cobblestone"}
NEAR, SHORT = 5.0, 15.0  # m; street_middles.py moves streets by a few metres
ALONG = 0.9              # cosine of the angle up to which a way beside a street is the street itself


def runs(stone, step):
    """[[has setts, number of places]] along a street; what is shorter than SHORT goes with what comes before it."""
    out = []
    for a, places in ((a, len(list(g))) for a, g in itertools.groupby(stone)):
        if out and (a == out[-1][0] or places * step < SHORT):
            out[-1][1] += places
        elif out and len(out) == 1 and out[0][1] * step < SHORT:
            out[0] = [a, out[0][1] + places]
        else:
            out.append([a, places])
    return out


def heading(line, at):
    a, b = (line.interpolate(max(0, min(line.length, at + d))) for d in (-1, 1))
    length = a.distance(b) or 1
    return (b.x - a.x) / length, (b.y - a.y) / length


def beside(line, share, shapes, tree):
    """The nearest way that goes the same way as the street at this place, or None."""
    at = line.length * share
    p, (ux, uz) = line.interpolate(at), heading(line, at)
    for k in sorted(tree.query(p, predicate="dwithin", distance=NEAR), key=lambda k: shapes[k].distance(p)):
        vx, vz = heading(shapes[k], shapes[k].project(p))
        if abs(ux * vx + uz * vz) > ALONG:
            return k


def fix(segs, ways):
    """Marks the streets, and cuts those that change on the way: the other parts go to the end of the list. Returns the metres of setts by name."""
    from shapely import STRtree
    from shapely.ops import substring
    ways = [w for w in ways if w["t"]["highway"] not in NOT_DRIVEN]
    shapes = [line_of(w["g"]) for w in ways]
    tree, laid, more = STRtree(shapes), collections.Counter(), []
    for s in segs:
        if s["t"] != "road" or s["c"] in NOT_DRIVEN or s.get("tu"):
            continue
        s.pop("s", None)
        line = line_of(s["p"], 0.1)
        n = max(3, round(line.length))
        stone = [way is not None and ways[way]["t"].get("surface") in SETTS for way in (beside(line, (i + 0.5) / n, shapes, tree) for i in range(n))]
        if not any(stone):
            continue
        if s.get("br") or s.get("e") or line.length < 2 * SHORT:  # in one piece
            parts = [[sum(stone) > n / 2, n]]
        else:
            parts = runs(stone, line.length / n)
        whole, done = dict(s), 0
        for i, (a, places) in enumerate(parts):
            piece = s if i == 0 else dict(whole)
            if len(parts) > 1:
                cut = substring(line, done / n, (done + places) / n, normalized=True)
                piece["p"] = [round(v * 10) for xy in cut.coords for v in xy]
            if a:
                piece["s"] = 2
                laid[s.get("n") or f"({s['c']})"] += line.length * places / n
            if i:
                more.append(piece)
            done += places
    segs += more
    return laid


if __name__ == "__main__":
    raw, data = map(pathlib.Path, sys.argv[1:])
    path = data / "roads.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    laid = fix(layer["segments"], json.loads((raw / "osm_ways.json").read_text(encoding="utf-8")))
    pack.write_layer(path, layer)
    print(f"{sum(laid.values()) / 1000:.1f} km of setts:", ", ".join(f"{name} {m:.0f}" for name, m in laid.most_common()))
