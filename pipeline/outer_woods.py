"""Woods beyond the edge of the map that no map has, and where the woods there are pine and spruce and where oak and birch, for the ground map of public/data/outskirts.bin (T46).

Usage: python3 -I pipeline/outer_woods.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
Run after build_outskirts.py, which starts that file anew. Running it again changes nothing. Sources, both as in crowns.py: canopy heights from space (Meta and
World Resources Institute, CC BY 4.0) and the city's photo of 2025 (CC0); some 110 squares of it more than that script needs are fetched into RAW_DIR.
It ends at the border of Mölndal and Partille: what lies beyond stays not known.

1. Where those heights show trees and the photo, which is the younger, has the look of crowns, the ground becomes wood: the surer the one is, the less the other has to be.
2. The map only says "wood". Bits 6-7 of its pixels now say how much of the wood around is green on that photo of early spring: see MIX.
"""
import gzip, json, pathlib, sys, time
from concurrent.futures import ProcessPoolExecutor

import numpy as np
import shapely
import shapely.affinity
from PIL import Image
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import beyond_edge, beyond_edge_green, canopy, crowns, pack
from build_city import CLIP
from measure_heights import M_LAT, M_LON, ORIGIN, Remote

AREA = -7000, -7000, 7000, 6000     # m, west, south, east, north: whole km round all of the ground map
WOOD, WATER, ROAD = 1, 4, 24         # the first two: their places in KINDS of build_outskirts.py; the bits of a road
SIDE = 14000                        # m, of the square of canopy heights that begins in the north-west of AREA
TALL, LEAST_TALL, SURE = 5, 0.2, 0.95  # m; the least share of the ground around, 24 m wide, under crowns that high; and the least sum of that share and the chance that the photo shows crowns
# Woods read off the photo by eye, because their trees were too low when the heights were measured: x, z of the outline in m, z south.
SEEN = [
    [(-4644, -573), (-4607, -586), (-4570, -591), (-4549, -567), (-4545, -545), (-4570, -542), (-4572, -509), (-4594, -488), (-4597, -467), (-4624, -470),
     (-4628, -436), (-4657, -428), (-4678, -436), (-4681, -473), (-4672, -515), (-4663, -552)],  # between the towers in Länsmansgården's south
    [(-716, -4677), (-709, -4668), (-698, -4654), (-681, -4645), (-656, -4650), (-647, -4657), (-626, -4666), (-620, -4688), (-606, -4688), (-606, -4600), (-716, -4600)],  # south and east of the hall in Hökälla
    [(-789, -4650), (-754, -4656), (-753, -4632), (-747, -4612), (-744, -4583), (-745, -4562), (-772, -4565), (-780, -4568), (-834, -4568), (-834, -4596), (-807, -4600), (-807, -4624), (-789, -4624)],  # round the long block there
    [(2896, -2808), (2940, -2834), (2987, -2843), (3029, -2865), (3092, -2849), (3142, -2824), (3174, -2770), (3209, -2688), (3187, -2650), (3130, -2616), (3066, -2609), (3041, -2625), (2978, -2631),
     (2940, -2657), (2921, -2695), (2902, -2751)],  # the hill round (3040, -2740): oaks round bare rock
    [(-4162, 1234), (-4108, 1234), (-4092, 1272), (-4076, 1306), (-4054, 1350), (-4042, 1384), (-4160, 1386)],  # west of the motorway to the bridge
    # North of the lane at (-4060, 2850), on both sides of two beds of reeds and between them.
    [(-4140, 2775), (-3975, 2775), (-3975, 2808), (-4050, 2810), (-4140, 2806)],
    [(-4140, 2806), (-4092, 2806), (-4091, 2838), (-4075, 2841), (-4074, 2812), (-4056, 2812), (-4054, 2852), (-4030, 2866), (-4044, 2872), (-4060, 2864), (-4095, 2848), (-4140, 2848)],
    [(-4030, 2812), (-3975, 2808), (-3975, 2875), (-4010, 2880), (-4018, 2866), (-4022, 2840)],
    [(-4065, 2335), (-3973, 2335), (-3973, 2410), (-3996, 2408), (-4006, 2411), (-4026, 2411), (-4026, 2455), (-4058, 2485), (-4066, 2485)],  # round the north end of the allotments there
    # These two were read off the photo of 2021, as that of 2025 ends north of them.
    [(425, 4130), (456, 4130), (470, 4150), (487, 4200), (497, 4235), (450, 4235), (444, 4190), (430, 4150)],  # a ravine in the woods of Toltorp
    [(1670, 4130), (1820, 4130), (1822, 4160), (1800, 4195), (1770, 4225), (1735, 4225), (1690, 4190)],  # a wet thicket south of the path
]
VERGE = 3                           # m from the edge of a street, a path or a house
LEAST = 0.3                         # ha: smaller groups of trees are no wood
PATCH = 4                           # pixels: of all in such a square, 32 m wide, the bits are the same
MIX = [0.2, 0.5]                    # share of evergreens: up to the first the bits are 1, up to the second 2, then 3. 0: not known, no wood, or trees.js has the real trees


