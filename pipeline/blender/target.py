"""What a view of the game would look like with real light: the game's geometry, materials and lamps of the sky, lit by Cycles.

  python pipeline/blender/target.py scene.bin view.json albedo.png out-prefix [--grid grid.npz ...] [--samples 128] [--width 960]

view.json and albedo.png come from export-view.mjs: the camera and lights of the game, and the same view with even white light and nothing else. Needs `pip install OpenEXR`. Writes, for each hour, <prefix>-<hour>-flat.png (the hemisphere light, as in the
game), -true.png and, with --grid, -grid.png: all three with the same sun and shadows, so that only the indirect light differs.
Prints how far the indirect light of flat and grid is from the true one.
"""
import argparse
import json
import math
import os
import sys

import bpy
import mathutils
import numpy as np
from PIL import Image

sys.path.insert(0, __file__.rsplit('/', 1)[0])
import scene as S  # noqa: E402

a = argparse.ArgumentParser()
for n in ('scene', 'view', 'albedo', 'out'):
    a.add_argument(n)
a.add_argument('--grid', action='append', default=[]); a.add_argument('--samples', type=int, default=128); a.add_argument('--width', type=int, default=960)
a = a.parse_args()
view = json.load(open(a.view))
sc = S.start(); S.city(a.scene); S.behave('lit')
W, H = a.width, a.width * 9 // 16
sc.render.resolution_x, sc.render.resolution_y = W, H
cam = bpy.data.cameras.new('cam'); cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(view['fov']); cam.clip_start = 0.1; cam.clip_end = 2000
ob = bpy.data.objects.new('cam', cam); sc.collection.objects.link(ob); sc.camera = ob
C = mathutils.Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))
x, y, z, w = view['quat']
ob.matrix_world = mathutils.Matrix.Translation(C @ mathutils.Vector(view['pos'])) @ (C @ mathutils.Quaternion((w, x, y, z)).to_matrix()).to_4x4()
layer = bpy.context.view_layer
for p in ('diffuse_direct', 'diffuse_indirect', 'normal', 'position'):
    setattr(layer, f'use_pass_{p}', True)
sc.cycles.samples = a.samples; sc.cycles.max_bounces = sc.cycles.diffuse_bounces = 6
sc.render.image_settings.media_type = 'MULTI_LAYER_IMAGE'
sc.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; sc.render.image_settings.color_depth = '32'


def render(name):
    """One light at a time. Kept in a file, as a second run usually only compares another grid."""
    import OpenEXR
    kept = f'{a.out}-{name}-{W}-{a.samples}.npz'
    if os.path.exists(kept):
        return dict(np.load(kept))
    f = a.out + '-tmp.exr'
    sc.render.filepath = f
    bpy.ops.render.render(write_still=True)
    ch = {f"{part.header.get('name', '')}.{k}": c for part in OpenEXR.File(f, separate_channels=True).parts for k, c in part.channels.items()}
    os.remove(f)
    get = lambda name, axes: np.stack([ch[next(k for k in ch if k.endswith(f'{name}.{c}'))].pixels for c in axes], -1)
    out = {'direct': get('Diffuse Direct', 'RGB'), 'indirect': get('Diffuse Indirect', 'RGB'), 'n': get('Normal', 'XYZ'), 'p': get('Position', 'XYZ')}
    np.savez(kept, **out)
    return out


S.sky(1.0)
sky = render('sky')
seen = np.linalg.norm(sky['n'], axis=-1) > 0.5
g3 = lambda v: np.stack([v[..., 0], v[..., 2], -v[..., 1]], -1)  # Blender's axes to the game's
pos, normal = g3(sky['p']), g3(sky['n'])
toward = np.array(view['pos']) - pos  # look at the side that faces the camera
normal = np.where(((normal * toward).sum(-1) < 0)[..., None], -normal, normal)
S.sky(0.0)
lamp = bpy.data.lights.new('sun', 'SUN'); lamp.energy = math.pi; lamp.angle = 0.0093
sun = bpy.data.objects.new('sun', lamp); sc.collection.objects.link(sun)

