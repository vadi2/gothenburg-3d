"""Villas and rows beyond the old edge by the hundred: outlines, eaves, colours, the shape of every roof and which way the garages open, read by machine (T69). Any place within the city's survey; one list of houses a place, which far_houses.py finds.

A NEW PLACE, from start to end (RAW_DIR: the same folder every time, it keeps what was downloaded, some 250 MB; run all of it with python3 -I):
 1. pipeline/far/<place>.json: {"boxes": [[x0, z0, x1, z1], ...], "seen": []}, in m, x east and z south. Boxes of two places may touch, not overlap. Take the name of the place, small letters and hyphens. The ground of the game ends at x -6592 and 6368, z -5152 and 6750.
 2. pipeline/western_villas.py RAW_DIR public/data <place>        writes pipeline/far/<place>-houses.json. "No survey": see MÖLNDAL below.
 3. pipeline/garage_fronts.py RAW_DIR public/data <place>         the wall of each garage that has the gate, `way`: off the paved ground in the photo. Again after every run of 2, whose list comes without it.
 4. pipeline/far_houses.py RAW_DIR public/data lists              puts all lists together as public/data/far-houses.json. What is no longer in a list goes.
 5. src/yards/far/<place>.js: export const BUILT = [the same boxes], HEDGED = BUILT; without it the plain boxes of the horizon stay, and the hedges that were made up. What stands across the edge and is still a box: ACROSS there; a second box for a real house: GONE. tests/far-houses.mjs names them.
    Then pipeline/far_hedges.py RAW_DIR public/data <place>: the real hedges, from the city's survey, into pipeline/far-hedges/<place>.json. Again after 4, for they stop at houses.
 6. pipeline/far_drives.py RAW_DIR public/data <place>           writes pipeline/far-paving/<place>.json: drives, lanes, car parks and patios, from the survey and the photo, and a `way` for the garages that 3 was not sure of; so run 4 again after it. The game leads paths to the doors itself (src/features/far-paving.js).
 7. LOOK, in the game from the air and against the photo (RAW_DIR/west), roof by roof. About one villa in four has the wrong roof: most often hips and wings taken for a plain ridge, and flat ones for gables. Put what you see into "seen":
    [x, z of the middle, class, words], words as in src/buildings/gables.js or "flat"; classes as in classify.js (detached, terrace, apartments, garage, annexe, school, retail, ...). Then 2 to 4 and 6 again. Rows of homes: "homes", see SEEN; courts: "cut", see CUT. Low roofs between two houses are missing, or half of them: "links": true, see links().
    Look too for houses that float or sink (their ground: farGround in src/features/eastern-estates.js), for a school or a block taken for a villa, and for new houses that the survey does not have yet:
    "more": [[[x, z], ... the corners], height of the eaves above the ground, class, words]. One that has been pulled down: the class "gone" in "seen", with its middle to within 2 m: a new roof is often close by.
    "sheds": true, and what is an annexe but touches no house becomes a shed, with a ridge if its roof has the colour of tiles.
 8. What no source here knows: walls, windows, doors. The walls come by chance as in classify.js. A look for a block or a row: a file of your own in src/buildings/districts/ with one line in index.js. A row gets a door in all unless its look says more: homeDoors() in home-doors.js.
 9. What 6 doesn't see, under trees and in deep shade: YARDS, PAVED, GRAVEL and ROWS in src/yards/far/<place>.js, see src/yards/far.js; not where 6 has it already. Streets are Team A's. Look at the memory as well: merged or instanced pieces, and the megabytes in the pull request. Where OpenStreetMap has the bays one by one, far_osm_ground.py draws car parks, drives and paths by itself.
Two sessions with two places meet in no file: public/data/far-houses.json, far-hedges.json and far-paving.json are not in git, far_layers.py (and the build) puts them together. A file of looks for your place: its line in districts/index.js goes under your own number.

MÖLNDAL and all else outside the city has no survey: then this stops and says so; open_places.py makes such a place, doors, drives and hedges too (T55). Outlines come from OpenStreetMap or Overture Maps there, heights are guesses by the kind of house, and the photo is orto_2021 ("year": 2021). "unsurveyed": 1 in <place>.json does that, with villas as high as their shadows say near Sävenäs: see unsurveyed.py (T67). Lists made otherwise: pipeline/stensjon-far.json and enerbacken.json (T64, #1970), added to LISTS.

Outlines and eaves: the city's base map and its height model, as in measure_heights.py. Colours: its aerial photo of 2025, as in roof_colours.py. All CC0. The photo goes to RAW_DIR/west, one tile of 250 m at a time.
The survey has no ridges, so they come off the photo: the sun stands in the south-west, and two slopes of one roof differ in brightness where they meet. See words(). Of 301 villas of Nya Varvet, Hagen, Påvelund and Guldringen
whose roofs had been read by eye it gives 231 the same shape; most of the others are hips and wings that it takes for a plain ridge. western-villas-seen.json has what an eye saw better there: docs/reference/hagen.md.
A row has r, h, c, k, g and e as in far_houses.py, and `words`: the roof in the words of gables.js, which districts/western-villas.js and the lists of looks beside it make a roof of.
"""
import io, json, math, pathlib, sys, time, urllib.request

