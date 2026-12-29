"""Paths, entrance ways and yards of asphalt between the blocks of an estate, read off five of the city's aerial photos: src/yards/far/<place>-ground.js, which far-yards.js lays (T60).

Usage: python3 -I pipeline/estate_ground.py RAW_DIR DATA_DIR PLACE    (needs what garden_paving.py needs; the photos go to RAW_DIR/orto-<year>)
Source: Ortofoto 2017 to 2025 by Göteborgs Stad, CC0.
garden_paving.py fits rectangles to drives of villas; here the pixels it finds paved are taken as they lie, for between blocks paths wind. In the shade of a block it knows nothing, but asphalt is less green
than a lawn there too: SHADED. The gardens and lawns along the walls look paved from above and are cut out: GARDENS. A house and what is laid by hand in the files of LAID is cut out; the streets of outskirts.js lie on top. Sand, gravel and slabs count as paved: trace them by hand, in one of those files.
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
PLACES = {"flatas": [(-2450, 4958, -1905, 5182), (-2268, 4845, -1905, 4958)],
          "flatas-works": [(-1772, 4850, -1500, 5182), (-1812, 5000, -1772, 5182)],
          "fiolgatan-towers": [(-3000, 5262, -2868, 5600)]}
LAID = {"flatas": ["kaveros.js", "outer-south.js"], "flatas-works": ["kaveros.js"], "fiolgatan-towers": ["frolunda-torg-east-ground.js", "positivgatan.js", "fiolgatan-towers.js"]}
# Bare woods and what lies beyond a fence, which look the same from above: rings of [x, z]
NOT_THERE = {"flatas": [[(-2234, 4900), (-2215, 4900), (-2213, 4838), (-2199, 4838), (-2202, 4912), (-2212, 4914), (-2214, 4942), (-2262, 4942), (-2256, 4838), (-2246, 4838), (-2247, 4866), (-2240, 4868), (-2235, 4898)]],
             "flatas-works": [[(-1599, 4896), (-1587, 4879), (-1559, 4894), (-1547, 4896), (-1530, 4881), (-1516, 4908), (-1489, 4911), (-1489, 4971), (-1513, 4958), (-1574, 4975), (-1616, 4978), (-1652, 4983), (-1652, 4951), (-1648, 4937), (-1597, 4921)],
                                    [(-1553, 5110), (-1519, 5104), (-1489, 5091), (-1489, 5110), (-1571, 5133), (-1636, 5151), (-1636, 5143), (-1578, 5131)],
                                    [(-1831, 4942), (-1771, 4942), (-1771, 4981), (-1784, 5046), (-1788, 5088), (-1797, 5156), (-1799, 5192), (-1831, 5192)]],
             "fiolgatan-towers": [[(-2868, 5497), (-2921, 5600), (-2868, 5600)]]}
# Paved, though the photos do not say so, as cars stand there in every one of them
UNDER_CARS = {"flatas-works": [[(-1571.4, 5044.8), (-1555.3, 5108.2), (-1540.8, 5112.3), (-1521.7, 5108.2), (-1539.3, 5089.9), (-1556.1, 5042.5)],
                                [(-1646.5, 5152.5), (-1625.5, 5149), (-1579.0, 5138.4), (-1500.3, 5118.4), (-1500.3, 5129.3), (-1579.0, 5151.7), (-1624.9, 5164.0), (-1649.3, 5170.8)],
                                [(-1762.4, 4900.4), (-1718.1, 4892.8), (-1710.4, 4901.9), (-1762.4, 4908.1)]]}
# Yards with a garden before each ground floor, whose beds and patios look paved from above: boxes round the yards
GARDENS = {"flatas": [(-2437, 4968, -2380, 5060), (-2372, 4976, -2304, 5038), (-2258, 4982, -2226, 5082), (-2445, 5098, -2396, 5160), (-2378, 5082, -2330, 5162), (-2286, 5118, -2238, 5180),
                      (-2212, 4998, -2162, 5048), (-2220, 5098, -2172, 5182), (-2200, 4903, -2152, 4953)]}
STRIP = 5.7          # m from a long wall: the gardens; before a wall that faces north, always in the shade, the lawn or bed that all houses of these places have there
WALL = 13            # m: a shorter one is the end of a wing, with a path along it
# The round aprons of towers, which lean over them in the photos: x, z, radius; whole, also where one reaches past the box
APRONS = {"fiolgatan-towers": [(-2933.5, 5322.5, 21), (-2884, 5359.5, 21), (-2958.5, 5395.5, 17.5), (-2901.5, 5426, 22), (-2942.5, 5487, 22.5), (-2981, 5548, 22), (-2990, 5293, 22), (-3003, 5460, 21)]}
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
    """The paved ground of a box as one shape, and which of it is a guess in the shade."""
    tiles = [(i, j) for i in range(x0 // TILE, (x1 - 1) // TILE + 1) for j in range(z0 // TILE, (z1 - 1) // TILE + 1)]
    sort = mosaic({t: garden_paving.read(raw, *t)[0] for t in tiles}, x0, z0, x1, z1)
    green = mosaic({t: greenness(raw, *t) for t in tiles}, x0, z0, x1, z1)
    mask = (sort == 1) | ((sort == 2) & (green < SHADED))
    disc = np.hypot(*np.mgrid[-2:3, -2:3]) < 2.3  # 1.25 m wide: narrower is a crack or a car's edge
    mask = ndimage.binary_opening(ndimage.binary_closing(mask, disc), disc)
    holes, n = ndimage.label(~mask)
    mask |= np.isin(holes, 1 + np.flatnonzero(ndimage.sum(~mask, holes, range(1, n + 1)) < HOLE * PX * PX))
    return outline(mask, x0, z0), outline(mask & (sort == 2), x0, z0)


def outline(mask, x0, z0):
    runs = []
    for row, cells in enumerate(mask):
        ends = np.flatnonzero(np.diff(np.concatenate([[0], cells.astype(np.int8), [0]])))
        runs += [(x0 + a / PX, z0 + row / PX, x0 + b / PX, z0 + (row + 1) / PX) for a, b in ends.reshape(-1, 2)]
    return shapely.union_all(shapely.box(*np.array(runs).T))


def beside(houses):
    """The strips along the long walls of the houses: all, and those before walls that face north."""
    out, north = [], []
    for h in shapely.get_parts(shapely.union_all([h.buffer(0.2, join_style="mitre") for h in houses if h.area > 300])):
        xz = np.array(shapely.geometry.polygon.orient(h.simplify(2.5)).exterior.coords)  # the wall runs on over a step in it
        for a, b in zip(xz, xz[1:]):
            long = np.hypot(*(b - a))
            if long > WALL:
                away = np.array([b[1] - a[1], a[0] - b[0]]) / long * STRIP
                out.append(shapely.Polygon([a, b, b + away, a + away]))
                if away[1] < -0.8 * STRIP:
                    north.append(out[-1])
    return shapely.union_all(out), shapely.union_all(north)


def hedged(place):
    """The gardens between two hedges of the same yard, from the path to the wall: some are deeper than STRIP."""
    dump = "const m = await import(process.argv[1]); console.log(JSON.stringify(m.HEDGES))"
    hedges = json.loads(subprocess.run(["node", "--input-type=module", "-e", dump, str(HERE.parent / "src/yards" / f"{place}-yards.js")], capture_output=True, text=True, check=True).stdout)
    return [shapely.MultiPoint([*a, *b]).convex_hull.buffer(0.5) for a, b in zip(hedges, hedges[1:]) if np.hypot(*np.subtract(a[1], b[1])) < 14]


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
    read = [paved(raw, *b) for b in boxes]
    beds = shapely.Polygon()
    if place in GARDENS:
        walls, north = beside(houses)
        yards = shapely.union_all([shapely.box(*b) for b in GARDENS[place]])
        shade = shapely.union_all([s for _, s in read])
        beds = shapely.union_all([walls & yards, (north & shade).buffer(-0.3).buffer(0.3), *hedged(place)])
    away = shapely.union_all([*houses, beds, by_hand(place), *map(shapely.Polygon, NOT_THERE.get(place, []))])
    ground = shapely.union_all([*(g for g, _ in read), *(shapely.Polygon(r).intersection(area) for r in UNDER_CARS.get(place, [])), *(shapely.Point(x, z).buffer(r, 6) for x, z, r in APRONS.get(place, []))])
    ground = ground.buffer(0.3).buffer(-0.3).difference(away)
    ground = ground.buffer(-0.45, join_style="mitre").buffer(0.45, join_style="mitre").simplify(0.4)
    ground = shapely.make_valid(shapely.set_precision(ground, 0.1))
    pieces = [shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > HOLE]) for p in shapely.get_parts(ground) if p.geom_type == "Polygon" and p.area > LEAST]
    ring = lambda c: [[round(x, 1), round(z, 1)] for x, z in list(c.coords)[:-1]]
    rows = "".join("  " + json.dumps([ring(c) for c in (p.exterior, *p.interiors)], separators=(",", ":")).replace(".0,", ",").replace(".0]", "]") + ",\n" for p in pieces)
    head = f"// Paths, entrance ways and yards of asphalt of {place}, read off the city's aerial photos of 2017 to 2025 (CC0) by pipeline/estate_ground.py, which writes this file. m, x east and z south.\n"
    (HERE.parent / "src/yards/far" / f"{place}-ground.js").write_text(head + "export const YARDS = [\n" + rows + "];\n")
    print(f"{place}: {len(pieces)} pieces, {sum(p.area for p in pieces):.0f} m2, {len(rows) // 1000} kB")


if __name__ == "__main__":
    main(*sys.argv[1:])
