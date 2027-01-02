"""What is paved round the homes beyond the old edge: drives, lanes between rows, car parks, patios and paths, for src/features/far-paving.js (T69).

Usage: python3 -I pipeline/far_drives.py RAW_DIR DATA_DIR [PLACE]   (a place of western_villas.py, or all of them; after far_houses.py ... lists, for no paving lies under a house, and after garage_fronts.py)
Writes pipeline/far-paving/<place>.json, which far_layers.py puts together as public/data/far-paving.json, and into the place's list of houses a `way` with `guess` for each garage that garage_fronts.py was not sure of; it puts the layers together itself. Needs numpy, scipy, pillow, pyproj, pyshp, shapely.

Sources, CC0, Göteborgs Stad: the edges of roads and paths, walls, fences and hedges of Baskarta SHP, and the aerial photo of 2025 that western_villas.py keeps in RAW_DIR/west.
Paved is what is grey in the photo and smooth: a lawn is green, soil and roof tiles are brown, and bare woods and rock are as grey, but rough. From its smoothest spots it grows as far as the grey goes, though not over an edge, a wall, a fence or a hedge of the survey.
Where the edges of the survey close round a piece of it, that piece has their shape. A garage whose gate is known gets a drive in any case: in the photo the shade of a house often hides it.
What it can't know: asphalt under trees in leaf or in deep shade, decks of wood, gravel that is brown. Look at the picture of the game from above, beside the photo.

Output: [[kind, [x, z, dx, dz, ...], hole, ...], ...] in units of 0.2 m, x east and z south, each point as its difference from the one before; kind 0 asphalt, 1 slabs. Sorted by place, so that two branches rarely meet in one line.
"""
import json, math, pathlib, sys

import numpy as np
import shapely
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
from shapely.ops import nearest_points, polygonize

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import far_layers
import measure_heights as heights
import shapefile
from garage_fronts import GARAGE, walls
from western_villas import Photo, places

UNIT = far_layers.PAVING_UNIT
K, TILE, AROUND = 4, 200, 20  # pixels to a metre; m: the photo is read in squares of TILE with AROUND m more on each side
GREY, BROWN, DARK, SMOOTH = 0.05, 0.09, 150, 0.05  # of the light of a pixel: greener or browner than so is not paved; of 765: darker is shade; rougher over 1.75 m is no seed
GROW = 2.5  # m from a seed
PLAIN, SURE = 0.022, 0.35  # what is larger than PATIO is at least by SURE smoother than PLAIN: the bare ground of a wood is not
SEEDS = 0.25  # so much of a piece must be seeds, and twice that where no house is within NEAR
NEAR = 10  # m
GAP = 2.5  # m between two ends of an edge that belong together
LEAST = 5  # m2
PATIO = 90  # m2: smaller paving may be as rough as furniture makes it
PLOT = 250  # m2: smaller paving that leads to no lane is slabs, and lies against a house
SOIL = 0.034  # of the light more red than blue, over 1.75 m: asphalt and concrete have 0 to 0.03; away from houses more is sand, a field worn bare or the floor of a wood
CLOSE, DRAWN = 3.5, 0.4  # m: a gap between houses twice as wide is no way for a street; so much of the outline of one must be edges in the survey, not walls
LANE = 8  # m: a face of the survey no wider is a street or a path however rough
CUT = 100  # m: pieces are cut along this grid, for a street with all of its drives is one piece of a kilometre with a hundred holes
# Asphalt in any case, x and z: under the boats laid up on it (boat_yards.py) the photo shows their shade, and between them what looks like grass.
YARDS = [
    # Hinsholmskilen: the yard, and the road along the water with the rows on both of its sides
    [(-6430, 4622), (-6400, 4619), (-6385, 4615), (-6320, 4613), (-6298, 4611), (-6290, 4629), (-6268, 4629), (-6262, 4640), (-6249, 4642), (-6247, 4700), (-6246, 4760), (-6243, 4800),
     (-6240, 4850), (-6246, 4858), (-6300, 4869), (-6350, 4883), (-6352, 4902), (-6402, 4920), (-6397, 4950), (-6430, 4966), (-6470, 4966), (-6490, 4966), (-6510, 4977), (-6543, 4985), (-6550, 4991),
     (-6566, 4998), (-6580, 5008), (-6600, 5024), (-6615, 5040), (-6646, 5060), (-6652, 5074), (-6674, 5091), (-6690, 5105), (-6701, 5125), (-6714, 5143), (-6730, 5168), (-6737, 5190), (-6751, 5210),
     (-6768, 5206), (-6758, 5183), (-6744, 5158), (-6713, 5116), (-6688, 5086), (-6638, 5040), (-6598, 5006), (-6568, 4980), (-6545, 4966), (-6518, 4952), (-6498, 4942), (-6473, 4925), (-6445, 4907),
     (-6432, 4893), (-6420, 4882), (-6406, 4870), (-6395, 4850), (-6388, 4836), (-6381, 4820), (-6378, 4790), (-6375, 4750), (-6374, 4720), (-6379, 4700), (-6384, 4690), (-6391, 4675), (-6401, 4655), (-6411, 4640), (-6418, 4630)],
]
DRIVE = 18  # m: no drive is longer that nobody sees


