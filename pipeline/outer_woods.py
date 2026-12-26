"""Where the woods beyond the edge of the map are pine and spruce and where oak and birch, for the ground map of public/data/outskirts.bin (T46).

Usage: python3 -I pipeline/outer_woods.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
Run after build_outskirts.py, which starts that file anew. Running it again changes nothing. Source: the city's photo of 2025, CC0, see crowns.py; some 110
squares of it more than that script needs are fetched into RAW_DIR. It ends at the border of Mölndal and Partille: what lies beyond stays not known.

The map only says "wood". Bits 6-7 of its pixels now say how much of the wood around is green on that photo of early spring: see MIX.
"""
import gzip, json, pathlib, sys, time

import numpy as np
from PIL import Image
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import beyond_edge, beyond_edge_green, crowns, pack
from build_city import CLIP

AREA = -7000, -7000, 7000, 6000     # m, west, south, east, north: whole km round all of the ground map
WOOD = 1                            # its place in KINDS of build_outskirts.py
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
    print(f"{wood.sum() * step ** 2 / 1e6:.0f} km2 of wood, {known.sum() / wood.sum():.0%} on the photo;", ", ".join(f"{k}: {len(of(k)) / known.sum():.0%}, of which green {of(k).mean():.0%}" for k in (1, 2, 3)),
          f"; {old} -> {len(new)} bytes, {time.time() - t0:.0f} s")


if __name__ == "__main__":
    main(*sys.argv[1:])