albedo = np.asarray(Image.open(a.albedo).convert('RGB').resize((W, H), Image.LANCZOS), 'f4') / 255
albedo = np.where(albedo < 0.04045, albedo / 12.92, ((albedo + 0.055) / 1.055) ** 2.4)


def screen(c, exposure):
    """three.js ACESFilmicToneMapping, then sRGB."""
    A = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
    B = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
    v = (c * exposure / 0.6) @ A.T
    v = np.clip(((v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081)) @ B.T, 0, 1)
    v = np.where(v < 0.0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - 0.055)
    return Image.fromarray((np.clip(v, 0, 1) * 255 + 0.5).astype('u1'))


def lookup(g, name):
    """The grid as the shader reads it."""
    from grid import slopes
    s = slopes(g, name)
    at = pos + normal * 0.5 * min(1.0, float(g['cell']))
    f = [(at[..., 1] - g['base']) / g['high'] - 0.5, (at[..., 2] - g['z0']) / g['cell'] - 0.5, (at[..., 0] - g['x0']) / g['cell'] - 0.5]
    out = 0
    for c in range(8):
        idx, w = [], 1
        for k in range(3):
            lo = np.floor(f[k]); frac = f[k] - lo; up = c >> k & 1
            idx.append(np.clip(lo + up, 0, s.shape[k] - 1).astype(int)); w = w * (frac if up else 1 - frac)
        out = out + s[tuple(idx)] * w[..., None]
    box = seen & (at[..., 0] > g['x0'] + 2) & (at[..., 2] > g['z0'] + 2) & (at[..., 0] < g['x0'] + s.shape[2] * g['cell'] - 2) & (at[..., 2] < g['z0'] + s.shape[1] * g['cell'] - 2)
    return np.maximum(0, out[..., 0] + (out[..., 1:] * normal).sum(-1)), box


for hour, l in view['lights'].items():
    d = mathutils.Vector((l['dir'][0], -l['dir'][2], l['dir'][1]))
    sun.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    lit = render(f'sun-{hour}')
    skyc, ground, sunc = np.array(l['sky']), np.array(l['ground']), np.array(l['sun'])
    direct = lit['direct'] * sunc
    true = (sky['direct'] + sky['indirect']) * skyc + lit['indirect'] * sunc
    k = normal[..., 1:2] * 0.5 + 0.5
    level = np.array(l['dir']) * [1, 0, 1]
    flat = ground * (1 - k) + skyc * k + sunc * [0.21, 0.17, 0.12] * np.maximum(0, -(normal * level).sum(-1))[..., None]
    pictures = {'true': true, 'flat': flat}
    grids = [np.load(f) for f in a.grid]
    box = seen
    for g, f in zip(grids, a.grid):
        v, box = lookup(g, 'sky'); b, _ = lookup(g, 'bounce'); h = f'sun-{hour}'
        s = lookup(g, h)[0] if h in g.files else 0 * v
        pictures[os.path.basename(f)[:-4]] = v[..., None] * skyc + b[..., None] * skyc + s[..., None] * sunc
    for name, e in pictures.items():
        c = albedo * (e + direct) / math.pi
        im = np.asarray(screen(c, l['exposure'])).copy(); im[~seen] = [185, 200, 212]
        Image.fromarray(im).save(f'{a.out}-{hour}-{name}.png')
        if name != 'true':
            # Averages of 8 x 8 pixels: single ones are mostly the noise of the few rays that Cycles got to follow.
            B = 8; bh, bw = H // B, W // B
            tile = lambda v: v[:bh * B, :bw * B].reshape(bh, B, bw, B).mean((1, 3))
            full = tile(box.astype('f4')) > 0.99
            t, m = (np.log2(tile(v.mean(-1))[full] + 1e-3) for v in (true, e))
            print(f'{hour} {name}: brightness {2 ** (m - t).mean():.2f} of the true light, off by {(m - t).std():.2f} stops besides', flush=True)