def corners(b):
    """The outline of a house, in metres."""
    return np.reshape(b["r"][0] if isinstance(b["r"][0], list) else b["r"], (-1, 2)) / 10


def lines(raw, layer, kinds, bounds):
    """The lines of these kinds in a layer of the survey, in metres of the game, y north."""
    file = raw / "city" / f"{layer}.shp"
    if not file.exists():
        heights.layer(raw / "city", layer)
    west, south, east, north = bounds
    corner = lambda x, y: heights.TO_CITY.transform(heights.ORIGIN[0] + x / heights.M_LON, heights.ORIGIN[1] + y / heights.M_LAT)
    found = []
    for s in shapefile.Reader(str(file), encoding="utf-8").iterShapeRecords(bbox=(*corner(west, south), *corner(east, north))):
        if not s.record["typ"].startswith(kinds) or len(s.shape.points) < 2:
            continue
        lon, lat = heights.TO_MAP.transform(*np.array(s.shape.points)[:, :2].T)
        at = np.c_[(lon - heights.ORIGIN[0]) * heights.M_LON, (lat - heights.ORIGIN[1]) * heights.M_LAT]
        found += [shapely.LineString(p) for p in np.split(at, list(s.shape.parts)[1:]) if len(p) > 1]
    return found


def bridged(edges):
    """What closes the small gaps between the ends of edges and the next edge."""
    tree, out = shapely.STRtree(edges), []
    for n, e in enumerate(edges):
        for end in (e.coords[0], e.coords[-1]):
            p = shapely.Point(end)
            near = [nearest_points(edges[i], p)[0] for i in tree.query(p, "dwithin", GAP) if i != n]
            if near and 0.001 < (q := min(near, key=p.distance)).distance(p) < GAP:
                out.append(shapely.LineString([p, q]))
    return out


class Raster:
    def __init__(self, x0, y0, x1, y1):
        self.x0, self.y1, self.size = x0, y1, (round((x1 - x0) * K), round((y1 - y0) * K))

    def px(self, coords):
        return [((x - self.x0) * K, (self.y1 - y) * K) for x, y, *_ in coords]

    def fill(self, shape):
        image = Image.new("1", self.size)
        draw = ImageDraw.Draw(image)
        for p in shapely.get_parts(shape):
            if p.geom_type == "Polygon" and not p.is_empty:
                draw.polygon(self.px(p.exterior.coords), fill=1)
                for hole in p.interiors:
                    draw.polygon(self.px(hole.coords), fill=0)
        return np.asarray(image)

    def strokes(self, lines):
        image = Image.new("1", self.size)
        draw = ImageDraw.Draw(image)
        for l in lines:
            draw.line(self.px(l.coords), fill=1, width=2)
        return np.asarray(image)

    def shape(self, mask):
        """The outlines of a mask."""
        boxes = []
        for row in range(mask.shape[0]):
            ends = np.flatnonzero(np.diff(np.r_[0, mask[row], 0])).reshape(-1, 2) / K + self.x0
            boxes += [(a, self.y1 - (row + 1) / K, b, self.y1 - row / K) for a, b in ends]
        return shapely.union_all(shapely.box(*np.array(boxes).T)) if boxes else shapely.Polygon()


