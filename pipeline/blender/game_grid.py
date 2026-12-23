"""The grid that the game works out for itself (src/core/street-light.js), in the format of bake_grid.py, to compare both.

  python pipeline/blender/game_grid.py scene.bin out.npz x0 z0 x1 z1 base [hours]      base: as bake_grid.py prints it
"""
import json
import os
import subprocess
import sys
import tempfile

import numpy as np

sys.path.insert(0, __file__.rsplit('/', 1)[0])
import scene as S  # noqa: E402

REACH, CELL, TOP = 50, 2, 24
x0, z0, x1, z1, base = map(float, sys.argv[3:8])
hours = (sys.argv[8] if len(sys.argv) > 8 else '13,19.25').split(',')
width, depth = int(x1 - x0) + 2 * REACH, int(z1 - z0) + 2 * REACH
p, _, _ = S.read(sys.argv[1])
q = np.stack([p[..., 0] - x0 + REACH, -p[..., 1] - z0 + REACH, p[..., 2]], -1)
h = np.full((depth, width), -99.0, 'f4')  # in the game the graphics card draws this map, looking down
for t in q:
    a = np.maximum(0, np.floor(t[:, :2].min(0) - 0.5)).astype(int)
    b = np.minimum([width - 1, depth - 1], np.ceil(t[:, :2].max(0) + 0.5)).astype(int)
    if (b < a).any():
        continue
    x, y = np.meshgrid(np.arange(a[0], b[0] + 1) + 0.5, np.arange(a[1], b[1] + 1) + 0.5)
    (ax, ay, ah), (bx, by, bh), (cx, cy, ch) = t
    d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
    if abs(d) < 1e-6:
        continue
    u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d
    v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d
    w = 1 - u - v
    k = (u >= 0) & (v >= 0) & (w >= 0)
    part = h[a[1]:b[1] + 1, a[0]:b[0] + 1]
    part[k] = np.maximum(part[k], (u * ah + v * bh + w * ch)[k])
h[h < -50] = h[h > -50].min()
size = nx, nz, ny = (width - 2 * REACH) // CELL, (depth - 2 * REACH) // CELL, TOP // CELL
with tempfile.TemporaryDirectory() as tmp:
    h.tofile(f'{tmp}/heights')
    job = {'width': width, 'depth': depth, 'grid': {'nx': nx, 'nz': nz, 'ny': ny, 'cell': CELL, 'high': CELL, 'base': base}, 'hours': [float(t) for t in hours]}
    subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'game-grid.mjs'), tmp, json.dumps(job)], check=True)
    d = np.fromfile(f'{tmp}/grid', 'u1').reshape(1 + len(hours), ny, nz, nx, 4) / 255


def six(v, scale):
    even, slope = v[..., 0], (v[..., 1:] - 0.5) * 2
    return (np.stack([even + s * slope[..., i] for i in range(3) for s in (1, -1)], -1) / scale).astype('f4')


grey = lambda v: np.repeat(v[..., None], 3, -1)
np.savez_compressed(sys.argv[2], x0=x0, z0=z0, base=base, cell=float(CELL), high=float(CELL), solid=np.zeros((ny, nz, nx), bool),
                    sky=six(d[0], 1), bounce=np.zeros((ny, nz, nx, 6, 3), 'f4'),  # the game keeps both in one
                    **{f'sun-{t}': grey(six(d[1 + i], 3)) for i, t in enumerate(hours)})
