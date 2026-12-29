"""The ground in the courtyards of the inner city: lawn and beds where the city's aerial photo shows green, gravel on most of the rest, instead of bare asphalt.
And the strips of grass outside them that the map does not know, along quays, streets and houses, where terrain.js would draw paving And the reverse: grey fields, forecourts and depots that terrain.js would draw as grass (T42).

Usage: python3 -I pipeline/inner_yards.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, scipy, pillow, pyproj, pyshp, shapely, 11 GB of memory and six minutes)
Run after build_city.py, split_blocks.py, car_park_ground.py and level_streets.py, whose heights tell what is a bank. Running it twice changes nothing.
Run it on the landuse.json there is, not on a fresh one: asphalt it laid earlier stays also where inner_paving.py has since made the ground paved.

Source: Ortofoto 2025 by Göteborgs Stad, CC0, taken before the leaves came out.
What is a yard: ground from which one sees house walls, and no street, in most directions. The map knows few of them, and what it has mapped stays.
Its lawns ("garden") and gravel or setts ("court") go into landuse.json, marked "yard": 1, or 2 for setts, by which the next run finds and replaces them;
the strips are "grass" with "yard": 3, on which trees.js invents no trees;
the paving round two houses at Linnéplatsen is "plaza" with "yard": 2; the hard ground is "asphalt" (with "yard": 3 where src/features/terrain-yards.js puts containers), which src/traffic/parked.js lays like that of car parks. Grey gravel and asphalt look the same in the photo.
North of the river and from Olskroken to Gamlestaden (NORTH) only yards with houses nearly all round are laid (T28): between rows of flats the game already has lawns and paths.
Many yards lie in the shade of their houses. What is green there is told by the hue, which shade changes little; where it is too dark even
for that, the yard gets gravel only, or keeps the grass that terrain.js draws there. Grey ground in the sun stays paved. Where exactly a lawn ends is therefore a guess of a metre or two.
"""
import gzip, json, math, pathlib, re, sys, urllib.request, zlib
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from crowns import PHOTO
from level_streets import heights
from measure_heights import M_LAT, M_LON, ORIGIN

