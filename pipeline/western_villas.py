"""The villas west of the height grid, x below -5000, hundreds of them: outlines, eaves, colours and the shape of every roof, read by machine (T69). Writes one list a neighbourhood for far_houses.py (LISTS).

Usage: python3 -I pipeline/western_villas.py RAW_DIR DATA_DIR [NAME]   (all AREAS, or one; needs pyproj, pyshp, tifffile, shapely, pillow, numpy)
Then:  python3 -I pipeline/far_houses.py RAW_DIR DATA_DIR lists

Outlines and eaves: the city's base map and its height model, as in measure_heights.py. Colours: its aerial photo of 2025, as in roof_colours.py. All CC0. The photo goes to RAW_DIR/west, one tile of 250 m at a time.
The survey has no ridges, so they come off the photo: the sun stands in the south-west, and two slopes of one roof differ in brightness where they meet. See words(). Of 301 villas of Nya Varvet, Hagen, Påvelund and Guldringen
whose roofs had been read by eye it gives 231 the same shape; most of the others are hips and wings that it takes for a plain ridge. AREAS has what an eye saw better: docs/reference/hagen.md.
A row has r, h, c, k, g and e as in far_houses.py, and `words`: the roof in the words of gables.js, for districts/western-villas.js.
"""
import io, json, math, pathlib, sys, time, urllib.request

import numpy as np
import shapely
import shapely.ops
import tifffile
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import measure_heights as heights
import roof_colours

