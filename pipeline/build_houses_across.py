"""The houses across the street that window panes and shop windows mirror (fAcross in src/buildings/houses-across.js), from three Poly Haven
panoramas (CC0).

    python3 pipeline/build_houses_across.py data-raw/skies data-raw/houses.webp
    python3 pipeline/build_rooms.py data-raw/rooms data-raw/rooms.png
    node pipeline/build_sill_things.mjs <models> data-raw/houses.webp data-raw/rooms.png public/sky/houses.webp

The last step puts pictures of what stands on window sills and of the rooms behind them below the houses; the game needs all three.

First download zawiszy_czarnego, urban_street_04 and urban_street_03 from https://polyhaven.com/a/<name>, 4k .hdr, as
<name>_4k.hdr. Turns each front into a picture taken straight on, 19 m wide and 16 m high with the pavement at the bottom, and
puts them side by side. The walls of each are 0.4 on average, so the light in the game decides how bright they are.
Alpha: 1 = house or tree, 0.5 = sky.
"""
import sys
from PIL import Image
import numpy as np
from scipy import ndimage
from radiance import read

src, out = sys.argv[1:3]
W, H = 512, 432
# where the front faces (part of the way round), its left and right edge and the pavement (tangents), metres per unit, how far
# down the picture there is sky
FRONTS = {'zawiszy_czarnego': (310 / 700, -2.08, 1.2, -.36, 5.2, 0), 'urban_street_04': (250 / 700, -.9, .95, -.2, 11.5, .262),
          'urban_street_03': (533 / 700, -1.42, .28, -.2, 11.5, .32)}
strip = []
for name, (facing, x0, x1, ground, metres, low) in FRONTS.items():
    a = read(f'{src}/{name}_4k.hdr'); h, w, _ = a.shape
    n = 3; x, y = np.meshgrid(np.linspace(x0, x1, W * n), np.linspace(ground + 16 / metres, ground, H * n))
    u = (facing + np.arctan(x) / (2 * np.pi)) % 1 * w - .5; v = (.5 - np.arctan2(y, np.hypot(1, x)) / np.pi) * h - .5
    f = np.stack([ndimage.map_coordinates(a[..., k], [v, u], order=1, mode='grid-wrap') for k in range(3)], 2)
    light = f @ np.array([.2126, .7152, .0722], np.float32)
    # The sky: bright, not warm, and in one piece with the top of the panorama.
    above = np.median((a @ np.array([.2126, .7152, .0722], np.float32))[:h // 4])
    spots, _ = ndimage.label((light > .35 * above) & (f[..., 2] > f[..., 0]) & (np.arange(H * n)[:, None] < low * H * n))
    touch = np.unique(spots[:6]); sky = np.isin(spots, touch[touch > 0])
    rest, _ = ndimage.label(ndimage.binary_opening(np.pad(~sky, 9, mode='edge'), iterations=4)[9:-9, 9:-9]); sky = rest != rest[-1, W * n // 2]  # nothing hangs loose in the air
    sky = ndimage.binary_closing(sky, iterations=8, border_value=0) | sky
    f /= light[~sky & (y > 0)].mean(); g = f.mean(2, keepdims=True); f = g + .8 * (f - g)
    f = np.where(sky[..., None], 1, f); f = f / (f + 1.5)
    rgba = np.concatenate([np.clip(f, 0, 1), 1 - sky[..., None]], 2).reshape(H, n, W, n, 4).mean((1, 3))
    rgba[..., :3] **= 1 / 2.2; rgba[..., 3] = .5 + .5 * rgba[..., 3]; strip.append(rgba)
Image.fromarray((np.concatenate(strip, 1) * 255 + .5).astype('uint8'), 'RGBA').save(out, quality=72, method=6, exact=True, alpha_quality=70)
