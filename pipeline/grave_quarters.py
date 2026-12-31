"""Where the graves of the cemeteries have frames of granite, and where gravel lies between them instead of lawn (T46): read off the aerial photo.

Usage: python3 -I pipeline/grave_quarters.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pillow, scipy, shapely and what crowns.py needs)
Run it after crowns.py, whose woods and rocks it leaves out.
Source: Ortofoto 2025 by Göteborgs Stad, CC0, no account needed, taken before the leaves came out.
Writes cemetery-quarters.json: {cell, yards: [{x, y, rows}]}. x, y: the north-western corner in m, y north; rows from north to south, a
letter for each square of `cell` m: "." outside, a wood, rock, or nothing to tell from, "-" no graves (NO_GRAVES), "s" stones in a lawn, "f" frames in a lawn, "d" the same, frame against frame, "g" frames on gravel.
src/yards/graves.js sets the graves after it, src/features/terrain.js lays the gravel.
"""
import json, pathlib, sys

import numpy as np
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from crowns import photo

LAND = {"cemetery", "grave_yard"}
CELL, PX = 6, 2          # m; pixels to a metre
LEAST = 800              # m2, the smallest cemetery
DARK, PALE = 75, 125     # brightness of shade and trunks, which tell nothing, and from which stone and gravel begin
WAY = 4.5                # m, what is left out along a path: its own gravel
GREEN, LAWN = 0.17, 0.35 # share of green ground from which frames lie in a lawn, and from which there are only stones if little is pale
STONE = 0.18             # share of pale ground from which there are frames
REACH = 3                # squares from one that is known to one under bare crowns that is taken for the same

# The south and the hill in the east of Västra kyrkogården, m, x, y, north up: woods and rock that the map lacks, stones on small lawns among them.
NO_FRAMES = shapely.Polygon([(-2795, -3060), (-2600, -3060), (-2600, -3520), (-3370, -3520), (-3370, -3190), (-2860, -3190), (-2785, -3135)])

# In the north-east of Stampens kyrkogård: a gravel car park, the lawn round the house north of it and the lawn south of it, where a house stood until 2021. No graves on the photos.
# In Västra kyrkogården: the yard of the cemetery's offices with its car park, and the lawns, drive and car park round the crematorium (T39).
NO_GRAVES = shapely.union_all([shapely.box(1333, 103, 1375, 142), shapely.box(1350, 142, 1375, 168),
                               shapely.Polygon([(-2699, -2934), (-2640, -2934), (-2640, -2992), (-2699, -2992)]),
                               shapely.Polygon([(-3061, -3009), (-2992, -3019), (-3012, -3138), (-3078, -3130)])])

# Västra and Mariebergs kyrkogård and Lundby nya kyrkogård: frame stands against frame there, and what is left between them is grass, though from above it looks like gravel (rows 297 and 309 of worst-first.md).
LAWN_BETWEEN = shapely.union_all([shapely.box(-3370, -3530, -2590, -2550), shapely.box(-2630, -1690, -2440, -1520), shapely.box(-3372, -54, -3000, 156)])


def shape(rings):
    outer, *holes = [np.reshape(r, (-1, 2)) / 10 for r in rings]
    return shapely.Polygon(outer, holes).buffer(0)