import numpy as np
import shapely
import shapely.ops
import tifffile
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import far_layers
import measure_heights as heights
from far_houses import lists, of_areas
import roof_colours
from far_tanks import round_ones
from roof_tone import toned
from unsurveyed import LOW as SHEDS, Unsurveyed

HERE = pathlib.Path(__file__).resolve().parent
OF_UNSURVEYED = "unsurveyed", "drawn", "streets", "nodrive", "leave", "courts", "fronts", "yards"  # what else a place without a survey may say, for unsurveyed.py and ways_to_houses.py
PLACES = HERE / "far"  # <place>.json: what is asked for; <place>-houses.json: the houses
AREAS = {  # of the west, from before PLACES; boxes x0, z0, x1, z1, m, the same as in BUILT of src/yards/far/hagen-to-the-sea.js
    "hagen-far-west": [(-5525, 2900, -5195, 3860), (-5525, 3860, -5300, 3960), (-5525, 3960, -5390, 4040), (-5525, 4040, -5455, 4095), (-5195, 2900, -5110, 3240), (-5195, 3558, -5000, 3640), (-5195, 3640, -5045, 3660), (-5195, 3660, -5100, 3734), (-5195, 3734, -5150, 3800)],
    "hagen-shops": [(-5525, 3640, -4940, 4205)],
    "hagen-coast": [(-6000, 2500, -5525, 4205), (-5525, 2500, -5000, 2900)],
    "pavelund-west": [(-6000, 4205, -5000, 5168)],
    "onnered-north": [(-6000, 5168, -4962, 5950), (-4962, 5725, -4500, 5950)],
    "onnered-south": [(-6000, 5950, -4500, 6760)],
}
# What an eye saw better on the photo than the rules below, in western-villas-seen.json, by area: x and z of the middle, m; class; words, "flat" for a flat roof; for the class "row", a straight row under one roof, which way its doors look and how many homes it has (straight()); for "homes", a row in steps, which way the walls between them go (homes() cuts it there);
# and for a row whose outline is wrong in the survey its first home, x, z, ..., and how far from there the others stand
# "pieces": such a row whose homes stand back from each other or have wings, each home cut out of the outline as it is. "gone" does for what is no house either, such as a garage under a yard
SEEN = json.loads(pathlib.Path(__file__).with_name("western-villas-seen.json").read_text())
CUT = {  # by the middles of outlines that are one house: its courts, the lines along which its roofs meet, x, z in m, and of each part, by a spot in it, how high its roof lies above the sea; None: as it is. Read off the photo
    "hagen-shops": [
        ([(-5099, 3839), (-5092, 3801), (-5025, 3791), (-5007, 3835)],  # the office with roofs of green sheet round a rock: low sides outwards, high ones inwards, and glass over its hall
         [[(-5099.5, 3819.7), (-5080.3, 3795.4), (-5077, 3798.4), (-5093.6, 3827.5)], [(-5079.6, 3787.7), (-5065, 3776.7), (-5065, 3783), (-5071.3, 3790.4)], [(-5035, 3780), (-5026.3, 3789.2), (-5029.1, 3791.7), (-5034.6, 3788)],
          [(-5025, 3795.4), (-5000, 3817), (-5004.1, 3821.4), (-5028, 3799.2)], [(-4994.1, 3841.7), (-4988.6, 3839.7), (-4986.6, 3845.9), (-4990.3, 3848)]],
         [[(-5135, 3867.7), (-5048.3, 3758)], [(-5050, 3758.7), (-4975, 3862.7)], [(-5053.6, 3753.4), (-5053.6, 3806.7)], [(-5045, 3753.4), (-5045, 3806.7)]],
         [(-5049, 3785, 41.5), (-5062, 3790, 40.3), (-5035, 3795, 40.3), (-5110, 3830, 35.5), (-5000, 3805, 35.5)], ("office", "flat")),
        ([(-5244, 4042), (-5272, 4044), (-5239, 4005)], [], [[(-5287.3, 4031.3), (-5250, 4076)], [(-5279.6, 4028.4), (-5242.4, 4073.1)], [(-5267.3, 4013.1), (-5230, 4057.8)], [(-5259.6, 4010.4), (-5222.4, 4055.1)]], [], ("retail", "flat")),  # the hall with red roofs, two strips of glass between them
        ([(-5107, 4100)], [], [[(-5104, 4070), (-5101, 4130)]], [], ("retail", "flat")),  # one with a white roof and a dark one
        ([(-5090, 3947)], [], [[(-5099.5, 3925), (-5101, 3965)]], [], ("retail", "flat")),  # half tiles, half glass and pale sheet
    ],
    "pavelund-west": [
        ([(-5499.6, 4720.6)], [[(-5540, 4724.2), (-5460, 4726.3), (-5460, 4740), (-5540, 4740)]], [], [], ("terrace", "")),  # without the terraces along its south side
    ],
}
WEST, EAST, FAR, SOUTH, MIDDLE, NORTH = 141400, 144000, 6391400, 6392600, 6395600, 6398600  # EPSG:3007, of the ground under AREAS: three sheets, one north of the other
STRIP = 2000  # m: the ground comes in squares of this size, EPSG:3007, whatever place asks for them
DRAWN = -6592, -5152, 6368, 6750  # x0, z0, x1, z1, m: as far as the game has ground, public/data/outskirts.bin
AROUND = 150  # m round a place that is read as well
YEAR, TILE, PER_M = 2025, 250, 8  # of the photo: m to a tile, pixels to a metre
NEXT, TILES = 0.5, 38  # m: what stands nearer to a house is built onto it; and how much redder than blue a roof of tiles is, of 255
LEAST, HOME, LOW, LINK = 10, 45, 1.9, 250  # m2: smaller outlines are left out, and smaller ones than HOME are sheds and garages; m: what has lower eaves is one too; m2: the largest roof between houses, for links()
PHOTOS = "https://opengeodata.goteborg.se/services/ortofoto/wms/v1?service=WMS&version=1.3.0&request=GetMap&styles=&crs=CRS:84&format=image/jpeg"


