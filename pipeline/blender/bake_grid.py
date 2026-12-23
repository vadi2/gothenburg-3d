"""Bakes how much of the sky each place in a street sees, and how much light the houses and the ground pass on, into a coarse 3D grid.

  python pipeline/blender/bake_grid.py scene.bin out.npz x0 z0 x1 z1 [--cell 1] [--high 1] [--samples 64] [--suns 13,19.25]

Nothing in it depends on the time of day, except the light of the sun that comes back from walls, if --suns asks for it.
Each cell gets six tiny probes that look along the axes. Cycles bakes them like any other surface; they are invisible to
all rays. out.npz holds, per cell [height, z, x, direction]: sky, bounce, solid, and sun-<hour>.
Directions: +x -x +y -y +z -z in the GAME's axes (y = up, z = south).
"""
import argparse
import math
import sys
import time

import bpy
import numpy as np

sys.path.insert(0, __file__.rsplit('/', 1)[0])
import scene as S  # noqa: E402

a = argparse.ArgumentParser()
a.add_argument('scene'); a.add_argument('out')
for n in ('x0', 'z0', 'x1', 'z1'):
    a.add_argument(n, type=float)
a.add_argument('--cell', type=float, default=1.0); a.add_argument('--high', type=float, default=1.0)
a.add_argument('--top', type=float, default=24.0, help='m above the lowest ground')
a.add_argument('--samples', type=int, default=64); a.add_argument('--bounces', type=int, default=3)
a.add_argument('--suns', default='')
a = a.parse_args()
t0 = time.time()
say = lambda *w: print(f'{time.time() - t0:6.1f} s', *w, flush=True)

sc = S.start()
city = S.city(a.scene)
co = np.empty(len(city.data.vertices) * 3, 'f4'); city.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
near = (co[:, 0] > a.x0) & (co[:, 0] < a.x1) & (-co[:, 1] > a.z0) & (-co[:, 1] < a.z1)
base = math.floor(np.percentile(co[near, 2], 0.5)) - 0.5
nx, nz, ny = round((a.x1 - a.x0) / a.cell), round((a.z1 - a.z0) / a.cell), round(a.top / a.high)
say(f'{len(city.data.polygons)} triangles, grid {nx} x {nz} x {ny}, base {base} m')

y, z, x = np.meshgrid(np.arange(ny), np.arange(nz), np.arange(nx), indexing='ij')
centre = np.stack([a.x0 + (x + 0.5) * a.cell, -(a.z0 + (z + 0.5) * a.cell), base + (y + 0.5) * a.high], -1).reshape(-1, 3)
# The game's +x -x +y -y +z -z, in Blender's axes, with two directions across each.
DIRS = np.array([[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 1, 0]], 'f4')


def probes(cells):
    """One tiny triangle per cell and direction, and the image that has one pixel for each."""
    n = len(cells) * 6
    side = math.ceil(math.sqrt(n))
    c = np.repeat(cells, 6, 0); d = np.tile(DIRS, (len(cells), 1))
    u = np.where(np.abs(d[:, 2:3]) > 0.5, [1.0, 0, 0], [0, 0, 1.0]); v = np.cross(d, u)
    r = 0.004
    tri = np.stack([c + r * u, c + r * (-0.5 * u + 0.866 * v), c + r * (-0.5 * u - 0.866 * v)], 1)
    ob = S.triangles('probes', tri)
    px = (np.arange(n) % side + 0.5) / side; py = (np.arange(n) // side + 0.5) / side; w = 0.9 / side  # over the middle of its pixel only
    uv = np.stack([np.stack([px, py + w], -1), np.stack([px - 0.866 * w, py - w / 2], -1), np.stack([px + 0.866 * w, py - w / 2], -1)], 1)
    ob.data.uv_layers.new(name='uv').data.foreach_set('uv', uv.reshape(-1).astype('f4'))
    img = bpy.data.images.new('probes', side, side, alpha=False, float_buffer=True, is_data=True)
    m, t, out = S.material('probes')
    white = t.nodes.new('ShaderNodeBsdfDiffuse'); white.inputs['Color'].default_value = (1, 1, 1, 1)
    t.links.new(white.outputs[0], out.inputs['Surface'])
    pic = t.nodes.new('ShaderNodeTexImage'); pic.image = img; t.nodes.active = pic
    ob.data.materials.append(m)
    for ray in ('camera', 'diffuse', 'glossy', 'transmission', 'volume_scatter', 'shadow'):
        setattr(ob, f'visible_{ray}', False)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    return ob, img, n


def bake(img, n, samples, parts):
    sc.cycles.samples = samples
    sc.render.bake.margin = 0
    bpy.ops.object.bake(type='DIFFUSE', pass_filter=parts, use_clear=True, margin=0)
    buf = np.empty(img.size[0] * img.size[1] * 4, 'f4'); img.pixels.foreach_get(buf)
    return buf.reshape(-1, 4)[:n, :3].reshape(-1, 6, 3)


def dark():
    S.sky(0.0)


sc.cycles.max_bounces = sc.cycles.diffuse_bounces = a.bounces
# 1. Inside a house or below the ground? There, most of what one sees is the back of something.
ob, img, n = probes(centre)
S.behave('backs'); dark()
back = bake(img, n, 12, {'DIRECT', 'INDIRECT'})[..., 0]
solid = (back[:, 2] > 0.5) | (back[:, [0, 1, 4, 5]].mean(1) > 0.35)
say(f'{solid.mean():.0%} of the cells are inside something')
bpy.data.objects.remove(ob); bpy.data.images.remove(img)

# 2. The open cells.
open_ = np.flatnonzero(~solid)
ob, img, n = probes(centre[open_])
result = {'solid': solid.reshape(ny, nz, nx)}


def keep(name, values):
    full = np.zeros((len(centre),) + values.shape[1:], 'f4'); full[open_] = values
    result[name] = full.reshape((ny, nz, nx) + values.shape[1:])
    say(f'{name}: mean {values.mean():.3f}')


S.behave('lit'); S.sky(1.0)
keep('sky', bake(img, n, a.samples, {'DIRECT'})[..., 0])
keep('bounce', bake(img, n, a.samples, {'INDIRECT'}))
if a.suns:
    dark()
    lamp = bpy.data.lights.new('sun', 'SUN'); lamp.energy = math.pi; lamp.angle = 0.01  # white surface facing it: 1
    sun = bpy.data.objects.new('sun', lamp); sc.collection.objects.link(sun)
    for hour in a.suns.split(','):
        # The game's own sun: src/features/sky-model.js.
        rad = math.pi / 180; H = (float(hour) - 2 + 11.967 / 15 - 0.075 - 12) * 15 * rad; lat = 57.707 * rad; dec = 14 * rad
        up = math.sin(lat) * math.sin(dec) + math.cos(lat) * math.cos(dec) * math.cos(H)
        east = -math.cos(dec) * math.sin(H); north = math.cos(lat) * math.sin(dec) - math.sin(lat) * math.cos(dec) * math.cos(H)
        import mathutils
        sun.rotation_euler = mathutils.Vector((east, north, up)).to_track_quat('Z', 'Y').to_euler()
        keep(f'sun-{hour}', bake(img, n, a.samples, {'INDIRECT'}))
np.savez_compressed(a.out, x0=a.x0, z0=a.z0, base=base, cell=a.cell, high=a.high, **result)
say('done')
