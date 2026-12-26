"""The cemeteries beyond the city's own streets, those of Kviberg, Nya Varvet and Backa: public/data/far-cemeteries.json (T46).

Usage: python3 -I pipeline/far_cemeteries.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pillow, pyproj, pyshp, scipy, shapely, tifffile)
It reads nothing that other scripts write, but for the canopy heights; nothing has to run after it.
Sources, all by Göteborgs Stad, CC0, no account needed: Baskarta SHP for the edges of the paths, hedges, walls and every single tree; Ortofoto 2025 for the
rows of graves and which of them have frames. How high the trees are: canopy heights by Meta and WRI (canopy.py), CC BY 4.0.

Writes {places: [{name, gravel, land, paths, rows, hedges, walls, fences, trees}]}, in decimetres, x east and y north:
land: rings round it all, one after the other. No tree is made up there, and a grave stands nowhere else.
paths: [ring, hole, ...] each. rows: [x, y, x, y, frames], frames: how many graves of ten have a frame of granite. hedges: lines. walls, fences: as in cemetery-walls.json. trees: x, y, height, 1 if evergreen, one after the other.
src/features/cemetery-walls.js builds the walls, src/yards/graves.js sets the stones along the rows, src/features/far-yards.js lays the paths, outskirts.js plants the trees.
"""
import json, pathlib, sys, urllib.request, zipfile

import numpy as np
import shapefile, shapely, tifffile
from PIL import Image, ImageDraw
from scipy import ndimage
from shapely.ops import nearest_points

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import canopy, crowns
import cemetery_walls as walls
from grave_quarters import DARK, PALE  # brightness: shade tells nothing, stone and gravel begin
from measure_heights import CELL, M_LAT, M_LON, ORIGIN, Remote, SITE, TO_CITY, TO_MAP

