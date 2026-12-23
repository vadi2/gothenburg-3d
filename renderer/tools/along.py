#!/usr/bin/env python3
"""Turns camera positions given along a street into scene coordinates: along.py <dump folder> < shots > shots

"eye a,r,u" and "at a,r,u" are metres ahead, metres to the right and metres above the ground there. Everything else stays as it is.
Where the street starts and runs stands in the file: a line "# along <x,z> <dx,dz>". Without it nothing is changed.
"""
import json, math, struct, sys
folder = sys.argv[1]; lines = sys.stdin.read().splitlines(); way = next((l.split()[2:4] for l in lines if l.startswith('# along ')), None)
if not way: print('\n'.join(lines)); sys.exit()
x0, z0 = map(float, way[0].split(',')); dx, dz = map(float, way[1].split(',')); n = math.hypot(dx, dz); dx, dz = dx / n, dz / n
d = json.load(open(f'{folder}/scene.json')); g = d['ground']; N = g['n']
with open(f'{folder}/scene.bin', 'rb') as f: f.seek(g['at']); H = struct.unpack(f'<{N * N}f', f.read(4 * N * N))
def ground(x, z):
    i = min(max((x - d['x']) / g['step'] + (N - 1) / 2, 0), N - 1.001); j = min(max((z - d['z']) / g['step'] + (N - 1) / 2, 0), N - 1.001)
    a, b = int(i), int(j); u, v = i - a, j - b; h = lambda p, q: H[q * N + p]
    return (h(a, b) * (1 - u) + h(a + 1, b) * u) * (1 - v) + (h(a, b + 1) * (1 - u) + h(a + 1, b + 1) * u) * v
for l in lines:
    w = l.split()
    for k in range(len(w) - 1):
        if w[k] in ('eye', 'at') and w[k + 1].count(',') == 2:
            s, r, up = map(float, w[k + 1].split(',')); x, z = x0 + dx * s - dz * r, z0 + dz * s + dx * r
            w[k + 1] = f'{x:.2f},{ground(x, z) + up:.2f},{z:.2f}'
    print(' '.join(w))
