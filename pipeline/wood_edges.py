"""Trees that no map has: at the edges of woods, in courtyards, under closed crowns on no map of woods, and in a grove beside a building site (T46).

Usage: python3 -I pipeline/wood_edges.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pillow, pyproj, pyshp, scipy, shapely, tifffile)
Run it last of all that changes trees, landuse, buildings, roads or canopy (after small_parks.py and yards_east.py). Running it again changes nothing.
Sources, both as in crowns.py: canopy heights from space (Meta and World Resources Institute, CC BY 4.0) and the aerial photo of 2025 (Göteborgs Stad, CC0).
The outlines of the woods end up to 10 m before their last trees, behind the houses and along the roads. One top of a crown gives one tree there, if the
photo, which is the younger, has the look of crowns at that place too. Without a photo (south of the city's border) none is added.
Woods on no map (groves in trees.json), smaller than those crowns.py looked for: slopes behind houses and strips along railways where crowns close over
brown ground in the photo. Half their trees were missing, as the heights are too smooth to show each top under a closed roof. In a park it is green
under the crowns, and its few wide trees are mapped.
Inside the woods the heights miss young trees and low pines on rock, and trees.js left those squares empty: where the photo shows crowns they get the height YOUNG.
"""
import json, pathlib, re, sys

import numpy as np
import shapely
from PIL import Image, ImageDraw

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import canopy
import pack
from build_city import rings
from cemetery_walls import outline
from concurrent.futures import ProcessPoolExecutor
from scipy import ndimage
from scipy.spatial import cKDTree
from crowns import BLANK, CELL, FAR, KM, NORTH, OPEN, WEST, learn, look, outlines, photo, snapped, surveyed
from measure_heights import M_LAT, M_LON, ORIGIN, Remote

SIDE = KM * 1000                              # m
CITY = shapely.box(-3965, -4135, 3752, 2532)  # x, y of the map without its margin; beyond it beyond_edge_green.py has them
PLANTED = {"allotments", "cemetery", "grave_yard"}  # no woods: beds, huts and graves stand under those crowns
UNMOWN = 12                                   # nor these meadows ("yard"): src/core/landuse-mesh.js
GROVE = [(992, -1164), (1004, -1161), (1022, -1172), (1027, -1180), (1020, -1194), (1016, -1200), (1004, -1204), (999, -1190), (993, -1178)]  # large trees beside a shaft of the railway tunnel, all of it one building site on the map
ROOM = 6.5                                    # m between two trees in it: the photo shows crowns that touch, not the trunks
ROOF, LOW, SMALL = 13, 4, 600                 # crowns close where 60% of a square so many m wide has a crown over so many m; so many m2 and more of it
EVEN, GREEN = 0.5, 0.35                       # there: the least chance of crowns, and the most lawn
PARKS = [(-2233, -1246), (-1833, 1313), (-1285, -2466), (-905, -2836), (-889, -2829), (348, -1037), (409, -259)]  # x, y in such places that are none after all: courtyards, lawns and beds under old trees, looked at one by one
YOUNG, LIKELY = "3", 0.8                      # 6 m, see canopy.LETTERS; and the least chance of crowns, 12 m around
BARE = [(3150, -2945, 3285, -2830),           # west, south, east, north, where it takes other things for bare crowns: masts and wires in a wood
        (3440, -2400, 3560, -2230), (3350, -3560, 3420, -3370),  # the cuttings of two power lines
        (3330, -1190, 3450, -1060),           # plots in a clearing
        (-1710, -2270, -1530, -2130), (1400, -1290, 1450, -1230)]  # the animals' rocks and trodden ground in Slottsskogen; a ride at the amusement park
CLEARED = BLANK | {"construction", "bare", "gravel", "railway"}
SURE = 0.7                                    # the least chance that the photo shows crowns, for one top by itself
WALL, VERGE, RAILS = 1.5, 0.8, 4              # m from a house, from the edge of a street or path, from the middle of a track