class Photo:
    def __init__(self, folder, year=YEAR):
        self.folder, self.year, self.open = folder, year, {}
        folder.mkdir(parents=True, exist_ok=True)

    def tile(self, i, j):
        path = self.folder / f"{self.year}_{i}_{j}.jpg"
        if not path.exists():
            lon, lat = lambda x: heights.ORIGIN[0] + x / heights.M_LON, lambda y: heights.ORIGIN[1] + y / heights.M_LAT
            box = lon(i * TILE), lat(j * TILE), lon((i + 1) * TILE), lat((j + 1) * TILE)
            data = urllib.request.urlopen(f"{PHOTOS}&layers=orto_{self.year}&width={TILE * PER_M}&height={TILE * PER_M}&bbox={','.join(f'{v:.8f}' for v in box)}", timeout=180).read()
            Image.open(io.BytesIO(data)).verify()
            path.write_bytes(data)
            time.sleep(0.5)
        if (i, j) not in self.open:
            self.open[i, j] = np.asarray(Image.open(path).convert("RGB"))
        return self.open[i, j]

    def crop(self, x0, y0, x1, y1):
        """Pixels of a box in metres east and north, its north-western corner first."""
        out = np.zeros((round((y1 - y0) * PER_M), round((x1 - x0) * PER_M), 3), np.float32)
        left, top, side = round(x0 * PER_M), round(-y1 * PER_M), TILE * PER_M
        for i in range(math.floor(x0 / TILE), math.floor(x1 / TILE) + 1):
            for j in range(math.floor(y0 / TILE), math.floor(y1 / TILE) + 1):
                a, b = i * side - left, -(j + 1) * side - top
                u0, u1, v0, v1 = max(a, 0), min(a + side, out.shape[1]), max(b, 0), min(b + side, out.shape[0])
                if u0 < u1 and v0 < v1:
                    out[v0:v1, u0:u1] = self.tile(i, j)[v0 - b:v1 - b, u0 - a:u1 - a]
        return out


def biggest(p):
    return max(getattr(p, "geoms", [p]), key=lambda g: g.area)


def ring_of(p):
    """The outline in decimetres, clockwise, without slits, spikes and corners that nobody sees."""
    p = biggest(p.buffer(0.2, join_style=2).buffer(-0.4, join_style=2).buffer(0.2, join_style=2))
    ring = np.round(np.array(shapely.Polygon(p.exterior).simplify(0.25).exterior.coords[:-1]) * 10).astype(int)
    return ring[::-1] if shapely.Polygon(ring).exterior.is_ccw else ring


