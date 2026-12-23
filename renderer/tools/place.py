#!/usr/bin/env python3
"""Writes a file of extras from places given along a street: place.py <x,z of the camera> <direction dx,dz> < list > extras.txt

A line of the list: "person <who> <metres ahead> <metres right> <away|near|left|right or degrees> <pose>" or "copy <mesh> <ahead> <right> <way> r g b".
"""
import math, sys
x0, z0 = map(float, sys.argv[1].split(',')); dx, dz = map(float, sys.argv[2].split(',')); n = math.hypot(dx, dz); dx, dz = dx / n, dz / n
ahead = math.degrees(math.atan2(dx, dz)); WAY = {'away': 0, 'near': 180, 'right': -90, 'left': 90}
print('# made by tools/place.py; see tools/compile.cpp for the columns')
for l in sys.stdin:
    w = l.split('#')[0].split()
    if not w: continue
    s, r = float(w[2]), float(w[3]); way = WAY[w[4]] if w[4] in WAY else float(w[4])
    print(w[0], w[1], f'{x0 + dx * s - dz * r:.2f} {z0 + dz * s + dx * r:.2f} {(ahead + way) % 360:.0f}', *w[5:])
