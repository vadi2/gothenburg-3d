"""Real rooms behind the shop windows: photographed panoramas from Poly Haven (CC0), packed into one picture per level.

Writes public/shops/rooms.webp (Standard) and public/cinematic/shops/rooms.webp. Each room's cell is the half of a panorama
that lies behind the glass: 180 degrees wide, from 72 degrees down to 45 degrees up, evenly spaced in the sine of the angle: the
middle, where people look, gets the most pixels. src/features/shops/rooms.js has the same order.
The alpha of a room's cell says how far away things are, see room_depth.py: 128 for NEAREST to 255 for the walls
(never low: where a picture is nearly transparent its colours suffer).
The last cells (STANDS) are what stands in front of the rooms, from pipeline/shop_stands.mjs.
The people who stand about in the shops have a sheet of their own, people.webp beside rooms.webp: `shop_rooms.py people` makes only that.
Usage: node pipeline/shop_stands.mjs, then python3 pipeline/shop_rooms.py   (needs pillow, numpy and onnxruntime; downloads go to data-raw/)
"""
import pathlib
import sys
import urllib.parse
import urllib.request

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

import room_depth

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / 'data-raw' / 'rooms'
DOWN, UP = 72, 45
LOW, HIGH = -np.sin(np.radians(DOWN)), np.sin(np.radians(UP))
COLUMNS = 5
# room in the shops feature, panorama, middle of the view (0 to 1 across the panorama)
ROOMS = [
    ('cafe', 'comfy_cafe', 0.12), ('counter', 'comfy_cafe', 0.66), ('dining', 'warm_restaurant_night', 0.10), ('booths', 'cowboy_town_saloon', 0.36),
    ('kitchen', 'studio_country_hall', 0.56), ('taps', 'warm_bar', 0.70), ('bottles', 'colorful_studio', 0.99), ('home', 'decor_shop', 0.42),
    ('gallery', 'sculpture_exhibition', 0.58), ('office', 'st_fagans_interior', 0.385),
    ('waiting', 'small_empty_room_3', 0.09), ('lobby', 'lythwood_lounge', 0.07), ('gym', 'crossfit_gym', 0.15),
    ('bikes', 'workshop', 0.30), ('clothes', 'photo_studio_01', 0.17), ('shoes', 'brown_photostudio_02', 0.21), ('salon', 'yoga_room', 0.13),
    ('parlour', 'photo_studio_loft_hall', 0.18), ('bistro', 'bush_restaurant', 0.20), ('cabin', 'studio_country_hall', 0.04), ('lounge', 'wooden_lounge', 0.17),
]
SPACES = room_depth.spaces()
STANDS = ['bikes', 'clothes', 'chairs', 'fruit', 'bread', 'books', 'flowers', 'toys', 'screens', 'pharmacy', 'glasses', 'tools', 'music', 'pets', 'tables', 'desks', 'waiting', 'guests', 'company', 'interior', 'footwear']  # from pipeline/shop_stands.mjs: what stands in front of some of these rooms, in the cells after them


# How much of the colour cast to take out: tungsten light is far more orange in a photo than to the eye.
CAST = {'office': 0.25, 'dining': 0.45, 'taps': 0.5, 'lobby': 1, 'bikes': 0.8, 'bistro': 0.6, 'cabin': 0.35, 'lounge': 0.6}
# Then colour and brightness (1: as it is), a curve that darkens the shadows, and how much of WARM to add (1 if left out). For rooms with a
# cast that differs from lamp to lamp, which get one warm light instead, and for pale studios that need a warmer tone.
TONE = {'bottles': (0.6, 1.0, 1.05), 'dining': (0.2, 1.0, 1, 0.4), 'taps': (0.15, 0.95, 1.6, 0.2), 'lobby': (0.2, 1.45, 1, 0),
        'clothes': (1, 1.0, 1.5, 0.7), 'office': (0.85, 1.0, 1.05, 0.2), 'shoes': (0.95, 1.1, 1.15, 0.4), 'salon': (0.75, 1.15, 1, 0.4),
        'waiting': (0.95, 1.45, 1.05, 0.6), 'parlour': (0.75, 1.15, 1, 0.3), 'bistro': (0.75, 1.1, 1.05, 0.4), 'cabin': (0.85, 1.15, 1.05, 0.4), 'lounge': (0.8, 1.05, 1.05, 0.2)}
