"""The street that car paint and windows mirror (src/features/cars/surroundings.js), from a Poly Haven panorama (CC0).

    python3 pipeline/build_street_mirror.py data-raw/skies/urban_street_03_4k.hdr public/sky/street.webp

First download https://polyhaven.com/a/urban_street_03 as 4k .hdr. Writes a fisheye picture seen from below: the zenith in
the middle, the horizon at 0.64 of the edge, the road outside that. Colour: houses, trees and parked cars against their own
average (which becomes half), the road against its own, so that the light in the game decides how bright they are; the sky
as cloud. Alpha: 1 = sky, 0.5 = anything else.
"""
import sys
from PIL import Image
import numpy as np
from scipy import ndimage
from radiance import read

src, out = sys.argv[1:3]
N, OVER = 768, 3
LOW = 0.4  # as in houseRow(): how far below the horizon the picture goes
a = read(src); H, W, _ = a.shape; light = a @ np.array([.2126, .7152, .0722], np.float32)
up = np.sin((0.5 - (np.arange(H) + .5) / H) * np.pi)[:, None] * np.ones((1, W))

# The sky: bright, without colour, and in one piece with the zenith.
bright = np.median(light[up > .7]); a = a * (bright / np.median(a[up > .7], 0)) # the clouds are white
grey = a.min(2) / np.maximum(a.max(2), 1e-6)
spots, _ = ndimage.label((light > .3 * bright) & (grey > .75) & (up > .015))
sky = ndimage.gaussian_filter((spots == np.bincount(spots[:H // 6].ravel())[1:].argmax() + 1).astype(np.float32), 1.2)[..., None]

paler = lambda x, m: (lambda g: g + .5 * (x / x[m].mean(0) * light[m].mean() - g))(light[..., None])  # or silver paint turns green
half = lambda x: x ** 1.5 / (x ** 1.5 + 1)  # a little harder than in life: in paint it is faint
here = (up > 0) & (up < .35) & (sky[..., 0] < .1); tree_and_house = np.maximum(paler(a, here), 0) / light[here].mean()
here = (up < -.08) & (up > -.5); road = np.maximum(paler(a, here), 0) / light[here].mean()
below = np.clip((.02 - up) / .05, 0, 1)[..., None]
lo, hi = np.percentile(light[up > .2][sky[..., 0][up > .2] > .9], [3, 97])
cloud = np.repeat(np.clip((light - lo) / (hi - lo), 0, 1)[..., None], 3, 2)
picture = np.concatenate([(half(tree_and_house) * (1 - below) + half(road) * below) * (1 - sky) + cloud * sky, sky], 2)

n = N * OVER; c = ((np.arange(n) + .5) / n - .5) / .32; x, z = np.meshgrid(c, c); r = np.hypot(x, z)
y = np.clip((1 - r * r) / (1 + r * r), -LOW, 1)
u = (np.arctan2(z, x) / (2 * np.pi) % 1) * W - .5; v = (0.5 - np.arcsin(y) / np.pi) * H - .5
flat = np.stack([ndimage.map_coordinates(picture[..., k], [v, u], order=1, mode='grid-wrap') for k in range(4)], 2)
flat = flat.reshape(N, OVER, N, OVER, 4).mean((1, 3)); flat[..., :3] = np.clip(flat[..., :3], 0, 1) ** (1 / 2.2); flat[..., 3] = .5 + .5 * flat[..., 3]
Image.fromarray((flat * 255 + .5).astype('uint8'), 'RGBA').save(out, quality=80, method=6, exact=True, alpha_quality=80)