def homes(p, turn):
    """A row in steps, cut where one home stands back from the next: along every short piece of wall that shows there. turn: which way the walls between the homes go, degrees from east over north."""
    ring = np.array(p.simplify(0.1).exterior.coords)
    d = np.diff(ring, axis=0)
    a = math.radians(turn)
    size, q, out = np.hypot(*d.T), np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)])
    at = np.sort((ring[:-1] @ out)[(np.abs(d @ q) > 0.98 * size) & (size > 0.5)])
    cuts = [np.mean(g) for g in np.split(at, np.nonzero(np.diff(at) > 3)[0] + 1)]
    far = lambda o, a: o * out + a * q
    parts = [p.intersection(shapely.Polygon([far(a, -9999), far(b, -9999), far(b, 9999), far(a, 9999)])) for a, b in zip(cuts, cuts[1:])]
    return [k for k in map(biggest, (k for k in parts if k.area > 0)) if k.area > HOME]


def straight(p, n):
    """A straight row of n homes under one roof, cut across its long side."""
    a, b, c, d = np.array(p.minimum_rotated_rectangle.exterior.coords[:4])
    if math.dist(a, b) < math.dist(b, c):
        a, b, c, d = b, c, d, a
    at = lambda s, e, i: s + (e - s) * i / n
    return [shapely.Polygon([at(a, b, i), at(a, b, i + 1), at(d, c, i + 1), at(d, c, i)]) for i in range(n)]


def joined(lines):
    """One house of the survey whose outline comes in pieces that are not closed: where the end of one is near another, they are taken to meet."""
    ends = [q for c in lines for q in (c[0], c[-1])]
    links = [shapely.LineString([a, min((b for b in ends if 0 < math.dist(a, b) < 12), key=lambda b: math.dist(a, b), default=a)]) for a in ends]
    closed = shapely.polygonize(list(shapely.node(shapely.union_all([*map(shapely.LineString, lines), *links])).geoms)).geoms
    return biggest(shapely.unary_union(list(closed))) if closed else shapely.Polygon(lines[0])  # one piece with its ends far apart: straight from one to the other, as measure_heights.py has it


def parts(whole, courts, cuts):
    """A house without its courts, in the parts between its cuts."""
    to_east = lambda line: [(x, -z) for x, z in line]
    pieces = [shapely.difference(whole, shapely.union_all([shapely.Polygon(to_east(c)) for c in courts]))] if courts else [whole]
    for c in cuts:
        pieces = [q for p in pieces for q in shapely.ops.split(p, shapely.LineString(to_east(c))).geoms]
    return [p for p in pieces if p.area > LEAST]


def links(raw):
    """The low roofs between houses that stand higher: outlines and their corners. The base map draws no line where such a roof meets a house, so its own lines are open there and end by the walls."""
    lines = list(heights.contours(raw))
    is_open = [math.dist(c[0, :2], c[-1, :2]) > 0.05 for c in lines]
    houses = [shapely.make_valid(shapely.Polygon(c[:, :2])) for c, o in zip(lines, is_open) if not o and len(c) > 3]
    walls, own = shapely.STRtree([h.boundary for h in houses]), [c for c, o in zip(lines, is_open) if o]
    to_wall = []
    for c in own:
        for end in map(shapely.Point, (c[0, :2], c[-1, :2])):
            k = walls.query_nearest(end, max_distance=1)
            if len(k):
                a, b = shapely.shortest_line(end, walls.geometries[k[0]]).coords
                to_wall.append(shapely.LineString([a, (b[0] + (b[0] - a[0]) * 0.01, b[1] + (b[1] - a[1]) * 0.01)]))  # a little further, or rounding leaves a gap
    drawn = shapely.union_all([shapely.LineString(c[:, :2]) for c in own])
    whole, standing = shapely.union_all([drawn, *to_wall, *(h.boundary for h in houses)]), shapely.union_all(houses)
    out = []
    for p in shapely.polygonize([shapely.node(whole)]).geoms:
        if LEAST * 0.8 < p.area < LINK and not standing.contains(p.representative_point()) and p.boundary.intersection(drawn.buffer(0.02)).length > 1:
            near = [q for c in own for q in c if p.distance(shapely.Point(q[:2])) < 0.3]
            out.append((p, np.array([*near, near[0]])))
    return out


