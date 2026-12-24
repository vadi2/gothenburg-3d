"""The rooms behind the windows of homes (fPhotoRoom in src/buildings/facade-shader.js), from four Poly Haven panoramas (CC0).

    python3 pipeline/build_rooms.py data-raw/rooms data-raw/rooms.png

First download the tone-mapped JPG of each name below from https://polyhaven.com/a/<name>, as <name>.jpg. Cuts out what is seen
from the window: 95 degrees to either side, away from the room's own windows, where it is day. The height in the picture is the
sine of the angle, so it goes from straight down to straight up and is sharpest at eye level.
Four pictures of 768 x 384, two by two. build_sill_things.mjs puts them into the picture that the game loads.
"""
import sys
from PIL import Image
import numpy as np
from scipy import ndimage

Image.MAX_IMAGE_PIXELS = None
src, out = sys.argv[1:3]
W, H = 768, 384
ROOMS = {'combination_room': .2, 'lythwood_room': .95, 'reading_room': .9, 'hotel_room': .15}  # where to look, part of the way round
cells = []
for name, facing in ROOMS.items():
    im = Image.open(f'{src}/{name}.jpg').convert('RGB').resize((4096, 2048), Image.LANCZOS)
    a = (np.asarray(im, np.float32) / 255) ** 2.2
    n = 2; u, v = np.meshgrid((np.arange(W * n) + .5) / (W * n), (np.arange(H * n) + .5) / (H * n))
    x = (facing + (u - .5) * 190 / 360) * 4096 - .5; y = (.5 - np.arcsin(1 - 2 * v) / np.pi) * 2048 - .5; y = y.clip(0, 2047)
    f = np.stack([ndimage.map_coordinates(a[..., k], [y, x], order=1, mode='grid-wrap') for k in range(3)], 2)
    f = f.reshape(H, n, W, n, 3).mean((1, 3)); f *= .3 / np.median(f.mean(2)); f = np.where(f > .6, .6 + .4 * (1 - np.exp(-(f - .6) / .4)), f)
    cells.append(f ** (1 / 2.2))
Image.fromarray((np.vstack([np.hstack(cells[:2]), np.hstack(cells[2:])]) * 255 + .5).astype('uint8')).save(out)
