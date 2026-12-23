"""Reads a baked grid (bake_grid.py, game_grid.py) the way a shader does: an even part and a slope per cell."""
import numpy as np


def inside(g):
    # A cell that sees nothing at all is a gap inside a wall that the test for backs of walls missed.
    return g['solid'] | ((g['sky'].max(-1) < 0.004) & (g['bounce'].max((-1, -2)) < 0.004))


def fill(v, solid):
    """Cells inside walls and the ground take the light in front of them, so that the lookup on a wall does not mix in darkness."""
    v = v.copy(); known = ~solid; v[~known] = 0
    for _ in range(3):
        total, count = np.zeros_like(v), np.zeros(known.shape, 'f4')
        for axis in range(3):
            for step in (1, -1):
                k = np.roll(known, step, axis); edge = [slice(None)] * 3; edge[axis] = 0 if step == 1 else -1; k[tuple(edge)] = False
                total += np.roll(v, step, axis) * k[..., None]; count += k
        new = ~known & (count > 0)
        v[new] = total[new] / count[new][:, None]
        known = known | new
    return v


def slopes(g, name):
    """Six directions as an even part and a slope along each axis: light(n) = even + slope . n"""
    v = g[name]
    if v.ndim == 5:
        v = v @ np.array([0.2126, 0.7152, 0.0722], 'f4')
    f = fill(v, inside(g))
    return np.stack([f.mean(-1), *((f[..., 2 * i] - f[..., 2 * i + 1]) / 2 for i in range(3))], -1)