def photographed(raw):
    """Where the photo shows something, a square per crowns.FINE m: beyond the border it is white or black."""
    side, (west, south, east, north) = 1000 // crowns.FINE, AREA
    whole = np.zeros(((north - south) // crowns.FINE, (east - west) // crowns.FINE), bool)
    for path in crowns.photo(raw, [(i, j) for j in range(south // 1000, north // 1000) for i in range(west // 1000, east // 1000)]):
        i, j = (int(v) for v in path.stem.split("_")[1:])
        light = np.asarray(Image.open(path).convert("L").resize((side, side), Image.Resampling.BOX))
        r, c = (north // 1000 - 1 - j) * side, (i - west // 1000) * side
        whole[r:r + side, c:c + side] = (light > 2) & (light < 253)
    return whole


def crowned(raw, share):
    """The chance that the photo shows crowns, per pixel of 8 m of all of AREA: learnt from where the heights say that all is tall and where nothing is. 0 without a photo."""
    (west, south, east, north), k = AREA, 1000 // (2 * crowns.CELL)
    F = np.zeros(((north - south) // 1000 * k, (east - west) // 1000 * k, 8), np.float32)
    paths = crowns.photo(raw, [(i, j) for j in range(south // 1000, north // 1000) for i in range(west // 1000, east // 1000)])
    with ProcessPoolExecutor(3) as pool:
        for path, f in zip(paths, pool.map(crowns.look, paths)):
            i, j = (int(v) for v in path.stem.split("_")[1:])
            r, c = (north // 1000 - 1 - j) * k, (i - west // 1000) * k
            F[r:r + k, c:c + k] = f.reshape(k, 2, k, 2, -1).mean((1, 3))
    seen = F[..., 3] > 0.02
    seen &= F[..., 3] < 0.98  # beyond the border it is black or white
    crown, bare = (share > 0.95) & seen, (share == 0) & seen
    return np.where(seen, crowns.learn(F, crown.ravel(), bare.ravel()), 0)


def beside(whole, head, at):
    """Which of these places are on or beside the streets, paths, hedges, beds and houses of the file, but for bridges: as in build_outskirts.py, no trees there. A planted roof looks like crowns."""
    n, points, houses, unit = head["streets"], head["points"], head["houses"], head["unit"]
    house, street = np.split(np.frombuffer(whole, np.uint8)[-(9 * houses + 2 * n + 4 * points):], [9 * houses])
    x, x_high, z, z_high, wide, deep, angle = house.reshape(9, houses)[:7].astype(int)
    z = np.cumsum(z | z_high << 8) & 65535  # differences
    kind, count, steps = street[:n], street[n:2 * n], street[2 * n:].reshape(2, 2, points).astype(int)
    steps = steps[:, 0] | steps[:, 1] << 8
    xy = np.cumsum(steps >> 1 ^ -(steps & 1), 1).T * unit * (1, -1) + (head["x0"], -head["z0"])
    lines = np.split(xy, np.cumsum(count.astype(int))[:-1])
    strips = [shapely.LineString(l).buffer(head["widths"][k & 15] / 2 + VERGE) for k, l in zip(kind, lines) if not k & 16 and len(l) > 1]
    for east, south, w, d, a in zip(head["x0"] + (x | x_high << 8) * unit, head["z0"] + z * unit, wide * unit / 2 + VERGE, deep * unit / 2 + VERGE, angle * 180 / 256):
        strips.append(shapely.affinity.translate(shapely.affinity.rotate(shapely.box(-w, -d, w, d), a), east, -south))
    return np.isin(np.arange(len(at)), shapely.STRtree(strips).query(shapely.points(at), "intersects")[0])


def main(raw="data-raw", out="public/data"):
    raw, path, t0 = pathlib.Path(raw), pathlib.Path(out) / "outskirts.bin", time.time()
    whole = bytearray(gzip.decompress(path.read_bytes()))
    first = whole.index(b"\n") + 1
    head = json.loads(whole[:first])
    first += 2 * head["cols"] * head["rows"]
    W, H, step, x0, y1 = head["width"], head["height"], int(head["pixel"]), int(head["x0"]), -int(head["z0"])
    ground = np.frombuffer(whole, np.uint8, W * H, first).reshape(H, W) & 63

    x, y = np.meshgrid(x0 + (np.arange(W) + 0.5) * step, y1 - (np.arange(H) + 0.5) * step)
    real = np.any([(x > a) & (x < c) & (y > b) & (y < d) for a, b, c, d in (CLIP.bounds, *(beyond_edge.STRIPS[name][0] for name in beyond_edge_green.STRIPS))], 0)
    tall = canopy.heights(raw, AREA[0], AREA[3], SIDE, ORIGIN, M_LON, M_LAT, Remote, "heights-outer")[:AREA[3] - AREA[1]] >= TALL
    share = tall.reshape(-1, step, SIDE // step, step).mean((1, 3), dtype=np.float32)
    down, right = (AREA[3] - y1) // step, (x0 - AREA[0]) // step
    around = lambda a: ndimage.uniform_filter(a, 3, mode="nearest")[down:down + H, right:right + W]
    kind = ground & 7
    free = (kind != WATER) & (ground & ROAD == 0) & (kind != WOOD) & ~real
    high, crown = around(share), around(crowned(raw, share))  # neither is sure alone: the heights miss young and bare trees, the photo mistakes brush and shadows for them
    trees = (high >= LEAST_TALL) & (crown > 0.5) & (high + crown >= SURE) & free
    trees = ndimage.binary_opening(trees, np.ones((3, 3)))  # a wood, not the edge of one
    trees |= free & shapely.contains_xy(shapely.MultiPolygon([[[(a, -b) for a, b in ring]] for ring in SEEN]), x, y)
    trees[trees] = ~beside(whole, head, np.c_[x[trees], y[trees]])
    parts, _ = ndimage.label(trees | (kind == WOOD))
    big = np.bincount(parts.ravel()) * step ** 2 / 1e4 >= LEAST
    big[0] = False
    found = trees & big[parts]
    ground[found] = WOOD  # a tree of its own (bit 5) is one of many now

    wood, n = (ground & 7 == WOOD) & ~real, step // crowns.FINE
    top, left = (AREA[3] - y1) // crowns.FINE, (x0 - AREA[0]) // crowns.FINE
    pixels = lambda mask: mask[top:top + H * n, left:left + W * n].reshape(H, n, W, n).mean((1, 3))  # the share of each pixel that a mask covers
    known = wood & (pixels(photographed(raw)) > 0.9)
    green = np.where(known, pixels(beyond_edge_green.evergreens(raw, [AREA])[0]), 0)

    def patches(a):  # a sum over each patch and, for less, over what lies beside it
        a = np.pad(a.astype(float), [(0, -H % PATCH), (0, -W % PATCH)])
        return ndimage.gaussian_filter(a.reshape(a.shape[0] // PATCH, PATCH, -1, PATCH).sum((1, 3)), 0.5, mode="constant")
    sort = 1 + np.digitize(patches(green) / np.maximum(patches(known), 1e-6), MIX).astype(np.uint8)
    ground[known] |= (np.kron(sort, np.ones((PATCH, PATCH), np.uint8))[:H, :W] << 6)[known]
    whole[first:first + W * H] = ground.tobytes()
    old, new = path.stat().st_size, pack.compress(bytes(whole))
    path.write_bytes(new)
    of = lambda k: green[known & (ground >> 6 == k)]
    print(f"{found.sum() * step ** 2 / 1e4:.0f} ha of wood that no map has;", f"{wood.sum() * step ** 2 / 1e6:.0f} km2 of wood, {known.sum() / wood.sum():.0%} on the photo;", ", ".join(f"{k}: {len(of(k)) / known.sum():.0%}, of which green {of(k).mean():.0%}" for k in (1, 2, 3)),
          f"; {old} -> {len(new)} bytes, {time.time() - t0:.0f} s")


if __name__ == "__main__":
    main(*sys.argv[1:])