# m, x east and z south. land: by eye, off the aerial photo, just outside the outer paths. fields: lawns with graves whose edge has a gap in the survey, off the photo.
# bare: a point in each field that has no graves. ways: (x, z, degrees), the direction of the rows, read off the photo where shade hides it from rows_of.
# walls: (outline, what the walls in it are made of, the fence on them), after the city's inventories: docs/reference/cemetery-walls.md; the others are taken to be rough blocks.
# fences: of net, which the survey leaves out. laid: (width, line) of paths that it leaves out too, off the photo; between two backs lies one more, and what it has itself in that land does not count.
# backs, single: only where low hedges stand between the graves that the survey leaves out: those hedges (with a row on each side), and rows without one. No other rows are looked for within 8 m of them.
PLACES = [
    {"name": "Kvibergs kyrkogård", "gravel": 0, "land": [
        [(2876, -3651), (2864, -3684), (2896, -3769), (2957, -3789), (3004, -3824), (3044, -3759), (3044, -3731), (3071, -3697), (3114, -3685), (3221, -3580), (3271, -3584), (3325, -3626), (3321, -3666), (3299, -3716), (3334, -3837), (3386, -3946), (3482, -3921), (3511, -4039), (3537, -4044), (3583, -3987), (3533, -3899), (3483, -3827), (3453, -3743), (3429, -3644), (3389, -3486), (3360, -3371), (3320, -3250), (3143, -3321), (3137, -3330), (3121, -3279), (2970, -3219), (2929, -3271), (2931, -3330), (2921, -3394), (2893, -3501), (2881, -3634)],
        [(2773, -3694), (2786, -3730), (2819, -3769), (2841, -3762), (2819, -3716), (2814, -3669), (2864, -3650), (2873, -3641), (2833, -3614), (2843, -3533), (2816, -3537), (2786, -3564), (2773, -3644)],
        [(2691, -3724), (2721, -3729), (2774, -3703), (2771, -3666), (2757, -3655), (2747, -3587), (2677, -3591)],
        [(2793, -3941), (2836, -3964), (2857, -3960), (2880, -3894), (2866, -3834), (2849, -3816), (2780, -3855)],
        [(2887, -4273), (2918, -4277), (2989, -4266), (3050, -4223), (3066, -4201), (3127, -4284), (3154, -4253), (3140, -4194), (3124, -4123), (3247, -4023), (3250, -3987), (3225, -3966), (3154, -3998), (3050, -4076), (2999, -4151), (2889, -4248)],
        [(2850, -3155), (2889, -3190), (2961, -3206), (2969, -3187), (2953, -3087), (2921, -3099)],
        [(3051, -3250), (3107, -3280), (3141, -3214), (3116, -3177), (3084, -3193)],
    ], "fields": [
        [(3423, -3929), (3523, -3901), (3471, -3814), (3464, -3806), (3394, -3824)],
        [(2696, -3667), (2754, -3660), (2744, -3593), (2686, -3597)],
        [(2901, -3764), (2953, -3776), (2886, -3707)],
        [(2903, -3597), (2950, -3631), (2959, -3614), (2919, -3590)],
        [(2899, -3593), (2913, -3586), (2926, -3526), (2907, -3516)],
        [(3051, -3650), (3074, -3667), (3167, -3536), (3127, -3513)],
        [(3103, -3479), (3173, -3527), (3193, -3496), (3150, -3399)],
        [(2896, -3179), (2933, -3179), (2939, -3166), (2916, -3136), (2887, -3171)],
        [(3353, -3581), (3397, -3563), (3386, -3529), (3343, -3547)],
        [(2796, -3676), (2810, -3680), (2825, -3616), (2829, -3605), (2796, -3603), (2799, -3645), (2792, -3663)],
        [(3139, -4076), (3156, -4076), (3175, -4059), (3166, -4036), (3150, -4044), (3136, -4056)],
        [(3110, -4050), (3133, -4056), (3150, -4042), (3157, -4033), (3160, -4027), (3137, -4020), (3112, -4036)],
        [(2893, -4260), (2937, -4268), (2987, -4255), (2958, -4194), (2920, -4223), (2895, -4246)],
        [(2801, -3599), (2832, -3601), (2838, -3553), (2822, -3549), (2803, -3572)],
        [(2859, -3160), (2863, -3165), (2886, -3168), (2892, -3148), (2914, -3111), (2912, -3105), (2900, -3120), (2882, -3140), (2861, -3150)],
    ], "bare": [(3066, -3346), (3030, -3323), (2783, -3629), (3303, -3356), (3292, -3329), (3252, -3378), (3287, -3462), (3322, -3542), (3047, -3688), (2938, -3187)],
     "ways": [(2836, -3890, 3), (3107, -4162, 172), (3041, -3427, 148), (3069, -3398, 153), (2809, -3631, 100), (3143, -4060, 100), (3130, -4035, 163), (3354, -3795, 106), (3394, -3906, 107), (3330, -3442, 24), (3320, -3413, 22), (2896, -3136, 57), (3023, -3367, 150), (2935, -4240, 57), (3371, -3556, 23), (3361, -3525, 25), (3111, -3421, 150), (2979, -3637, 146), (2916, -3756, 42), (2816, -3582, 95)],
     "walls": [([(3270, -3200), (3420, -3200), (3700, -4100), (3560, -4100), (3400, -3600)], "plinth", "railing"), ([(2945, -3310), (2945, -3215), (3040, -3215), (3040, -3265), (2990, -3265)], "concrete", None)]},
    {"name": "Nya Varvets kyrkogård", "gravel": 1, "land": [
        [(-4744, 2917), (-4716, 2861), (-4666, 2890), (-4666, 2946), (-4706, 2938)],
    ], "fields": [
        [(-4724, 2889), (-4713, 2866), (-4697, 2876), (-4701, 2884), (-4706, 2899)],
    ], "bare": [], "ways": []},
    {"name": "Backa kyrkogård", "gravel": 0, "land": [
        [(587, -4126), (711, -4057), (684, -3989), (550, -4055)],
        [(779, -4155), (836, -4131), (881, -4121), (890, -4111), (884, -4091), (872, -4087), (828, -4083), (771, -4085), (751, -4093), (768, -4123)],
    ], "fields": [], "bare": [(855, -4108)], "ways": [],
     "laid": [(3, [(587, -4115), (598, -4109.5), (646, -4085), (707, -4051)]),
              (2.5, [(584.5, -4104.5), (561.5, -4061)]),
              (2.2, [(584.5, -4104.5), (585, -4097), (611, -4082.5), (635, -4069.5), (655, -4058), (672, -4048.5), (690, -4038.5), (701, -4034)]),
              (2, [(638.5, -4069), (646, -4085)]),
              (2.5, [(561.5, -4061), (578, -4050), (621, -4025.5), (633, -4019.5), (678, -3997)]),
              (2, [(704, -4047), (679.5, -3997)])],
     "backs": [(583.5, -4096, 564, -4058.5), (587.5, -4092, 570, -4055.5), (594, -4087.5, 577.5, -4052.5), (601.5, -4083.5, 585.5, -4049), (609, -4079.5, 593.5, -4046), (616, -4075, 605, -4050), (623.5, -4073, 610.5, -4044), (631.2, -4067.5, 619, -4041), (640, -4063.5, 630, -4042), (647, -4060.5, 636.5, -4035), (654.5, -4056, 646, -4036), (661.5, -4046, 655.5, -4032), (671.5, -4045.5, 662, -4023), (681, -4040.5, 670.5, -4020), (689.5, -4036, 682, -4020)],
     "single": [(599, -4113.5, 616.5, -4103.5), (628, -4097, 643, -4090), (653, -4085, 672, -4075), (677, -4072, 709, -4055.5), (597.5, -4108.5, 619, -4097.5), (647, -4082, 671, -4070), (682, -4060, 699, -4050), (586, -4098, 619, -4081), (640, -4068, 657, -4061), (670, -4051, 680, -4047)],
     "walls": [([(745, -4160), (781, -4160), (780, -4153), (770, -4122), (753, -4093), (745, -4092)], "red", None), ([(825, -4132), (842, -4132), (842, -4090), (825, -4090)], "rubble", "railing")],
     "fences": [[(580.3, -4110.8), (551.3, -4055.7)], [(556, -4053.3), (681, -3991.2)], [(686.5, -3995), (706, -4046)]]},
]
LAYERS = {"kommunikation": ("Vägkant, ej kantsten", "Vägkant, med kantsten"), "markdetaljer": ("Mur", "Häck"), "markanvandning_p": ("Lövträd", "Barrträd")}
SNAP, FAR, PAIR = 2.5, 6, 12  # m: a loose end of an edge goes on to the next line so near; if there is none, to one so far; else two loose ends meet
WIDE = 7.4                    # m: the widest path. Two edges closer to each other than this have a path between them
LEAST = 60                    # m2: a smaller field has no rows
PX = 2                        # pixels to a metre
ROW = (2.8, 6.2)              # m from row to row
PAVED = 0.45                  # so much grey, and it is no lawn but a square or a broad avenue
BETWEEN = 1.5                 # m: the paths between two rows at Backa
TURN = 1                      # m: a wall is thinner
STONE = 0.8                   # m: from the middle of such a hedge to the stones
FENCE = 12                    # m: a shorter one stands round a bin or a tap
ALONG, OFF = 4, 0.7           # degrees: rows lie along an edge or a hedge of their field; how much a direction counts that does not