def as_seen(p, h, photo, beside=None):
    """The picture round a roof, how far it lies from there north in it, as the house leans, and the corner of the picture. beside: or how far east and south of it that is, m."""
    x0, y0, x1, y1 = p.bounds
    m = 2 + h * 0.6
    box = math.floor(x0 - m), math.floor(y0 - m), math.ceil(x1 + m), math.ceil(y1 + m)
    px = photo.crop(*box)
    ring = lambda lean: [((x - box[0]) * PER_M, (box[3] - y - lean * h) * PER_M) for x, y in p.exterior.coords[:-1]]
    if beside:
        right, down = beside
        return px, [(a + right * PER_M, b + down * PER_M) for a, b in ring(0)], lambda x, y: (((x - box[0] + right) * PER_M).astype(int), ((box[3] - y + down) * PER_M).astype(int))
    lean = max(roof_colours.leans(p.centroid.y), key=lambda q: roof_colours.edges(px, ring(q)))
    return px, ring(lean), lambda x, y: (((x - box[0]) * PER_M).astype(int), ((box[3] - y - lean * h) * PER_M).astype(int))


def colour(px, ring, old=None):
    im = Image.new("L", px.shape[1::-1])
    ImageDraw.Draw(im).polygon(ring, fill=255)
    on = np.asarray(im) > 0
    for _ in range(6):  # away from the edge
        im = im.filter(ImageFilter.MinFilter(3))
        if (np.asarray(im) > 0).sum() < 120:
            break
        on = np.asarray(im) > 0
    k = roof_colours.dominant(px[on])
    if k is None:
        return False
    k = "#" + "".join(f"{min(255, int(v / 8 + 0.5) * 8):02x}" for v in k)
    return toned(k) if old else k


def middle(p):
    """x, z of the middle of the box round a roof."""
    return (p.bounds[0] + p.bounds[2]) / 2, -(p.bounds[1] + p.bounds[3]) / 2


def by_hand(p):
    """The colour that "tones" gives a roof, or None."""
    return next((k for x, z, k in SEEN["tones"] if math.dist((x, z), middle(p)) < 3), None)


def words(p, px, place):
    """A roof in the words of gables.js. Brightness on a grid along and across the house: how much of its spread is gone once it is cut where a ridge along it would lie, one across it, or a ridge with hips at both ends."""
    r = np.array(p.minimum_rotated_rectangle.exterior.coords)
    a, b = sorted((r[1] - r[0], r[2] - r[1]), key=lambda v: -np.hypot(*v))
    L, W = np.hypot(*a), np.hypot(*b)
    u, v = np.meshgrid((np.arange(32) + 0.5) / 32 - 0.5, (np.arange(24) + 0.5) / 24 - 0.5, indexing="ij")
    x, y = r[:4, 0].mean() + a[0] * u + b[0] * v, r[:4, 1].mean() + a[1] * u + b[1] * v
    i, j = place(x, y)
    u, v = u * L, v * W
    inside = shapely.contains_xy(p, x, y) & (np.abs(u) < L / 2 - 0.7) & (np.abs(v) < W / 2 - 0.7)
    light = np.log(px.mean(2)[np.clip(j, 0, px.shape[0] - 1), np.clip(i, 0, px.shape[1] - 1)] + 12)
    spread = lambda on: np.abs(light[on] - np.median(light[on])).sum() if on.sum() > 5 else 0
    cut = lambda *parts: 1 - sum(spread(inside & q) for q in parts) / (spread(inside) + 1e-6)
    end = np.abs(u) > L / 2 - W / 2 + np.abs(v)
    along, across, hips = cut(v > 0, v <= 0), cut(u > 0, u <= 0), cut((v > 0) & ~end, (v <= 0) & ~end, end & (u > 0), end & (u <= 0))
    hip = hips > max(along, across) + 0.15 and hips > 0.2
    if p.area < 0.86 * L * W:
        return "W Hip" if hip else "W"
    if hip:
        return "Hip"
    return "V" if across > max(0.1, along + 0.05) and L < 1.5 * W else ""