WARM = (1.07, 1.0, 0.84)
# Rooms with walls in a blue that shouts through the window: painted over in this, as bright as they are.
REPAINT = {'bottles': (1.02, 1.12, 0.92)}
# Signs and badges to make unreadable: left, top, right, bottom as parts of the cell.
BLUR = {
    'booths': [(0.046, 0.166, 0.132, 0.204), (0.000, 0.164, 0.014, 0.289), (0.156, 0.134, 0.305, 0.150)],
    'kitchen': [(0.625, 0.415, 0.670, 0.480)],
    'office': [(0.634, 0.372, 0.658, 0.412), (0.945, 0.390, 0.958, 0.435)],
    'gym': [(0.000, 0.534, 0.039, 0.588)],
}


# Things that don't belong in such a shop (balloons in the mirror of a yoga room, dark panes in a door, a sunlit window and a poster in a dark dining room), painted over in the mean colour
# of a place beside them. Left, top, right, bottom of both, as parts of the cell.
HIDE = {
    'booths': [((0.066, 0.322, 0.152, 0.469), (0.155, 0.340, 0.185, 0.460)), ((0.187, 0.322, 0.250, 0.469), (0.155, 0.340, 0.185, 0.460))],
    'salon': [((0.372, 0.374, 0.648, 0.430), (0.385, 0.435, 0.445, 0.500)), ((0.445, 0.420, 0.585, 0.527), (0.385, 0.435, 0.445, 0.500))],
    'clothes': [((0.208, 0.510, 0.376, 0.625), (0.215, 0.465, 0.365, 0.495))],
    'lobby': [((0.303, 0.442, 0.337, 0.463), (0.300, 0.468, 0.340, 0.478))],  # the name of the house over the fire
    # Lettering on the walls and the counter, a notice on a door, bins and signs before a wall.
    'office': [((0.285, 0.332, 0.436, 0.373), (0.440, 0.335, 0.470, 0.370)), ((0.521, 0.334, 0.596, 0.361), (0.480, 0.336, 0.515, 0.361)), ((0.260, 0.471, 0.346, 0.490), (0.225, 0.472, 0.255, 0.490)),
               ((0.692, 0.306, 0.741, 0.344), (0.745, 0.310, 0.775, 0.345)), ((0.702, 0.394, 0.718, 0.427), (0.720, 0.394, 0.735, 0.427)), ((0.736, 0.468, 0.801, 0.546), (0.785, 0.430, 0.810, 0.465)), ((0.736, 0.546, 0.801, 0.570), (0.700, 0.572, 0.800, 0.590)),
               ((0.829, 0.462, 0.860, 0.543), (0.870, 0.430, 0.892, 0.490)), ((0.826, 0.543, 0.865, 0.572), (0.830, 0.577, 0.860, 0.597))],
}
# A thing covered with what is beside it (a lamp on a wall): left, top, right, bottom, and how far to the right and down that lies.
COVER = {
    'counter': [(0.246, 0.318, 0.322, 0.385, 0, -0.066), (0.246, 0.383, 0.322, 0.447, 0, 0.064)],  # a lamp like a birdcage, which one knew again in every second café: bricks from over and under it
    'cafe': [(0.0177, 0.48, 0.0318, 0.746, 0.0112, -0.004), (0.0078, 0.44, 0.0225, 0.746, 0.0135, -0.004), (0.0078, 0.739, 0.0408, 0.804, 0.0304, 0)],  # a coat stand: its foot on the wall in two halves, the pole with the left one, then the foot on the floor
    'cabin': [(0.255, 0.325, 0.362, 0.450, 0.115, 0)],  # antlers
}
# The same within an outline, and as bright and as coloured as what is round it: how far to the right and down the other place lies, then the corners.
PATCH = {
    'office': [(0.122, 0, [(0.2295, 0.6891), (0.2612, 0.6891), (0.3223, 0.832), (0.3174, 0.8477), (0.262, 0.848), (0.214, 0.828), (0.203, 0.776), (0.2295, 0.7453)])],  # a rucksack by a bench
    'home': [(0, -0.075, [(0.5338, 0.4622), (0.6416, 0.4648), (0.64, 0.5275), (0.5322, 0.5275)])],  # the shop's name on a board behind the sofa
    'booths': [(0.0225, 0, [(0.0269, 0.3455), (0.0482, 0.3455), (0.0482, 0.4493), (0.0269, 0.4493)])],  # a poster
}
# Things with lettering or pictures on them that become plain ones: screens that are off, mats on a bar, a blackboard, a crate. The colour, before TONE changes it, then the corners.
PAINT = {
    'taps': [((38, 40, 46), [(0.1685, 0.3533), (0.2172, 0.3468), (0.2176, 0.4), (0.1697, 0.4032)]), ((38, 40, 46), [(0.7086, 0.3516), (0.7794, 0.3568), (0.7768, 0.4191), (0.708, 0.4198)]),
             ((84, 86, 78), [(0.2071, 0.5714), (0.2268, 0.5575), (0.3214, 0.5684), (0.4178, 0.5757), (0.4076, 0.6005), (0.3024, 0.5908)]),
             ((84, 86, 78), [(0.7782, 0.5602), (0.813, 0.5473), (0.8665, 0.5306), (0.8932, 0.5325), (0.8937, 0.5376), (0.8616, 0.5539), (0.8105, 0.5699)]),
             ((84, 86, 98), [(0.603, 0.3602), (0.6528, 0.3558), (0.6528, 0.388), (0.603, 0.3978)])],
    'office': [((25, 21, 20), [(0.21, 0.7109), (0.229, 0.6906), (0.229, 0.7453), (0.203, 0.7745)]),  # the end of the bench where the rucksack stood
               ((52, 53, 60), [(0.1754, 0.4759), (0.1984, 0.4751), (0.1997, 0.5028), (0.1767, 0.5036)]), ((72, 84, 112), [(0.3314, 0.3826), (0.3842, 0.3826), (0.3842, 0.4201), (0.3314, 0.4201)]),
               ((58, 60, 66), [(0.9833, 0.3756), (0.9983, 0.3756), (0.9983, 0.4425), (0.9825, 0.4425)])],
    'booths': [((168, 98, 40), [(0.9473, 0.3285), (0.9732, 0.3285), (0.9718, 0.444), (0.9459, 0.4418)]), ((62, 42, 32), [(0.1648, 0.1523), (0.2991, 0.1492), (0.2991, 0.185), (0.1648, 0.1897)])],
    'bikes': [((56, 54, 56), [(0.08, 0.3245), (0.1355, 0.3279), (0.1355, 0.462), (0.1185, 0.462), (0.1075, 0.42), (0.0935, 0.3674), (0.08, 0.352)])],
}
# Things on a plain wall, filled with what is left and right of them, or over and under them (True): the top of the coat stand with a birdcage lamp, two more such lamps, a photograph, a picture, a green sign.
FILL = {'cafe': [(0.002, 0.270, 0.096, 0.500, True), (0.440, 0.250, 0.630, 0.505), (0.908, 0.325, 0.950, 0.450)], 'lounge': [(0.483, 0.250, 0.618, 0.530)], 'parlour': [(0.755, 0.340, 0.815, 0.490)], 'bistro': [(0.072, 0.275, 0.096, 0.310)]}
# Patches of sunlight, which would shine at night too: left, top, right, bottom, and the brightness (0 to 255) nothing there exceeds. They take the colour of what lies in the shade there.
SUN = {'booths': [(0.785, 0.605, 0.915, 0.650, 42), (0.080, 0.515, 0.115, 0.605, 55)], 'parlour': [(0.0, 0.450, 0.200, 1, 72), (0.600, 0.620, 0.700, 0.780, 95), (0.720, 0.780, 0.870, 0.900, 62), (0.770, 0.560, 0.840, 0.610, 70)]}