disk = lambda n: np.hypot(*np.mgrid[-n:n + 1, -n:n + 1]) <= n


def large(mask, least):
    label, n = ndimage.label(mask)
    return (ndimage.sum(mask, label, range(n + 1)) >= least * K * K)[label] & mask


def paved(photo, area, edges, fences, houses):
    """(asphalt, slabs) in a square of the photo, as shapes."""
    x0, y0, x1, y1 = area
    r, box = Raster(*area), shapely.box(*area)
    small = Image.fromarray(photo.crop(*area).astype("uint8")).resize(r.size, Image.BOX)
    light = np.asarray(small).astype(float).sum(2)
    red, green, blue = np.moveaxis(np.asarray(small.filter(ImageFilter.GaussianBlur(1))).astype(float), 2, 0)
    level = red + green + blue
    mean = ndimage.uniform_filter(light, 7)
    rough = ndimage.minimum_filter(np.sqrt(np.maximum(0, ndimage.uniform_filter(light ** 2, 7) - mean ** 2)) / np.maximum(mean, 1), 7)
    grey = (2 * green - red - blue < GREY * level) & (red - blue < BROWN * level) & (level > DARK)
    roof, bars = r.fill(houses.buffer(0.3)), r.strokes(edges + fences)
    may = grey & ~roof & ~bars
    seed = ndimage.binary_opening(may & (rough < SMOOTH), disk(2))
    grown = ndimage.binary_dilation(seed, iterations=round(GROW * K), mask=may)
    pieces = []
    rows = houses.buffer(CLOSE, join_style="mitre").buffer(-CLOSE, join_style="mitre").union(houses)  # a court with gardens is no part of the lane outside
    drawn = shapely.union_all([*edges, box.exterior]).buffer(0.3)
    for face in polygonize(shapely.union_all([*edges, box.exterior, rows.boundary])):
        if face.exterior.intersection(drawn).length < DRAWN * face.exterior.length:
            continue
        inside = r.fill(face) & ~roof & ~bars
        if inside.sum() > 20 and grown[inside].mean() > 0.5 and (2 * face.area < LANE * face.length or (rough < PLAIN)[inside].mean() > SURE) and not houses.contains(face.representative_point()):
            pieces.append(face)
    streets = shapely.union_all(pieces)
    lawns = large(ndimage.binary_opening(r.fill(streets) & r.fill(houses.buffer(NEAR)) & ~roof & (2 * green - red - blue > GREY * level), disk(3)), LEAST)
    streets = streets.difference(r.shape(lawns).simplify(0.4))  # a garden that no edge parts from the lane
    street = r.fill(streets)
    grown &= r.fill(houses.buffer(NEAR)) | (ndimage.uniform_filter((red - blue) / np.maximum(level, 1), 2 * K - 1) < SOIL)
    label, n = ndimage.label(grown)
    size = np.maximum(1, ndimage.sum(grown, label, range(n + 1)))
    home = np.zeros(n + 1, bool)
    home[np.unique(label[r.fill(houses.buffer(NEAR))])] = True
    good = ndimage.sum(seed, label, range(n + 1)) / size > np.where(home, SEEDS, 2 * SEEDS)
    good &= (size < PATIO * K * K) | (ndimage.sum(grown & (rough < PLAIN), label, range(n + 1)) > SURE * size)
    grown &= good[label]
    mask = grown | bars & ndimage.binary_dilation(grown, disk(1))
    mask = ndimage.binary_opening(ndimage.binary_closing(mask, disk(3)) & ~roof, disk(2)) & ~street
    mask = ~large(~large(mask, LEAST), LEAST)
    label, n = ndimage.label(ndimage.binary_dilation(mask | street, disk(1)))
    patio = (ndimage.sum(mask, label, range(n + 1)) < PLOT * K * K)[label] & (label > 0) & ~np.isin(label, np.unique(label[street]))
    beside = np.isin(label, np.unique(label[r.fill(houses.buffer(2))]))  # else soil in a garden
    slabs = r.shape(mask & patio & beside).simplify(0.4).buffer(0)
    asphalt = shapely.union_all([r.shape(mask & ~patio).simplify(0.4).buffer(0.1), streets.simplify(0.05).buffer(0)]).difference(slabs)
    return asphalt.difference(houses), slabs.difference(houses)


