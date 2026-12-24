#!/usr/bin/env python3
"""Packs the pictures of the characters that people.mjs posed: people-textures.py <Assets folder> [renderer/assets]

A person gets a layer of their own for body and clothes, and half a layer for head and hair: head upper left or right, hair below it.
"""
import concurrent.futures as cf, glob, json, sys
from pathlib import Path
import numpy as np
from PIL import Image
src, out = Path(sys.argv[1]), Path(sys.argv[2] if len(sys.argv) > 2 else 'renderer/assets')
people = json.loads((out / 'people/people.json').read_text()); N = 1024


def picture(code, name, size, mode='RGB'):
    f = glob.glob(str(src / f'Avatars/*/*/Textures/{code}_{name}.tga'))
    if not f: return np.full((size, size, len(mode)), 128 if 'normal' in name else 60, np.uint8)
    return np.asarray(Image.open(f[0]).convert(mode).resize((size, size), Image.LANCZOS))


def save(name, colour, alpha, spec, normal):
    # Shiny where the specular picture is bright: the library's own shader does the same.
    rough = np.clip(225 - spec.max(-1).astype(int) * .8, 95, 235).astype(np.uint8)
    hro = np.stack([alpha, rough // 2 + 0, np.full_like(alpha, 255)], -1)     # the renderer doubles the roughness
    for k, a in [('c', colour), ('h', hro), ('n', normal)]: Image.fromarray(a).save(out / 'textures' / f'{name}_{k}.jpg', quality=92, subsampling=0)


def tights(col):
    # f011 wears a short skirt under the coat, and it is December: the bare legs above the boots become dark tights.
    y, x = np.mgrid[0:N, 0:N] / N; red = col[..., 0].astype(int); legs = (y > .59) & (y < .872) & ((x < .333) | (x > .667)) & (red > np.where(y > .845, 100, 48)) & (red - col[..., 2] > 12)
    out = col.astype(float); out[legs] = np.array([25, 25, 29]) * (.75 + .5 * red[legs, None] / 255); return out.astype(np.uint8)


def body(p):
    c = p['code']; col = picture(c, 'body_color', N); save(f'{c}_body', tights(col) if c == 'f011' else col, np.full((N, N), 255, np.uint8), picture(c, 'body_specular', N), picture(c, 'body_normal', N))


def heads(k):
    H = N // 2; col = np.zeros((N, N, 3), np.uint8); al = np.full((N, N), 255, np.uint8); sp = np.full((N, N, 3), 60, np.uint8); nr = np.full((N, N, 3), (128, 128, 255), np.uint8)
    for i, p in enumerate(people[k:k + 2]):
        c = p['code']; x = i * H; o = picture(c, 'opacity_color', H, 'RGBA'); col[:H, x:x + H] = picture(c, 'head_color', H); sp[:H, x:x + H] = picture(c, 'head_specular', H); nr[:H, x:x + H] = picture(c, 'head_normal', H)
        col[H:, x:x + H] = o[..., :3]; al[H:, x:x + H] = o[..., 3]
    save(f'heads_{k // 2}', col, al, sp, nr)


(out / 'textures').mkdir(parents=True, exist_ok=True)
with cf.ThreadPoolExecutor(4) as ex: list(ex.map(body, people)); list(ex.map(heads, range(0, len(people), 2)))
print(len(people), 'people,', sum(f.stat().st_size for f in (out / 'textures').glob('*') if '_body' in f.name or 'heads' in f.name) // 1000, 'kB of pictures')
