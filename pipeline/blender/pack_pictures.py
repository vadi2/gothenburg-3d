"""Packs what tree_pictures.py rendered into two WebP pictures: python pack_pictures.py out-prefix row0-prefix row1-prefix ...

  <out>-colour.webp  square root of the colour under the sky; alpha = coverage
  <out>-sun.webp     half as large; what comes back of the sun: slope x, y, z in rgb as (v / 3.2 + 0.5), the even part as (v + 0.4) / 2 in alpha
A column per side, a row per tree, the first one at the bottom (three.js turns pictures over).
Prints how wide each tree is, for OUTLINE in cards.js.
With --above the pictures are those of tree_pictures.py --up: smaller, a row per tree and height, and it prints BOXES for above.js.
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
# Leaves only. From the colours that tree_pictures.py starts with to those of LEAF in close-up.js, and lighter: towards the crowns in photos, see docs/blender.md
LIGHTER = np.array([1.3, 1.22, 1.45]); GAINS = {'spruce': LIGHTER, 'pine': LIGHTER * [1.5, 1.65, 1.45], 'birch': LIGHTER * [1.08, 0.97, 1], 'linden': LIGHTER * [1.2, 1, 1], 'woodland': LIGHTER * [1.2, 1, 1]}

above = '--above' in sys.argv; names = [v for v in sys.argv[1:] if v != '--above']; names, NAME = names[1:], names[0]
rows = [(np.load(p + '-sky.npy'), np.load(p + '-sun.npy')) for p in names]
gains = [next(g for kind, g in GAINS.items() if kind in p) for p in names]
if above:
    SQUARE, PIXELS, VIEWS = 13.6, 128, 8  # as in above.js
    boxes = []

    def smaller(v):
        return np.stack([np.stack([np.asarray(Image.fromarray(im[..., c]).resize((PIXELS, PIXELS), Image.BOX)) for c in range(4)], -1) for im in v])
    trees = rows; rows = []
    for sky, sun in trees:
        sun = smaller(sun * sky[..., 3:]); sky = smaller(sky); sun /= np.maximum(sky[..., 3:], 1e-3)
        for k in range(0, len(sky), VIEWS):
            full = (sky[k:k + VIEWS, ..., 3] > 0.15).any(0)[::-1]; y, x = np.nonzero(full); at = lambda v: v / PIXELS * SQUARE - SQUARE / 2
            boxes.append([max(-at(x.min()), at(x.max() + 1)) + 0.05, at(y.min()) - 0.05, at(y.max() + 1) + 0.05])
            rows.append((sky[k:k + VIEWS], sun[k:k + VIEWS]))
join = lambda i: np.concatenate([np.concatenate(list(r[i]), 1) for r in rows[::-1]], 0)
sky, sun = join(0), join(1)
cover = sky[..., 3]
colour = sky[..., :3] / np.maximum(cover, 1e-4)[..., None]
green = np.clip((colour[..., 1] / np.maximum(colour[..., 0], 1e-4) - 1.15) / 0.2, 0, 1)[..., None]
gain = np.repeat(np.array(gains)[::-1], len(cover) // len(names), 0)[:, None]
colour = spread(colour * (1 + (gain - 1) * green), cover)
seen = np.where(cover > 0.3, cover, 0)
sun = spread(sun, seen)
print('sun: even', np.percentile(sun[seen > 0][:, 0], [1, 50, 99]).round(2), 'slope', np.percentile(sun[seen > 0][:, 1:], [1, 50, 99], 0).round(2).tolist())
half = lambda v: v.reshape(v.shape[0] // 2, 2, v.shape[1] // 2, 2, -1).mean((1, 3))
byte = lambda v: (np.clip(v, 0, 1) * 255 + 0.5).astype('u1')
Image.fromarray(byte(np.concatenate([np.sqrt(np.clip(colour, 0, 1)), cover[..., None]], -1))).save(NAME + '-colour.webp', quality=82, alpha_quality=80, method=6, exact=True)
Image.fromarray(byte(half(np.concatenate([sun[..., 1:] / 3.2 + 0.5, (sun[..., :1] + 0.4) / 2], -1)))).save(NAME + '-sun.webp', quality=70, alpha_quality=60, method=6, exact=True)
if above:
    per = len(boxes) // len(names)
    for k, name in enumerate(names): print('  ' + ', '.join(f'{v:.2f}' for b in boxes[k * per:(k + 1) * per] for v in b) + f', // {name.split("/")[-1]}')
    sys.exit()
for (s, _), name in zip(rows, names):
    full = (s[..., 3] > 0.2).any(0)[::-1]; h, w = full.shape  # from the foot up, all sides
    reach = [np.abs(np.nonzero(full[round(a * h):round(b * h)])[1] + 0.5 - w / 2).max(initial=0) / w * WIDE for a, b in zip(ROWS, ROWS[1:])]
    print('  ' + ', '.join(f'{min(WIDE / 2, 0.08 + max(reach[max(0, k - 1)], reach[min(len(reach) - 1, k)])):.2f}' for k in range(len(ROWS))) + f', // {name.split("/")[-1]}')
