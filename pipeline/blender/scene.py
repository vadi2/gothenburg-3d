"""What the bakes share: a piece of the city from export-scene.mjs as a Blender mesh, and Cycles settings for a machine without a graphics card.

Blender's axes: x = east, y = north, z = up. The game's: x = east, y = up, z = south.
"""
import os

import bpy
import numpy as np


def read(path):
    """(corners [n, 3, 3] in Blender's axes, colours [n, 3], double-sided [n])"""
    with open(path, 'rb') as f:
        n = int(np.fromfile(f, '<u4', 1)[0])
        rows = np.fromfile(f, '<f4').reshape(n, 13)
    p = rows[:, :9].reshape(n, 3, 3)
    p = np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1)
    size = np.linalg.norm(np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]), axis=1)
    keep = size > 1e-7  # needles without an area
    return p[keep], rows[keep, 9:12], rows[keep, 12] > 0.5


def start(threads=None):
    """An empty scene for Cycles on the processor."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.render.threads_mode = 'FIXED'
    s.render.threads = threads or os.cpu_count()
    s.cycles.use_adaptive_sampling = False
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.view_settings.view_transform = 'Raw'
    return s


def triangles(name, corners):
    """A mesh of separate triangles."""
    n = len(corners)
    me = bpy.data.meshes.new(name)
    me.vertices.add(3 * n)
    me.vertices.foreach_set('co', corners.reshape(-1).astype('f4'))
    me.loops.add(3 * n)
    me.loops.foreach_set('vertex_index', np.arange(3 * n, dtype='i4'))
    me.polygons.add(n)
    me.polygons.foreach_set('loop_start', np.arange(0, 3 * n, 3, dtype='i4'))
    me.update(calc_edges=True)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def material(name):
    """(material, node tree, output node), empty."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    return m, t, t.nodes.new('ShaderNodeOutputMaterial')


def city(path):
    """The houses and the ground, with the colour of each triangle. Their material's node 'mode' picks what it does: see `behave`."""
    p, colour, both = read(path)
    ob = triangles('city', p)
    # Most colours are white: the real ones are worked out in the game's shaders. An average facade, then.
    plain = colour.min(1) > 0.9
    colour = np.where(plain[:, None], [0.42, 0.38, 0.33], np.clip(colour, 0.02, 0.8))
    a = ob.data.attributes.new('tint', 'FLOAT_COLOR', 'FACE')
    a.data.foreach_set('color', np.concatenate([colour, np.ones((len(colour), 1))], 1).reshape(-1).astype('f4'))
    a = ob.data.attributes.new('both', 'FLOAT', 'FACE')
    a.data.foreach_set('value', both.astype('f4'))

    m, t, out = material('city')
    tint = t.nodes.new('ShaderNodeAttribute'); tint.attribute_name = 'tint'
    lit = t.nodes.new('ShaderNodeBsdfDiffuse'); lit.name = 'lit'
    t.links.new(tint.outputs['Color'], lit.inputs['Color'])
    # Shines where one looks at its back: that is how a bake finds out what lies inside a house.
    sheet = t.nodes.new('ShaderNodeAttribute'); sheet.attribute_name = 'both'
    geo, less, glow = t.nodes.new('ShaderNodeNewGeometry'), t.nodes.new('ShaderNodeMath'), t.nodes.new('ShaderNodeEmission')
    less.operation = 'SUBTRACT'; less.use_clamp = True; glow.name = 'glow'
    t.links.new(geo.outputs['Backfacing'], less.inputs[0]); t.links.new(sheet.outputs['Fac'], less.inputs[1])
    t.links.new(less.outputs[0], glow.inputs['Strength'])
    t.links.new(lit.outputs[0], out.inputs['Surface'])
    ob.data.materials.append(m)
    return ob


def behave(what):
    """'lit': walls send light back; 'backs': only backs of walls shine."""
    t = bpy.data.materials['city'].node_tree
    out = next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL')
    t.links.new(t.nodes['lit' if what == 'lit' else 'glow'].outputs[0], out.inputs['Surface'])


def sky(strength=1.0):
    """The same white from everywhere above the horizon, nothing from below it."""
    s = bpy.context.scene
    w = s.world or bpy.data.worlds.new('sky')
    s.world = w
    w.use_nodes = True
    t = w.node_tree
    t.nodes.clear()
    out, bg = t.nodes.new('ShaderNodeOutputWorld'), t.nodes.new('ShaderNodeBackground')
    bg.inputs['Color'].default_value = (1, 1, 1, 1)  # it starts as a light grey
    pos, cut, up = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeSeparateXYZ'), t.nodes.new('ShaderNodeMath')
    up.operation = 'GREATER_THAN'; up.inputs[1].default_value = 0.0
    scale = t.nodes.new('ShaderNodeMath'); scale.operation = 'MULTIPLY'; scale.inputs[1].default_value = strength
    t.links.new(pos.outputs['Generated'], cut.inputs[0]); t.links.new(cut.outputs['Z'], up.inputs[0])
    t.links.new(up.outputs[0], scale.inputs[0]); t.links.new(scale.outputs[0], bg.inputs['Strength'])
    t.links.new(bg.outputs[0], out.inputs['Surface'])