def gates(rows, known, houses):
    """A way for each garage that garage_fronts.py was not sure of, and so gave none: to where more is paved and free, or else closer to paving."""
    ground, built = (shapely.STRtree(shapely.get_parts(g)) for g in (known, houses))
    told = 0
    for b in rows:
        if b.get("c") not in GARAGE or "way" in b and not b.get("guess"):
            continue
        p, best = shapely.Polygon(corners(b)).buffer(0), None
        for start, end, out in walls(p):
            strip = shapely.Polygon([start + out * 0.3, end + out * 0.3, end + out * 6, start + out * 6])
            covered = lambda tree: shapely.area(shapely.intersection(tree.geometries[tree.query(strip)], strip)).sum() / strip.area
            far = ground.query_nearest(strip.centroid, max_distance=40, return_distance=True)[1]
            score = covered(ground) - 2 * covered(built) - (far[0] if len(far) else 40) / 1000
            if best is None or score > best[0]:
                best = score, out
        if best:
            b["way"], b["guess"] = round(math.degrees(math.atan2(best[1][1], best[1][0]))) % 360, 1
            told += 1
    return told


def drives(rows, known, houses):
    """From each gate to the next paving, or as long as a car; from one that is a guess only a few steps, for some of those garages are sheds in a garden."""
    out = []
    tree, ground = shapely.STRtree(shapely.get_parts(houses)), shapely.STRtree(shapely.get_parts(known))
    for b in rows:
        if "way" not in b:
            continue
        ring = corners(b)
        a = math.radians(b["way"])
        n, side = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)])
        front, across = (ring @ n).max(), ring @ side
        lo, hi = across.min() + 0.2, across.max() - 0.2
        strip = lambda far: shapely.Polygon([n * front + side * lo, n * front + side * hi, n * (front + far) + side * hi, n * (front + far) + side * lo])
        most, least = (6, 2.5) if b.get("guess") else (DRIVE, 5.5)
        near = shapely.union_all(ground.geometries[ground.query(strip(DRIVE))]).intersection(strip(DRIVE + 1))
        long = next((d for d in np.arange(1, most, 0.5) if strip(d + 0.5).difference(strip(d)).intersection(near).area > 0.5 * 0.5 * (hi - lo)), least)
        way = strip(long).difference(shapely.union_all(tree.geometries[tree.query(strip(long))]))
        if way.is_empty:
            continue
        way = max(shapely.get_parts(way), key=lambda p: p.intersection(strip(0.5)).area)  # not what lies behind another house
        if way.intersection(strip(2)).area > 0.6 * strip(2).area:
            out.append(way)
    return shapely.union_all(out)


def rows_of(kind, p):
    """Lines of the output for a piece, its corners on the grid. The game cuts them into triangles, which goes wrong where a hole touches another or the outline: there it is cut in two."""
    todo, out = [g for g in shapely.get_parts(shapely.set_precision(p, UNIT)) if g.area > 0], []
    while todo:
        p = todo.pop()
        rings = shapely.get_rings(p)
        hole = next((h for h in rings[1:] if any(h is not o and h.intersects(o) for o in rings)), None)
        if hole is None:
            out.append([kind, *(np.r_[at[:1], np.diff(at, axis=0)].ravel().tolist() for at in (np.round(np.array(r.coords)[:-1] * [1, -1] / UNIT).astype(int) for r in rings))])
            continue
        west, south, east, north = p.bounds
        x = round(hole.centroid.x / UNIT) * UNIT
        for half in (shapely.box(west - 1, south - 1, x, north + 1), shapely.box(x, south - 1, east + 1, north + 1)):
            todo += [g for g in shapely.get_parts(shapely.intersection(p, half, grid_size=UNIT)) if g.area > 0]
    return out