# Windows and doors with a sunny garden behind them, in shops that are lit at night too: left, top, right, bottom, and how much of the light stays.
DIM = {'kitchen': [(0.449, 0.288, 0.548, 0.525, 0.3), (0.757, 0.255, 0.788, 0.545, 0.35), (0.897, 0.187, 0.957, 0.570, 0.35)], 'bikes': [(0.206, 0.312, 0.277, 0.560, 0.3)],
       'parlour': [(0.930, 0.100, 1, 0.590, 0.3)], 'bistro': [(0.472, 0.285, 0.525, 0.435, 0.4), (0.525, 0.265, 0.580, 0.435, 0.4), (0.638, 0.215, 0.770, 0.440, 0.4), (0.770, 0.180, 0.900, 0.440, 0.4), (0.955, 0.140, 1, 0.600, 0.4)], 'cabin': [(0.883, 0.190, 0.903, 0.560, 0.35), (0.963, 0.190, 1, 0.600, 0.3)],
       'lounge': [(0.303, 0.330, 0.357, 0.475, 0.4), (0.753, 0.322, 0.815, 0.482, 0.4), (0.955, 0.355, 0.978, 0.465, 0.4)]}

# What lies on the walls, however near it is: left, top, right, bottom. A lattice right beside the lens, seen between its bars, would tear the room
# to shreds, and so would a counter with a dark top on white, a frame of beams hung with wire, or the edge of a mirror; slats get ragged edges.
# In the whole rooms, big chairs, a bar or a bench stand so near that the floor behind them, which the camera did not see, would be streaks.
WHOLE = [(0, 0, 1, 1)]
FLAT = {**dict.fromkeys(['shoes', 'lobby', 'dining', 'bistro', 'parlour', 'taps', 'bikes'], WHOLE), 'gallery': [(0.600, 0.190, 1, 0.920)]}