def coverage(path, west, south, east, north):
    """The laser-scanned ground there, from the city's height model: m above the sea, a value to CELL m, kept in `path`."""
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        data = urllib.request.urlopen(f"{heights.SITE}/services/hojdmodell/wcs/v2?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=hojdmodell-v2__hojdgrid&FORMAT=image/tiff"
                                      f"&SCALEFACTOR={0.5 / heights.CELL}&SUBSET=E({west},{east})&SUBSET=N({south},{north})", timeout=180).read()
        if tifffile.imread(io.BytesIO(data)).shape != ((north - south) // heights.CELL, (east - west) // heights.CELL):
            raise SystemExit(f"{path.name} came incomplete: run this again")
        path.write_bytes(data)
    return tifffile.imread(path)


class OldGround:
    """That under AREAS, in the three sheets their houses were measured with. The server rounds each request a little differently, up to 1 m: with other sheets half of the eaves would move by a decimetre or two."""
    def __init__(self, folder):
        rows = [NORTH, MIDDLE, SOUTH, FAR]
        self.ground = np.vstack([coverage(folder / f"west-{low}.tif", WEST, low, EAST, high) for high, low in zip(rows, rows[1:])])

    def at(self, x, y):
        return self.ground[((NORTH - y) / heights.CELL).astype(int), ((x - WEST) / heights.CELL).astype(int)]


class Ground:
    """That anywhere else, in squares of STRIP m."""
    def __init__(self, folder):
        self.folder, self.open = folder, {}

    def square(self, i, j):
        if (i, j) not in self.open:
            self.open[i, j] = coverage(self.folder / f"ground-{i}-{j}.tif", i * STRIP, j * STRIP, (i + 1) * STRIP, (j + 1) * STRIP)
        return self.open[i, j]

    def at(self, x, y):
        """At points in EPSG:3007."""
        i, j, out = (x // STRIP).astype(int), (y // STRIP).astype(int), np.zeros(len(x))
        for a, b in {*zip(i.tolist(), j.tolist())}:
            on = (i == a) & (j == b)
            out[on] = self.square(a, b)[(((b + 1) * STRIP - y[on]) / heights.CELL).astype(int).clip(0, STRIP // heights.CELL - 1), ((x[on] - a * STRIP) / heights.CELL).astype(int)]
        return out


KEYS = {  # what a pipeline/far/<place>.json may hold, one a line and by the alphabet: two branches that each add one do not meet
    "about",
    "asphalt",  # far_paving.py
    "bare",  # far_paving.py
    "boxes",
    "cut",
    "drives",  # far_paving.py
    "gone",  # far_hedges.py
    "joined",  # far_small_streets.py
    "links",
    "more",
    "nopath",  # ways_to_houses.py
    "photos",  # far_paving.py
    "seen",
    "sheds",
    "slabs",  # far_paving.py
    "street",  # far_paving.py
    "toned",  # the photo is that of 2021: roofs in the tones of 2025 (roof_tone.py)
    "unpaved",  # far_paving.py
    "walked",  # far_small_streets.py
    "walls",  # far_paving.py
    "wide",  # far_osm_ground.py
    "year",
}


def places():
    """{name: (boxes, seen, cut, more, whether to look for links(), year of the photo, file for the houses, whether small ones apart are sheds)}: those of the west, and every pipeline/far/<place>.json."""
    out = {name: (boxes, SEEN.get(name, []), CUT.get(name, []), SEEN["more"].get(name, []), False, YEAR, HERE / f"{name}.json", False) for name, boxes in AREAS.items()}
    for path in sorted(PLACES.glob("*.json")):
        if not path.stem.endswith("-houses"):
            place = json.loads(path.read_text())
            if unknown := place.keys() - KEYS - set(OF_UNSURVEYED):
                raise SystemExit(f"{path.name}: nobody reads {', '.join(sorted(unknown))}")
            for x0, z0, x1, z1 in place["boxes"]:
                if not (DRAWN[0] <= x0 < x1 <= DRAWN[2] and DRAWN[1] <= z0 < z1 <= DRAWN[3]):
                    raise SystemExit(f"{path.name}: box {x0}, {z0}, {x1}, {z1} is not from north-west to south-east, or reaches past the ground of the game, {DRAWN}")
            if place["boxes"]:  # none: only the gardens round houses that come from elsewhere
                out[path.stem] = place["boxes"], place.get("seen", []), place.get("cut", []), place.get("more", []), place.get("links", False), place.get("year", YEAR), PLACES / f"{path.stem}-houses.json", place.get("sheds", False)
    return out


def main(raw, data, only=None):
    city = raw / "city"
    heights.outlines(city)
    squares, everywhere = Ground(raw / "ground"), places()
    far_layers.main(data)
    areas = [b["r"][0] for b in json.loads((data / "far-houses.json").read_text())["buildings"] if of_areas(b)]  # they are in no list
    if only and only not in everywhere:
        raise SystemExit(f"No place {only}: write pipeline/far/{only}.json first")
    for name, (boxes, seen_here, cut_here, more_here, linked, year, path, sheds) in everywhere.items():
        if only and name != only:
            continue
        area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in boxes])
        west, south, east, north = area.buffer(AROUND).bounds
        photo, asked = Photo(raw / "west", year), json.loads((PLACES / f"{name}.json").read_text()) if name not in AREAS else {}
        heights.REACH = (west, south), (east, north)
        mapped = Unsurveyed(raw, data, name, area, photo, PER_M, asked.get("drawn", [])) if asked.get("unsurveyed") else None
        shapes, corners = (mapped.shapes, [()] * len(mapped.shapes)) if mapped else heights.roofs(city)
        if linked:
            low = links(city)
            closed = [math.dist(c[0], c[-1]) < 0.05 for c in corners]
            keep = [k for k, p in enumerate(shapes) if closed[k] or not any(p.intersection(q).area > 0.3 * min(p.area, q.area) for q, _ in low)]
            shapes, corners = np.array([*(shapes[k] for k in keep), *(q for q, _ in low)]), [*(corners[k] for k in keep), *(c for _, c in low)]
        if not any(area.contains(p.centroid) for p in shapes):
            raise SystemExit(f"{name}: No survey, the city's base map has no roof in these boxes. See MÖLNDAL at the top of western_villas.py")
        ground = OldGround(raw / "ground") if name in AREAS else squares
        rings = [b["r"][0] for b in json.loads((data / "buildings.json").read_text())["buildings"]] + [b["r"][0] if isinstance(b["r"][0], list) else b["r"] for f in lists() if f != path and f.exists() for b in json.loads(f.read_text())]
        there = {str(r) for r in rings} | ({str(b["r"]) for b in json.loads(path.read_text())} if path.exists() else set())  # its own from the last run are not in its way
        rings += [r for r in areas if str(r) not in there]
        others = [np.array(r).reshape(-1, 2) / 10 for r in rings]
        taken = [shapely.make_valid(shapely.Polygon(o)) for o in others if area.distance(shapely.LineString(o)) < 60]
        homes_here = [t for t in taken if t.area >= HOME]
        used, rows, left = shapely.union_all(taken) if taken else shapely.Polygon(), [], {(x, z): hand for x, z, *hand in seen_here}
        works = PLACES.parent / "works" / f"{name}.json"  # a place of works and shops, see works_ground.py: what a house is there that "seen" does not name; tanks are far_tanks.py's
        said = json.loads(works.read_text()) if works.exists() else {}
        rest = said.get("rest")
        queue, whole = [], set()  # a roof, its corners with their heights (of `more` only how high the eaves are above the ground, m), and what is said of it by hand; the outlines that CUT has
        if said.get("tanks"):
            whole.update(k for ks, *_ in round_ones(shapes) for k in ks)
        for middles, courts, cuts, tops, hand in cut_here:
            mine_too = [k for k, p in enumerate(shapes) if p.area > 60 and any(math.dist((p.centroid.x, -p.centroid.y), m) < 4 for m in middles)]
            whole.update(mine_too)
            points = np.vstack([corners[k][:-1] for k in mine_too])
            for q in parts(joined([corners[k][:, :2] for k in mine_too]), courts, cuts):
                top, *own = next(((t, *c) for x, z, t, *c in tops if q.contains(shapely.Point(x, -z))), (None,))  # with a class of its own, if one stands there
                queue.append((q, np.array([[0, 0, top]]) if top else points, [*own, hand[1]] if own else hand))
        if mapped and more_here:
            raise SystemExit(f"{name}.json: \"more\" is for places with a survey, here it is \"drawn\"")
        for ring, height, *hand in more_here:
            p = shapely.Polygon([(x, -z) for x, z in ring])
            if not p.is_valid or not area.contains(p.centroid):
                raise SystemExit(f"{name}.json: the house in \"more\" that begins at {ring[0]} crosses itself or lies outside the boxes")
            queue.append((p, height, hand))
        for k in mapped.by_turn() if mapped else np.argsort(-shapely.area(shapes)):
            if k in whole:
                continue
            p, points = shapes[k], k if mapped else corners[k][:-1]
            if p.area < LEAST or not area.contains(p.centroid):
                continue
            hand = mapped and mapped.drawn.get(k) or next((left.pop(m) for m in list(left) if min(math.dist(m, middle(p)), math.dist(m, (p.centroid.x, -p.centroid.y))) < (2 if left[m][0] == "gone" else 6)), None)
            if hand and hand[0] == "gone":
                print("gone:", [round(v, 1) for v in middle(p)], round(p.area), "m2")
                continue
            if hand and hand[0] == "row":
                _, w, turn, n = hand
                queue += [(q, points, ("terrace", w, turn, n)) for q in straight(p, n)]
            elif hand and hand[0] == "pieces":
                _, w, turn, n = hand
                queue += [(biggest(q.intersection(p)), points, ("terrace", w, turn, n)) for q in straight(p, n)]
            elif hand and hand[0] == "homes":
                _, w, turn, *row = hand
                hand = "semidetached_house" if mapped else "terrace", w
                for q in [shapely.Polygon([(x + i, -z - j) for x, z in row[0]]) for i, j in row[1]] if row else homes(p, turn):
                    near = [] if mapped else points[shapely.distance(q, shapely.points(points[:, :2])) < 0.5]
                    queue.append((q, near if len(near) > 1 else points, hand))
            else:
                queue.append((p, points, hand))
        for p, points, hand in queue:
            free = p.difference(used.buffer(0.02, join_style=2))
            if free.area < 0.6 * p.area:
                if isinstance(points, (int, float)):
                    print('left out of "more", for another house has its ground:', [round(v, 1) for v in middle(p)])
                continue
            r = ring_of(free)
            q = shapely.Polygon(r / 10)
            if len(r) < 4 or not q.is_valid or q.area < LEAST * 0.8:
                continue
            if mapped:
                c, w, *told = hand or mapped.told(points)
                h = told[0] if told else mapped.height(points, c, mapped.shapes[points])  # of the whole house, also for one that `homes` cut
                px, seen, place = as_seen(q, max(h, 8), photo, mapped.beside[points])
                if w is None and not hand and c not in SHEDS and q.area >= HOME:
                    w = words(q, px, place)
                b = {"r": r.reshape(-1).tolist(), "h": round(h * 10), "e" if told and c not in {*SHEDS, "annexe"} or c in ("detached", "semidetached_house") else "g": 1, "c": c}
                rows.append({**b, **({"k": tone} if (tone := by_hand(q) or colour(px, seen, asked.get("toned"))) and tone != "#ffffff" else {}), **({} if w is None else {"words": w})})
                used = shapely.union(used, q)
                continue
            x, y = heights.TO_CITY.transform(heights.ORIGIN[0] + r[:, 0] / 10 / heights.M_LON, heights.ORIGIN[1] + r[:, 1] / 10 / heights.M_LAT)
            g = ground.at(x, y)
            if isinstance(points, (int, float)):
                h = points
            else:
                lo, hi, z = float(g.min()), float(g.max()), float(np.percentile(points[:, 2], 40))
                h = z - lo - heights.lift(lo, hi, z - lo, q.area)
            px, seen, place = as_seen(q, max(h, 2), photo)
            if hand:
                c, w, *front = hand
            elif rest and q.area >= HOME and h >= LOW:
                c, w = rest
            elif q.area >= HOME and h >= LOW:
                c, w = "detached", words(q, px, place)
            else:
                c, w = "garage" if q.area >= 14 and q.distance(used) > 0.3 else "annexe", None
            b = {"r": r.reshape(-1).tolist(), "h": round(max(h, 2.4 if w is not None else 2.2) * 10), "g" if h < LOW else "e": 1, "c": c}
            if courts := [ring_of(shapely.Polygon(c))[::-1].reshape(-1).tolist() for c in biggest(p).interiors]:  # of CUT; the other way round, as in buildings.json
                b["holes"] = courts
            tone = by_hand(q) or colour(px, seen, asked.get("toned"))  # by hand where solar cells, a glass roof or one sunlit slope hide the colour
            if tone:
                b["k"] = tone
            if sheds and c == "annexe":
                b["c"] = "annexe" if any(q.distance(t) < NEXT for t in homes_here) else "shed"
                b["ro"] = "pitched" if b["c"] == "shed" and tone and int(tone[1:3], 16) - int(tone[5:7], 16) > TILES else "flat"
            if w is not None:
                b["words"] = w
            if hand and front:
                b["d"], b["n"] = front  # which way the door looks, degrees from east over north, and how many homes the row has: for the looks
            rows.append(b)
            used = shapely.union(used, q)
            if b["c"] not in ("annexe", "shed", "garage"):
                homes_here.append(q)
        if left:
            print("by hand, but not found:", *left)
        rows.sort(key=lambda b: (min(b["r"][1::2]) // -400, min(b["r"][::2])))
        path.write_text("[\n" + ",\n".join(json.dumps(b, separators=(",", ":")) for b in rows) + "\n]\n")
        print(name, len(rows), {c: sum(b["c"] == c for b in rows) for c in {b["c"] for b in rows}}, {w: sum(b.get("words") == w for b in rows) for w in ("", "V", "W", "Hip", "W Hip", "flat")})


if __name__ == "__main__":
    args = sys.argv[1:]
    main(pathlib.Path(args[0]), pathlib.Path(args[1]), *args[2:])
