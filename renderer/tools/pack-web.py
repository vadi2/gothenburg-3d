#!/usr/bin/env python3
"""Puts the web page together: pack-web.py <folder with gbg-web.js> <city.gscn> <out>"""
import json, shutil, sys
from pathlib import Path
import numpy as np
from PIL import Image
here = Path(__file__).resolve().parent.parent
build, city, out = map(Path, sys.argv[1:4])
SKIES = ['clouds', 'evening', 'bluehour']; FIRST = 'clouds'


def read_hdr(path):
    f = open(path, 'rb')
    while (line := f.readline().strip()): pass
    h, w = map(int, (lambda p: (p[1], p[3]))(f.readline().split())); d = np.frombuffer(f.read(), np.uint8); at = 0; rows = np.empty((h, w, 4), np.uint8)
    for y in range(h):
        at += 4
        for c in range(4):
            x = 0; row = rows[y, :, c]
            while x < w:
                n = int(d[at])
                if n > 128: row[x:x + n - 128] = d[at + 1]; x += n - 128; at += 2
                else: row[x:x + n] = d[at + 1:at + 1 + n]; x += n; at += 1 + n
    return rows[..., :3].astype(np.float32) * np.exp2(rows[..., 3:].astype(np.float32) - 136)


def write_hdr(path, rgb):
    m = rgb.max(-1); e = np.where(m > 1e-32, np.floor(np.log2(np.maximum(m, 1e-32))) + 1, -128); px = np.clip(rgb * np.exp2(8 - e)[..., None], 0, 255).astype(np.uint8)
    rgbe = np.concatenate([px, (e + 128).astype(np.uint8)[..., None]], -1); h, w = m.shape; o = bytearray(b'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y %d +X %d\n' % (h, w))
    for y in range(h):
        o += bytes([2, 2, w >> 8, w & 255])
        for c in range(4):
            r = rgbe[y, :, c]; x = 0; cut = np.concatenate([[0], np.flatnonzero(np.diff(r)) + 1, [w]]); lit = bytearray()
            def flush():
                nonlocal lit
                for i in range(0, len(lit), 128): o.append(len(lit[i:i + 128])); o.extend(lit[i:i + 128])
                lit = bytearray()
            for a, b in zip(cut[:-1], cut[1:]):
                n = int(b - a)
                if n < 4: lit += bytes(r[a:b])
                else:
                    flush()
                    while n > 0: k = min(n, 127); o += bytes([128 + k, int(r[a])]); n -= k
            flush()
    Path(path).write_bytes(o)


out.mkdir(parents=True, exist_ok=True)
for f in ['index.html', 'film.js']: shutil.copy(here / 'web' / f, out / f)
for f in ['gbg-web.js', 'gbg-web.wasm']: shutil.copy(build / f, out / f)
if (here / 'gallery/bridge.webp').exists(): shutil.copy(here / 'gallery/bridge.webp', out / 'cover.webp')
shutil.copy(city, out / 'city.gscn'); shutil.copy(here / 'shots/harbour.txt', out / 'shots.txt'); shutil.copy(here / 'shots/flight-harbour.txt', out / 'flight.txt')
used = city.with_suffix('.layers').read_text().split() if city.with_suffix('.layers').exists() else None
(out / 'assets/textures').mkdir(parents=True, exist_ok=True); (out / 'assets/skies').mkdir(parents=True, exist_ok=True)
for f in sorted((here / 'assets/textures').glob('*.jpg')):
    if used is None or f.stem[:-2] in used: Image.open(f).save(out / 'assets/textures' / f.name, quality=80, subsampling=0 if f.stem.endswith(('_n', '_h')) else 2)
for s in SKIES:
    a = read_hdr(here / f'assets/skies/{s}.hdr')
    while a.shape[1] > 2048: a = (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4
    write_hdr(out / f'assets/skies/{s}.hdr', a)
page = {'index.html', 'film.js', 'gbg-web.js', 'gbg-web.wasm', 'cover.webp', 'files.json'}
files = {str(f.relative_to(out)): f.stat().st_size for f in sorted(out.rglob('*')) if f.is_file() and str(f.relative_to(out)) not in page}
(out / 'files.json').write_text(json.dumps({'first': f'assets/skies/{FIRST}.hdr', 'files': files}))
print(f"{sum(files.values()) / 1e6:.0f} MB, " + ', '.join(f'{k} {v / 1e6:.1f}' for k, v in files.items() if v > 3e6))