BOX = SOUTH = (-3000, -2800, 2900, 700)  # m, x0, y0, x1, y1, north up: Majorna to Lunden, the canal to Guldheden
NORTH = (-3700, 640, 2900, 2700)   # Hisingen from Eriksberg to Brunnsbo, and Olskroken, Redbergslid and Gamlestaden: only the yards, no strips of grass outside them (T28)
OPEN = (-3200, -2800, 2900, 1600)  # wide hard ground, up to Frihamnen; the strips of grass only in SOUTH
MORE = [(-3980, 1590, 3900, 2536), (-3980, -2800, -3190, 1600), (-4100, -1760, -3970, -1480)]  # the same north and west of that, in pieces for the memory; they lap over a little, so that no joint shows.
# Only to the edge of the map: beyond it roads.json has no streets, and they would be paved over. The last is the quay under Älvsborgsbron (T28)
BARE = (-3680, -710, -3430, -600)     # x0, y0, x1, y1: gravel left by the builders of the tram tunnel at Eriksberg, as grey as asphalt in the photo (T28)
SLOPE = [(-3150, -407), (-3104, -414), (-3064, -426), (-3040, -426), (-3030, -370), (-3150, -370)]  # x, y: rough ground and diggings at Eriksberg in the shade of a tower, as blue as the car park south of it
BROAD = [OPEN, *MORE]
NOT = [(-500, -2700, 1500, -1400), (-200, -700, 980, 700), (980, -700, 1500, 60)]  # Chalmers and Guldheden (T35); Heden, Ullevi and the streets of offices inside the moat, whose yards are paved
CELL = 0.5                         # m
RAYS, SIGHT = 24, 46               # directions, m
SHUT = 0.74                        # of the directions end at a wall
ROUND, OPENING = 0.75, 30          # of the rim of a yard in NORTH is walls of BLOCKS; and m, the widest gap between them
BLOCKS = {None, "apartments", "residential", "office"}  # not villas, schools, halls, works and garages
WALL = 0.9                         # m of paving that stays along the walls
PAVEMENT = 2.6                     # m beside a street
LEAST = {"yard": 80, "garden": 12, "gravel": 30, "strip": 40, "hard": 500}  # m2
ON_FOOT = {"footway", "path", "cycleway", "steps"}
WALKS = ON_FOOT | {"service", "track", "corridor"}  # may run through a yard; a service road with a name is a street
WIDE = {"primary": 12, "secondary": 11, "tertiary": 9, "residential": 7, "unclassified": 7, "living_street": 6, "pedestrian": 6}
DARK = 0.13                        # brightness below which the photo tells nothing
GREEN = 0.04                       # (green - the mean of red and blue) / brightness
COPPER = 0.35                      # brighter than this and more blue than red: not a lawn but the green roof of a house that leans over its yard in the photo
SUNNY = 0.2                        # outside the yards darker green does not count: the shade of a house
LIT, GREY = 0.36, 0.1              # brightness of ground in the sun, and (red - blue) / brightness below which that is asphalt or slabs
COLD = 0.12, 0.3, -0.8             # brightness of asphalt in the shade of a house, from and to, and (red - blue) / brightness below which it is that: lit by the blue sky alone; grass there is about -0.73, 5% of it below -0.8, asphalt about -1.15
GAP = 7                            # m, half the width of what hard ground closes over
YELLOW = 0.6                       # (red - blue) / brightness: more is a container, not grass
CUTTING, SUNK = 2, 125             # m from the edge of a highway to behind the wall of a cutting, and how far from its tunnel one reaches (src/core/trenches.js)
ISLAND = 120                       # m2, green in hard ground: less is a painted container or a single crown
HOLE = 300                         # m2, without green and mostly surrounded by hard ground
STEEP, LEVEL = 0.2, 0.08           # m of rise per m: above this a hillside keeps the grass and rock it has; below that some yards have setts
SETTS = 0.35                       # of the level yards; the photo cannot tell setts from gravel, so which ones is a guess


TEAM_B = {"Johanneberg", "Landala", "Landala Egnahem", "Norra Guldheden", "Guldheden", "Änggården", "Krokslätt", "Skår", "Kallebäck", "Överås", "Kärralund",
          "Kålltorp", "Torpa", "Björkekärr", "Högsbotorp", "Högsbohöjd", "Grimmered", "Brunnsbo", "Slätta Damm", "Härlanda"}  # CLAUDE.md, "Two teams": nothing new there, and what lies there stays
DRY = [(-1558, 514), (-2192, 424), (-2608, 241),  # x, y of slopes beside the highways whose grass is grey in the photo
       (-2111, 489)]  # and of the ramp down to the tunnel of Lundbyleden, a trench the terrain does not have
PORT = (-2868, -1154)              # x, y on the quay west of Masthugget, where the photo shows some fifty containers and trailers in rows
KIOSK = (-850, -1962)              # x, y at Linnéplatsen: the square of the map has a hole there, larger than the walls under the roof
FRONT = [(-868, -1800), (-872, -1850), (-850, -1866), (-822, -1876), (-815, -1866), (-745, -1740), (-778, -1762),
         (-800, -1792), (-830, -1822), (-850, -1806)]  # from the streets to the middle of the houses of 1985 there: all paving in the photos [linne-tram-report]
QUAY = [(-2307, -801), (-2257, -804), (-2186, -799), (-2018, -797), (-1907, -790), (-1850, -781), (-1757, -766), (-1679, -750), (-1564, -731),
        (-1457, -716), (-1371, -699), (-1264, -681), (-1264, -604), (-1464, -647), (-1821, -683), (-1825, -729), (-2314, -751)]  # Masthuggskajen from Emigrantvägen out into the water: the terminals of the ferries, asphalt all over in the photo (T28)
