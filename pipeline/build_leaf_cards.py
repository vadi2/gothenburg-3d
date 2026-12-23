"""Leafy twigs for the close-up trees put together from scanned leaves: public/cinematic/leaves.webp, and at half the size public/materials/leaves.webp for Standard.

Three square cells side by side: linden, birch, spruce bough. Stem end at the bottom, transparent around the leaves.
Colours are relative: the mean of each cell is MEAN (linear), so that the game decides how green a tree is.
Sources, both CC0: ambientCG LeafSet004 and LeafSet024, Poly Haven "Fir Tree 01" (its twig texture).
Needs pillow and numpy. Downloads go to data-raw/leaves/.
"""
import io
import json
import math
import random
import urllib.request
import zipfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data-raw" / "leaves"
OUT = {ROOT / "public" / "cinematic" / "leaves.webp": 1, ROOT / "public" / "materials" / "leaves.webp": 2}  # file: how much smaller
N = 1024
MEAN = 0.4


def fetch(url, name):
    path = RAW / name
    if not path.exists():
        RAW.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "texture-fetch/1.0"}), timeout=120) as r:
            path.write_bytes(r.read())
    return path


def ambient(name):
    z = zipfile.ZipFile(fetch(f"https://ambientcg.com/get?file={name}_2K-JPG.zip", f"{name}.zip"))
    colour, opacity = (Image.open(io.BytesIO(z.read(f"{name}_2K-JPG_{k}.jpg"))) for k in ("Color", "Opacity"))
    return cut(colour.convert("RGB"), opacity.convert("L"))


def fir_twigs():
    files = json.loads(fetch("https://api.polyhaven.com/files/fir_tree_01", "fir.json").read_text())
    colour, opacity = (Image.open(fetch(files[k]["2k"]["png"]["url"], f"{k}.png")) for k in ("twig_diff", "twig_alpha"))
    alpha = np.asarray(opacity.convert("I"), float)
    opacity = Image.fromarray((alpha / alpha.max() * 255).astype("uint8"))
    # The left part of the scan is bark; the upright, forked twigs are the large pieces of the rest.
    colour, opacity = (im.crop((int(im.width * 0.17), 0, im.width, int(im.height * 0.84))) for im in (colour.convert("RGB"), opacity))
    return sorted(cut(colour, opacity), key=lambda t: -t.height)[:4]


