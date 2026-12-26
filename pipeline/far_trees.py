"""The trees beyond the edge of the map where they really stand: public/data/far-trees.bin (T02).

Usage: python3 -I pipeline/far_trees.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs what crowns.py needs)
Run after build_outskirts.py, far_gardens.py, far_hedges.py, far_cemeteries.py and far_parks.py. build_trees.py and crowns.py do the same for the city itself and for the strips of beyond_edge.py.

Sources: the survey of Göteborgs Stad (Baskarta, CC0) for where they stand and which are conifers. It ends with the municipality: Mölndal and
Partille are not in it, nor are most trees in gardens. The canopy height maps of canopy.py (CC BY 4.0) for those, one under the top of each
crown that belongs to no surveyed tree, and for how tall all of them are.
Trees on the ground that outskirts.bin calls a wood are left out: outskirts.js fills those up itself.
The game draws streets, paths and hedges out there up to 3 m from where they are, and houses as boxes. A tree in one of them is put beside it, or left out.

Output: gzip of u32le count, then four arrays of varints: x and z in half metres, as zigzag steps from the tree before, south to north in bands of
BAND m; the height in m (0: too low to be seen from space); 0 for a surveyed tree with leaves, 1 for a surveyed conifer, 2 for one only seen from space.
"""
import gzip, json, pathlib, re, sys

import numpy as np
import shapely
from scipy import ndimage
from scipy.spatial import cKDTree

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import beyond_edge, canopy, crowns, far_layers
from build_city import CLIP
from measure_heights import M_LAT, M_LON, ORIGIN, Remote

WEST, NORTH, SIZE = -6600, 5160, 13000  # m: a square round the ground of outskirts.bin
BAND = 60                               # m
LEAST = 3                               # m, the lowest crown that counts: gardens are full of small trees, and nobody has surveyed those
CROWN = 2                               # m round a trunk, where its height is looked for
STRIPS = ("east", "southwest")          # of beyond_edge.py: beyond_edge_green.py plants these
WOOD, WATER = 1, 4                      # as in KINDS of build_outskirts.py
WALL = 1                                # m round a house: a crown seen there is the house, or hangs over it
ALWAYS = (0, 1, 11, 12)                 # of STREETS in build_outskirts.py: motorways, trunk roads, hedges and beds, which are drawn everywhere
VERGE = 7                               # m: a top over a street, this near to a surveyed tree, is the edge of its crown, as in crowns.py
KERB, TRUNK = 0.9, 1.3                  # m that a trunk stands clear of streets and of walls: 0.1 m more than outskirts.js asks for, as places are rounded
EDGE = 0.6                              # m that it stands clear of a street of roads.json: 0.1 m more than trees.js asks for
PLOTS = {"hedge": 0.9, "wall": 0.5, "blocks": 0.5, "fence": 0.4, "steel": 0.4, "railing": 0.4}  # m that it stands clear of the middle of those of plot-edges.json
SHORE = 1.5                             # m that a trunk stands clear of water: 0.1 m more than trees.js asks for
ASIDE = 3                               # m that a tree may be moved


def varints(values):
    out = bytearray()
    for v in values:
        while v > 127:
            out.append(v & 127 | 128)
            v >>= 7
        out.append(v)
    return bytes(out)


def zigzag(values):
    return [v << 1 if v >= 0 else -v * 2 - 1 for v in np.diff(values, prepend=0).tolist()]


def ground(path):
    """Of outskirts.bin: its header, the kinds of ground, the outlines of the houses, and those of streets, paths and hedges with KERB, m, y north up."""
    raw = gzip.decompress(path.read_bytes())
    at = raw.index(b"\n") + 1
    head = json.loads(raw[:at])
    at += head["cols"] * head["rows"] * 2
    kind = np.frombuffer(raw, np.uint8, head["width"] * head["height"], at).reshape(head["height"], head["width"])
    n, unit = head["houses"], head["unit"]
    xl, xh, zl, zh, long, short, turn = np.frombuffer(raw, np.uint8, 7 * n, at + kind.size).reshape(7, n).astype(int)
    x, z = head["x0"] + (xl + xh * 256) * unit, head["z0"] + (np.cumsum(zl + zh * 256) & 65535) * unit
    a = turn / 256 * np.pi
    along, across = np.c_[np.cos(a), np.sin(a)] * (long * unit / 2)[:, None], np.c_[-np.sin(a), np.cos(a)] * (short * unit / 2)[:, None]
    corners = np.c_[x, -z][:, None] + np.stack([along + across, along - across, -along - across, across - along], 1)
    m, s = head["points"], head["streets"]
    at += kind.size + 9 * n
    sort, count = np.frombuffer(raw, np.uint8, 2 * s, at).reshape(2, s) & np.array([[15], [255]], np.uint8)
    low = np.frombuffer(raw, np.uint8, 4 * m, at + 2 * s).reshape(4, m).astype(int)
    step = low[[0, 2]] + low[[1, 3]] * 256
    way = np.cumsum(step >> 1 ^ -(step & 1), 1) & 65535
    lines = np.split(np.c_[head["x0"] + way[0] * unit, -(head["z0"] + way[1] * unit)], np.cumsum(count.astype(int))[:-1])
    real = real_strips()
    lines = [(shapely.LineString(p) if k in ALWAYS else shapely.LineString(p).difference(real)).buffer(head["widths"][k] / 2 + KERB) for p, k in zip(lines, sort) if len(p) > 1]
    return head, kind, shapely.polygons(corners), lines


