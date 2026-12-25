"""How far away everything in the photographed shop rooms is, so that a counter stands in its room instead of lying on the walls.

A panorama has no depth. Depth Anything V2 Small (Apache-2.0) guesses it from the picture: nearer or further, but not in metres. Most of
what one sees of a room are its walls, floor and ceiling, and their distance is known: the box of the room, SPACES in
src/features/shops/rooms.js. So each view is stretched to fit that box, and what stands out from it is furniture.
shop_rooms.py asks for the result: for each pixel of a cell the share of the way to the box at which something is hit, NEAREST to 1.
Downloads go to data-raw/depth/. Needs onnxruntime and numpy.
"""
import pathlib
import re
import urllib.request

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / 'data-raw' / 'depth'
MODEL = 'https://huggingface.co/onnx-community/depth-anything-v2-small-ONNX/resolve/main/onnx/'
SIDE, FIELD = 518, np.radians(100)  # of a view: pixels, and how wide it looks
VIEWS = [(yaw, pitch) for pitch in (-38, 5) for yaw in (-60, -20, 20, 60)]  # degrees
NEAREST = 0.2
_net = None


def spaces():
    """Name of a room -> half its width, depth, height of the lens, and from there to the ceiling."""
    text = (ROOT / 'src/features/shops/rooms.js').read_text()
    block = re.search(r'const SPACES = \{(.*?)\};', text, re.S)[1]
    return {n: [float(v) for v in l.split(',')] for n, l in re.findall(r'(\w+): \[([\d., ]+)\]', block)}


def net():
    global _net
    if _net is None:
        import onnxruntime
        RAW.mkdir(parents=True, exist_ok=True)
        for f in ('model.onnx', 'model.onnx_data'):
            if not (RAW / f).exists():
                with urllib.request.urlopen(urllib.request.Request(MODEL + f, headers={'User-Agent': 'asset-fetch/1.0'})) as r:
                    (RAW / f).write_bytes(r.read())
        _net = onnxruntime.InferenceSession(str(RAW / 'model.onnx'))
    return _net


def look(pano, ways):
    """The panorama in these directions (x right, y up, z ahead: its middle). Takes the nearest pixel, so it should be about as fine as the view."""
    H, W = pano.shape[:2]
    x, y, z = ways[..., 0], ways[..., 1], ways[..., 2]
    i = ((np.arctan2(x, z) / (2 * np.pi) + 0.5) * W).astype(int) % W
    j = np.clip((0.5 - np.arcsin(np.clip(y, -1, 1)) / np.pi) * H, 0, H - 1).astype(int)
    return pano[j, i]


def box(ways, space):
    """How far the walls, floor or ceiling are in these directions."""
    half, depth, down, up = space
    x, y, z = ways[..., 0], ways[..., 1], ways[..., 2]
    return 1 / np.maximum.reduce([np.abs(x) / half, np.where(y < 0, -y / down, y / up), z / depth, np.full(x.shape, 1e-3)])


def turned(yaw, pitch):
    """Matrix from the directions of a view to those of the panorama."""
    a, b = np.radians([yaw, pitch])
    turn = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    return turn @ np.array([[1, 0, 0], [0, np.cos(b), np.sin(b)], [0, -np.sin(b), np.cos(b)]])


def fit(near, want):
    """a, b so that a * near + b is as close as can be to `want` for most pixels; those that stand out (furniture) count for little. And how far off that is, as a share."""
    w = np.ones(len(near))
    for _ in range(40):
        A = np.stack([near, np.ones_like(near)], 1) * w[:, None]
        a, b = np.linalg.lstsq(A.T @ A, A.T @ (want * w), rcond=None)[0]
        off = a * near + b - want
        scale = 1.5 * np.median(np.abs(off)) + 1e-4
        w = 1 / (1 + (off / scale) ** 2) ** 0.5
    return a, b, np.median(np.abs(off / want))


def ratios(pano, space, ways):
    """`pano`: an array, its middle straight ahead. For each of these directions the share of the way to the box at which something is hit."""
    t = np.tan(FIELD / 2) * (2 * (np.arange(SIDE) + 0.5) / SIDE - 1)
    u, v = np.meshgrid(t, -t)
    flat = np.stack([u, v, np.ones_like(u)], -1)
    long = np.linalg.norm(flat, axis=-1)
    total, sure = np.zeros(ways.shape[:2]), np.zeros(ways.shape[:2])
    for yaw, pitch in VIEWS:
        R = turned(yaw, pitch)
        there = flat / long[..., None] @ R.T
        seen = look(pano, there).astype(np.float32) / 255
        seen = (seen - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
        near = net().run(None, {'pixel_values': seen.transpose(2, 0, 1)[None].astype(np.float32)})[0][0]
        want = long / box(there, space)  # one over the distance along the view, which is what the net guesses
        ahead = there[..., 2] > 0.05  # behind the camera there is no box
        a, b, off = fit(near[ahead][::7], want[ahead][::7])
        print(f'   {yaw:4d} {pitch:3d}: {off:.2f} off', end='')
        far = long / np.maximum(a * near + b, 1e-3)  # metres along the ray
        local = ways @ R
        k = np.tan(FIELD / 2) * np.maximum(local[..., 2], 1e-3)
        px, py = (local[..., 0] / k + 1) / 2 * SIDE - 0.5, (1 - local[..., 1] / k) / 2 * SIDE - 0.5
        edge = np.minimum(np.minimum(px, SIDE - 1 - px), np.minimum(py, SIDE - 1 - py))
        weight = np.where(local[..., 2] > 0.1, np.clip(edge / (SIDE * 0.25), 0, 1) ** 2, 0)
        i, j = np.clip(np.round(px), 0, SIDE - 1).astype(int), np.clip(np.round(py), 0, SIDE - 1).astype(int)
        total += weight / far[j, i]
        sure += weight
    print()
    r = np.where(sure > 1e-4, sure / np.maximum(total, 1e-6), 1e3) / box(ways, space)
    return np.clip(r, NEAREST, 1)