GOODS = [[(1002, 893), (1026, 904), (1046, 903), (1076, 868), (1084, 850), (1084, 830), (1060, 800), (1030, 800), (1030, 826), (1041, 838), (1022, 862)],
         [(1335, 1066), (1346, 1103), (1372, 1122), (1392, 1108), (1372, 1078), (1350, 1060)],
         [(1470, 1136), (1476, 1146), (1490, 1154), (1500, 1156), (1502, 1149), (1484, 1134)],
         [(-1650, 440), (-1650, 451), (-1630, 456), (-1620, 454), (-1620, 440)]]  # x, y in the depots of Gullbergsvass, Ringön and Lindholmen, where coloured machines and containers hide the hard ground
DRAWN_PAVED = 0.3                  # of the terrain's map of paved ground, 0 to 1: below that it shows grass anyway


def photo(raw, i, j):
    path = raw / "orto-jpg" / f"2025_{i}_{j}.jpg"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        box = (ORIGIN[0] + i * 1000 / M_LON, ORIGIN[1] + j * 1000 / M_LAT, ORIGIN[0] + (i + 1) * 1000 / M_LON, ORIGIN[1] + (j + 1) * 1000 / M_LAT)
        data = urllib.request.urlopen(PHOTO + ",".join(f"{v:.8f}" for v in box), timeout=120).read()
        if data[:2] != b"\xff\xd8":
            sys.exit(f"no picture for tile {i}, {j}: {data[:200]}")
        path.write_bytes(data)
    return np.asarray(Image.open(path).convert("RGB"))


def picture(raw):
    """The photo of BOX, a pixel for every cell, north up."""
    x0, y0, x1, y1 = (math.floor(BOX[0] / 1000), math.floor(BOX[1] / 1000), math.ceil(BOX[2] / 1000), math.ceil(BOX[3] / 1000))
    tiles = [(i, j) for j in range(y0, y1) for i in range(x0, x1)]
    whole, side = np.zeros(((y1 - y0) * 2000, (x1 - x0) * 2000, 3), np.uint8), 2000
    with ThreadPoolExecutor(3) as pool:
        for (i, j), a in zip(tiles, pool.map(lambda t: photo(raw, *t), tiles)):
            r, c = (y1 - 1 - j) * side, (i - x0) * side
            whole[r:r + side, c:c + side] = a
    r, c = int((y1 * 1000 - BOX[3]) / CELL), int((BOX[0] - x0 * 1000) / CELL)
    return whole[r:r + ROWS, c:c + COLS]


def look_at(box):
    """All masks below are of this box from now on."""
    global BOX, COLS, ROWS
    BOX, COLS, ROWS = box, int((box[2] - box[0]) / CELL), int((box[3] - box[1]) / CELL)


look_at(SOUTH)
ring = lambda r: np.reshape(r, (-1, 2)) / 10
shape = lambda o: shapely.Polygon(ring(o["r"][0]), [ring(h) for h in o["r"][1:]]).buffer(0)
pixel = lambda pts: [((x - BOX[0]) / CELL - 0.5, (BOX[3] - y) / CELL - 0.5) for x, y in pts]


def drawn(shapes):
    im = Image.new("1", (COLS, ROWS))
    d = ImageDraw.Draw(im)
    parts = [p for p in shapely.get_parts(shapely.union_all(shapes)) if p.geom_type == "Polygon"]
    for p in sorted(parts, key=lambda p: -shapely.Polygon(p.exterior).area):  # what lies in the hole of another comes after it
        d.polygon(pixel(p.exterior.coords), fill=1)
        for h in p.interiors:
            d.polygon(pixel(h.coords), fill=0)
    return np.array(im)


