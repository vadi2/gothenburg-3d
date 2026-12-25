"""Say which streets for cars are laid with granite setts (T16).

Usage: python3 -I pipeline/street_setts.py data-raw public/data   sets "s": 2 on them in roads.json, in place
data-raw holds osm_ways.json of extract_layout.py. build_city.py calls fix() if it is there.

OpenStreetMap says surface=sett or cobblestone. Overture calls that paving_stones, like the concrete pavers of new housing, so it is of no use here.
A street has setts if most of it lies on ways that have them. src/core/street-stone.js decides how they are laid.
"""
import collections, json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from cycle_paths import line_of, marks

NOT_DRIVEN = {"footway", "path", "steps", "cycleway", "pedestrian", "bridleway", "track"}  # as in street-stone.js
SETTS = {"sett", "cobblestone", "unhewn_cobblestone"}
NEAR = 0.6  # m


def fix(segs, ways):
    """Returns the metres of setts by name of the street."""
    from shapely import STRtree
    from shapely.geometry import Point
    ways = [w for w in ways if w["t"]["highway"] not in NOT_DRIVEN]
    shapes = [line_of(w["g"]) for w in ways]
    tree, laid = STRtree(shapes), collections.Counter()
    for s in segs:
        if s["t"] != "road" or s["c"] in NOT_DRIVEN or s.get("tu"):
            continue
        s.pop("s", None)
        line = line_of(s["p"], 0.1)
        at = [Point(x, y) for x, y, *_ in marks(line)]
        on = [any(ways[i]["t"].get("surface") in SETTS for i in tree.query(p, predicate="dwithin", distance=NEAR)) for p in at]
        if sum(on) > len(at) / 2:
            s["s"] = 2
            laid[s.get("n") or f"({s['c']})"] += line.length
    return laid


if __name__ == "__main__":
    raw, data = map(pathlib.Path, sys.argv[1:])
    path = data / "roads.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    laid = fix(layer["segments"], json.loads((raw / "osm_ways.json").read_text(encoding="utf-8")))
    pack.write_layer(path, layer)
    print(f"{sum(laid.values()) / 1000:.1f} km of setts:", ", ".join(f"{name} {m:.0f}" for name, m in laid.most_common()))
