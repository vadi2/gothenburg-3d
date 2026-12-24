#!/usr/bin/env python3
"""Puts the web page together: pack-web.py <folder with gbg-web.js> <out>, after places.sh
pack-web.py --check: are its pictures there?"""
import json, shutil, sys
from pathlib import Path
here = Path(__file__).resolve().parent.parent
PICTURES = {'harbour': 'web/harbour', 'avenyn': 'gallery/fog', 'haga': 'gallery/umbrella', 'valand': 'gallery/tram', 'canal': 'web/canal', 'roofs': 'gallery/roofs', 'gota': 'gallery/gota', 'ship': 'gallery/ship'}  # what the start page shows behind each
if sys.argv[1:] == ['--check']: sys.exit('missing: ' + ', '.join(m) if (m := [f for f in PICTURES.values() if not (here / f'{f}.webp').exists()]) else 0)
import numpy as np
from PIL import Image
build, out = map(Path, sys.argv[1:3])
SKIES = ['clouds', 'evening', 'bluehour']; PLACES = {'harbour': 'clouds', 'avenyn': 'bluehour', 'haga': 'bluehour', 'valand': 'bluehour', 'canal': 'bluehour', 'roofs': 'bluehour', 'gota': 'bluehour', 'ship': 'bluehour'}  # and the sky each starts with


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
used = {}; (out / 'places').mkdir(exist_ok=True)
for p, picture in PICTURES.items():
    im = Image.open(here / f'{picture}.webp'); im.thumbnail((1280, 1280)); im.save(out / f'{p}.webp', quality=78)
    shutil.copy(here / f'scenes/{p}-web.gscn', out / f'places/{p}.gscn'); used[p] = (here / f'scenes/{p}-web.layers').read_text().split()
    for f in ['shots', 'flight']: shutil.copy(here / f'scenes/{p}-{f}.txt', out / f'places/{p}-{f}.txt')
(out / 'assets/textures').mkdir(parents=True, exist_ok=True); (out / 'assets/skies').mkdir(parents=True, exist_ok=True)
for f in sorted((here / 'assets/textures').glob('*.jpg')):
    if any(f.stem[:-2] in u for u in used.values()): Image.open(f).save(out / 'assets/textures' / f.name, quality=80, subsampling=0 if f.stem.endswith(('_n', '_h')) else 2)
for s in SKIES:
    a = read_hdr(here / f'assets/skies/{s}.hdr')
    while a.shape[1] > 2048: a = (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4
    write_hdr(out / f'assets/skies/{s}.hdr', a)
files = {str(f.relative_to(out)): f.stat().st_size for d in ['places', 'assets'] for f in sorted((out / d).rglob('*')) if f.is_file()}
def needs(p): return [f for f in files if (f.startswith(f'places/{p}') or f == f'assets/skies/{PLACES[p]}.hdr' or (f.startswith('assets/textures/') and Path(f).stem[:-2] in used[p]))]
(out / 'files.json').write_text(json.dumps({p: {f: files[f] for f in needs(p)} for p in PLACES}))
for p in PLACES: print(f"{p}: {sum(files[f] for f in needs(p)) / 1e6:.0f} MB, " + ', '.join(f'{f} {files[f] / 1e6:.1f}' for f in needs(p) if files[f] > 2e6))