AREAS = {  # boxes x0, z0, x1, z1, m, the same as in BUILT of src/features/outskirts.js; and by the middle of a house what the rules below get wrong: its class ("homes": a row in steps, cut at the walls between them), words, "flat" for a flat roof, and for a row whose outline is wrong in the survey its first home and how far from there the others stand
    "hagen-far-west": ([(-5525, 2900, -5195, 3860), (-5525, 3860, -5300, 3960), (-5525, 3960, -5390, 4040), (-5525, 4040, -5455, 4095), (-5195, 2900, -5110, 3240), (-5195, 3558, -5000, 3640), (-5195, 3640, -5045, 3660), (-5195, 3660, -5100, 3734), (-5195, 3734, -5150, 3800)], {
        (-5489, 3366): ("homes", "flat", [(-5491.2, 3328), (-5486.2, 3319.8), (-5477, 3325.1), (-5482.1, 3333.4)], [(-1.55 * i, 10.95 * i) for i in range(1, 7)]), (-5405, 3292): ("homes", "flat"), (-5425, 3338): ("homes", "flat"), (-5458, 3250): ("homes", "flat"), (-5480, 3299): ("homes", "flat"),
        # read by eye: most are dark roofs so shallow that no slope is brighter than the other
        **dict.fromkeys([(-5236, 3816), (-5420, 3699), (-5342, 3828), (-5499, 3823), (-5516, 3086), (-5371, 3836), (-5317, 3190), (-5301, 3740), (-5255, 3582), (-5290, 3583), (-5104, 3682), (-5504, 3734), (-5282, 3149), (-5494, 3755), (-5407, 3676), (-5493, 3581), (-5256, 3593), (-5499, 3866), (-5317, 3759), (-5300, 3088), (-5367, 3198), (-5267, 3597), (-5405, 3668), (-5377, 3445), (-5293, 3621), (-5383, 3233), (-5295, 3685), (-5440, 3790), (-5398, 3376), (-5326, 3235), (-5153, 3596), (-5463, 3794), (-5516, 4071), (-5308, 3066), (-5357, 3480), (-5344, 3605), (-5458, 3681), (-5309, 3734), (-5467, 3596), (-5505, 3902), (-5311, 3041), (-5254, 3459), (-5509, 3712), (-5498, 3432), (-5482, 3675), (-5300, 3174)], ("detached", "flat")),
        **dict.fromkeys([(-5357, 3111), (-5296, 3110), (-5343, 3367), (-5292, 3651), (-5360, 3089), (-5328, 3111), (-5261, 3679), (-5469, 3073), (-5453, 3896), (-5300, 3357), (-5427, 3731), (-5291, 3131), (-5262, 3623), (-5384, 3790), (-5413, 3924), (-5410, 3956), (-5407, 3988), (-5444, 3976), (-5229, 3068), (-5434, 3180), (-5350, 3773), (-5488, 4093), (-5414, 3916)], ("detached", "")),
        **dict.fromkeys([(-5518, 3096), (-5389, 3072), (-5408, 3116), (-5388, 3096), (-5418, 3078), (-5414, 3084), (-5462, 3118), (-5465, 3102), (-5512, 3128), (-5421, 3062), (-5443, 3073), (-5343, 3048), (-5487, 3106), (-5500, 3455), (-5437, 3097), (-5417, 3068), (-5391, 3080), (-5394, 3064), (-5490, 3091), (-5431, 3129), (-5384, 3104), (-5515, 3112), (-5514, 3100), (-5387, 3088), (-5269, 3081), (-5439, 3081), (-5381, 3121), (-5457, 3124), (-5367, 3052), (-5442, 3066), (-5409, 3125), (-5434, 3113), (-5415, 3093), (-5336, 3085)], ("detached", "V")),
        **dict.fromkeys([(-5382, 3505), (-5505, 4030), (-5430, 3855), (-5422, 3747), (-5226, 3684), (-5352, 3661)], ("detached", "Hip")),
        **dict.fromkeys([(-5386, 3566), (-5366, 3574)], ("detached", "W Hip")),
        **dict.fromkeys([(-5497, 3651), (-5367, 3546)], ("detached", "W")),
        (-5202, 3090): ("terrace", ""), (-5168, 3047): ("garage", "flat"), (-5276, 3433): ("office", "flat"), (-5299, 3712): ("detached", "flat"), (-5115, 3661): ("retail", ""),
    }),
    "hagen-shops": ([(-5525, 3640, -4940, 4205)], {
        **dict.fromkeys([(-5157, 3921), (-5062, 3923), (-5171, 4139), (-5180, 4066), (-5219, 4092), (-5106, 4057), (-5081, 4013), (-5119, 4145), (-5260, 4111), (-5157, 4093), (-5088, 4094), (-5094, 4075)], ("retail", "flat")),
        (-5010, 4064): ("apartments", ""), (-5449, 4140): ("apartments", ""), (-5472, 4152): ("apartments", ""), (-5057, 3852): ("parking", "flat"), (-5271, 4156): ("office", "W"), (-5199, 4185): ("kindergarten", ""), (-5232, 4182): ("kindergarten", ""),
        **dict.fromkeys([(-5168, 3908), (-5097.5, 3854), (-4992, 3860), (-5239, 4005), (-5276, 4119), (-5208, 4128), (-5109, 4128), (-5094, 4174), (-5462, 4144)], ("annexe", "flat")), **dict.fromkeys([(-5137, 4014), (-5403, 4104)], ("garage", "")),
    }),
}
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
}
GROUND = {"WEST": 141400, "EAST": 144000, "SOUTH": 6392600, "MIDDLE": 6395600, "NORTH": 6398600}  # EPSG:3007
heights.REACH = (-6150, -5100), (-4300, -2400)
YEAR, TILE, PER_M = 2025, 250, 8  # of the photo: m to a tile, pixels to a metre
LEAST, HOME, LOW = 10, 45, 1.9  # m2: smaller outlines are left out, and smaller ones than HOME are sheds and garages; m: what has lower eaves is one too
PARTY = (0.8645, -0.5027)  # east and north: the way of the walls between the homes in all of these rows
SITE = "https://opengeodata.goteborg.se/services/ortofoto/wms/v1?service=WMS&version=1.3.0&request=GetMap&styles=&crs=CRS:84&format=image/jpeg"


class Photo:
    def __init__(self, folder):
        self.folder, self.open = folder, {}
        folder.mkdir(parents=True, exist_ok=True)

    def tile(self, i, j):
        path = self.folder / f"{YEAR}_{i}_{j}.jpg"
        if not path.exists():
            lon, lat = lambda x: heights.ORIGIN[0] + x / heights.M_LON, lambda y: heights.ORIGIN[1] + y / heights.M_LAT
            box = lon(i * TILE), lat(j * TILE), lon((i + 1) * TILE), lat((j + 1) * TILE)
            data = urllib.request.urlopen(f"{SITE}&layers=orto_{YEAR}&width={TILE * PER_M}&height={TILE * PER_M}&bbox={','.join(f'{v:.8f}' for v in box)}", timeout=180).read()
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


