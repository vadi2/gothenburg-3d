"""Pictures of trees with real leaves, for the middle distance in the game (src/features/trees/cards.js). See docs/blender.md.

  python pipeline/blender/tree_pictures.py linden|birch|spruce|pine|woodland tree.bin out-prefix [--samples 48] [--views 8] [--up 5,22,42,66]

tree.bin comes from export-trees.mjs: the wood of the game's tree, and its cards with leaves on them. In the place of every card grows a
twig with single leaves, scanned ones; a spruce and a pine keep their scanned boughs, and get twice as many. Cycles then takes one picture per side, framed as in src/features/trees/cards.js:
  <prefix>-sky.npy   [view, y, x, rgba]: colour under an even sky, linear, with the shade inside the crown; coverage
  <prefix>-sun.npy   [view, y, x, 4]: how much sunlight comes back: even + slope . direction to the sun (the game's axes), times
                     the colour under the sky. Includes the crown's shadow on itself and the light that comes through the leaves.
--up: seen from so many degrees above the horizon instead, in square pictures of SQUARE metres around the middle of the tree (src/features/trees/above.js).
The views then come height by height.
"""
import argparse
import math
import os
import sys
import tempfile
import time

import bpy
import mathutils
import numpy as np
from PIL import Image

sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')]
import build_leaf_cards as scans  # noqa: E402

WIDE, HIGH, FOOT, CELL = 8.4, 12.6, -0.15, (256, 384)  # as in cards.js
SQUARE, PIXELS = 13.6, 192  # m as in above.js; pack_pictures.py makes 128 pixels of these
# Colours: pack_pictures.py turns them into those of trees.js. long: a leaf with its stalk, m; gap: between leaves on a twig, m; hang: how much twigs bend down; through: light through a leaf.
KINDS = {
    'linden': dict(leaf='#4f6b38', bark='#5d574e', scan='LeafSet004', long=(0.085, 0.135), gap=0.055, hang=0.012, through=(1.1, 1.05, 0.5)),
    'woodland': dict(leaf='#4f6b38', bark='#746d59', scan='LeafSet004', long=(0.085, 0.135), gap=0.055, hang=0.012, through=(1.1, 1.05, 0.5)),
    'birch': dict(leaf='#6b8149', bark='#d2cfc6', scan='LeafSet024', long=(0.05, 0.085), gap=0.045, hang=0.045, through=(1.1, 1.05, 0.5)),
    'spruce': dict(leaf='#384e37', bark='#54483c', through=(0.2, 0.2, 0.1)),
    'pine': dict(leaf='#46543c', bark='#655b51', high='#8f5f3c', through=(0.2, 0.2, 0.1)),  # high: from 5.5 m up the bark is thin and orange
}

