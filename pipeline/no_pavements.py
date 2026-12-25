"""Say where a street has no pavement (T16).

Usage: python3 -I pipeline/no_pavements.py data-raw public/data    sets "np" on streets in roads.json, in place
data-raw holds osm_ways.json of extract_layout.py. build_city.py calls fix() if it is there.

Without it every ordinary street gets a pavement on both sides, a lane between wooden houses too. OpenStreetMap says for each side whether there is one
(sidewalk=no, left, right; sidewalk:left=no). Only a clear "no" counts: where the map says nothing, or has the pavement as a path of its own, all stays.
"np" is a list of pairs: dm along the street, as it is drawn, and which sides have no pavement from there on: 1 the left, 2 the right, 3 both, 0 neither.
A lane (LANE) without any has no kerb either: 7. src/features/street-index.js reads it.
"""
import collections, itertools, json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from cycle_paths import line_of
from street_setts import NOT_DRIVEN, heading, nearest_way

PAVED = {"primary", "secondary", "tertiary", "residential", "unclassified"}  # KERBED in street-index.js
LEFT, RIGHT, BARE = 1, 2, 4
LANE = 5.5       # m: in a wider street the asphalt ends at a kerb, with or without a pavement
LANES = {"residential", "unclassified"}
STEP = 2.0       # m between the places looked at
SHORT = 10.0     # m: a shorter stretch is a gap in the map, not in the pavement


def without(tags):
    """The sides of a way that have no pavement, seen along the way."""
    both, whole = tags.get("sidewalk:both"), tags.get("sidewalk")
    sides = 0
    for name, bit, other in (("left", LEFT, "right"), ("right", RIGHT, "left")):
        said = tags.get(f"sidewalk:{name}") or both or whole
        if said in ("no", "none") or said == other:
            sides |= bit
    return sides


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


def fix(segs, ways):
    """Marks the streets. Returns the metres of street side without a pavement by class, and those of lanes without a kerb."""
    from shapely import STRtree
    ways = [w for w in ways if w["t"]["highway"] not in NOT_DRIVEN]
    shapes = [line_of(w["g"]) for w in ways]
    tree, none = STRtree(shapes), collections.Counter()
    for s in segs:
        if s["t"] != "road" or s["c"] not in PAVED or s.get("tu"):
            continue
        line = line_of(s["p"], 0.1)
        n = max(1, round(line.length / STEP))
        sides, old = [], s.pop("np", [])
        for i in range(n):
            share = (i + 0.5) / n
            k = nearest_way(line, share, shapes, tree)
            if k is None:
                sides.append(said_before(old, line.length * share))  # beyond the edge of these ways: as beyond_edge_streets.py has it
                continue
            bits = without(ways[k]["t"])
            if bits in (LEFT, RIGHT):
                at = line.interpolate(line.length * share)
                (ux, uz), (vx, vz) = heading(line, line.length * share), heading(shapes[k], shapes[k].project(at))
                if ux * vx + uz * vz < 0:  # drawn the other way round
                    bits ^= LEFT | RIGHT
            sides.append(bits)
        lane, stretches = s["c"] in LANES and 0 < s.get("w", 99) / 10 <= LANE, []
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
    return none


if __name__ == "__main__":
    raw, data = map(pathlib.Path, sys.argv[1:])
    path = data / "roads.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    none = fix(layer["segments"], json.loads((raw / "osm_ways.json").read_text(encoding="utf-8")))
    pack.write_layer(path, layer)
    lanes = none.pop("lanes", 0)
    print(f"{sum(none.values()) / 1000:.1f} km of street side without a pavement:", ", ".join(f"{c} {m / 1000:.1f}" for c, m in none.most_common()), f"; {lanes / 1000:.1f} km of lanes without a kerb")
