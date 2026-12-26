"""Paths, entrance ways and yards of asphalt between the blocks of an estate, read off five of the city's aerial photos: src/yards/far/<place>-ground.js, which far-yards.js lays (T60).

Usage: python3 -I pipeline/estate_ground.py RAW_DIR DATA_DIR PLACE    (needs what garden_paving.py needs; the photos go to RAW_DIR/orto-<year>)
Source: Ortofoto 2017 to 2025 by Göteborgs Stad, CC0.
garden_paving.py fits rectangles to drives of villas; here the pixels it finds paved are taken as they lie, for between blocks paths wind. In the shade of a block it knows nothing, but asphalt is less green
than a lawn there too: SHADED. A house and what is laid by hand in the files of LAID is cut out; the streets of outskirts.js lie on top. Sand, gravel and slabs count as paved: trace them by hand, in one of those files.
"""
import json, pathlib, subprocess, sys

import numpy as np
import shapely
from scipy import ndimage

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
import garden_paving
from garden_paving import PX, TILE, YEARS

# m, x east and z south: x0, z0, x1, z1; no wider than the height grid
PLACES = {"flatas": [(-2450, 4958, -1905, 5182), (-2268, 4845, -1905, 4958)]}
LAID = {"flatas": ["kaveros.js"]}
SHADED = 0.045       # (green - the mean of red and blue) / brightness in the middle photo, for what lies in the shade
HOLE = 8             # m2: a smaller spot of green in it is a car or a lid
LEAST = 14           # m2 of a piece


def mosaic(squares, x0, z0, x1, z1):
    """Squares of TILE m, {(i, j): array}, as one array for the box."""
    i0, j0 = x0 // TILE, z0 // TILE
    whole = np.vstack([np.hstack([squares[i, j] for i in range(i0, (x1 - 1) // TILE + 1)]) for j in range(j0, (z1 - 1) // TILE + 1)])
    return whole[(z0 - j0 * TILE) * PX:(z1 - j0 * TILE) * PX, (x0 - i0 * TILE) * PX:(x1 - i0 * TILE) * PX]


def greenness(raw, i, j):
    out = []
    for year in YEARS:
        r, g, b = np.moveaxis(ndimage.gaussian_filter(garden_paving.photo(raw, year, i, j), (2, 2, 0)), 2, 0)
        out.append((g - (r + b) / 2) / np.maximum((r + g + b) / 3, 0.05))
    return np.median(out, 0)


def paved(raw, x0, z0, x1, z1):
    """The paved ground of a box as one shape."""
    tiles = [(i, j) for i in range(x0 // TILE, (x1 - 1) // TILE + 1) for j in range(z0 // TILE, (z1 - 1) // TILE + 1)]
    sort = mosaic({t: garden_paving.read(raw, *t)[0] for t in tiles}, x0, z0, x1, z1)
    green = mosaic({t: greenness(raw, *t) for t in tiles}, x0, z0, x1, z1)
    mask = (sort == 1) | ((sort == 2) & (green < SHADED))
    disc = np.hypot(*np.mgrid[-2:3, -2:3]) < 2.3  # 1.25 m wide: narrower is a crack or a car's edge
    mask = ndimage.binary_opening(ndimage.binary_closing(mask, disc), disc)
    holes, n = ndimage.label(~mask)
    mask |= np.isin(holes, 1 + np.flatnonzero(ndimage.sum(~mask, holes, range(1, n + 1)) < HOLE * PX * PX))
    runs = []
    for row, cells in enumerate(mask):
        ends = np.flatnonzero(np.diff(np.concatenate([[0], cells.astype(np.int8), [0]])))
        runs += [(x0 + a / PX, z0 + row / PX, x0 + b / PX, z0 + (row + 1) / PX) for a, b in ends.reshape(-1, 2)]
    return shapely.union_all(shapely.box(*np.array(runs).T))


def by_hand(place):
    """What is laid there already, but for this file."""
    dump = "for (const f of process.argv.slice(1)) { const m = await import(f); console.log(JSON.stringify([...m.YARDS ?? [], ...[...m.COURTS ?? [], ...m.PAVED ?? []].map(([, ...rings]) => rings)])); }"
    files = [str(HERE.parent / "src/yards/far" / f) for f in LAID[place]]
    lines = subprocess.run(["node", "--input-type=module", "-e", dump, *files], capture_output=True, text=True, check=True).stdout.splitlines()
    return shapely.union_all([shapely.make_valid(shapely.Polygon(ring, holes)) for text in lines for ring, *holes in json.loads(text)])


def main(raw, data, place):
    raw, data = pathlib.Path(raw), pathlib.Path(data)
    boxes = PLACES[place]
    area = shapely.union_all([shapely.box(*b) for b in boxes])
    houses = [shapely.Polygon(np.reshape(r, (-1, 2)) / [10, -10], [np.reshape(h, (-1, 2)) / [10, -10] for h in holes]) for r, *holes in (b["r"] for b in json.loads((data / "buildings.json").read_text())["buildings"])]
    houses = [h.buffer(0) for h in houses if h.intersects(area)]
    away = shapely.union_all([*houses, by_hand(place)])
    ground = shapely.union_all([paved(raw, *b) for b in boxes])
    ground = ground.buffer(0.3).buffer(-0.3).difference(away)
    ground = ground.buffer(-0.45, join_style="mitre").buffer(0.45, join_style="mitre").simplify(0.4)
    pieces = [shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > HOLE]) for p in getattr(ground, "geoms", [ground]) if p.area > LEAST]
    ring = lambda c: [[round(x, 1), round(z, 1)] for x, z in list(c.coords)[:-1]]
    rows = "".join("  " + json.dumps([ring(c) for c in (p.exterior, *p.interiors)], separators=(",", ":")).replace(".0,", ",").replace(".0]", "]") + ",\n" for p in pieces)
    head = f"// Paths, entrance ways and yards of asphalt of {place}, read off the city's aerial photos of 2017 to 2025 (CC0) by pipeline/estate_ground.py, which writes this file. m, x east and z south.\n"
    (HERE.parent / "src/yards/far" / f"{place}-ground.js").write_text(head + "export const YARDS = [\n" + rows + "];\n")
    print(f"{place}: {len(pieces)} pieces, {sum(p.area for p in pieces):.0f} m2, {len(rows) // 1000} kB")


if __name__ == "__main__":
    main(*sys.argv[1:])