def read(raw, data, boxes, year, rows, others):
    land = lambda boxes: shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in boxes])
    area = land(boxes).difference(land(others)).intersection(shapely.box(*far_layers.land(data)))  # where two places overlap it is the first one's; nothing beyond the edge of the ground
    west, south, east, north = area.buffer(AROUND).bounds
    photo = Photo(raw / "west", year)
    edges, fences = lines(raw, "kommunikation", ("Vägkant",), (west, south, east, north)), lines(raw, "markdetaljer", ("Mur", "Staket", "Häck"), (west, south, east, north))
    edges += bridged(edges)
    outline = lambda b: shapely.make_valid(shapely.Polygon(corners(b), [np.reshape(h, (-1, 2)) / 10 for h in b["r"][1:]]))
    houses = np.array([outline(b) for f in ("far-houses", "buildings") for b in json.loads((data / f"{f}.json").read_text())["buildings"]])
    trees = [shapely.STRtree(g) for g in (edges, fences, houses)]
    kinds = [], []
    for x in np.arange(west // TILE * TILE, east, TILE):
        for y in np.arange(south // TILE * TILE, north, TILE):
            square = shapely.box(x, y, x + TILE, y + TILE).intersection(area)
            if square.is_empty:
                continue
            wide = shapely.box(x, y, x + TILE, y + TILE).buffer(AROUND, join_style="mitre")
            e, f, h = ([t.geometries[i] for i in t.query(wide, "intersects")] for t in trees)
            for out, shape in zip(kinds, paved(photo, tuple(map(round, wide.bounds)), e, f, shapely.union_all(h))):
                out.append(shape.intersection(square))
    asphalt, slabs = (shapely.union_all(k, grid_size=0.01) for k in kinds)
    asphalt = shapely.union_all([asphalt, *(shapely.Polygon([(x, -z) for x, z in yard]).intersection(area) for yard in YARDS)], grid_size=0.01)
    built = shapely.union_all([g for g in houses if g.intersects(area)])
    gates(rows, asphalt.union(slabs), built)
    asphalt = asphalt.union(drives(rows, asphalt.union(slabs), built).intersection(area)).difference(slabs).difference(built)
    out = []
    for kind, shape in enumerate((asphalt, slabs)):
        whole = shapely.union_all([p for p in shapely.get_parts(shape) if p.geom_type == "Polygon" and p.area >= LEAST / 2 and not p.buffer(-0.25).is_empty]).simplify(0.1)
        grid = [shapely.box(x, y, x + CUT, y + CUT) for x in np.arange(west // CUT * CUT, east, CUT) for y in np.arange(south // CUT * CUT, north, CUT)]
        for p in shapely.get_parts(shapely.intersection(whole, grid)).tolist() if not whole.is_empty else []:
            out += rows_of(kind, p)
    return sorted(out, key=lambda l: (l[1][0], l[1][1], l[0]))


def main(raw, data, only=None):
    text = lambda rows: ",\n".join(json.dumps(r, separators=(",", ":")) for r in rows)
    everywhere = places()
    if only not in (None, *everywhere):
        raise SystemExit(f"No place {only}")
    far_layers.main(data)  # no paving lies under a house of today
    before = []
    for name, (boxes, *_, year, path, _) in everywhere.items():
        if only in (None, name):
            houses = json.loads(path.read_text())
            rows = read(raw, data, boxes, year, houses, before)
            path.write_text(f"[\n{text(houses)}\n]\n")
            far_layers.PAVING.mkdir(exist_ok=True)
            (far_layers.PAVING / f"{name}.json").write_text(f"[\n{text(rows)}\n]\n")
            print(name, len(rows), "pieces,", sum(len(r) // 2 for l in rows for r in l[1:]), "corners", flush=True)
        before += boxes
    far_layers.main(data)


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]), *sys.argv[3:4])
