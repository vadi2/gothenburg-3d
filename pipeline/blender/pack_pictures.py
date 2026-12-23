"""Packs what tree_pictures.py rendered into two WebP pictures: python pack_pictures.py out-prefix row0-prefix row1-prefix ...

  <out>-colour.webp  square root of the colour under the sky; alpha = coverage
  <out>-sun.webp     half as large; what comes back of the sun: slope x, y, z in rgb as (v / 3.2 + 0.5), the even part as (v + 0.4) / 2 in alpha
A column per side, a row per tree, the first one at the bottom (three.js turns pictures over).
Prints how wide each tree is, for OUTLINE in cards.js.
"""
import sys

import numpy as np
from PIL import Image


def spread(px, weight, steps=9):
    """Fills what is empty with its surroundings, so that smaller mip levels and compression don't bring in black."""
    levels, c, w = [], px * weight[..., None], weight
    for _ in range(steps):
        levels.append((c, w)); h, b = w.shape
        if min(h, b) < 2 or h % 2 or b % 2: break
        c, w = c.reshape(h // 2, 2, b // 2, 2, -1).sum((1, 3)), w.reshape(h // 2, 2, b // 2, 2).sum((1, 3))
    out = levels[-1][0] / np.maximum(levels[-1][1], 1e-6)[..., None]
    for c, w in levels[-2::-1]:
        out = out.repeat(2, 0).repeat(2, 1); k = np.clip(w, 0, 1)[..., None]
        out = c / np.maximum(w, 1e-6)[..., None] * k + out * (1 - k)
    return out


WIDE, HIGH, ROWS = 8.4, 12.6, [0, 0.12, 0.24, 0.36, 0.55, 0.75, 0.9, 1]  # as in cards.js
GAIN = np.array([1.3, 1.22, 1.45])  # leaves only; towards the crowns in photos: lit #556e3b, in the shade #30451d (docs/reference/trees-and-planting.md)

rows = [(np.load(p + '-sky.npy'), np.load(p + '-sun.npy')) for p in sys.argv[2:]]
join = lambda i: np.concatenate([np.concatenate(list(r[i]), 1) for r in rows[::-1]], 0)
sky, sun = join(0), join(1)
cover = sky[..., 3]
colour = sky[..., :3] / np.maximum(cover, 1e-4)[..., None]
green = np.clip((colour[..., 1] / np.maximum(colour[..., 0], 1e-4) - 1.15) / 0.2, 0, 1)[..., None]
colour = spread(colour * (1 + (GAIN - 1) * green), cover)
seen = np.where(cover > 0.3, cover, 0)
sun = spread(sun, seen)
print('sun: even', np.percentile(sun[seen > 0][:, 0], [1, 50, 99]).round(2), 'slope', np.percentile(sun[seen > 0][:, 1:], [1, 50, 99], 0).round(2).tolist())
half = lambda v: v.reshape(v.shape[0] // 2, 2, v.shape[1] // 2, 2, -1).mean((1, 3))
byte = lambda v: (np.clip(v, 0, 1) * 255 + 0.5).astype('u1')
Image.fromarray(byte(np.concatenate([np.sqrt(np.clip(colour, 0, 1)), cover[..., None]], -1))).save(sys.argv[1] + '-colour.webp', quality=82, alpha_quality=80, method=6, exact=True)
Image.fromarray(byte(half(np.concatenate([sun[..., 1:] / 3.2 + 0.5, (sun[..., :1] + 0.4) / 2], -1)))).save(sys.argv[1] + '-sun.webp', quality=70, alpha_quality=60, method=6, exact=True)
for (s, _), name in zip(rows, sys.argv[2:]):
    full = (s[..., 3] > 0.2).any(0)[::-1]; h, w = full.shape  # from the foot up, all sides
    reach = [np.abs(np.nonzero(full[round(a * h):round(b * h)])[1] + 0.5 - w / 2).max(initial=0) / w * WIDE for a, b in zip(ROWS, ROWS[1:])]
    print('  ' + ', '.join(f'{min(WIDE / 2, 0.08 + max(reach[max(0, k - 1)], reach[min(len(reach) - 1, k)])):.2f}' for k in range(len(ROWS))) + f', // {name.split("/")[-1]}')
