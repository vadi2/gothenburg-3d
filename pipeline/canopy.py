"""How tall the trees are, and where trees stand that nobody has mapped (T46). crowns.py calls this as its last step.

Source: High Resolution Canopy Height Maps, version 2, by Meta and the World Resources Institute, CC BY 4.0, no account needed
(registry.opendata.aws/dataforgood-fb-forestsv2): the height of what grows, one value every 0.6 m here, worked out by a
program from satellite pictures. It lies 3 m north of the city's surveyed trees and 1 m west of them, which is taken out here. It doesn't
see trees below about 4 m, bushes, or rose arches: a tree it doesn't see is a small one.

canopy.json {"rows": [{"h": "0057..."}]}: a letter for each square of SQUARE m, north to south and west to east, see LETTERS: the
height that a tenth of the square exceeds. 0 where nothing is seen, or no tree stands in the square or beside it.
trees.seen in trees.json: the tops of crowns outside woods that belong to no mapped or surveyed tree.
"""
import pathlib

import numpy as np
import tifffile
from scipy import ndimage
from scipy.spatial import cKDTree

SITE = "https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/chm"
TILES = ("1200320203", "1200320212", "1200320221", "1200320230")
EARTH = 6378137                 # m, of the map projection
EAST, SOUTH = 1, -3             # m from where the map has a tree to where the city has it
SQUARE = 10                     # m
WEST, NORTH, ACROSS = -4200, -3000, 884  # canopy.json: m east and south of its first square, and squares in a row. trees.js has the first two as well
LETTERS = [0, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22, 25]  # m, letters 0 to 9, then a, b, ...
LEAST = 5                       # m, the lowest crown that gets a tree of its own
CROWN = 0.3                     # radius of a crown as a share of the tree's height, about that of a lime
APART = 0.33                    # of the height: nearer than this two tops are one tree


def heights(raw, west, north, size, origin, m_lon, m_lat, remote, name="heights"):
    """Canopy heights in m, one a metre, north up. name: of the file that keeps them."""
    folder = raw / "canopy"
    folder.mkdir(parents=True, exist_ok=True)
    kept = folder / f"{name}.npy"
    if kept.exists():
        return np.load(kept)
    at = np.arange(size) + 0.5
    x = np.radians(origin[0] + (west + at - EAST) / m_lon) * EARTH
    y = np.log(np.tan(np.pi / 4 + np.radians(origin[1] + (north - at - SOUTH) / m_lat) / 2)) * EARTH
    out, found = np.zeros((size, size), np.uint8), np.zeros((size, size), bool)
    for tile in TILES:
        with tifffile.TiffFile(remote(f"{SITE}/{tile}.tif")) as tif:
            page = tif.pages[0]
            scale, tie = page.tags["ModelPixelScaleTag"].value, page.tags["ModelTiepointTag"].value
            c, r = ((x - tie[3]) / scale[0]).astype(int), ((tie[4] - y) / scale[1]).astype(int)
            here, down = np.flatnonzero((x >= tie[3]) & (c < page.shape[1])), np.flatnonzero((y <= tie[4]) & (r < page.shape[0]))
            if not len(here) or not len(down):
                continue
            h, w = page.tilelength, page.tilewidth
            for j in range(r[down].min() // h, r[down].max() // h + 1):
                for i in range(c[here].min() // w, c[here].max() // w + 1):
                    k = j * -(-page.shape[1] // w) + i
                    page.parent.filehandle.seek(page.dataoffsets[k])
                    data = page.decode(page.parent.filehandle.read(page.databytecounts[k]), k)[0] if page.databytecounts[k] else None
                    a, b = down[r[down] // h == j], here[c[here] // w == i]
                    if data is not None and len(a) and len(b):
                        out[np.ix_(a, b)] = np.squeeze(data)[np.ix_(r[a] - j * h, c[b] - i * w)]
                    found[np.ix_(a, b)] = True
    if not found.all():
        raise SystemExit(f"no canopy heights for {(~found).mean():.1%} of the map")
    np.save(kept, out)
    return out


def tops(tall, known, forbidden, west, north, least=LEAST):
    """Where crowns have their top that belong to none of the known trees: m east and north. forbidden: a mask on the same grid."""
    square = lambda p: ((north - p[:, 1]).astype(int).clip(0, len(tall) - 1), (p[:, 0] - west).astype(int).clip(0, len(tall) - 1))
    smooth = ndimage.gaussian_filter(tall.astype(np.float32), 1)
    r, c = np.nonzero((smooth == ndimage.maximum_filter(smooth, 5)) & (smooth >= least) & ~forbidden)
    spot, h = np.c_[west + c + 0.5, north - r - 0.5], smooth[r, c]
    order = np.argsort(-h, kind="stable")
    spot, h = spot[order], h[order]
    dist, i = cKDTree(known).query(spot, k=6)
    free = (dist > np.clip(ndimage.maximum_filter(tall, 5)[square(known)] * CROWN, 2.5, 6)[i]).all(1)
    spot, h = spot[free], h[free]
    tree, stays = cKDTree(spot), np.ones(len(spot), bool)
    for k in range(len(spot)):  # the tallest first
        if stays[k]:
            near = np.array(tree.query_ball_point(spot[k], max(3.5, h[k] * APART)))
            stays[near[near > k]] = False
    return spot[stays]


def squares(tall, trees, woods, west, north):
    """The rows of canopy.json. trees: m, all that stand by themselves; woods: a mask, there every square counts."""
    n = len(tall) // SQUARE
    high = np.percentile(tall.reshape(n, SQUARE, n, SQUARE).transpose(0, 2, 1, 3).reshape(n, n, -1), 90, axis=2)
    near = np.zeros((n, n), bool)
    near[((north - trees[:, 1]) // SQUARE).astype(int).clip(0, n - 1), ((trees[:, 0] - west) // SQUARE).astype(int).clip(0, n - 1)] = True
    wanted = ndimage.binary_dilation(near) | woods.reshape(n, SQUARE, n, SQUARE).any((1, 3))
    steps = np.abs(high[..., None] - np.array(LETTERS)).argmin(-1) * (wanted & (high >= LETTERS[1] - 1))
    return [{"h": "".join("0123456789abcdefghij"[v] for v in row)} for row in steps]


def framed(rows, west):
    """Rows that begin at west, filled up to the frame of canopy.json."""
    return [{"h": ("0" * ((west - WEST) // SQUARE) + r["h"]).ljust(ACROSS, "0")} for r in rows]
