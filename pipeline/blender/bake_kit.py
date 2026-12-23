"""Rounds the edges of the parts of src/features/house-kit.js and wears their paint, as textures: normals, and dirt and wear.

  python pipeline/blender/bake_kit.py kit.json out-folder [--size 1024] [--samples 64]

kit.json comes from export-kit.mjs. The shapes stay as light as they are; what is new sits in kit.glb (the same parts with texture coordinates),
kit-normal.png and kit-colour.png (linear; times the paint of the house; 0.8 = the paint itself).
"""
import argparse
import json
import math
import os
import time

import bpy
import numpy as np

a = argparse.ArgumentParser()
a.add_argument('kit'); a.add_argument('out'); a.add_argument('--size', type=int, default=1024); a.add_argument('--samples', type=int, default=64)
a = a.parse_args(); t0 = time.time()
say = lambda *w: print(f'{time.time() - t0:6.1f} s', *w, flush=True)
ALONG = ('sill', 'gable', 'hood', 'cornice', 'band')  # boards that lie; in the others the grain stands

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = a.samples; sc.cycles.use_denoising = False
sc.view_settings.view_transform = 'Raw'
images = {k: bpy.data.images.new(k, a.size, a.size, float_buffer=True, is_data=True) for k in ('normal', 'colour')}


def material(name):
    """Bevelled edges; grain, brush marks and chips in the paint; dirt where little sky gets in, and below ledges."""
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    def N(kind, **inputs):
        n = t.nodes.new('ShaderNode' + kind)
        for k, v in inputs.items(): n.inputs[k].default_value = v
        return n
    link = lambda x, y: t.links.new(x, y)
    def maths(op, x, y=None):
        n = N('Math'); n.operation = op
        for i, v in enumerate((x, y)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: link(v, n.inputs[i])
        return n.outputs[0]
    def noise(scale, stretch, detail=4):
        mp = N('Mapping'); mp.inputs['Scale'].default_value = stretch; link(co.outputs['Object'], mp.inputs[0])
        n = N('TexNoise', Scale=scale, Detail=detail); link(mp.outputs[0], n.inputs[0]); return n.outputs[0]
    def ramp(v, lo, hi):
        n = N('MapRange'); n.inputs[1].default_value, n.inputs[2].default_value = lo, hi; link(v, n.inputs[0]); return n.outputs[0]
    co, geo = N('TexCoord'), N('NewGeometry')
    grain = noise(1, (6, 90, 90) if name in ALONG else (90, 90, 6))       # Blender: x along, z up
    if name in ('pipe',): grain = noise(1, (25, 25, 25))
    # Edges: where the rounded normal leaves the flat one.
    wide, fine = N('Bevel', Radius=0.012), N('Bevel', Radius=0.005); wide.samples = fine.samples = 12
    dot = N('VectorMath'); dot.operation = 'DOT_PRODUCT'; link(wide.outputs[0], dot.inputs[0]); link(geo.outputs['Normal'], dot.inputs[1])
    edge = ramp(maths('SUBTRACT', 1, dot.outputs['Value']), 0.0, 0.12)
    bare = ramp(maths('ADD', maths('MULTIPLY', edge, 0.24), noise(7, (1, 1, 1), 8)), 0.80, 0.83)   # chips, mostly on edges
    ao = N('AmbientOcclusion', Distance=0.16); ao.samples = 24; closed = ramp(maths('SUBTRACT', 1, ao.outputs['AO']), 0.15, 0.85)
    dirt = maths('MULTIPLY', closed, maths('ADD', 0.55, maths('MULTIPLY', noise(3, (4, 4, 0.8)), 0.7)))
    split = N('SeparateXYZ'); link(geo.outputs['Normal'], split.inputs[0]); up = ramp(split.outputs[2], 0.4, 0.9)  # what lies flat gets sooty
    tone = maths('ADD', 0.72, maths('MULTIPLY', maths('ADD', noise(2.2, (1, 1, 1)), maths('MULTIPLY', grain, 0.5)), 0.107))
    tone = maths('MULTIPLY', tone, maths('SUBTRACT', 1, maths('MULTIPLY', dirt, 0.75)))
    tone = maths('MULTIPLY', tone, maths('SUBTRACT', 1, maths('MULTIPLY', up, 0.3)))
    mix = N('Mix'); mix.data_type = 'RGBA'; link(bare, mix.inputs[0]); link(tone, mix.inputs[6]); mix.inputs[7].default_value = (0.30, 0.25, 0.20, 1)
    bump = N('Bump', Strength=1.0, Distance=0.0025); link(fine.outputs[0], bump.inputs['Normal'])
    link(maths('SUBTRACT', maths('MULTIPLY', grain, 0.35), maths('MULTIPLY', bare, 0.6)), bump.inputs['Height'])
    diffuse, light, out = N('BsdfDiffuse'), N('Emission'), N('OutputMaterial')
    link(bump.outputs[0], diffuse.inputs['Normal']); link(mix.outputs[2], light.inputs[0])
    into = {k: N('TexImage') for k in images}
    for k, n in into.items(): n.image = images[k]
    return m, t, out, diffuse, light, into


obs, mats = [], []
for i, (name, p) in enumerate(json.load(open(a.kit)).items()):
    v = np.array(p['position']).reshape(-1, 3); v = np.stack([v[:, 0], -v[:, 2], v[:, 1]], -1)
    f = np.array(p['index']).reshape(-1, 3)
    key, back = np.unique(v.round(4), axis=0, return_inverse=True); f = back.reshape(-1)[f]
    f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    me = bpy.data.meshes.new(name); me.from_pydata(key.tolist(), [], f.tolist()); me.update()
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); ob.location.x = i * 6
    me.shade_smooth_by_angle(angle=math.radians(35)) if hasattr(me, 'shade_smooth_by_angle') else None
    m = material(name); me.materials.append(m[0]); mats.append(m); obs.append(ob)
    bpy.ops.mesh.primitive_plane_add(size=5, location=(i * 6, 0.002, 1), rotation=(math.pi / 2, 0, 0))  # the wall behind it
for ob in bpy.data.objects: ob.select_set(ob in obs)
bpy.context.view_layer.objects.active = obs[0]
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=0.003)
bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=0.004)
bpy.ops.object.mode_set(mode='OBJECT'); say('unwrapped')
for kind, what in (('normal', 'NORMAL'), ('colour', 'EMIT')):
    for m, t, out, diffuse, light, into in mats:
        t.links.new((diffuse if kind == 'normal' else light).outputs[0], out.inputs[0]); t.nodes.active = into[kind]
    bpy.ops.object.bake(type=what, margin=6); say(kind)
    im = images[kind]; im.filepath_raw = os.path.join(a.out, f'kit-{kind}.png'); im.file_format = 'PNG'; im.save()
for m in mats: m[1].nodes.clear()
for ob in obs: ob.location.x = 0
bpy.ops.export_scene.gltf(filepath=os.path.join(a.out, 'kit.glb'), use_selection=True, export_materials='NONE', export_tangents=False)
say('done')