def survey(raw, layer, box):
    """[(sort, line or point)] of one layer of the survey inside the box, m, z south."""
    folder, names = raw / "city", [f"{layer}.{e}" for e in ("shx", "dbf", "shp")]
    folder.mkdir(parents=True, exist_ok=True)
    if not all((folder / n).exists() for n in names):
        with zipfile.ZipFile(Remote(f"{SITE}/downloads/baskarta/baskarta_shp_v2.zip")) as z:
            for n in names:
                (folder / n).write_bytes(z.read(n))
    x0, z0, x1, z1 = box
    x, y = TO_CITY.transform([x0 / M_LON + ORIGIN[0], x1 / M_LON + ORIGIN[0]] * 2, [-z0 / M_LAT + ORIGIN[1]] * 2 + [-z1 / M_LAT + ORIGIN[1]] * 2)
    out = []
    for r in shapefile.Reader(str(folder / layer), encoding="utf-8").iterShapeRecords(bbox=(min(x), min(y), max(x), max(y))):
        if r.record["typ"] not in LAYERS[layer]:
            continue
        lon, lat = TO_MAP.transform(*np.array(r.shape.points)[:, :2].T)
        at = np.c_[(lon - ORIGIN[0]) * M_LON, -(lat - ORIGIN[1]) * M_LAT]
        parts = np.split(at, list(r.shape.parts)[1:]) if hasattr(r.shape, "parts") else [at]
        out += [(r.record["typ"], shapely.LineString(p) if len(p) > 1 else shapely.Point(p[0])) for p in parts]
    return out