def shut_in(walls, streets):
    """How many of the directions around each cell end at a wall before they come to a street. In cells of 1 m."""
    w, s = (v[::2, ::2] | v[1::2, ::2] | v[::2, 1::2] | v[1::2, 1::2] for v in (walls, streets))
    seen = np.zeros(w.shape, np.uint8)
    W, Z = np.pad(w, SIGHT), np.pad(s, SIGHT)
    for k in range(RAYS):
        dx, dy = math.cos(2 * math.pi * k / RAYS), math.sin(2 * math.pi * k / RAYS)
        going, hit, last = ~w, np.zeros(w.shape, bool), None
        for step in range(1, SIGHT):
            at = (round(step * dy), round(step * dx))
            if at == last:
                continue
            last = at
            cut = lambda v: v[SIGHT + at[0]:SIGHT + at[0] + w.shape[0], SIGHT + at[1]:SIGHT + at[1] + w.shape[1]]
            stop = going & cut(W)
            hit |= stop
            going &= ~stop & ~cut(Z)
        seen += hit
    return np.repeat(np.repeat(seen, 2, 0), 2, 1) / RAYS


def fine_beds(data):
    """What terrain-fine.bin adds to the heights: at(points), in m. Its format is told in level_streets.py."""
    head, buf = json.loads((data / "terrain.json").read_text()), gzip.decompress((data / "terrain-fine.bin").read_bytes())
    count, n = (int(v) for v in np.frombuffer(buf, "<u4", 2))
    patch = np.full(head["cols"] * head["rows"], -1)
    patch[np.cumsum(np.frombuffer(buf, "<u4", count, 8))] = np.arange(count)
    z = np.frombuffer(buf, np.uint8, offset=8 + 4 * count).astype(np.int32)
    z = z[:len(z) // 2] | z[len(z) // 2:] << 8
    fine = np.cumsum(np.cumsum(((z >> 1) ^ -(z & 1)).reshape(count, n + 1, n + 1), 1), 2) / 100

    def at(p):
        u, v = (p[:, 0] - head["x0"]) / head["cell"], (-p[:, 1] - head["z0"]) / head["cell"]
        k = patch[v.astype(int) * head["cols"] + u.astype(int)]
        u, v = u % 1 * n, v % 1 * n
        i, j = u.astype(int), v.astype(int)
        f, g = u - i, v - j
        return np.where(k < 0, 0, (fine[k, j, i] * (1 - f) + fine[k, j, i + 1] * f) * (1 - g) + (fine[k, j + 1, i] * (1 - f) + fine[k, j + 1, i + 1] * f) * g)
    return at


def slopes(data):
    """m of rise per m for every cell, over 8 m: with the beds of streets and the rock faces that the game digs into the 16 m grid, and of the grid alone."""
    x, y = np.meshgrid(np.arange(BOX[0], BOX[2], 4) + 2, np.arange(BOX[3], BOX[1], -4) - 2)
    p = np.c_[x.ravel(), y.ravel()]
    grid, k = heights(data)[1](p), int(4 / CELL)
    return (np.repeat(np.repeat(np.hypot(*np.gradient(h.reshape(x.shape), 4)), k, 0), k, 1)[:ROWS, :COLS] for h in (grid + fine_beds(data)(p), grid))


def drawn_paved(data):
    """How paved terrain.js draws each cell, 0 to 1: its map has a point every 32 m, and ends on slopes. As pavedAt() in terrain-mesh.js.
    And how open: far from houses it draws paved ground as gravel with weeds."""
    head, buf = json.loads((data / "terrain.json").read_text()), gzip.decompress((data / "terrain.bin").read_bytes())
    p, step = head["paved"], head["cell"] * head["paved"]["step"]
    known = np.frombuffer(buf, np.uint8, p["cols"] * p["rows"], 2 * head["cols"] * head["rows"]).reshape(p["rows"], p["cols"])
    x, z = BOX[0] + (np.arange(COLS) + 0.5) * CELL, -BOX[3] + (np.arange(ROWS) + 0.5) * CELL
    u = (x - head["x0"]) / step
    rows = np.array_split((z - head["z0"]) / step, 20)  # all at once takes 8 GB
    return (np.concatenate([ndimage.map_coordinates(k / 15, np.meshgrid(v, u, indexing="ij"), order=1, output=np.float32) for v in rows]) for k in (known >> 4, known & 15))


def within(names):
    """The districts of these names: the smallest outline round a place decides, and src/ui/map/districts.js has the smallest first."""
    text = (pathlib.Path(__file__).resolve().parent.parent / "src/ui/map/districts.js").read_text(encoding="utf-8")
    im = Image.new("1", (COLS, ROWS))
    d = ImageDraw.Draw(im)
    for name, flat in reversed(re.findall(r"\['([^']+)', \[([-\d.,\s]+)\]", text)):
        p = np.array([float(v) for v in flat.split(",") if v.strip()]).reshape(-1, 2) * (1, -1)
        d.polygon(pixel(p), fill=int(name in names))
    return np.array(im)


def outlines(mask, least, rough=0.45):
    """A mask as polygons in metres, with smooth edges."""
    parts, n = ndimage.label(mask)
    out = []
    for k, (rows, cols) in enumerate(ndimage.find_objects(parts), 1):
        own = parts[rows, cols] == k
        if own.sum() * CELL ** 2 < least:
            continue
        boxes = []
        for r in range(own.shape[0]):
            edge = np.flatnonzero(np.diff(np.r_[0, own[r].astype(np.int8), 0]))
            for a, b in zip(edge[::2], edge[1::2]):
                x, y = BOX[0] + (cols.start + a) * CELL, BOX[3] - (rows.start + r) * CELL
                boxes.append(shapely.box(x, y - CELL, x + (b - a) * CELL, y))
        g = shapely.union_all(boxes).buffer(0.9, quad_segs=2).buffer(-1.6, quad_segs=2).buffer(0.7, quad_segs=2).simplify(rough)
        for p in shapely.get_parts(g):
            if p.area >= least:
                out.append(shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > 4]).buffer(0))
    return [p for g in out for p in shapely.get_parts(shapely.set_precision(g, 0.1))]  # as it will be written


