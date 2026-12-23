#!/usr/bin/env python3
"""Writes a file of extras from places given along a street: place.py <x,z of the camera> <direction dx,dz> < list > extras.txt

A line of the list: "person <who> <metres ahead> <metres right> <away|near|left|right or degrees> <pose>" or "copy <mesh> <ahead> <right> <way> r g b [m/s]", "tram <ahead> <right> <way> <m/s> <share of the seats taken>", "garland <ahead> <left end> <right end> <height>", "loop <ahead from> <to> <right of the lane that comes near> <of the one going away> <m/s>", "clear <ahead> <right> <radius>", "smoke <ahead> <right> <height above sea> <length>" or "flood <ahead> <right> <up> <ahead> <right> <up> r g b half-angle".
"""
import math, sys
x0, z0 = map(float, sys.argv[1].split(',')); dx, dz = map(float, sys.argv[2].split(',')); n = math.hypot(dx, dz); dx, dz = dx / n, dz / n
ahead = math.degrees(math.atan2(dx, dz)); WAY = {'away': 0, 'near': 180, 'right': -90, 'left': 90}
print('# made by tools/place.py; see tools/compile.cpp for the columns')
for l in sys.stdin:
    w = l.split('#')[0].split()
    if not w: continue
    if w[0] == 'smoke': s, r = float(w[1]), float(w[2]); print('smoke', f'{x0 + dx * s - dz * r:.2f} {z0 + dz * s + dx * r:.2f}', w[3], w[4]); continue
    if w[0] == 'clear': s, r = float(w[1]), float(w[2]); print('clear', f'{x0 + dx * s - dz * r:.2f} {z0 + dz * s + dx * r:.2f}', w[3]); continue
    if w[0] == 'flood': q = list(map(float, w[1:7])); at = lambda s, r: f'{x0 + dx * s - dz * r:.2f} {z0 + dz * s + dx * r:.2f}'; print('flood', at(q[0], q[1]), w[3], at(q[3], q[4]), w[6], *w[7:]); continue
    if w[0] == 'loop': q = list(map(float, w[1:])); at = lambda s, r: f'{x0 + dx * s - dz * r:.2f} {z0 + dz * s + dx * r:.2f}'; print('loop', at(q[0], q[3]), at(q[1], q[3]), f'{q[3] - q[2]:.2f}', q[4]); continue
    if w[0] == 'tram': s, r = float(w[1]), float(w[2]); way = WAY[w[3]] if w[3] in WAY else float(w[3]); print('tram', f'{x0 + dx * s - dz * r:.2f} {z0 + dz * s + dx * r:.2f} {(ahead + way) % 360:.2f}', *w[4:]); continue
    if w[0] == 'garland': s, l, r = map(float, w[1:4]); at = lambda r: f'{x0 + dx * s - dz * r:.2f} {z0 + dz * s + dx * r:.2f}'; print('garland', at(l), at(r), w[4]); continue
    s, r = float(w[2]), float(w[3]); way = WAY[w[4]] if w[4] in WAY else float(w[4])
    print(w[0], w[1], f'{x0 + dx * s - dz * r:.2f} {z0 + dz * s + dx * r:.2f} {(ahead + way) % 360:.0f}', *w[5:])