def crowned(raw, trees, ground):
    """For squares of CELL: the chance that the photo shows crowns, learnt as in crowns.py from the trees and the open ground of the maps, and lawn()."""
    with ProcessPoolExecutor(3) as pool:
        tiles = list(pool.map(look, photo(raw)))
    F = np.concatenate([np.concatenate(tiles[k * KM:(k + 1) * KM], 1) for k in range(KM)])
    known = np.concatenate([surveyed(raw)[0], *(np.reshape(v, (-1, 2)) / 10 for k, v in trees.items() if k != "seen")])  # not our own
    at = (np.arange(SIDE // CELL) + 0.5) * CELL
    x, y = np.meshgrid(WEST + at, NORTH - at)
    away = cKDTree(known).query(np.c_[x.ravel(), y.ravel()])[0]
    chance = ndimage.gaussian_filter(learn(F, away < 2, ground[CELL // 2::CELL, CELL // 2::CELL].ravel() & (away > FAR)), 0.6)
    return np.where(F[..., 3] > 0.98, 0, chance), lawn(F)  # white: no photo


def lawn(F):
    """The share of green ground around each square: under bare crowns, in April, a wood is brown and a park is not. F: see look() in crowns.py."""
    return ndimage.uniform_filter((F[..., 4] > F[..., 7]).astype(np.float32), 5)  # green over red


def closed(tall, shut, wood):
    """Where crowns close, as outlines in m. wood: True for the squares of CELL that may be one."""
    roof = ndimage.uniform_filter((tall >= LOW).astype(np.float32), ROOF)[CELL // 2::CELL, CELL // 2::CELL] > 0.6
    roof &= wood & ~shut.reshape(SIDE // CELL, CELL, -1, CELL).any((1, 3))
    return [p for q in outlines(ndimage.binary_opening(roof, np.ones((2, 2)))) for p in shapely.get_parts(q.buffer(-1).buffer(1).simplify(5)) if p.area >= SMALL and p.distance(shapely.MultiPoint(PARKS)) > 8]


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
    chance, green = crowned(pathlib.Path(raw), trees["trees"], painted(outline(l["r"]) for l in land if l["c"] in OPEN))
    woods = closed(tall, shut | painted(outline(l["r"]) for l in land if l["c"] in PLANTED or (l["c"] == "meadow" and l.get("yard") == UNMOWN)), (chance > EVEN) & (green < GREEN))
    grown = painted(woods)
    new = canopy.tops(tall, known, shut | grown, WEST, NORTH)
    new = new[chance[tuple(((v // CELL).astype(int) for v in (NORTH - new[:, 1], new[:, 0] - WEST)))] > SURE]
    x0, y0, x1, y1 = shapely.Polygon(GROVE).bounds
    grid = np.array([(x + (k % 2) * ROOM / 2, y) for k, y in enumerate(np.arange(y0 + 2, y1, ROOM * 0.87)) for x in np.arange(x0 + 1, x1, ROOM)])
    grid = grid[shapely.contains_xy(shapely.Polygon(GROVE), grid)]
    new = np.concatenate([new, grid[cKDTree(known).query(grid)[0] > ROOM / 2]])
    layer = load("canopy")  # it leaves out what had no tree
    found = canopy.framed(canopy.squares(tall, new, grown, WEST, NORTH), WEST)
    source = (pathlib.Path(__file__).resolve().parent.parent / "src/yards/park-ground.js").read_text()
    heaths = [shapely.Polygon([(x, -z) for x, z in p]) for p in json.loads(re.search(r"HEATHS = (.*?);", source, re.S)[1])]
    young = forest & ~cleared & ~painted([*heaths, *(shapely.box(*b) for b in BARE)]) & (ndimage.uniform_filter(chance, 3) > LIKELY).repeat(CELL, 0).repeat(CELL, 1)
    half = young.reshape(len(young) // canopy.SQUARE, canopy.SQUARE, -1, canopy.SQUARE).mean((1, 3)) > 0.5
    more = canopy.framed([{"h": "".join(YOUNG if v else "0" for v in row)} for row in half], WEST)
    print(sum(a == b == "0" != c for r, f, m in zip(layer["rows"], found, more) for a, b, c in zip(r["h"], f["h"], m["h"])) / 100, "ha of the woods no longer empty")
    layer["rows"] = [{"h": "".join(next((v for v in at if v != "0"), "0") for at in zip(r["h"], f["h"], m["h"]))} for r, f, m in zip(layer["rows"], found, more)]
    pack.write_layer(data / "canopy.json", layer)
    trees["trees"]["seen"] += [int(v) for v in snapped(new).ravel()]
    trees["groves"] += [{"r": rings(p)} for p in woods]
    pack.write_layer(data / "trees.json", trees)
    print(f"{len(new)} trees and {len(woods)} woods of {sum(p.area for p in woods) / 1e4:.1f} ha added")


if __name__ == "__main__":
    main(*sys.argv[1:])