def quarters(yard, ways, woods, tiles):
    """The letters of one cemetery, an array of rows from the north."""
    x0, y0, x1, y1 = [int(v // CELL * CELL) for v in yard.bounds]
    x1, y1 = x1 + CELL, y1 + CELL
    size = ((x1 - x0) * PX, (y1 - y0) * PX)
    picture, mask = Image.new("RGB", size), Image.new("1", size)
    for i in range(x0 // 1000, x1 // 1000 + 1):
        for j in range(y0 // 1000, y1 // 1000 + 1):
            if (i, j) in tiles:
                picture.paste(Image.open(tiles[i, j]).convert("RGB"), ((i * 1000 - x0) * PX, (y1 - (j + 1) * 1000) * PX))
    draw, at = ImageDraw.Draw(mask), lambda line: [((x - x0) * PX, (y1 - y) * PX) for x, y in line.coords]
    for part in shapely.get_parts(yard):
        draw.polygon(at(part.exterior), fill=1)
        for hole in part.interiors:  # a nursery in the middle of Västra
            draw.polygon(at(hole), fill=0)
    open_ground = mask.copy()
    for wild in woods:
        draw.polygon(at(wild.exterior), fill=0)
        ImageDraw.Draw(open_ground).polygon(at(wild.exterior), fill=0)
    for way in ways:
        draw.line(at(way), fill=0, width=round(WAY * PX))
    r, g, b = np.moveaxis(np.asarray(picture).astype(float), 2, 0)
    light, step = (r + g + b) / 3, CELL * PX
    squares = lambda v: v.reshape(size[1] // step, step, size[0] // step, step).sum((1, 3)).astype(float)
    round_it = lambda v: ndimage.convolve(squares(v), np.ones((3, 3)), mode="constant")
    seen = np.asarray(mask) & (light > DARK)
    green = seen & (g > r) & (g > b + 12)
    pale = seen & (light > PALE) & ~green
    much = round_it(seen)
    lawn, stone = (round_it(v) / np.maximum(much, 1) for v in (green, pale))
    known = much > 1.4 * step * step
    letters = np.full(much.shape, ".")
    letters[known & (stone >= STONE)] = "g"
    letters[known & (stone >= STONE) & (lawn > GREEN)] = "f"
    letters[known & (stone < STONE) & (lawn > LAWN)] = "s"
    # Under bare crowns and in the shade: what the nearest known square is. A single square among others is taken for a mistake.
    far, (row, col) = ndimage.distance_transform_edt(letters == ".", return_indices=True)
    letters = np.where(far <= REACH, letters[row, col], ".")
    count = np.stack([ndimage.convolve((letters == k).astype(int), np.ones((3, 3), int), mode="constant") for k in "gfs"])
    alone = (letters != ".") & (np.select([letters == k for k in "gfs"], count) <= 2)
    letters = np.where(alone, np.array(list("gfs"))[count.argmax(0)], letters)
    column, line = np.meshgrid(np.arange(letters.shape[1]) + 0.5, np.arange(letters.shape[0]) + 0.5)
    letters = np.where((letters != ".") & shapely.contains_xy(NO_FRAMES, x0 + column * CELL, y1 - line * CELL), "s", letters)
    letters = np.where((letters == "g") & shapely.contains_xy(LAWN_BETWEEN, x0 + column * CELL, y1 - line * CELL), "d", letters)
    letters = np.where(shapely.contains_xy(NO_GRAVES & yard, x0 + column * CELL, y1 - line * CELL), "-", letters)
    return x0, y1, np.where(squares(np.asarray(open_ground)) > 0.2 * step * step, letters, ".")


def main(raw, out):
    load = lambda name: json.loads((out / f"{name}.json").read_text())
    yards = [y for y in (shape(a["r"]) for a in load("landuse")["landuse"] if a["c"] in LAND) if y.area > LEAST]
    ways = [shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10) for s in load("roads")["segments"]]
    trees = load("trees")
    woods = [shape(a["r"]) for a in trees["woods"] + trees["groves"] + load("rocks")["rocks"]]  # brown leaves and bare rock look like gravel
    woods = [part for w in woods for part in shapely.get_parts(w) if part.geom_type == "Polygon"]
    tree, wild = shapely.STRtree(ways), shapely.STRtree(woods)
    tiles = {tuple(map(int, p.stem.split("_")[1:])): p for p in photo(raw)}
    found = []
    for yard in yards:
        x, y, letters = quarters(yard, [ways[k] for k in tree.query(yard)], [woods[k] for k in wild.query(yard)], tiles)
        found.append({"x": x, "y": y, "rows": ["".join(row) for row in letters]})
        middle = yard.representative_point()
        print(f"({middle.x:.0f}, {-middle.y:.0f}) {yard.area / 1e4:.1f} ha:", ", ".join(f"{(letters == k).sum()} {k}" for k in "gfs."))
    lines = ",\n".join(json.dumps(y, separators=(",", ":")) for y in found)
    (out / "cemetery-quarters.json").write_text(f'{{"cell":{CELL},"yards":[\n{lines}\n]}}\n')


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "data-raw"), pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "public/data"))