def panorama(name):
    path = RAW / f'{name}.jpg'
    if not path.exists():
        RAW.mkdir(parents=True, exist_ok=True)
        url = f'https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/{urllib.parse.quote("Tonemapped JPG")}/{name}.jpg'
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'asset-fetch/1.0'})) as r:
            path.write_bytes(r.read())
    return Image.open(path).convert('RGB')


def bilinear(a, x, y):
    """The picture at columns `x` and rows `y`, in pixels."""
    x, y = np.clip(x - 0.5, 0, a.shape[1] - 1.001), np.clip(y - 0.5, 0, a.shape[0] - 1.001)
    i, j, u, v = x.astype(int), y.astype(int), (x % 1)[None, :, None], (y % 1)[:, None, None]
    top = a[j][:, i] * (1 - u) + a[j][:, i + 1] * u
    return np.round(top * (1 - v) + (a[j + 1][:, i] * (1 - u) + a[j + 1][:, i + 1] * u) * v).astype(np.uint8)


def pixels(box, w, h):
    return tuple(round(v * size) for v, size in zip(box, (w, h, w, h)))


def soft_mask(box, w, h, blur):
    mask = Image.new('L', (w, h))
    mask.paste(255, pixels(box, w, h))
    return mask.filter(ImageFilter.GaussianBlur(blur))


def outline_mask(corners, w, h):
    """A shape with smooth edges, not blurred ones: drawn four times as large."""
    mask = Image.new('L', (4 * w, 4 * h))
    ImageDraw.Draw(mask).polygon([(4 * w * x, 4 * h * y) for x, y in corners], fill=255)
    return mask.resize((w, h), Image.LANCZOS)