def of_game(name, pattern):
    """What the first group of a pattern is in a file of src/core."""
    return re.search(pattern, (pathlib.Path(__file__).resolve().parents[1] / "src/core" / name).read_text(), re.S)[1]


def real_strips():
    """The strips where the game draws the streets of roads.json, not those of outskirts.bin."""
    listed = of_game("beyond-edge.js", r"STREETS = (\[.*?\]);").replace("E6", of_game("beyond-edge.js", r"E6 = (\[.*?\]);"))
    return shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in [*json.loads(listed), [-4180, 2785, -3970, 3034]]])  # the last: see REAL_STREETS in outskirts.js


def real_streets(out):
    """All streets of roads.json beyond the map, with EDGE."""
    ways = [s for s in json.loads((out / "roads.json").read_text())["segments"] if s["t"] == "road" and not s.get("tu") and len(s["p"]) > 3]
    lines = np.array([shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10) for s in ways])
    usual = {k: float(w) for k, w in re.findall(r"(\w+): ([\d.]+)", of_game("road-width.js", r"ROAD_WIDTH = {(.*?)}"))}
    wide = np.array([s["w"] / 10 if s.get("w") else usual.get(s["c"], 4) for s in ways])
    beyond = ~shapely.covers(CLIP, lines)
    return list(shapely.buffer(lines[beyond], (wide / 2 + EDGE)[beyond]))


def plot_edges(out):
    """The hedges, walls and fences between the gardens beyond the map."""
    rows = [(row[len(row) % 2:], room) for place in json.loads((out / "plot-edges.json").read_text()).values() for name, room in PLOTS.items() for row in place.get(name, [])]  # a wall begins with its height
    lines = np.array([shapely.LineString(np.reshape(row, (-1, 2)) / 10) for row, _ in rows])
    beyond = ~shapely.covers(CLIP, lines)
    grown = re.findall(r"^  (\[\[.*\]\]),$", (pathlib.Path(__file__).resolve().parents[1] / "src/yards/far-hedges.js").read_text(), re.M)  # made up by far_gardens.py
    return [*shapely.buffer(lines[beyond], np.array([room for _, room in rows])[beyond]), *(shapely.LineString(np.array(json.loads(l)) * (1, -1)).buffer(PLOTS["hedge"]) for l in grown), *surveyed_hedges(out)]


def surveyed_hedges(out):
    """Those of far_hedges.py."""
    layer = json.loads((out / "far-hedges.json").read_text())
    return [shapely.LineString(np.cumsum(np.reshape(h, (-1, 2)), 0) * layer["unit"] * (1, -1)).buffer(PLOTS["hedge"]) for h in layer["hedges"]]


def cemeteries(out):
    """Those whose surveyed trees far_cemeteries.py lists itself: up to 6 m outside them."""
    return [shapely.Polygon(np.reshape(r, (-1, 2)) / 10).buffer(6) for place in json.loads((out / "far-cemeteries.json").read_text())["places"] for r in place["land"]]


def parks(out):
    """The ponds and lakes of far_parks.py, with SHORE, and its golf course, which has trees of its own."""
    layer, area = json.loads((out / "far-parks.json").read_text()), lambda rings: shapely.make_valid(shapely.Polygon(*(lambda first, *holes: (first, holes))(*(np.reshape(r, (-1, 2)) / 10 for r in rings))))
    return [*(area(rings).buffer(SHORE) for _, *rings in layer["water"]), *(area(rings).buffer(1) for rings in layer["land"])]


def houses(out, boxes):
    """The real houses, and the boxes where there is none: the others are not drawn."""
    listed = [b["r"][0] for f in ("buildings", "far-houses") for b in json.loads((out / f"{f}.json").read_text())["buildings"]]
    real = [shapely.make_valid(shapely.Polygon(np.reshape(r, (-1, 2)) / 10)) for r in listed if len(r) > 6]
    return [*real, *np.delete(boxes, np.unique(shapely.STRtree(boxes).query(real, predicate="intersects")[1]))]