def homes(p):
    """A row in steps, cut where one home stands back from the next: along every short piece of wall that shows there."""
    ring = np.array(p.simplify(0.1).exterior.coords)
    d = np.diff(ring, axis=0)
    size, q, out = np.hypot(*d.T), np.array(PARTY), np.array([-PARTY[1], PARTY[0]])
    at = np.sort((ring[:-1] @ out)[(np.abs(d @ q) > 0.98 * size) & (size > 0.5)])
    cuts = [np.mean(g) for g in np.split(at, np.nonzero(np.diff(at) > 3)[0] + 1)]
    far = lambda o, a: o * out + a * q
    parts = [p.intersection(shapely.Polygon([far(a, -9999), far(b, -9999), far(b, 9999), far(a, 9999)])) for a, b in zip(cuts, cuts[1:])]
    return [k for k in map(biggest, (k for k in parts if k.area > 0)) if k.area > HOME]


def joined(lines):
    """One house of the survey whose outline comes in pieces that are not closed: where the end of one is near another, they are taken to meet."""
    ends = [q for c in lines for q in (c[0], c[-1])]
    links = [shapely.LineString([a, min((b for b in ends if 0 < math.dist(a, b) < 12), key=lambda b: math.dist(a, b), default=a)]) for a in ends]
    return biggest(shapely.unary_union(list(shapely.polygonize(list(shapely.node(shapely.union_all([*map(shapely.LineString, lines), *links])).geoms)).geoms)))


def parts(whole, courts, cuts):
    """A house without its courts, in the parts between its cuts."""
    to_east = lambda line: [(x, -z) for x, z in line]
    pieces = [shapely.difference(whole, shapely.union_all([shapely.Polygon(to_east(c)) for c in courts]))] if courts else [whole]
    for c in cuts:
        pieces = [q for p in pieces for q in shapely.ops.split(p, shapely.LineString(to_east(c))).geoms]
    return [p for p in pieces if p.area > LEAST]


def as_seen(p, h, photo):
    """The picture round a roof, how far it lies from there north in it, as the house leans, and the corner of the picture."""
    x0, y0, x1, y1 = p.bounds
    m = 2 + h * 0.6
    box = math.floor(x0 - m), math.floor(y0 - m), math.ceil(x1 + m), math.ceil(y1 + m)
    px = photo.crop(*box)
    ring = lambda lean: [((x - box[0]) * PER_M, (box[3] - y - lean * h) * PER_M) for x, y in p.exterior.coords[:-1]]
    lean = max(roof_colours.leans(p.centroid.y), key=lambda q: roof_colours.edges(px, ring(q)))
    return px, ring(lean), lambda x, y: (((x - box[0]) * PER_M).astype(int), ((box[3] - y - lean * h) * PER_M).astype(int))


def colour(px, ring):
    im = Image.new("L", px.shape[1::-1])
    ImageDraw.Draw(im).polygon(ring, fill=255)
    on = np.asarray(im) > 0
    for _ in range(6):  # away from the edge
        im = im.filter(ImageFilter.MinFilter(3))
        if (np.asarray(im) > 0).sum() < 120:
            break
        on = np.asarray(im) > 0
    k = roof_colours.dominant(px[on])
    return k is not None and "#" + "".join(f"{min(255, int(v / 8 + 0.5) * 8):02x}" for v in k)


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