a = argparse.ArgumentParser()
a.add_argument('kind', choices=KINDS); a.add_argument('tree'); a.add_argument('out')
a.add_argument('--samples', type=int, default=48); a.add_argument('--views', type=int, default=8)
a.add_argument('--up', type=lambda v: [float(e) for e in v.split(',')], default=None)
a = a.parse_args(); K = KINDS[a.kind]
t0 = time.time()
say = lambda *w: print(f'{time.time() - t0:6.1f} s', *w, flush=True)
rand = np.random.default_rng(7)
linear = lambda h: np.array([((int(h[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for i in (1, 3, 5)])
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

# --- the tree, in the game's axes until the end
raw = np.fromfile(a.tree, 'f4').reshape(-1, 3, 8)
isleaf = raw[:, 0, 6] >= 0
wood, cards = raw[~isleaf], raw[isleaf].reshape(-1, 6, 8)[..., :3]
leaves, twigs = [], []


def twig(at, way, up, length, thick):
    """Leaves left and right along a bending shoot, more or less in one plane, tips hanging."""
    n = max(3, int(length / K['gap']))
    bend = rand.normal(0, 0.5) / n
    side = unit(np.cross(up, way))
    pts = [at]
    for i in range(n):
        way = unit(way + side * bend + np.array([0, -K['hang'], 0]) + rand.normal(0, 0.035, 3))
        at = at + way * K['gap']; pts.append(at)
        side = unit(np.cross(up, way)); flat = unit(np.cross(way, side))
        s = 1 if i % 2 else -1
        out = unit(way * rand.uniform(0.3, 1.0) + side * s + np.array([0, rand.uniform(-0.75, 0.05), 0]))
        # The blade turns its upper side to the light, roughly.
        leaves.append((at, out, unit(np.array([0, 0.75, 0]) + flat * np.sign(flat[1] + 1e-6) * 0.5 + rand.normal(0, 0.38, 3)), rand.uniform(*K['long'])))
    leaves.append((at, way, unit(up + rand.normal(0, 0.3, 3)), K['long'][1]))
    twigs.append((pts, thick))
    return pts, way


NEEDLES = a.kind in ('spruce', 'pine')
if NEEDLES:
    c = raw[isleaf]; at = c[..., :3]; q = 0.33; less = 0.93
    again = np.stack([at[..., 0] * math.cos(q) - at[..., 2] * math.sin(q), at[..., 1] - 0.09, at[..., 0] * math.sin(q) + at[..., 2] * math.cos(q)], -1) * [less, 1, less]
    corners = np.concatenate([at, again]); n = len(corners); uv = np.concatenate([c[..., 6:]] * 2) * [3, 1] - [2, 0]; faces = np.arange(n * 3).reshape(-1, 3)
    tone = np.repeat(rand.uniform(0.85, 1.15, n // 2), 6)
else:
    for c in cards:
        foot, tip = (c[0] + c[1]) / 2, (c[2] + c[5]) / 2
        size = np.linalg.norm(tip - foot); way = (tip - foot) / size
        up = unit(np.cross(c[1] - c[0], tip - foot)); up = up * np.sign(up[1] + 1e-6)
        up = unit(up + np.array([0, 0.6, 0])); side = unit(np.cross(up, way)); up = unit(np.cross(way, side))
        pts, _ = twig(foot, way, up, size * 0.84, 0.007)
        for i in range(9):
            t = (i + 0.8) / 9.5; s = 1 if i % 2 else -1
            ang = s * rand.uniform(0.7, 1.05)
            twig(pts[int(t * (len(pts) - 1))], unit(way * math.cos(ang) + side * math.sin(ang) + up * rand.normal(0, 0.28)), up, size * (0.5 - 0.27 * t) * rand.uniform(0.75, 1.1), 0.0035)

    at, out, up, long = (np.array(v) for v in zip(*leaves))
    say(f'{len(leaves)} leaves on {len(cards)} sprays, about {(long ** 2 * 0.36).sum():.0f} m2')
    side = unit(np.cross(out, up)); up = np.cross(side, out)
    n, L, W = len(at), long[:, None], long[:, None] * 0.5
    fold = 0.25
    mid = lambda t, drop: at + out * L * t - up * L * drop
    edge = lambda t, drop, s: mid(t, drop) + side * W * s * math.cos(fold) + up * W * math.sin(fold)
    corners = np.stack([edge(0, 0, -1), mid(0, 0), edge(0, 0, 1), edge(1, 0.16, -1), mid(1, 0.16), edge(1, 0.16, 1)], 1)
    quads = np.array([[0, 1, 4, 3], [1, 2, 5, 4]])
    kind = rand.integers(0, 6, n)
    uv0 = np.array([[0, 0], [0.5, 0], [1, 0], [0, 1], [0.5, 1], [1, 1]])
    uv = (uv0[None] + np.stack([kind, np.zeros(n)], -1)[:, None]) / [6, 1]
    faces = (quads[None] + 6 * np.arange(n)[:, None, None]).reshape(-1, 4); tone = np.repeat(rand.uniform(0.8, 1.2, n), 6)

turn = lambda p: np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1)


def mesh(name, verts, faces, uvs=None, tone=None):
    me = bpy.data.meshes.new(name); k = faces.shape[1]
    me.vertices.add(len(verts)); me.vertices.foreach_set('co', verts.astype('f4').reshape(-1))
    me.loops.add(faces.size); me.loops.foreach_set('vertex_index', faces.astype('i4').reshape(-1))
    me.polygons.add(len(faces)); me.polygons.foreach_set('loop_start', np.arange(0, faces.size, k, dtype='i4'))
    if uvs is not None:
        me.uv_layers.new(name='uv').data.foreach_set('uv', uvs[faces.reshape(-1)].astype('f4').reshape(-1))
    if tone is not None:
        me.attributes.new('tone', 'FLOAT', 'POINT').data.foreach_set('value', tone.astype('f4'))
    me.update(calc_edges=True); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    return ob


bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
foliage = mesh('leaves', turn(corners).reshape(-1, 3), faces, uv.reshape(-1, 2), tone)
stems = []
for pts, thick in twigs:
    p = np.array(pts); d = unit(np.gradient(p, axis=0)); s = unit(np.cross(d, [0.3, 1, 0.2])); u = np.cross(d, s)
    r = thick * np.linspace(1, 0.35, len(p))[:, None]
    ring = [p + r * (s * math.cos(q) + u * math.sin(q)) for q in (0, 2.1, 4.2)]
    for k in range(3):
        A, B = ring[k], ring[(k + 1) % 3]
        stems += [np.stack([A[:-1], B[:-1], B[1:]], 1), np.stack([A[:-1], B[1:], A[1:]], 1)]
bark = turn(np.concatenate([wood[..., :3]] + stems)).reshape(-1, 3)
trunk = mesh('wood', bark, np.arange(len(bark)).reshape(-1, 3), tone=np.clip((bark[:, 2] - 2.6) / 2.9 if 'high' in K else (np.hypot(bark[:, 0], bark[:, 1]) - 0.5) / 0.6, 0, 1))
say('built')

# --- materials
if NEEDLES:
    sheet = Image.open(os.path.join(scans.ROOT, 'public', 'cinematic', 'leaves.webp')).convert('RGBA'); w = sheet.width // 3; sheet = sheet.crop((2 * w, 0, 3 * w, sheet.height))
else:
    sheet = Image.new('RGBA', (512 * 6, 1024))
    for k, im in enumerate(sorted(scans.ambient(K['scan']), key=lambda im: -im.height)[:6]):
        im = im.resize((round(im.width * 1000 / im.height), 1000)); sheet.paste(im, (k * 512 + 256 - im.width // 2, 24))
px = np.asarray(sheet, 'f4') / 255; rgb, alpha = px[..., :3] ** 2.2, (px[..., 3] > 0.5).astype('f4')
rgb = rgb / rgb[alpha > 0].mean(0)                               # relative, as in build_leaf_cards.py
light = rgb.mean(-1, keepdims=True); rgb = (0.6 * light + 0.4 * rgb) * linear(K['leaf'])
img = bpy.data.images.new('leaf', sheet.width, sheet.height, alpha=True, float_buffer=True, is_data=True)
img.pixels.foreach_set(np.concatenate([np.clip(rgb, 0, 1), alpha[..., None]], -1)[::-1].astype('f4').reshape(-1))


def material(ob, build):
    m = bpy.data.materials.new(ob.name); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    ob.data.materials.append(m); build(t, t.nodes.new('ShaderNodeOutputMaterial'))


def leafy(t, out):
    N, link = t.nodes.new, t.links.new
    pic = N('ShaderNodeTexImage'); pic.image = img
    tone = N('ShaderNodeAttribute'); tone.attribute_name = 'tone'
    mul = N('ShaderNodeVectorMath'); mul.operation = 'SCALE'; link(pic.outputs[0], mul.inputs[0]); link(tone.outputs['Fac'], mul.inputs['Scale'])
    warm = N('ShaderNodeVectorMath'); warm.operation = 'MULTIPLY'; link(mul.outputs[0], warm.inputs[0]); warm.inputs[1].default_value = K['through']
    front, back, add = N('ShaderNodeBsdfDiffuse'), N('ShaderNodeBsdfTranslucent'), N('ShaderNodeAddShader')
    link(mul.outputs[0], front.inputs[0]); link(warm.outputs[0], back.inputs[0]); link(front.outputs[0], add.inputs[0]); link(back.outputs[0], add.inputs[1])
    clear, mix = N('ShaderNodeBsdfTransparent'), N('ShaderNodeMixShader')
    link(pic.outputs[1], mix.inputs[0]); link(clear.outputs[0], mix.inputs[1]); link(add.outputs[0], mix.inputs[2]); link(mix.outputs[0], out.inputs[0])


def barky(t, out):
    d, mix, far = (t.nodes.new(k) for k in ('ShaderNodeBsdfDiffuse', 'ShaderNodeMix', 'ShaderNodeAttribute'))
    mix.data_type = 'RGBA'; far.attribute_name = 'tone'; t.links.new(far.outputs['Fac'], mix.inputs[0])
    mix.inputs[6].default_value = (*linear(K['bark']), 1); mix.inputs[7].default_value = (0.13, 0.11, 0.1, 1) if a.kind == 'birch' else (*linear(K.get('high', K['bark'])), 1)
    # Dark bands and scars across the white bark of a birch, furrows along the others.
    where, wide, noise, cut, dark = (t.nodes.new('ShaderNode' + k) for k in ('TexCoord', 'Mapping', 'TexNoise', 'MapRange', 'Mix'))
    birch = a.kind == 'birch'; dark.data_type = 'RGBA'; noise.inputs['Scale'].default_value = 1.6; noise.inputs['Detail'].default_value = 3
    wide.inputs['Scale'].default_value = (2.2, 2.2, 7.5) if birch else (9, 9, 1.1)
    cut.inputs[1].default_value, cut.inputs[2].default_value = (0.57, 0.63) if birch else (0.38, 0.62)
    dark.inputs[7].default_value = (0.045, 0.04, 0.035, 1) if birch else (*linear(K['bark']) * 0.3, 1)
    for x, y in ((where.outputs['Object'], wide.inputs[0]), (wide.outputs[0], noise.inputs[0]), (noise.outputs[0], cut.inputs[0]), (cut.outputs[0], dark.inputs[0]), (mix.outputs[2], dark.inputs[6])):
        t.links.new(x, y)
    colour = dark.outputs[2]
    t.links.new(colour, d.inputs[0]); t.links.new(d.outputs[0], out.inputs[0])


material(foliage, leafy); material(trunk, barky)

# --- light: a sky that is even above the horizon and dimmer below, or one sun
world = bpy.data.worlds.new('sky'); sc.world = world; world.use_nodes = True; t = world.node_tree; t.nodes.clear()
bg, wo, tc, sep, gt, mr = (t.nodes.new(k) for k in ('ShaderNodeBackground', 'ShaderNodeOutputWorld', 'ShaderNodeTexCoord', 'ShaderNodeSeparateXYZ', 'ShaderNodeMath', 'ShaderNodeMapRange'))
t.links.new(tc.outputs['Generated'], sep.inputs[0]); t.links.new(sep.outputs[2], mr.inputs[0])
mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[3].default_value, mr.inputs[4].default_value = -0.05, 0.05, 0.3, 1.0
t.links.new(mr.outputs[0], bg.inputs[0]); t.links.new(bg.outputs[0], wo.inputs[0])
lamp = bpy.data.lights.new('sun', 'SUN'); lamp.angle = 0.0093; sun = bpy.data.objects.new('sun', lamp); sc.collection.objects.link(sun)
cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.sensor_fit = 'VERTICAL'; cam.ortho_scale = SQUARE if a.up else HIGH; cam.clip_end = 60
eye = bpy.data.objects.new('cam', cam); sc.collection.objects.link(eye); sc.camera = eye
sc.render.resolution_x, sc.render.resolution_y = (PIXELS, PIXELS) if a.up else CELL
sc.render.film_transparent = True; sc.cycles.max_bounces = 8; sc.cycles.diffuse_bounces = 4; sc.cycles.transparent_max_bounces = 48; sc.cycles.use_denoising = False
sc.render.use_persistent_data = True; sc.view_settings.view_transform = 'Raw'
sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.color_depth = '32'


def shoot(samples):
    import OpenEXR
    f = os.path.join(tempfile.gettempdir(), f'tree-{os.getpid()}.exr')
    sc.cycles.samples = samples; sc.render.filepath = f; bpy.ops.render.render(write_still=True)
    ch = OpenEXR.File(f, separate_channels=True).channels(); px = np.stack([ch[c].pixels for c in 'RGBA'], -1); os.remove(f)
    return px


SUNS = [(k * 45 + 11, e) for k, e in enumerate((12, 45, 22, 58, 12, 45, 22, 58))]  # where the sun stands in Gothenburg, all round
dirs = np.array([[math.cos(math.radians(e)) * math.cos(math.radians(z)), math.sin(math.radians(e)), math.cos(math.radians(e)) * math.sin(math.radians(z))] for z, e in SUNS])
fit = np.linalg.pinv(np.concatenate([np.ones((len(dirs), 1)), dirs], 1))
grey = lambda p: p[..., :3] @ [0.2126, 0.7152, 0.0722]
skies, suns = [], []
for up, k in ((math.radians(e), k) for e in a.up or [0] for k in range(a.views)):
    q = k / a.views * math.tau
    p = np.array([math.cos(q) * math.cos(up), math.sin(up), math.sin(q) * math.cos(up)]) * 25
    eye.location = turn(p + [0, FOOT + HIGH / 2, 0]); eye.rotation_euler = mathutils.Vector(turn(p)).to_track_quat('Z', 'Y').to_euler()
    lamp.energy = 0; bg.inputs[1].default_value = 1.0
    sky = shoot(a.samples * 3); bg.inputs[1].default_value = 0.0; lamp.energy = math.pi
    lit = []
    for d in dirs:
        sun.rotation_euler = mathutils.Vector(turn(d)).to_track_quat('Z', 'Y').to_euler(); lit.append(grey(shoot(a.samples)))
    ratio = np.stack(lit) / np.maximum(grey(sky), 1e-4)
    skies.append(sky); suns.append(np.tensordot(fit, np.minimum(ratio, 6), 1).transpose(1, 2, 0))
    say(f'{math.degrees(up):.0f} degrees up, view {k}: covers {(sky[..., 3] > 0.5).mean():.2f}, sun {ratio[:, sky[..., 3] > 0.5].mean():.2f} of sky')
np.save(a.out + '-sky.npy', np.stack(skies).astype('f4')); np.save(a.out + '-sun.npy', np.stack(suns).astype('f4'))