def joined(lines):
    """The lines, and what closes the gaps between them."""
    parts = list(shapely.get_parts(shapely.line_merge(shapely.union_all(lines))))
    tree, add, loose = shapely.STRtree(parts), [], []

    def on(i, e, reach):
        near = [(parts[j].distance(e), j) for j in tree.query(e.buffer(reach)) if j != i and parts[j].distance(e) < reach]
        if near:
            q = nearest_points(e, parts[min(near)[1]])[1]
            d = max(e.distance(q), 1e-6)
            add.append(shapely.LineString([e, (q.x + (q.x - e.x) / d * 0.05, q.y + (q.y - e.y) / d * 0.05)]))  # a little across it, or they don't meet
        return bool(near)

    for i, p in enumerate(parts):
        for e in () if p.is_ring else map(shapely.Point, (p.coords[0], p.coords[-1])):
            if not any(j != i and parts[j].distance(e) < 0.05 for j in tree.query(e.buffer(0.05))) and not on(i, e, SNAP):
                loose.append((i, e))
    loose = [(i, e) for i, e in loose if not on(i, e, FAR)]
    used = set()
    for d, a, b in sorted((p.distance(q), a, b) for a, (_, p) in enumerate(loose) for b, (_, q) in enumerate(loose) if a < b and p.distance(q) < PAIR):
        if not used & {a, b}:
            used |= {a, b}
            add.append(shapely.LineString([loose[a][1], loose[b][1]]))
    return parts + add


def paths_between(edges, land):
    """The paths in the land: what lies between two edges, without what is left along a single one."""
    near = shapely.union_all(edges).buffer(WIDE / 2, quad_segs=4)
    paths = near.buffer(0.05 - WIDE / 2, quad_segs=4).buffer(-0.45).buffer(0.4, join_style="mitre")
    paths = shapely.union_all([p for p in shapely.get_parts(paths.intersection(land.buffer(1))) if p.area > 12])
    return shapely.union_all([shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > 12]) for p in shapely.get_parts(paths)]).simplify(0.12)


def packed_trees(found, land, paths, tall):
    """x, y, height (all in dm), evergreen or not, for each surveyed tree on the land."""
    trees = [(p, t == "Barrträd") for t in LAYERS["markanvandning_p"] for p in found[t] if land.buffer(6).contains(p) and not paths.contains(p)]
    high = lambda p: float(tall[max(0, int(p.y) + 6000 - 2):int(p.y) + 6003, int(p.x) + 7000 - 2:int(p.x) + 7003].max())
    return [v for p, evergreen in trees for v in (*flat(p), round(10 * min(28, max(3, high(p)))), int(evergreen))]