def in_place(before, after):
    """What a run did not change stays on its line, with its mark "new" (pipeline/merge_layers.py); the rest goes behind it. So a run conflicts with no other branch."""
    key = lambda o: json.dumps({f: v for f, v in o.items() if f != "new"}, sort_keys=True)
    old, now = {key(o) for o in before}, {key(o) for o in after}
    return [o for o in before if key(o) in now] + [o for o in after if key(o) not in old]


def main(raw, data):
    land = json.loads((data / "landuse.json").read_text())
    before = land["landuse"]
    earlier = shapely.union_all([shape(o) for o in before if o["c"] == "asphalt" and o.get("yard") in (1, 3)])
    for box in (*BROAD, NORTH):  # first all that an earlier run laid goes, in each; SOUTH lies in OPEN
        look_at(box)
        theirs = within(TEAM_B)

        def stays(o):
            if o.get("yard", 4) >= 4 and o.get("yard") not in (10, 11):  # those two: shaded_yards.py, to be run again after this  # 4 and 5: building_sites.py; 6: kalltorp_courts.py, sahlgrenska_life.py; 8: gronsakstorget_square.py; 9: gravel_tone.py
                return True
            if o["c"] == "plaza":  # Linnéplatsen, laid again below
                return False
            (x, y), = pixel(shape(o).representative_point().coords)
            return not (0 <= y < ROWS and 0 <= x < COLS) or bool(theirs[int(y), int(x)])
        land["landuse"] = [o for o in land["landuse"] if stays(o)]
    for box in (SOUTH, NORTH, *BROAD):
        look_at(box)
        land["landuse"] = land["landuse"] + laid(raw, data, land["landuse"], earlier)
    land["landuse"] = in_place(before, land["landuse"])
    pack.write_layer(data / "landuse.json", land)