def cut(colour, opacity, step=4):
    """The separate pieces of a scan, each cropped, with transparency."""
    mask = np.asarray(opacity.resize((opacity.width // step, opacity.height // step), Image.BOX)) > 100
    seen, out = np.zeros_like(mask), []
    whole = colour.copy()
    whole.putalpha(opacity)
    for y0, x0 in zip(*np.nonzero(mask)):
        if seen[y0, x0]:
            continue
        seen[y0, x0] = True
        todo, piece = [(y0, x0)], []
        while todo:
            y, x = todo.pop()
            piece.append((y, x))
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < mask.shape[0] and 0 <= xx < mask.shape[1] and mask[yy, xx] and not seen[yy, xx]:
                    seen[yy, xx] = True
                    todo.append((yy, xx))
        if len(piece) < 1500:
            continue
        ys, xs = zip(*piece)
        own = np.zeros(mask.shape, "uint8")
        own[ys, xs] = 255
        box = [max(0, v) for v in ((min(xs) - 1) * step, (min(ys) - 1) * step, (max(xs) + 2) * step, (max(ys) + 2) * step)]
        im = whole.crop(box)
        near = Image.fromarray(own).resize((mask.shape[1] * step, mask.shape[0] * step), Image.BILINEAR).crop(box)
        im.putalpha(Image.fromarray(np.where(np.asarray(near) > 20, np.asarray(im.getchannel("A")), 0).astype("uint8")))
        out.append(im)
    return out


def paste(cell, im, x, y, angle, length, light, squeeze=1.0):
    """Draws im with its bottom centre at x, y, growing towards angle (0 = up, clockwise), length pixels long."""
    k = length / im.height
    im = im.resize((max(2, round(im.width * k * squeeze)), max(2, round(length))), Image.LANCZOS)
    rgb = Image.eval(im.convert("RGB"), lambda v: min(255, int(v * light)))
    rgb.putalpha(im.getchannel("A"))
    size = 2 * int(math.hypot(*im.size)) + 4
    big = Image.new("RGBA", (size, size))
    big.paste(rgb, ((size - im.width) // 2, size // 2 - im.height))
    big = big.rotate(-math.degrees(angle), Image.BICUBIC)
    at = (round(x) - size // 2, round(y) - size // 2)
    cell.alpha_composite(big, (max(0, at[0]), max(0, at[1])), (max(0, -at[0]), max(0, -at[1])))


def spray(leaves, seed, leaf, twigs, gap, droop):
    """A flat spray: one stem with side twigs left and right, leaves alternating along all of them."""
    rand, cell = random.Random(seed), Image.new("RGBA", (N, N))
    stems = Image.new("RGBA", (4 * N, 4 * N), (74, 62, 46, 0))  # drawn large, for smooth edges
    draw = ImageDraw.Draw(stems)
    spots = []

    def twig(x, y, a, length, width):
        bend, d = rand.uniform(-0.25, 0.25) + droop * math.sin(a), 0.0
        while d < length:
            nx, ny = x + math.sin(a) * gap, y - math.cos(a) * gap
            w = 4 * max(2, width * (1 - 0.7 * d / length))
            draw.line((4 * x, 4 * y, 4 * nx, 4 * ny), fill=(74, 62, 46, 255), width=round(w))
            draw.ellipse((4 * nx - w / 2, 4 * ny - w / 2, 4 * nx + w / 2, 4 * ny + w / 2), fill=(74, 62, 46, 255))
            x, y, d, a = nx, ny, d + gap, a + bend * gap / length
            if d > length * 0.12:
                side = 1 if len(spots) % 2 else -1
                spots.append((x, y, a + side * rand.uniform(0.5, 1.25), leaf * rand.uniform(0.7, 1.15)))
        spots.append((x, y, a, leaf))

    twig(N / 2, N - 4, rand.uniform(-0.1, 0.1), N * 0.84, 9)
    for i in range(twigs):
        t = (i + 0.6) / twigs
        side = 1 if i % 2 else -1
        twig(N / 2 + rand.uniform(-8, 8), N * (0.97 - 0.7 * t), side * rand.uniform(0.7, 1.05), N * (0.5 - 0.24 * t) * rand.uniform(0.75, 1.1), 5)
    cell.alpha_composite(stems.resize((N, N), Image.BOX))
    rand.shuffle(spots)
    for i, (x, y, a, size) in enumerate(spots):
        depth = i / len(spots)  # the first ones lie underneath, in the shade
        paste(cell, rand.choice(leaves), x, y, a, size, (0.5 + 0.6 * depth) * rand.uniform(0.85, 1.12), rand.uniform(0.45, 1.0))
    return cell


def bough(twigs, seed):
    """A spruce bough: fir twigs slanting forward from the stem, longest near its foot."""
    rand, cell = random.Random(seed), Image.new("RGBA", (N, N))
    ImageDraw.Draw(cell).line((N / 2, N, N / 2, N * 0.12), fill=(70, 56, 42, 255), width=10)
    pairs = 9  # wide apart: gaps between twigs must survive being seen from 30 m
    for i in range(pairs):
        t = i / pairs
        for side in (-1, 1):
            length = N * 0.52 * min(1, 0.7 + 2 * t) * (1 - t) ** 0.6 * rand.uniform(0.85, 1.1)
            paste(cell, rand.choice(twigs), N / 2, N * (0.98 - 0.86 * t - 0.03 * side), side * rand.uniform(0.8, 1.0), max(length, 120), rand.uniform(0.75, 1.1))
    paste(cell, twigs[0], N / 2, N * 0.28, 0, N * 0.27, 1.05)
    # Fill the gaps between needles with an opacity just too low to be drawn. Seen from afar, where needles are smaller
    # than a pixel, the game raises opacity a little: the twigs then become solid instead of falling to pieces.
    needles = cell.getchannel("A")
    near = np.asarray(needles.filter(ImageFilter.GaussianBlur(7)), float)
    cell.putalpha(Image.fromarray(np.maximum(np.asarray(needles), np.where(near > 70, 108, 0)).astype("uint8")))
    return cell


def finish(cell):
    """Relative colours, continued under the transparent parts so that no dark rim appears at the edges of leaves."""
    a = np.asarray(cell, float) / 255
    rgb, alpha = a[..., :3] ** 2.2, a[..., 3]
    solid = alpha > 0.5
    light = rgb @ (0.2126, 0.7152, 0.0722)
    hue = np.clip(rgb / rgb[solid].mean(axis=0), 0, 1.6 * (light / light[solid].mean())[..., None])
    rgb = np.clip(MEAN * (0.7 * (light / light[solid].mean())[..., None] + 0.3 * hue), 0, 1)
    print("cover %.2f" % solid.mean())
    im = Image.fromarray((np.where(solid[..., None], rgb, MEAN) ** (1 / 2.2) * 255).astype("uint8"))
    im.putalpha(Image.fromarray((alpha * 255).astype("uint8")))
    return im


def main():
    cells = [
        spray(ambient("LeafSet004"), 4, 76, 17, 16, 0.25),
        spray(ambient("LeafSet024"), 9, 54, 15, 16, 0.7),
        bough(fir_twigs(), 3),
    ]
    sheet = Image.new("RGBA", (3 * N, N))
    for i, cell in enumerate(cells):
        sheet.paste(finish(cell), (i * N, 0))
    for out, k in OUT.items():
        out.parent.mkdir(parents=True, exist_ok=True)
        sheet.resize((3 * N // k, N // k), Image.BOX).save(out, quality=82 if k == 1 else 50, alpha_quality=100 if k == 1 else 50, method=6, exact=True)
        print(out, out.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