def flat(g):
    return [int(v) for v in np.round(shapely.get_coordinates(g) * [10, -10]).ravel()]


def picture(raw, box):
    """The aerial photo of the box, PX pixels to a metre."""
    x0, z0, x1, z1 = box
    out = Image.new("RGB", ((x1 - x0) * PX, (z1 - z0) * PX))
    tiles = [(i, j) for i in range(x0 // 1000, x1 // 1000 + 1) for j in range(-z1 // 1000, -z0 // 1000 + 1)]
    for (i, j), path in zip(tiles, crowns.photo(raw, tiles)):
        out.paste(Image.open(path).convert("RGB").resize((1000 * PX, 1000 * PX)), ((i * 1000 - x0) * PX, (-(j + 1) * 1000 - z0) * PX))
    return np.asarray(out).astype(float)


def rows_of(field, hedges, photo, box, way=None):
    """The rows of graves in a field, where strips that are not green lie side by side: (lines, their direction in degrees, m from row to row, how clear the pattern is,
    how many of ten graves have a frame). None if it is paved. way: the direction, if it is known."""
    x0, z0, x1, z1 = field.bounds
    a, b = int((x0 - box[0]) * PX), int((z0 - box[1]) * PX)
    w, h = int((x1 - x0) * PX) + 2, int((z1 - z0) * PX) + 2
    mask = Image.new("1", (w, h))
    for part in shapely.get_parts(field):
        for ring, on in [(part.exterior, 1), *((r, 0) for r in part.interiors)]:
            ImageDraw.Draw(mask).polygon([((x - box[0]) * PX - a, (z - box[1]) * PX - b) for x, z in ring.coords], fill=on)
    mask = np.asarray(mask)
    r, g, blue = np.moveaxis(photo[b:b + h, a:a + w], 2, 0)
    mask = mask[:r.shape[0], :r.shape[1]]
    light = (r + g + blue) / 3
    seen = mask & (light > DARK)
    pale = seen & (light > PALE) & ~((g > r) & (g > blue + 12))
    share = pale.sum() / max(seen.sum(), 1)
    if share > PAVED:
        return None
    frames = 0 if share < 0.12 else 7
    signs = []
    for v in (r - g, light):  # brown on green; dark or pale stones on even lawn
        smooth = lambda s: ndimage.gaussian_filter(np.where(mask, v, 0), s) / np.maximum(ndimage.gaussian_filter(mask.astype(float), s), 1e-3)
        d = np.where(mask, smooth(0.8) - smooth(5), 0)
        signs.append(d / max(d[mask].std(), 1e-6))
    zz, xx = np.nonzero(mask)
    keep = slice(None, None, max(1, len(xx) // 60000))
    xx, zz = xx[keep] / PX, zz[keep] / PX
    lie = np.zeros(180)  # m of edges and hedges in each direction
    for line in [*shapely.get_parts(shapely.boundary(field.simplify(1))), *hedges]:
        dx, dz = np.diff(shapely.get_coordinates(line), axis=0).T
        np.add.at(lie, np.round(np.degrees(np.arctan2(dz, dx))).astype(int) % 180, np.hypot(dx, dz))
    lie = ndimage.uniform_filter1d(lie, 2 * ALONG + 1, mode="wrap") * (2 * ALONG + 1)
    trust = np.where(lie > 0.15 * lie.max(), 1, OFF)
    if way is not None:
        trust = np.abs((np.arange(180) - way + 90) % 180 - 90) <= ALONG
    best = (0,)
    for sign in signs:
        v = np.clip(sign[(zz * PX).astype(int), (xx * PX).astype(int)], -2.5, 2.5)
        for turn in np.arange(0, 180, 1.0):
            t = np.radians(turn)
            u = -np.sin(t) * xx + np.cos(t) * zz
            k = ((u - u.min()) * 3).astype(int)
            n = np.bincount(k)
            mean = np.bincount(k, v) / np.maximum(n, 1)
            wave = trust[int(turn)] * np.abs(np.fft.rfft(np.where(n > n.max() * 0.15, mean, 0), 2048)) / np.sqrt(len(n))
            period = 2048 / 3 / np.maximum(np.arange(len(wave)), 1e-3)
            ok = (period > ROW[0]) & (period < ROW[1])
            top = (wave * ok).argmax()
            if wave[top] > best[0]:
                best = (wave[top], turn, period[top], mean, n, u.min())
    strength, turn, period, mean, n, low = best
    # Each strip where it lies, and no two closer than most of a period.
    soft, taken = ndimage.gaussian_filter1d(np.where(n > n.max() * 0.05, mean, 0), 1.2), []
    for k in np.argsort(-soft):
        if soft[k] > 0 and all(abs(k - o) > 0.7 * period * 3 for o in taken):
            taken.append(k)
    t, far = np.radians(turn), max(w, h)
    lines = []
    for k in sorted(taken):
        u = low + (k + 0.5) / 3
        mx, mz = x0 - np.sin(t) * u, z0 + np.cos(t) * u
        line = shapely.LineString([(mx - np.cos(t) * far, mz - np.sin(t) * far), (mx + np.cos(t) * far, mz + np.sin(t) * far)])
        lines += [p for p in shapely.get_parts(line.intersection(field)) if p.geom_type == "LineString" and p.length > 2]
    return lines, turn, period, strength, frames


NORTHWARDS = np.array([1, -1])  # from z south to y north, and back


def ground_of(raw, name, box):
    """The city's height model round a cemetery: its heights, and its first corner."""
    e, n = TO_CITY.transform([x / M_LON + ORIGIN[0] for x in box[::2] * 2], [-z / M_LAT + ORIGIN[1] for z in (box[1], box[1], box[3], box[3])])
    west, east, south, north = (int(v) // CELL * CELL for v in (min(e) - 10, max(e) + 10, min(n) - 10, max(n) + 10))
    path = raw / "city" / f"ground-{name.split()[0].lower()}.tif"
    if not path.exists():
        path.write_bytes(urllib.request.urlopen(f"{SITE}/services/hojdmodell/wcs/v2?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=hojdmodell-v2__hojdgrid"
                                                f"&FORMAT=image/tiff&SCALEFACTOR={0.5 / CELL}&SUBSET=E({west},{east})&SUBSET=N({south},{north})", timeout=120).read())
    return tifffile.imread(path).astype(float), west, north


def unfolded(lines):
    """Cuts each line where it turns back round the end of a wall, by a gate: two right angles closer to each other than TURN."""
    for p in lines:
        step = np.diff(p[:, :2], axis=0)
        way = np.unwrap(np.arctan2(step[:, 1], step[:, 0]))
        at = [k + 1 for k in range(1, len(step) - 1) if np.hypot(*step[k]) < TURN and abs(way[k + 1] - way[k - 1]) > np.radians(150)]
        yield from (q for q in np.split(p, at) if len(q) > 1)


def walls_of(raw, place, land, box, surveyed):
    """The walls and fences of a cemetery, as cemetery_walls.py writes them."""
    area, sides, built, along = shapely.transform(land.buffer(walls.EDGE), lambda c: c * NORTHWARDS), walls.beside(*ground_of(raw, place["name"], box)), [], []
    x0, y0, x1, y1 = area.bounds
    near = {kind: [p for p in lines if (p[:, :2].max(0) > (x0, y0)).all() and (p[:, :2].min(0) < (x1, y1)).all()] for kind, lines in surveyed.items()}
    edge = shapely.transform(land.boundary, lambda c: c * NORTHWARDS).buffer(walls.EDGE)
    kinds = [(shapely.Polygon(np.array(ring) * NORTHWARDS), made, fence) for ring, made, fence in place.get("walls", [])]
    kinds.append((area.difference(shapely.union_all([ring for ring, *_ in kinds])), "blocks", None))
    for p, thick in walls.single(unfolded(walls.opened([q for p in near["Mur"] for q in walls.cut(p, area)]))):
        for q, made, fence in [(q, made, fence) for ring, made, fence in kinds for q in walls.cut(p, ring) if walls.flat(q).length >= walls.SHORTEST]:
            wall = walls.packed(q, thick, made, sides, edge, fence)
            if wall:
                built.append(wall)
                along.append(walls.flat(q))
    fences = [np.array(line) * NORTHWARDS for line in place.get("fences", [])]
    free = edge.difference(shapely.union_all(along).buffer(1.2))
    fences += [q[:, :2] for p in near["Staket"] for q in walls.cut(p, free) if walls.flat(q).length > FENCE]
    return built, [{"s": "mesh", "p": flat(shapely.LineString(p * NORTHWARDS).simplify(0.1))} for p in fences]


def laid_paths(place, land):
    """The paths of a land that the survey leaves out: (their area, the land they are in)."""
    lines = [(w, shapely.LineString(p)) for w, p in place.get("laid", ())]
    if not lines:
        return shapely.Polygon(), shapely.Polygon()
    ways = shapely.union_all([p.buffer(w / 2, cap_style="flat", join_style="mitre") for w, p in lines])
    here = next(p for p in shapely.get_parts(land) if p.contains(lines[0][1].centroid))
    (_, top), (_, foot) = lines[2], lines[4]
    field = shapely.Polygon([*top.coords, *reversed(foot.coords)]).buffer(0)
    between = []
    for a, b in zip(place["backs"], place["backs"][1:]):
        m = (np.array(a) + b) / 2
        d = (m[2:] - m[:2]) / np.hypot(*(m[2:] - m[:2]))
        between.append(shapely.LineString([m[:2] - 40 * d, m[2:] + 40 * d]).intersection(field).buffer(BETWEEN / 2, cap_style="flat"))
    return shapely.union_all([ways, *between]).intersection(here), here


def both_sides(hedge):
    """The two rows of stones along a low hedge, each looking away from it: graves face to the right of their row's direction, seen from above."""
    a, b = np.array(hedge.coords)
    across = np.array([a[1] - b[1], b[0] - a[0]]) / hedge.length * STONE
    return [shapely.LineString([a + across, b + across]), shapely.LineString([b - across, a - across])]


def main(raw="data-raw", out="public/data"):
    raw, places = pathlib.Path(raw), []
    tall = canopy.heights(raw, -7000, 6000, 14000, ORIGIN, M_LON, M_LAT, Remote, "heights-outer")
    surveyed = {kind: list(walls.lines3(raw, kind)) for kind in ("Mur", "Staket")}
    for place in PLACES:
        land = shapely.union_all([shapely.Polygon(r).buffer(0) for r in place["land"]])
        shapely.prepare(land)
        x0, z0, x1, z1 = land.buffer(20).bounds
        box = [int(x0), int(z0), int(x1) + 1, int(z1) + 1]
        found = {t: [] for sorts in LAYERS.values() for t in sorts}
        for layer in LAYERS:
            for t, g in survey(raw, layer, box):
                found[t].append(g)
        edges = [g for t in LAYERS["kommunikation"] for g in found[t]]
        laid, there = laid_paths(place, land)
        paths = shapely.union_all([paths_between(edges, land).difference(there), laid])
        cuts = shapely.union_all([paths.buffer(0.7), *(g.buffer(0.1) for g in joined([g for g in edges + found["Mur"] if g.intersects(land)]))])
        rim = land.boundary.buffer(1)
        faces = [shapely.Polygon(f).buffer(0) for f in place["fields"]]
        faces += [f for f in shapely.get_parts(land.difference(cuts)) if f.boundary.intersection(rim).length < 0.2 * f.length]  # what lies outside the outer paths has no graves
        hedges = [p for g in found["Häck"] for p in shapely.get_parts(g.intersection(land)) if p.geom_type == "LineString" and p.length > 1.5]
        kept = []
        for g in sorted(hedges, key=lambda g: -g.length):  # drawn twice, once for each side
            rest = g.difference(shapely.union_all([k for k in kept if k.dwithin(g, 1)]).buffer(1)) if kept else g
            kept += [p.simplify(0.2) for p in shapely.get_parts(rest) if p.geom_type == "LineString" and p.length > 1.5]
        backs, single = ([shapely.LineString([(a, b), (c, d)]) for a, b, c, d in place.get(k, ())] for k in ("backs", "single"))
        kept += backs
        known = shapely.union_all([*backs, *single]).buffer(8)
        photo, rows, fields, squares = picture(raw, box), [], [], []
        thick = shapely.union_all(kept).buffer(0.8)
        for f in faces:
            field = f.difference(paths.buffer(0.7)).buffer(-0.5)
            if known.intersects(field) or field.area < LEAST or 2 * field.area / field.length < 1.2 or any(f.contains(shapely.Point(p)) for p in place["bare"]) or field.intersection(shapely.union_all(fields)).area > 0.3 * field.area:
                continue
            found_rows = rows_of(field, [h for h in kept if h.intersects(field)], photo, box, next((w for x, z, w in place["ways"] if f.contains(shapely.Point(x, z))), None))
            if not found_rows:
                squares.append(f)
                continue
            fields.append(field)
            lines, turn, period, strength, frames = found_rows
            lines = [r for p in lines for r in shapely.get_parts(p.difference(thick)) if r.length > 2]
            rows += [(p, frames) for p in lines]
            c = field.representative_point()
            print(f"({c.x:.0f}, {c.y:.0f}) {field.area:.0f} m2: {len(lines)} rows, {turn:.0f} degrees, {period:.1f} m, {strength:.2f}, frames {frames}")
        rows += [(q, 0) for p in [*single, *(side for p in backs for side in both_sides(p))] for q in shapely.get_parts(p.difference(paths.buffer(0.7))) if q.length > 2]
        paths = shapely.union_all([paths, *(f.buffer(0.8) for f in squares)]).buffer(0.01).simplify(0.12)
        built, fences = walls_of(raw, place, land, box, surveyed)
        trees = packed_trees(found, land, paths, tall)
        places.append({"name": place["name"], "gravel": place["gravel"], "land": [flat(shapely.Polygon(r).exterior)[:-2] for r in place["land"]],
                       "paths": [[flat(r)[:-2] for r in (p.exterior, *p.interiors)] for p in shapely.get_parts(paths)],
                       "rows": [[*flat(p), n] for p, n in rows], "hedges": [flat(p) for p in kept],
                       "walls": built, "fences": fences,
                       "trees": trees})
        print(f"{place['name']}: {len(fields)} fields, {len(rows)} rows of {sum(p.length for p, _ in rows) / 1000:.1f} km, {len(kept)} hedges, {len(trees) // 4} trees, {len(built)} walls, {len(fences)} fences, {paths.area:.0f} m2 of path")
    lines = ",\n".join("{" + ",\n".join(f'"{k}":{json.dumps(v, separators=(",", ":"), ensure_ascii=False)}' for k, v in p.items()) + "}" for p in places)
    path = pathlib.Path(out) / "far-cemeteries.json"
    path.write_text(f'{{"places":[\n{lines}\n]}}\n', encoding="utf-8")
    print(f"{path.name}: {path.stat().st_size / 1e3:.0f} kB")


if __name__ == "__main__":
    main(*sys.argv[1:])