def laid(raw, data, kept, earlier):
    """What is new in BOX, for landuse.json: the yards, or in BROAD the ground outside them. earlier: the asphalt of the run before."""
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    theirs = within(TEAM_B)
    region = shapely.box(*BOX)
    known_houses = [(g, b.get("c")) for b in load("buildings")["buildings"] if (g := shape(b)).intersects(region)]
    houses = [g for g, _ in known_houses]
    segments = [(s, shapely.LineString(ring(s["p"]))) for s in load("roads")["segments"] if len(s["p"]) >= 4 and s["t"] != "water"]
    segments = [(s, g) for s, g in segments if g.intersects(region)]
    sinks = lambda s: s["c"] in ("motorway", "trunk", "standard_gauge")
    sunk = shapely.union_all([g.boundary for s, g in segments if s.get("tu") and sinks(s)]).buffer(SUNK)
    segments = [(s, g) for s, g in segments if not s.get("tu")]
    walk = lambda s: s["t"] == "road" and s["c"] in WALKS and not (s["c"] == "service" and s.get("n"))
    half = lambda s: (s["w"] / 10 if s.get("w") else WIDE.get(s.get("c"), 7)) / 2  # m, of a street
    streets = drawn([g.buffer(half(s) + PAVEMENT) for s, g in segments if not walk(s)])
    # What the map has mapped stays; only areas that say what a place is for, not what lies there, may hold yards.
    blank = {"residential", "commercial", "retail", "religious", "education", "university"}
    known = lambda *but: drawn([shape(o).buffer(0.3) for o in kept if (o.get("yard", 0) < 4 or o.get("yard") == 8 or o["c"] == "gravel" or o.get("yard") == 12) and not (BOX in BROAD and o.get("yard") and o["c"] in ("garden", "court")) and o["c"] not in blank and o["c"] not in but and shape(o).intersects(region)]
                               + [g.buffer(0.3) for a in load("car-parks")["areas"] if (g := shape({"r": a})).intersects(region)]
                               + [g.buffer(0.5) for w in load("water")["water"] if w.get("r") and (g := shape(w)).intersects(region)])
    paving = [g for o in kept if o["c"] == "plaza" for h in o["r"][1:] if (g := shapely.Polygon(ring(h))).contains(shapely.Point(KIOSK))]
    front = shapely.Polygon(FRONT) - shapely.union_all([g.buffer(half(s) + 1.5) for s, g in segments if not walk(s)] + houses)
    paving += [g for g in shapely.get_parts(shapely.set_precision(front, 0.1)) if g.area > 5]
    quay = shapely.Polygon(QUAY) - shapely.union_all([shape(w) for w in load("water")["water"] if w.get("r")])  # under its lanes and roofs too
    quay = [g for g in shapely.get_parts(shapely.set_precision(quay, 0.1)) if g.area > 5]
    if BOX in MORE:
        paving = quay = []
    mapped = known() | drawn(paving + quay)
    taken = mapped | theirs | drawn([shapely.box(*b) for b in NOT])
    walls = drawn(houses)
    yards = ~walls & ~streets & ~taken & (shut_in(walls, streets) >= SHUT)
    parts, _ = ndimage.label(ndimage.binary_opening(yards, iterations=2))
    size = np.bincount(parts.ravel()) * CELL ** 2
    big = size >= LEAST["yard"]
    big[0] = False
    if BOX == NORTH:  # between rows of flats, villas and works the game has good ground already
        blocks = drawn([g for g, c in known_houses if c in BLOCKS])
        for k, at in enumerate(ndimage.find_objects(parts), 1):
            if big[k]:
                at = tuple(slice(max(v.start - 8, 0), v.stop + 8) for v in at)
                own = ndimage.binary_fill_holes(parts[at] == k)
                rim = ndimage.binary_dilation(own, iterations=5) & ~ndimage.binary_dilation(own, iterations=2)
                gaps, _ = ndimage.label(rim & ~blocks[at], np.ones((3, 3)))
                big[k] = blocks[at][rim].mean() >= ROUND and np.bincount(gaps.ravel())[1:].max(initial=0) * CELL / 3 <= OPENING
    yards = big[parts]
    if BOX not in BROAD:
        print(f"{big.sum()} yards, {yards.sum() * CELL ** 2 / 1e4:.1f} ha")

    a = ndimage.gaussian_filter(picture(raw).astype(np.float32) / 255, (1.6, 1.6, 0))
    light = a.mean(2)
    hue = (a[..., 1] - (a[..., 0] + a[..., 2]) / 2) / (light + 0.02)
    dull = (light > LIT) & ((a[..., 0] - a[..., 2]) / (light + 0.02) < GREY)
    slope, hill = slopes(data)
    paved, wild = drawn_paved(data)
    dm = lambda c: [int(v) for v in np.round(np.asarray(c.coords)[:-1] * 10).ravel()]
    item = lambda g, c, kind: {"r": [dm(g.exterior), *(dm(h) for h in g.interiors)], "c": c, "yard": kind}

    def setts(g):
        (x, y), = pixel(g.representative_point().coords)
        return slope[int(y), int(x)] < LEVEL and zlib.crc32(str(dm(g.exterior)[:2]).encode()) / 2 ** 32 < SETTS
    if BOX not in BROAD:
        inner = yards & ~drawn([g.buffer(WALL) for g in houses])
        paths = drawn([g.buffer(0.9 if s["c"] in ON_FOOT else 1.7) for s, g in segments if walk(s)])
        green = inner & ~paths & (hue > GREEN) & (light > DARK) & ~((light > COPPER) & (a[..., 2] > a[..., 0]))
        green = ndimage.binary_opening(ndimage.binary_closing(green, iterations=3), iterations=2) & inner & ~paths
        lawns = outlines(green, LEAST["garden"])
        grey = dull & (hue <= GREEN)
        grey = ndimage.binary_opening(ndimage.binary_closing(grey, iterations=4), iterations=5)
        lawn = (paved < DRAWN_PAVED) & ((light <= DARK) | (hue > GREEN / 2))  # already grass in the game, and the photo does not clearly say otherwise
        gravel = outlines(inner & ~grey & ~lawn & (slope < STEEP) & ~drawn([g.buffer(0.1) for g in lawns]), LEAST["gravel"])
        print(f"{len(lawns)} lawns, {sum(g.area for g in lawns) / 1e4:.1f} ha; {len(gravel)} pieces of gravel, {sum(g.area for g in gravel) / 1e4:.1f} ha; {(inner & grey).sum() * CELL ** 2 / 1e4:.1f} ha stay paved; "
              f"{(inner & (light <= DARK)).sum() / inner.sum():.0%} too dark to tell")
        return [item(g, "garden", 1) for g in lawns] + [item(g, "court", 2 if setts(g) else 1) for g in gravel]
    meadow = a[..., 0] - a[..., 2] < YELLOW * light
    # Strips outside the yards. Shade and green roofs that lean over the ground look like thin ones, so only what is wide and light enough counts.
    alone = drawn([g.buffer(0.9 if s["c"] in ON_FOOT else 2.2) for s, g in segments if walk(s)] + [g.buffer(1.5) for g in houses])
    strip = ~yards & ~streets & ~mapped & ~alone & ~theirs & (hue > GREEN) & (light > SUNNY) & meadow & ~((light > COPPER) & (a[..., 2] > a[..., 0]))
    strip = ndimage.binary_opening(ndimage.binary_closing(strip, iterations=3) & ~streets & ~mapped & ~alone & ~yards, iterations=3)
    def would_be_other(g):  # grass, or waste ground
        x0, y0, x1, y1 = (int(v) for v in (*pixel([(g.bounds[0], g.bounds[3])])[0], *pixel([(g.bounds[2], g.bounds[1])])[0]))
        im = Image.new("1", (x1 - x0 + 2, y1 - y0 + 2))
        ImageDraw.Draw(im).polygon([(x - x0, y - y0) for x, y in pixel(g.exterior.coords)], fill=1)
        part = other[max(y0, 0):y1 + 2, max(x0, 0):x1 + 2]
        part = part[np.array(im)[:part.shape[0], :part.shape[1]]]
        return part.mean() > 0.3 or part.sum() * CELL ** 2 > LEAST["hard"]
    other = (paved < 0.6) | (wild > 0.4)
    # Hard ground on what would be grass. Parked cars leave holes in it; roadsides are too narrow to count.
    lanes = drawn([g.buffer(2 if s["t"] != "road" else 1.6 if s["c"] in ("service", "unknown") else half(s)) for s, g in segments if not walk(s) and s["c"] != "layby"]
                  + [(g & sunk).buffer((half(s) if s["t"] == "road" else 2.5) + CUTTING) for s, g in segments if sinks(s)])
    fixed = lanes | drawn(quay) | known("track", *["industrial"] * (BOX == MORE[2])) | drawn([g.buffer(0.3) for g in houses]) | yards | theirs | drawn([shapely.box(*BARE), shapely.Polygon(SLOPE)])
    cold = (light > COLD[0]) & (light < COLD[1]) & (a[..., 0] - a[..., 2] < COLD[2] * light)
    hard = ~fixed & ((hue < GREEN / 2) & dull | cold)
    hard = ndimage.binary_closing(ndimage.binary_opening(hard, iterations=3), iterations=5) & ~fixed
    hard = ndimage.binary_opening(hard, iterations=11)
    # Rows of cars and their shadows, and what is left between it and a street, a wall or the water: hard ground too, where nothing is green.
    lush = ndimage.binary_opening((hue > GREEN) & (light > DARK) & meadow & ~cold, iterations=3)
    near = ndimage.distance_transform_edt(~hard) * CELL < GAP
    parts, _ = ndimage.label(lush)
    lush &= (np.bincount(parts.ravel()) * CELL ** 2 >= ISLAND)[parts]
    goods = drawn([shapely.Polygon(p) for p in GOODS])
    lush |= ndimage.binary_opening((light <= DARK) & ~cold, iterations=8)  # nor in the deep shade of a house, where the photo tells nothing
    lush &= ~goods
    hard |= goods & ~fixed
    whole = hard | lanes | drawn(houses + quay + [g for w in load("water")["water"] if w.get("r") and (g := shape(w)).intersects(region)])
    whole = ndimage.distance_transform_edt(whole | (ndimage.distance_transform_edt(~whole) * CELL < GAP)) * CELL > GAP
    hard = (hard | (whole & near & ~lush)) & ~fixed
    parts, _ = ndimage.label(~hard & ~fixed & ~lush)  # holes left by containers in a close row
    small = np.bincount(parts.ravel()) * CELL ** 2 < HOLE
    small[0] = False
    rim = ndimage.grey_dilation(parts * small[parts], size=3) * (parts == 0)  # all round a hole, and how much of that is hard
    small &= np.bincount(rim[hard], minlength=len(small)) > 0.6 * np.bincount(rim.ravel(), minlength=len(small))
    hard = (hard | small[parts]) & (slope < STEEP)
    # Asphalt of an earlier run stays: since then inner_paving.py may have made that ground paved, which is slabs in places.
    hard = [g for g in outlines(hard, LEAST["hard"]) if (would_be_other(g) or g.intersection(earlier).area > g.area / 2) and not any(g.distance(shapely.Point(p)) < 5 for p in DRY)]
    strips = outlines(strip & drawn([shapely.box(*SOUTH)]) & (paved > DRAWN_PAVED) & (hill < STEEP) & ~drawn([g.buffer(CELL) for g in hard]), LEAST["strip"])
    print(f"{len(hard)} pieces of hard ground, {sum(g.area for g in hard) / 1e4:.1f} ha")
    print(f"{len(strips)} strips of grass elsewhere, {sum(g.area for g in strips) / 1e4:.1f} ha")
    return ([item(g, "grass", 3) for g in strips] + [item(g, "asphalt", 3 if g.contains(shapely.Point(PORT)) else 1) for g in hard + quay]
            + [item(g, "plaza", 2) for g in paving])


if __name__ == "__main__":
    main(*(pathlib.Path(v) for v in (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
