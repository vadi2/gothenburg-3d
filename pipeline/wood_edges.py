"""Trees that no map has: at the edges of woods, in courtyards and in a grove beside a building site (T46).

Usage: python3 -I pipeline/wood_edges.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pillow, pyproj, scipy, shapely, tifffile)
Run it last of all that changes trees, landuse, buildings, roads or canopy (after small_parks.py). Running it again changes nothing.
Sources, both as in crowns.py: canopy heights from space (Meta and World Resources Institute, CC BY 4.0) and the aerial photo of 2025 (Göteborgs Stad, CC0).
The outlines of the woods end up to 10 m before their last trees, behind the houses and along the roads. One top of a crown gives one tree there, if the
photo, which is the younger, has the look of crowns at that place too. Without a photo (south of the city's border) none is added.
"""
import json, pathlib, sys

import numpy as np
import shapely
from PIL import Image, ImageDraw

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import canopy
import pack
from cemetery_walls import outline
from concurrent.futures import ProcessPoolExecutor
from scipy import ndimage
from scipy.spatial import cKDTree
from crowns import BLANK, CELL, FAR, KM, NORTH, OPEN, WEST, learn, look, photo, snapped, surveyed
from measure_heights import M_LAT, M_LON, ORIGIN, Remote

SIDE = KM * 1000                              # m
CITY = shapely.box(-3965, -4135, 3752, 2532)  # x, y of the map without its margin; beyond it beyond_edge_green.py has them
GROVE = [(992, -1164), (1004, -1161), (1022, -1172), (1027, -1180), (1020, -1194), (1016, -1200), (1004, -1204), (999, -1190), (993, -1178)]  # large trees beside a shaft of the railway tunnel, all of it one building site on the map
ROOM = 6.5                                    # m between two trees in it: the photo shows crowns that touch, not the trunks
CLEARED = BLANK | {"construction", "bare", "gravel", "railway"}
SURE = 0.7                                    # the least chance that the photo shows crowns
WALL, VERGE, RAILS = 1.5, 0.8, 4              # m from a house, from the edge of a street or path, from the middle of a track


def crowned(raw, trees, ground):
    """The chance that the photo shows crowns, for squares of CELL, learnt as in crowns.py from the trees and the open ground of the maps."""
    with ProcessPoolExecutor(3) as pool:
        tiles = list(pool.map(look, photo(raw)))
    F = np.concatenate([np.concatenate(tiles[k * KM:(k + 1) * KM], 1) for k in range(KM)])
    known = np.concatenate([surveyed(raw)[0], *(np.reshape(v, (-1, 2)) / 10 for k, v in trees.items() if k != "seen")])  # not our own
    at = (np.arange(SIDE // CELL) + 0.5) * CELL
    x, y = np.meshgrid(WEST + at, NORTH - at)
    away = cKDTree(known).query(np.c_[x.ravel(), y.ravel()])[0]
    chance = ndimage.gaussian_filter(learn(F, away < 2, ground[CELL // 2::CELL, CELL // 2::CELL].ravel() & (away > FAR)), 0.6)
    return np.where(F[..., 3] > 0.98, 0, chance)  # white: no photo


def main(raw="data-raw", data="public/data"):
    data = pathlib.Path(data)
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    trees, land, segments = load("trees"), load("landuse")["landuse"], load("roads")["segments"]

    def painted(shapes):
        im = Image.new("1", (SIDE, SIDE))
        draw = ImageDraw.Draw(im)
        for g in shapes:
            for p in shapely.get_parts(g):
                if p.geom_type == "Polygon":
                    for r, on in ((p.exterior, 1), *((h, 0) for h in p.interiors)):
                        draw.polygon([(x - WEST, NORTH - y) for x, y in r.coords], fill=on)
        return np.array(im)

    way = lambda s: shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10).buffer(RAILS if s["t"] != "road" else s.get("w", 40) / 20 + VERGE)
    forest = painted(outline(w["r"]) for w in trees["woods"] + trees["groves"])
    cleared = painted(outline(l["r"]) for l in land if l["c"] in CLEARED) | painted([shapely.Polygon(GROVE)])
    shut = forest | cleared | ~painted([CITY]) | painted(outline(w["r"]) for w in load("water")["water"] if w.get("r"))
    shut |= painted(outline(b["r"]).buffer(WALL) for b in load("buildings")["buildings"]) | painted(way(s) for s in segments if len(s["p"]) >= 4)

    tall = canopy.heights(pathlib.Path(raw), WEST, NORTH, SIDE, ORIGIN, M_LON, M_LAT, Remote)
    known = np.concatenate([np.reshape(v, (-1, 2)) / 10 for v in trees["trees"].values()])
    new = canopy.tops(tall, known, shut, WEST, NORTH)
    new = new[crowned(pathlib.Path(raw), trees["trees"], painted(outline(l["r"]) for l in land if l["c"] in OPEN))[tuple(((v // CELL).astype(int) for v in (NORTH - new[:, 1], new[:, 0] - WEST)))] > SURE]
    x0, y0, x1, y1 = shapely.Polygon(GROVE).bounds
    grid = np.array([(x + (k % 2) * ROOM / 2, y) for k, y in enumerate(np.arange(y0 + 2, y1, ROOM * 0.87)) for x in np.arange(x0 + 1, x1, ROOM)])
    grid = grid[shapely.contains_xy(shapely.Polygon(GROVE), grid)]
    new = np.concatenate([new, grid[cKDTree(known).query(grid)[0] > ROOM / 2]])
    layer = load("canopy")  # it leaves out what had no tree
    found = canopy.framed(canopy.squares(tall, new, np.zeros_like(forest), WEST, NORTH), WEST) if len(new) else layer["rows"]
    layer["rows"] = [{"h": "".join(b if a == "0" else a for a, b in zip(r["h"], f["h"]))} for r, f in zip(layer["rows"], found)]
    pack.write_layer(data / "canopy.json", layer)
    trees["trees"]["seen"] += [int(v) for v in snapped(new).ravel()]
    pack.write_layer(data / "trees.json", trees)
    print(f"{len(new)} trees added")


if __name__ == "__main__":
    main(*sys.argv[1:])
