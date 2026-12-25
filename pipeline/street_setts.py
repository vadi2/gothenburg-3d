"""Say which streets for cars are laid with granite setts or concrete pavers (T16).

Usage: python3 -I pipeline/street_setts.py data-raw public/data   sets "s" on them in roads.json, in place: 2 setts,
                                                            4 grey pavers, 5 red-brown ones, 6 sandy ones
data-raw holds osm_ways.json of extract_layout.py. build_city.py calls fix() if it is there.

OpenStreetMap says surface=sett or cobblestone, and paving_stones for the concrete pavers of new housing. Overture calls both paving_stones, so it
is of no use here. The colour of the pavers comes from the city's aerial photo of 2025, looked at street by street: BY_EYE has those that are not grey.
A street that changes from one to the other is cut there. src/core/street-stone.js decides how they are laid.
"""
import collections, itertools, json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from cycle_paths import line_of

NOT_DRIVEN = {"footway", "path", "steps", "cycleway", "pedestrian", "bridleway", "track"}  # as in street-stone.js
STONE = {"sett": 2, "cobblestone": 2, "unhewn_cobblestone": 2, "paving_stones": 4}
# Name: (kind, [x, z, x, z] in metres where it is true), whatever the map says of the surface.
BY_EYE = {
    "Kastmyntsgatan": (5, [-3380, 3902, -3300, 4070]),  # the map has asphalt; the photo shows pavers from wall to wall
    "Gamla Tuvevägen": (6, [-1260, -1843, -1080, -1500]),  # asphalt north of the new houses
    "Kunskapsgatan": (2, [-2000, 201, -1930, 470]),  # pavers on the map; photos show small setts under worn asphalt, docs/reference/stigbergstorget.md
}
NEAR, SHORT = 6.0, 15.0  # m; street_middles.py moves streets by a few metres
ALONG = 0.9              # cosine of the angle up to which a way beside a street is the street itself


def runs(stone, step):
    """[[kind of stone or 0, number of places]] along a street; what is shorter than SHORT goes with what comes before it."""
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


def nearest_way(line, share, shapes, tree):
    """The nearest way that goes the same way as the street at this place, or None."""
    at = line.length * share
    p, (ux, uz) = line.interpolate(at), heading(line, at)
    for k in sorted(tree.query(p, predicate="dwithin", distance=NEAR), key=lambda k: shapes[k].distance(p)):
        vx, vz = heading(shapes[k], shapes[k].project(p))
        if abs(ux * vx + uz * vz) > ALONG:
            return k


def stone_at(s, line, share, ways, shapes, tree):
    """The kind of stone of street s at this place, 0 for asphalt, None where the ways don't have the street."""
    kind, box = BY_EYE.get(s.get("n"), (0, ()))
    if kind:
        p = line.interpolate(line.length * share)
        if box[0] < p.x < box[2] and box[1] < -p.y < box[3]:
            return kind
    way = nearest_way(line, share, shapes, tree)
    return None if way is None else STONE.get(ways[way]["t"].get("surface"), 0)


def fix(segs, ways):
    """Marks the streets, and cuts those that change on the way: the other parts go to the end of the list. Returns the metres by kind and name."""
    from shapely import STRtree
    from shapely.ops import substring
    ways = [w for w in ways if w["t"]["highway"] not in NOT_DRIVEN]
    shapes = [line_of(w["g"]) for w in ways]
    tree, laid, more = STRtree(shapes), collections.Counter(), []
    for s in segs:
        if s["t"] != "road" or s["c"] in NOT_DRIVEN or s.get("tu"):
            continue
        line = line_of(s["p"], 0.1)
        n = max(3, round(line.length))
        stone = [stone_at(s, line, (i + 0.5) / n, ways, shapes, tree) for i in range(n)]
        if all(a is None for a in stone):
            continue  # beyond the edge of the ways, where beyond_edge_streets.py has said it, or too far from all of them
        s.pop("s", None)
        stone = [a or 0 for a in stone]
        if not any(stone):
            continue
        if s.get("br") or (s.get("e") and s["c"] == "service") or line.length < 2 * SHORT:  # in one piece
            kind, most = collections.Counter(stone).most_common(1)[0]
            parts = [[kind if most > n / 2 else 0, n]]
        else:
            parts = runs(stone, line.length / n)
        whole, done = dict(s), 0
        for i, (a, places) in enumerate(parts):
            piece = s if i == 0 else dict(whole)
            if len(parts) > 1:
                cut = substring(line, done / n, (done + places) / n, normalized=True)
                piece["p"] = [round(v * 10) for xy in cut.coords for v in xy]
                piece.pop("e", None)  # its loose ends, 1 and 2: only the first and the last piece have them
                if loose := whole.get("e", 0) & ((i == 0) | (i == len(parts) - 1) << 1):
                    piece["e"] = loose
            if a:
                piece["s"] = a
                laid[a, s.get("n") or f"({s['c']})"] += line.length * places / n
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
    for kind, what in (2, "setts"), (4, "grey pavers"), (5, "red-brown pavers"), (6, "sandy pavers"):
        of = [(name, m) for (k, name), m in laid.most_common() if k == kind]
        print(f"{sum(m for _, m in of) / 1000:.1f} km of {what}:", ", ".join(f"{name} {m:.0f}" for name, m in of))