def main(raw, data, only=None):
    city = raw / "city"
    vars(heights).update(GROUND)
    if not all((city / f"ground-{k}.tif").exists() for k in "ns"):
        heights.download(city)
    ground = np.vstack([tifffile.imread(city / f"ground-{k}.tif") for k in "ns"])
    shapes, corners = heights.roofs(city)
    photo = Photo(raw / "west")
    here = pathlib.Path(__file__).parent
    for name, (boxes, by_hand) in AREAS.items():
        if only and name != only:
            continue
        path = here / f"{name}.json"
        mine = {tuple(b["r"]) for b in json.loads(path.read_text())} if path.exists() else set()
        area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in boxes])
        others = [np.array(b["r"][0]).reshape(-1, 2) / 10 for f in ("buildings", "far-houses") for b in json.loads((data / f"{f}.json").read_text())["buildings"] if tuple(b["r"][0]) not in mine]
        taken = [shapely.make_valid(shapely.Polygon(o)) for o in others if area.distance(shapely.Point(o[0])) < 60]
        used, rows, left = shapely.union_all(taken) if taken else shapely.Polygon(), [], dict(by_hand)
        queue, whole = [], set()  # a roof, its corners with their heights, and what is said of it by hand; the outlines that CUT has
        middle = lambda p: ((p.bounds[0] + p.bounds[2]) / 2, -(p.bounds[1] + p.bounds[3]) / 2)
        for places, courts, cuts, tops, hand in CUT.get(name, []):
            mine_too = [k for k, p in enumerate(shapes) if p.area > 60 and any(math.dist((p.centroid.x, -p.centroid.y), m) < 4 for m in places)]
            whole.update(mine_too)
            points = np.vstack([corners[k][:-1] for k in mine_too])
            for q in parts(joined([corners[k][:, :2] for k in mine_too]), courts, cuts):
                top = next((t for x, z, t in tops if q.contains(shapely.Point(x, -z))), None)
                queue.append((q, np.array([[0, 0, top]]) if top else points, hand))
        for k in np.argsort(-shapely.area(shapes)):
            if k in whole:
                continue
            p, points = shapes[k], corners[k][:-1]
            if p.area < LEAST or not area.contains(p.centroid):
                continue
            hand = next((left.pop(m) for m in list(left) if min(math.dist(m, middle(p)), math.dist(m, (p.centroid.x, -p.centroid.y))) < 6), None)
            if hand and hand[0] == "homes":
                _, w, *row = hand
                hand = "terrace", w
                for q in [shapely.Polygon([(x + i, -z - j) for x, z in row[0]]) for i, j in row[1]] if row else homes(p):
                    near = shapely.distance(q, shapely.points(points[:, :2]))
                    queue.append((q, points[near < 0.5] if (near < 0.5).sum() > 1 else points, hand))
            else:
                queue.append((p, points, hand))
        for p, points, hand in queue:
            free = p.difference(used.buffer(0.02, join_style=2))
            if free.area < 0.6 * p.area:
                continue
            r = ring_of(free)
            q = shapely.Polygon(r / 10)
            if len(r) < 4 or not q.is_valid or q.area < LEAST * 0.8:
                continue
            x, y = heights.TO_CITY.transform(heights.ORIGIN[0] + r[:, 0] / 10 / heights.M_LON, heights.ORIGIN[1] + r[:, 1] / 10 / heights.M_LAT)
            g = ground[((GROUND["NORTH"] - y) / heights.CELL).astype(int), ((x - GROUND["WEST"]) / heights.CELL).astype(int)]
            lo, hi, z = float(g.min()), float(g.max()), float(np.percentile(points[:, 2], 40))
            h = z - lo - heights.lift(lo, hi, z - lo, q.area)
            px, seen, place = as_seen(q, max(h, 2), photo)
            if hand:
                c, w = hand
            elif q.area >= HOME and h >= LOW:
                c, w = "detached", words(q, px, place)
            else:
                c, w = "garage" if q.area >= 14 and q.distance(used) > 0.3 else "annexe", None
            b = {"r": r.reshape(-1).tolist(), "h": round(max(h, 2.4 if w is not None else 2.2) * 10), "g" if h < LOW else "e": 1, "c": c}
            tone = colour(px, seen)
            if tone:
                b["k"] = tone
            if w is not None:
                b["rs"] = "flat" if w == "flat" else "gabled"
                b["words"] = w
            rows.append(b)
            used = shapely.union(used, q)
        if left:
            print("by hand, but not found:", *left)
        rows.sort(key=lambda b: (min(b["r"][1::2]) // -400, min(b["r"][::2])))
        path.write_text("[\n" + ",\n".join(json.dumps(b, separators=(",", ":")) for b in rows) + "\n]\n")
        print(name, len(rows), {c: sum(b["c"] == c for b in rows) for c in {b["c"] for b in rows}}, {w: sum(b.get("words") == w for b in rows) for w in ("", "V", "W", "Hip", "W Hip", "flat")})


if __name__ == "__main__":
    args = sys.argv[1:]
    main(pathlib.Path(args[0]), pathlib.Path(args[1]), *args[2:])