def aside(p, walls, lines, wanted):
    """Each place, or the nearest one beside it that is clear of walls and streets, on ground that is wanted; and whether there is one."""
    walls, lines = shapely.STRtree(walls), shapely.STRtree(lines)
    p, left = np.rint(p * 2) / 2, np.arange(len(p))
    turns = np.arange(8) * np.pi / 4
    for dx, dy in [(0, 0)] + [(r * np.cos(a), r * np.sin(a)) for r in range(1, ASIDE + 1) for a in turns]:
        q = np.rint((p[left] + (dx, dy)) * 2) / 2
        at = shapely.points(q)
        shut = ~wanted(q)
        shut[walls.query(at, "dwithin", TRUNK)[0]] = shut[lines.query(at, "intersects")[0]] = True
        p[left[~shut]] = q[~shut]
        left = left[shut]
    good = np.ones(len(p), bool)
    good[left] = False
    return p, good


def main(raw="data-raw", out="public/data"):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    far_layers.main(out)
    tree, needle = crowns.surveyed(raw)
    head, kind, boxes, lines = ground(out / "outskirts.bin")
    at = lambda p: kind[((-p[:, 1] - head["z0"]) // head["pixel"]).astype(int).clip(0, head["height"] - 1), ((p[:, 0] - head["x0"]) // head["pixel"]).astype(int).clip(0, head["width"] - 1)]
    planted = shapely.union_all([CLIP, *(shapely.box(*beyond_edge.STRIPS[s][0]) for s in STRIPS)]).buffer(1.5, join_style="mitre").union(shapely.union_all(cemeteries(out) + parks(out)))  # what is rounded over its edge
    field = shapely.box(head["x0"], -head["z0"] - head["height"] * head["pixel"], head["x0"] + head["width"] * head["pixel"], -head["z0"])
    wanted = lambda p: shapely.contains_xy(field, p) & ~shapely.contains_xy(planted, p) & (at(p) & 7 != WOOD)
    walls = houses(out, boxes)
    known = shapely.STRtree(walls)
    built = lambda p, room: np.isin(np.arange(len(p)), known.query(shapely.points(p), "dwithin", room)[0])

    tall = canopy.heights(raw, WEST, NORTH, SIZE, ORIGIN, M_LON, M_LAT, Remote, "heights-around")
    here = shapely.contains_xy(field, tree)
    tops = canopy.tops(tall, tree[here], np.zeros(tall.shape, bool), WEST, NORTH, LEAST)
    tops = tops[wanted(tops) & (at(tops) & 7 != WATER)]
    tops = tops[~built(tops, WALL) & ((at(tops) & 24 == 0) | (cKDTree(tree).query(tops)[0] > VERGE))]
    keep = here & wanted(tree)
    tree, sort = tree[keep], needle[keep].astype(int)
    print(f"{len(tree)} surveyed trees, {len(tops)} more seen from space")
    tree, sort = np.r_[tree, tops], np.r_[sort, np.full(len(tops), 2)]
    high = ndimage.maximum_filter(tall, 2 * CROWN + 1)[(NORTH - tree[:, 1]).astype(int), (tree[:, 0] - WEST).astype(int)]
    spot, good = aside(tree, walls, lines + real_streets(out) + plot_edges(out), wanted)
    good[good] = np.isin(np.arange(good.sum()), np.unique(spot[good], axis=0, return_index=True)[1])  # some 470 are listed twice
    print(f"{(np.hypot(*(spot - tree).T) > 0.5)[good].sum()} put beside a street, wall or hedge, {(~good).sum()} left out")
    tree, sort, high = spot[good], sort[good], high[good]
    x, z = np.rint(tree[:, 0] * 2).astype(int), np.rint(-tree[:, 1] * 2).astype(int)
    order = np.lexsort((x, z // (BAND * 2)))
    x, z, high, sort = x[order], z[order], high[order], sort[order]
    packed = gzip.compress(len(x).to_bytes(4, "little") + varints(zigzag(x)) + varints(zigzag(z)) + varints(high.tolist()) + varints(sort.tolist()), 9, mtime=0)
    (out / "far-trees.bin").write_bytes(packed)
    print(f"{len(x)} trees, {(sort == 1).sum()} conifers, {(high == 0).sum()} not seen from space, middle height {np.median(high[high > 0]):.0f} m; {len(packed) / 1e3:.0f} kB")


if __name__ == "__main__":
    main(*sys.argv[1:])