def patched(out, aside, down, corners):
    w, h = out.size
    mask = outline_mask(corners, w, h)
    moved = np.roll(np.asarray(out), (-round(down * h), -round(aside * w)), axis=(0, 1)).astype(float)
    # The tone: that of the pixels along the outline, the lighter half of them, as a dark thing may touch it. Not under it, where
    # it may stand on something else.
    size = 2 * (w // 100) + 1
    rim = (np.asarray(mask.filter(ImageFilter.MaxFilter(size))) > 128) & (np.asarray(mask.filter(ImageFilter.MaxFilter(5))) == 0)
    rim[round(max(y for x, y in corners) * h):] = False
    rim &= np.roll(np.asarray(mask), (-round(down * h), -round(aside * w)), axis=(0, 1)) == 0  # nor where the other place touches the thing itself
    there, here = np.asarray(out).astype(float)[rim], moved[rim]
    light = [a[a.sum(axis=1) >= np.median(a.sum(axis=1))].mean(axis=0) for a in (there, here)]
    toned = Image.fromarray(np.clip(np.round(moved * light[0] / light[1]), 0, 255).astype(np.uint8))
    return Image.composite(toned, out, mask.filter(ImageFilter.GaussianBlur(w / 800)))


def cell(room, name, middle, w, h):
    pano = panorama(name)
    W, H = min(pano.width, w * 6), min(pano.height, w * 3)
    pano = pano.resize((W, H), Image.LANCZOS, reducing_gap=3)
    a = np.asarray(pano).astype(np.float32)
    mean = a.reshape(-1, 3).mean(axis=0)
    a = np.clip(a * (mean.mean() / mean) ** CAST.get(room, 0), 0, 255).astype(np.uint8)
    a = np.roll(a, W // 2 - round(middle * W), axis=1)  # the middle of the view to the middle of the picture
    # Each pixel of the cell looks up its direction; sampled twice as fine and then halved, so nothing shimmers.
    x = np.arcsin(np.clip((np.arange(2 * w) + 0.5) / w - 1, -1, 1)) / np.pi * W / 2 + W / 2
    y = H / 2 - np.arcsin(HIGH + (LOW - HIGH) * (np.arange(2 * h) + 0.5) / (2 * h)) / np.pi * H
    out = Image.fromarray(bilinear(a, x, y)).resize((w, h), Image.LANCZOS)
    for place, beside in HIDE.get(room, []):
        mean = tuple(np.asarray(out.crop(pixels(beside, w, h))).reshape(-1, 3).mean(axis=0).round().astype(int).tolist())
        out = Image.composite(Image.new('RGB', (w, h), mean), out, soft_mask(place, w, h, w / 400))
    for left, top, right, bottom, aside, down in COVER.get(room, []):
        moved = Image.new('RGB', (w, h))
        moved.paste(out, (-round(aside * w), -round(down * h)))
        out = Image.composite(moved, out, soft_mask((left, top, right, bottom), w, h, w / 300))
    for aside, down, corners in PATCH.get(room, []):
        out = patched(out, aside, down, corners)
    for colour, corners in PAINT.get(room, []):
        out = Image.composite(Image.new('RGB', (w, h), colour), out, outline_mask(corners, w, h))
    for left, top, right, bottom, *upright in FILL.get(room, []):
        l, t, r, b = pixels((left, top, right, bottom), w, h)
        a, side = np.asarray(out).astype(float), max(3, w // 100)
        if upright:
            ends = [a[y:y + side, l:r].mean(axis=0)[None] for y in (t - side, b)]
            across = ((np.arange(t, b) - t + 0.5) / (b - t))[:, None, None]
        else:
            ends = [a[t:b, max(0, x):x + side].mean(axis=1)[:, None] for x in (l - side, r)]
            across = ((np.arange(l, r) - l + 0.5) / (r - l))[None, :, None]
        filled = out.copy()
        filled.paste(Image.fromarray(np.round(ends[0] * (1 - across) + ends[1] * across).astype(np.uint8)), (l, t))
        out = Image.composite(filled, out, soft_mask((l / w + 0.004, top + 0.006, r / w - 0.004, bottom - 0.006), w, h, w / 400))
    for *box, most in SUN.get(room, []):
        a = np.asarray(out).astype(float)
        light = np.asarray(out.convert('L').filter(ImageFilter.GaussianBlur(w / 320))).astype(float)
        l, t, r, b = pixels(box, w, h)
        shade = a[t:b, l:r][light[t:b, l:r] < most].mean(axis=0)
        much = np.clip(light / most - 1, 0, 1)[..., None]
        a = a * np.minimum(1, most / np.maximum(light, 1))[..., None]
        a = a * (1 - much) + a.mean(axis=-1, keepdims=True) * shade / shade.mean() * much
        out = Image.composite(Image.fromarray(np.clip(a.round(), 0, 255).astype(np.uint8)), out, soft_mask(box, w, h, w / 200))
    for box in BLUR.get(room, []):
        out = Image.composite(out.filter(ImageFilter.GaussianBlur(w / 70)), out, soft_mask(box, w, h, w / 200))
    for *box, light in DIM.get(room, []):
        out = Image.composite(ImageEnhance.Brightness(out).enhance(light), out, soft_mask(box, w, h, w / 250))
    if room in REPAINT:
        c = np.asarray(out).astype(float)
        blue = np.clip((c[..., 2] / np.maximum(c[..., :2].max(axis=-1), 8) - 1.04) / 0.3, 0, 1)[..., None]
        grey = c @ np.array([0.25, 0.4, 0.35])
        out = Image.fromarray(np.clip(c * (1 - blue) + grey[..., None] * REPAINT[room] * blue, 0, 255).astype(np.uint8))
    if room not in TONE:
        return out
    colour, light, curve, warm = (*TONE[room], 1)[:4]
    out = (np.asarray(ImageEnhance.Color(out).enhance(colour)) / 255) ** curve * 255 * light * (1 + (np.array(WARM) - 1) * warm)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def without_thin(r, wide):
    """The distances `r` without what is narrower than `wide` pixels, unless it is part of something broader (an ear, a leg). Rays would
    catch only pieces of a pole: better to leave it on the wall."""
    def spread(a, size, kind):  # nothing stands outside the picture
        return np.asarray(Image.fromarray(np.pad(a, size, constant_values=255)).filter(kind(size)))[size:-size, size:-size]
    broad = spread(spread(r, wide, ImageFilter.MaxFilter), wide, ImageFilter.MinFilter)
    for _ in range(2 * wide):
        broad = np.maximum(spread(broad, 3, ImageFilter.MinFilter), r)
    return broad


def by_colour(r, picture, reach):
    """The distances `r` with their outlines where those of the photo are: near a jump each pixel goes to the side whose pixels around it look most like it."""
    h, w = r.shape
    colours = np.asarray(picture.convert('RGB')).astype(np.float32)
    around = np.pad(colours, ((reach, reach), (reach, reach), (0, 0)), 'edge')
    for _ in range(3):
        seen = Image.fromarray((r * 255).round().astype(np.uint8))
        near, far = (np.asarray(seen.filter(f(2 * reach + 1))) / 255 for f in (ImageFilter.MinFilter, ImageFilter.MaxFilter))
        padded = np.pad(r, reach, 'edge')
        weight, total = np.zeros((2, h, w)), np.zeros((2, h, w))  # of the near side and the far side
        for dy in range(2 * reach + 1):
            for dx in range(2 * reach + 1):
                there = padded[dy:dy + h, dx:dx + w]
                alike = np.exp(-((around[dy:dy + h, dx:dx + w] - colours) ** 2).sum(-1) / 650 - ((dx - reach) ** 2 + (dy - reach) ** 2) / (0.9 * reach ** 2))
                for side, on in enumerate((there < (near + far) / 2, there >= (near + far) / 2)):
                    weight[side] += alike * on
                    total[side] += alike * on * there
        r = np.where(far - near < 0.16, r, np.where(weight[0] >= weight[1], *(total / np.maximum(weight, 1e-9))))
    return r


def depth(room, name, middle, w, h, picture):
    """The alpha of a cell. In 64 steps: finer ones would cost more bytes and not show."""
    if FLAT.get(room) == WHOLE:
        return Image.new('L', (w, h), 255)
    W, H = 3840, 1920
    pano = panorama(name).resize((W, H), Image.LANCZOS, reducing_gap=3)
    a = np.roll(np.asarray(pano), W // 2 - round(middle * W), axis=1)  # as in cell()
    x, y = np.meshgrid(2 * (np.arange(w) + 0.5) / w - 1, HIGH + (LOW - HIGH) * (np.arange(h) + 0.5) / h)
    c = np.sqrt(1 - y * y)
    r = room_depth.ratios(a, SPACES[room], np.stack([x * c, y, np.sqrt(1 - x * x) * c], -1))
    # The net draws outlines as a slope of a few pixels, where there is a jump: each pixel there goes to one side, the nearer one if in doubt, so no
    # rim of a thing is left on the wall. Its outlines are also a few pixels off, so then colour decides. Last a pixel of blur, or they would be stairs.
    seen = Image.fromarray(without_thin((r * 255).round().astype(np.uint8), 2 * round(w / 200) + 1))
    r = np.asarray(seen) / 255
    near, far = (np.asarray(seen.filter(f(5))) / 255 for f in (ImageFilter.MinFilter, ImageFilter.MaxFilter))
    r = np.where(far - near < 0.16, r, np.where(r - near < 0.7 * (far - near), near, far))
    r = by_colour(r, picture, round(w / 160))
    for box in FLAT.get(room, []):
        left, top, right, bottom = pixels(box, w, h)
        r[top:bottom, left:right] = 1
    k = np.exp(-0.5 * (np.arange(-3, 4) / (w / 640)) ** 2)
    k /= k.sum()
    for axis in (0, 1):
        r = np.apply_along_axis(lambda line: np.convolve(np.pad(line, 3, 'edge'), k, 'valid'), axis, r)
    return Image.fromarray((128 + np.round((r - room_depth.NEAREST) / (1 - room_depth.NEAREST) * 63) * 127 / 63).round().astype(np.uint8))


def stand(name, w, h):
    seen = Image.open(RAW / f'{name}.png').convert('RGBa').resize((w, h), Image.LANCZOS)
    soft = np.asarray(seen.filter(ImageFilter.GaussianBlur(w / 80))).astype(float)
    bleed = Image.fromarray(np.clip(soft[..., :3] / np.maximum(soft[..., 3:], 1) * 255, 0, 255).astype(np.uint8)).convert('RGBA')  # its colour goes on where it ends: no dark edges when seen small
    seen = seen.convert('RGBA')
    bleed.putalpha(0)
    return Image.composite(seen, bleed, seen.getchannel('A').point(lambda a: 255 if a > 2 else 0))


def pack(w, h, path, quality):
    rows = -(-(len(ROOMS) + len(STANDS)) // COLUMNS)
    sheet = Image.new('RGBA', (w * COLUMNS, h * rows), (0, 0, 0, 0))  # unused cells: nothing stands there
    for i, (room, name, middle) in enumerate(ROOMS):
        picture = cell(room, name, middle, w, h).convert('RGBA')
        picture.putalpha(depth(room, name, middle, w, h, picture))
        sheet.paste(picture, (i % COLUMNS * w, i // COLUMNS * h))
    for i, name in enumerate(STANDS, len(ROOMS)):
        sheet.paste(stand(name, w, h), (i % COLUMNS * w, i // COLUMNS * h))
    path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(path, quality=quality, method=6, exact=True)
    print(path.relative_to(ROOT), sheet.size, path.stat().st_size // 1024, 'kB')


def pack_people(w, h, path, quality):
    """A sheet of their own for those who stand about in the shops: two rows of eight."""
    sheet = Image.new('RGBA', (w, h * 2), (0, 0, 0, 0))
    for i in range(2):
        sheet.paste(stand(f'shoppers{i}', w, h), (0, h * i))
    path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(path, quality=quality, method=6, exact=True)
    print(path.relative_to(ROOT), sheet.size, path.stat().st_size // 1024, 'kB')


if __name__ == '__main__':
    pack_people(1024, 320, ROOT / 'public/shops/people.webp', 80)
    pack_people(2048, 640, ROOT / 'public/cinematic/shops/people.webp', 84)
    if 'people' in sys.argv[1:]:
        sys.exit()
    pack(640, 400, ROOT / 'public/shops/rooms.webp', 78)
    pack(1024, 640, ROOT / 'public/cinematic/shops/rooms.webp', 84)
