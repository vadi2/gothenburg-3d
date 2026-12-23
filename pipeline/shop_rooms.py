"""Real rooms behind the shop windows: photographed panoramas from Poly Haven (CC0), packed into one picture per level.

Writes public/shops/rooms.webp (Standard) and public/cinematic/shops/rooms.webp. Each cell is the half of a panorama that
lies behind the glass: 180 degrees wide, from 72 degrees down to 45 degrees up. src/features/shops/rooms.js has the same order.
Usage: python3 pipeline/shop_rooms.py   (needs pillow and numpy; downloads go to data-raw/rooms/)
"""
import pathlib
import urllib.parse
import urllib.request

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / 'data-raw' / 'rooms'
DOWN, UP = 72, 45
COLUMNS = 4
# room in the shops feature, panorama, middle of the view (0 to 1 across the panorama)
ROOMS = [
    ('cafe', 'comfy_cafe', 0.12), ('counter', 'comfy_cafe', 0.66), ('dining', 'warm_restaurant_night', 0.10), ('booths', 'cowboy_town_saloon', 0.36),
    ('kitchen', 'aft_lounge', 0.96), ('taps', 'warm_bar', 0.70), ('bottles', 'cowboy_town_saloon', 0.80), ('home', 'decor_shop', 0.42),
    ('gallery', 'sculpture_exhibition', 0.58), ('office', 'poly_haven_studio', 0.92),
    ('waiting', 'hospital_room', 0.20), ('lobby', 'lythwood_lounge', 0.07), ('gym', 'crossfit_gym', 0.15),
]


# How much of the colour cast to take out: tungsten light is far more orange in a photo than to the eye.
CAST = {'dining': 0.3, 'taps': 0.3, 'lobby': 0.25}
# Then how much colour and brightness to keep, for the ones that glow like a stage.
TONE = {'dining': (0.62, 0.86), 'taps': (0.6, 0.72), 'lobby': (0.68, 0.9)}
# Signs and badges to make unreadable: left, top, right, bottom as parts of the cell.
BLUR = {'booths': [(0, 0.17, 0.05, 0.27), (0.83, 0.26, 0.92, 0.44)], 'home': [(0.50, 0.40, 0.61, 0.48)],
        'gym': [(0, 0.47, 0.13, 0.53)]}


def panorama(name):
    path = RAW / f'{name}.jpg'
    if not path.exists():
        RAW.mkdir(parents=True, exist_ok=True)
        url = f'https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/{urllib.parse.quote("Tonemapped JPG")}/{name}.jpg'
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'asset-fetch/1.0'})) as r:
            path.write_bytes(r.read())
    return Image.open(path).convert('RGB')


def cell(room, name, middle, w, h):
    pano = panorama(name)
    pano = pano.resize((w * 2, w), Image.LANCZOS, reducing_gap=3)
    a = np.asarray(pano).astype(np.float32)
    mean = a.reshape(-1, 3).mean(axis=0)
    a = np.clip(a * (mean.mean() / mean) ** CAST.get(room, 0), 0, 255).astype(np.uint8)
    a = np.roll(a, w - round(middle * w * 2), axis=1)  # the middle of the view to the middle of the picture
    top, bottom = round((90 - UP) / 180 * w), round((90 + DOWN) / 180 * w)
    out = Image.fromarray(a[top:bottom, w // 2:w // 2 + w]).resize((w, h), Image.LANCZOS)
    for x0, y0, x1, y1 in BLUR.get(room, []):
        box = tuple(round(v) for v in (x0 * w, y0 * h, x1 * w, y1 * h))
        mask = Image.new('L', (w, h))
        mask.paste(255, box)
        out = Image.composite(out.filter(ImageFilter.GaussianBlur(w / 130)), out, mask.filter(ImageFilter.GaussianBlur(w / 100)))
    colour, light = TONE.get(room, (1, 1))
    return ImageEnhance.Brightness(ImageEnhance.Color(out).enhance(colour)).enhance(light)


def pack(w, h, path, quality):
    rows = -(-len(ROOMS) // COLUMNS)
    sheet = Image.new('RGB', (w * COLUMNS, h * rows))
    for i, (room, name, middle) in enumerate(ROOMS):
        sheet.paste(cell(room, name, middle, w, h), (i % COLUMNS * w, i // COLUMNS * h))
    path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(path, quality=quality, method=6)
    print(path.relative_to(ROOT), sheet.size, path.stat().st_size // 1024, 'kB')


if __name__ == '__main__':
    pack(512, 320, ROOT / 'public/shops/rooms.webp', 78)
    pack(1024, 640, ROOT / 'public/cinematic/shops/rooms.webp', 84)
