"""The trees beyond the edge of the map where they really stand: public/data/far-trees.bin (T02).

Usage: python3 -I pipeline/far_trees.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs what crowns.py needs)
Run after build_outskirts.py. build_trees.py and crowns.py do the same for the city itself and for the strips of beyond_edge.py.

Sources: the survey of Göteborgs Stad (Baskarta, CC0) for where they stand and which are conifers. It ends with the municipality: Mölndal and
Partille are not in it, nor are most trees in gardens. The canopy height maps of canopy.py (CC BY 4.0) for those, one under the top of each
crown that belongs to no surveyed tree, and for how tall all of them are.
Trees on the ground that outskirts.bin calls a wood are left out: outskirts.js fills those up itself.

Output: gzip of u32le count, then four arrays of varints: x and z in half metres, as zigzag steps from the tree before, south to north in bands of
BAND m; the height in m (0: too low to be seen from space); 0 for a surveyed tree with leaves, 1 for a surveyed conifer, 2 for one only seen from space.
"""
import gzip, json, pathlib, sys

import numpy as np
import shapely
from scipy import ndimage
from scipy.spatial import cKDTree

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import beyond_edge, canopy, crowns
from build_city import CLIP
from measure_heights import M_LAT, M_LON, ORIGIN, Remote

WEST, NORTH, SIZE = -6600, 5160, 13000  # m: a square round the ground of outskirts.bin
BAND = 60                               # m
LEAST = 3                               # m, the lowest crown that counts: gardens are full of small trees, and nobody has surveyed those
CROWN = 2                               # m round a trunk, where its height is looked for
STRIPS = ("east", "southwest")          # of beyond_edge.py: beyond_edge_green.py plants these
WOOD, WATER = 1, 4                      # as in KINDS of build_outskirts.py
WALL = 1                                # m round a house: a crown seen there is the house, or hangs over it
VERGE = 7                               # m: a top over a street, this near to a surveyed tree, is the edge of its crown, as in crowns.py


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
    """Of outskirts.bin: its header, the kinds of ground, and the outlines of the houses, m, y north up."""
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
    return head, kind, shapely.polygons(corners)


def houses(out, boxes):
    """Those boxes, and the real houses beyond the edge."""
    listed = [b["r"][0] for f in ("buildings", "far-houses") for b in json.loads((out / f"{f}.json").read_text())["buildings"]]
    return shapely.STRtree([*boxes, *(shapely.make_valid(shapely.Polygon(np.reshape(r, (-1, 2)) / 10)) for r in listed if len(r) > 6)])


def main(raw="data-raw", out="public/data"):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    tree, needle = crowns.surveyed(raw)
    head, kind, boxes = ground(out / "outskirts.bin")
    at = lambda p: kind[((-p[:, 1] - head["z0"]) // head["pixel"]).astype(int).clip(0, head["height"] - 1), ((p[:, 0] - head["x0"]) // head["pixel"]).astype(int).clip(0, head["width"] - 1)]
    planted = shapely.union_all([CLIP, *(shapely.box(*beyond_edge.STRIPS[s][0]) for s in STRIPS)]).buffer(1.5, join_style="mitre")  # what is rounded over its edge
    field = shapely.box(head["x0"], -head["z0"] - head["height"] * head["pixel"], head["x0"] + head["width"] * head["pixel"], -head["z0"])
    wanted = lambda p: shapely.contains_xy(field, p) & ~shapely.contains_xy(planted, p) & (at(p) & 7 != WOOD)
    walls = houses(out, boxes)
    built = lambda p, room: np.isin(np.arange(len(p)), walls.query(shapely.points(p), "dwithin", room)[0])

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
    x, z = np.rint(tree[:, 0] * 2).astype(int), np.rint(-tree[:, 1] * 2).astype(int)
    order = np.lexsort((x, z // (BAND * 2)))
    x, z, high, sort = x[order], z[order], high[order], sort[order]
    packed = gzip.compress(len(x).to_bytes(4, "little") + varints(zigzag(x)) + varints(zigzag(z)) + varints(high.tolist()) + varints(sort.tolist()), 9, mtime=0)
    (out / "far-trees.bin").write_bytes(packed)
    print(f"{len(x)} trees, {(sort == 1).sum()} conifers, {(high == 0).sum()} not seen from space, middle height {np.median(high[high > 0]):.0f} m; {len(packed) / 1e3:.0f} kB")


if __name__ == "__main__":
    main(*sys.argv[1:])
