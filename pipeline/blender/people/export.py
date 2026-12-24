# export.py <draped.blend> <out dir> [eyes=<picture>] [top=<#colour>] [legs=<#colour>] [skin=<#colour>] [hair=<#colour>] [plain=1]: the person as one mesh in the A-pose of MakeHuman, with one picture for everything.
#   mesh.json   joints (head of every bone) and the names of the parts;  mesh.bin   floats and indices, see the end
#   colour.png, normal.png   3072 x 2048: clothes, shoes and hands on the left, face top right, hair, lashes, brows and eyes bottom right
import bpy, sys, os, json
import numpy as np
from PIL import Image, ImageFilter
blend, out = sys.argv[1:3]; more = dict(a.split('=', 1) for a in sys.argv[3:])
os.makedirs(out, exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=blend)
O, rig = bpy.data.objects, bpy.data.objects['Human.rig']
W, H = 3072, 2048
SPOT = dict(top=(0, 0, 1280, 1280), legs=(1280, 0, 768, 1280), shoes=(0, 1280, 768, 768), rhand=(768, 1280, 640, 640), lhand=(1408, 1280, 640, 640), rarm=(768, 1920, 640, 128), larm=(1408, 1920, 640, 128),
            face=(2048, 0, 760, 1024), mouth=(2808, 0, 264, 200), sockets=(2808, 200, 264, 200), neck=(2808, 400, 264, 300),
            hair=(2048, 1024, 1024, 704), lashes=(2048, 1728, 320, 320), brows=(2368, 1728, 384, 320), eyes=(2752, 1728, 320, 320))
# Where the visible pieces of the body lie on a skin of MakeHuman: u0, v0, u1, v1.
SKIN = dict(face=(.638, .146, .997, .821), mouth=(.755, .009, .927, .139), sockets=(.009, .544, .154, .636), neck=(.255, .858, .503, .977),
            rhand=(.358, .009, .557, .2), lhand=(.567, .008, .766, .199), rarm=(.006, .757, .159, .88), larm=(.602, .757, .755, .88))
colour, normal = Image.new('RGBA', (W, H), (90, 80, 75, 255)), Image.new('RGB', (W, H), (128, 128, 255))

def picture(img, mode):
    a = np.empty(img.size[0] * img.size[1] * 4, np.float32); img.pixels.foreach_get(a)
    return Image.fromarray((np.clip(a.reshape(img.size[1], img.size[0], 4)[::-1], 0, 1) * 255 + .5).astype(np.uint8)).convert(mode)
def nodes(tree):
    for n in tree.nodes if tree else []:
        yield n
        if n.type == 'GROUP': yield from nodes(n.node_tree)
def images(o):
    """Colour and normal map of an object; the colour is the picture that feeds the base colour, else the largest one."""
    c = n = None
    for m in o.data.materials:
        for node in nodes(m and m.node_tree):
            if node.type != 'TEX_IMAGE' or not node.image or not node.image.size[0]: continue
            f = (node.image.filepath or node.image.name).lower()
            if any(k in f for k in ('norm', 'nrm', '_nm', 'nor.')): n = n or node.image
            elif any(k in f for k in ('spec', 'bump', 'rough', 'disp', '_ao', 'trans')): continue
            else: c = c or node.image
    print(o.name, 'colour', c and (c.name, c.size[:]), 'normal', n and n.name)
    return c, n
def spread(img, alpha):
    """The colour goes on under what is clear, or hair gets a dark rim."""
    a = np.asarray(img).astype(np.float32); w = a[..., 3:] / 255
    small = Image.fromarray(np.uint8(np.clip(a[..., :3] * w, 0, 255))).resize((64, 64), Image.BOX).filter(ImageFilter.GaussianBlur(1)); sw = Image.fromarray(np.uint8(w[..., 0] * 255)).resize((64, 64), Image.BOX).filter(ImageFilter.GaussianBlur(1))
    base = np.asarray(small.resize(img.size, Image.BICUBIC)).astype(np.float32) / np.maximum(np.asarray(sw.resize(img.size, Image.BICUBIC)).astype(np.float32)[..., None] / 255, .02)
    a[..., :3] = np.where(w > .75, a[..., :3], a[..., :3] * w + np.clip(base, 0, 255) * (1 - w)); a[..., 3] = np.maximum(a[..., 3], 3)
    return Image.fromarray(np.uint8(np.clip(a, 0, 255)))
def bumps(img, strength):
    """A normal map from the light and dark of a photographed skin: what is large is left out."""
    g = np.asarray(img.convert('L')).astype(np.float32); g = g - np.asarray(Image.fromarray(np.uint8(g)).filter(ImageFilter.GaussianBlur(6))).astype(np.float32)
    x, y = np.gradient(g, axis=1) * strength, np.gradient(g, axis=0) * strength; l = np.sqrt(x * x + y * y + 1)
    return Image.fromarray(np.uint8(np.stack([-x / l * .5 + .5, y / l * .5 + .5, 1 / l * .5 + .5], -1) * 255))

parts, joints = [], {}
for b in rig.data.bones: joints[b.name.replace('mixamorig:', '')] = [list(rig.matrix_world @ b.head_local), list(rig.matrix_world @ b.tail_local)]
names = [b.name for b in rig.data.bones]
posed = {} # where the parts are while standing, for the shade
def add(o, spot, faces=None, window=None):
    """window: the part of the texture (u0, v0, u1, v1) that is used."""
    dg = bpy.context.evaluated_depsgraph_get()
    e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e); me.calc_loop_triangles()
    P = np.array([(o.matrix_world @ v.co)[:] for v in me.vertices]); group = {g.index: names.index(g.name) for g in o.vertex_groups if g.name in names}
    S = np.zeros((len(P), len(names)), np.float32)
    for v in me.vertices:
        for g in v.groups:
            if g.group in group: S[v.index, group[g.group]] += g.weight
    empty = S.sum(1) < 1e-4; S[empty, names.index('mixamorig:Head')] = 1; S /= S.sum(1, keepdims=True)
    posed[spot] = P
    if rig.data.pose_position == 'POSE':
        M = np.array([np.array(rig.matrix_world @ rig.pose.bones[n].matrix @ rig.data.bones[n].matrix_local.inverted() @ rig.matrix_world.inverted()) for n in names])
        inv = np.linalg.inv(np.einsum('vj,jab->vab', S, M)); P = np.einsum('vab,vb->va', inv[:, :3, :3], P) + inv[:, :3, 3]
    uv = me.uv_layers.active.data; T = np.array([t.vertices[:] for t in me.loop_triangles]); L = np.array([t.loops[:] for t in me.loop_triangles])
    U = np.array([d.uv[:] for d in uv])[L]
    if faces is not None: keep = faces(P, S, T, U); T, U = T[keep], U[keep]
    u0, v0, u1, v1 = window or (0, 0, 1, 1); x, y, w, h = SPOT[spot]; V = U.copy()
    if window is None: V = V - np.floor(np.minimum(V, .9999))
    V[..., 0] = (x + 1 + (V[..., 0] - u0) / (u1 - u0) * (w - 2)) / W; V[..., 1] = (y + 1 + (1 - (V[..., 1] - v0) / (v1 - v0)) * (h - 2)) / H
    parts.append((spot, P, S, T, V)); print(spot, len(P), 'vertices', len(T), 'triangles', 'window', [round(float(q), 3) for q in (u0, v0, u1, v1)])
    return (u0, v0, u1, v1)
def dye(img, spot):
    """Cloth in another colour: its light and dark stay."""
    if spot not in more: return img
    a = np.asarray(img.convert('RGB')).astype(np.float32); g = a @ np.array([.3, .59, .11], np.float32); mid = np.median(g[g > 20]); c = np.array([int(more[spot][i:i + 2], 16) for i in (1, 3, 5)], np.float32)
    return Image.fromarray(np.uint8(np.clip(c * np.clip(g / mid, 0, 1.9)[..., None], 0, 255)))
def cloth(o, spot):
    """The picture of a garment; what is not cloth in it (bright orange) takes the colour of the cloth, or it shines through at the hems."""
    c, n = images(o); p = picture(c, 'RGBA'); a = np.asarray(p).astype(np.float32).copy(); off = np.abs(a[..., :3] - (240, 102, 0)).max(2) < 60
    if off.mean() > .05: off = np.asarray(Image.fromarray(np.uint8(off * 255)).filter(ImageFilter.MaxFilter(5))) > 0; a[off] = 0; a[~off, 3] = 255; p = spread(Image.fromarray(np.uint8(a)), True)
    return dye(p.convert('RGB'), spot), n
def pale(img, share):
    a = np.asarray(img).astype(np.float32).copy(); g = a[..., :3].mean(2, keepdims=True); a[..., :3] = g + (a[..., :3] - g) * share; return Image.fromarray(np.uint8(a))
def paste(img, spot, window=(0, 0, 1, 1), on=None, box=Image.LANCZOS):
    x, y, w, h = SPOT[spot]; a, b = img.size; u0, v0, u1, v1 = window
    (on or colour).paste(img.crop((int(u0 * a), int((1 - v1) * b), int(u1 * a), int((1 - v0) * b))).resize((w, h), box), (x, y))

drapes = [o for o in O if o.name.endswith('-drape')]
for o in drapes:
    for m in list(o.modifiers): o.modifiers.remove(m)
    trousers = any(k in o.name for k in ('jean', 'pants', 'trouser')); spot = 'legs' if trousers else 'top'
    add(o, spot); c, n = cloth(o, spot); paste(c.convert('RGBA'), spot)
    if n: paste(picture(n, 'RGB'), spot, on=normal)
body = O['Human']
skin = [n.image for m in body.data.materials if m for n in nodes(m.node_tree) if n.type == 'TEX_IMAGE' and n.image and n.image.size[0] > 1000]
skin = next(i for i in skin if not any(k in i.name.lower() for k in ('nrm', 'spec'))); print('skin', skin.name)
skin = picture(skin, 'RGB'); rough = bumps(skin, .05)
if 'skin' in more: # its own spots and blushes, around another colour
    a = np.asarray(skin).astype(np.float32); u0, v0, u1, v1 = SKIN['face']; h, w = a.shape[:2]; f = a[int((1 - v0 - .6 * (v1 - v0)) * h):int((1 - v0 - .4 * (v1 - v0)) * h), int((u0 + .5 * (u1 - u0)) * w):int((u0 + .8 * (u1 - u0)) * w)].reshape(-1, 3); mid = np.median(f, 0); a = np.power(np.clip(a / mid, .01, 3), 1.15) * [int(more['skin'][i:i + 2], 16) for i in (1, 3, 5)]; skin = Image.fromarray(np.uint8(np.clip(a, 0, 255)))
for spot, w in SKIN.items():
    add(body, spot, lambda P, S, T, U: ((U.min(1) >= w[:2]) & (U.max(1) <= w[2:])).all(1), w); paste(skin.convert('RGBA'), spot, w); paste(rough, spot, w, normal)
for o in O:
    if o.type != 'MESH' or not o.name.startswith('Human.') or 'teeth' in o.name or 'tongue' in o.name or any(o.name == 'Human.' + d.name[:-6] for d in drapes): continue
    n = o.name.lower(); spot = 'eyes' if 'high-poly' in n else 'lashes' if 'lash' in n else 'brows' if 'brow' in n else 'shoes' if any(k in n for k in ('boot', 'shoe')) else 'hair'
    # The clear dome over the iris uses an empty corner of the picture: the shine is the shader's work.
    add(o, spot, (lambda P, S, T, U: ~((U[..., 0] > .8) & (U[..., 1] < .2)).all(1)) if spot == 'eyes' else None); c, nn = images(o); p = pale(Image.open(more['eyes']).convert('RGBA'), .5) if spot == 'eyes' and 'eyes' in more else cloth(o, spot)[0].convert('RGBA') if spot == 'shoes' else picture(c, 'RGBA')
    if spot == 'shoes' and 'plain' in more: # no coloured signs
        a = np.asarray(p.convert('RGB')).astype(np.float32); a[(a.max(2) - a.min(2)) > 40] = np.median(a[a.min(2) > 150], 0); p = Image.fromarray(np.uint8(a)).convert('RGBA')
    if spot in ('shoes', 'eyes'): p.putalpha(255)
    else: p = spread(p, True)
    if spot == 'brows': # hairs of brown, not paint; thin ones vanish in the smaller sizes of the picture
        a = p.getchannel('A').point(lambda v: min(225, int(v * 1.3))); p = Image.new('RGBA', p.size, (66, 46, 34, 255)); p.putalpha(a)
    if spot == 'eyes': p = p.point(lambda v: int(v * .84))
    if spot == 'hair' and 'hair' in more: a = p.getchannel('A'); p = dye(p, 'hair').convert('RGBA'); p.putalpha(a)
    paste(p, spot)
    if nn and spot in ('shoes', 'hair'): paste(picture(nn, 'RGB'), spot, on=normal)
    elif spot == 'hair': paste(bumps(p.convert('RGB'), .03), spot, on=normal)

# ---------- The shade between body, hair and clothes, while standing, goes into the picture: under the chin, the hair and the lids, in folds.
s = bpy.data.scenes.new('shade'); bpy.context.window.scene = s; s.render.engine = 'CYCLES'; s.cycles.samples = 48; s.world = bpy.data.worlds.new('shade'); s.world.light_settings.distance = .3
shade = bpy.data.images.new('shade', W // 2, H // 2, float_buffer=True); shade.generated_color = (1, 1, 1, 1)
flat = colour.transpose(Image.FLIP_TOP_BOTTOM); clear = bpy.data.images.new('clear', W, H, alpha=True); clear.pixels.foreach_set((np.asarray(flat).astype(np.float32) / 255).ravel())
all_ = []
for spot, _, _, T, V in parts:
    if spot == 'sockets': continue
    me = bpy.data.meshes.new(spot); me.from_pydata(posed[spot].tolist(), [], T.tolist()); me.uv_layers.new(name='a').data.foreach_set('uv', np.stack([V[..., 0], 1 - V[..., 1]], -1).astype(np.float32).ravel()); o = bpy.data.objects.new(spot, me); s.collection.objects.link(o); all_.append(o)
    m = bpy.data.materials.new(spot); m.use_nodes = True; t = m.node_tree; me.materials.append(m); im = t.nodes.new('ShaderNodeTexImage'); im.image = shade
    if spot in ('hair', 'lashes', 'brows'):
        c = t.nodes.new('ShaderNodeTexImage'); c.image = clear; t.links.new(c.outputs['Alpha'], t.nodes['Principled BSDF'].inputs['Alpha'])
    t.nodes.active = im
    for p in me.polygons: p.use_smooth = True
bpy.context.view_layer.update()
for o in all_: o.select_set(True)
bpy.context.view_layer.objects.active = all_[0]; bpy.ops.object.bake(type='AO', margin=8, use_clear=False)
a = np.empty(W * H, np.float32); shade.pixels.foreach_get(a); a = Image.fromarray(np.uint8(np.clip(a.reshape(H // 2, W // 2, 4)[::-1, :, 0], 0, 1) * 255)); a.save(out + '/shade.png')
a = np.asarray(a.filter(ImageFilter.GaussianBlur(1)).resize((W, H), Image.BICUBIC)).astype(np.float32)[..., None] / 255; k = np.ones((H, W, 3), np.float32)
for spot in SPOT: # light goes through skin: its shade is red and weak
    x, y, w, h = SPOT[spot]; k[y:y + h, x:x + w] = (.35, .55, .6) if spot in SKIN else (.5, .5, .5) if spot in ('hair', 'eyes') else 0 if spot in ('lashes', 'brows') else (.7, .7, .7)
c = np.asarray(colour).astype(np.float32).copy(); c[..., :3] *= 1 - k * (1 - a); colour = Image.fromarray(np.uint8(np.clip(c, 0, 255)), 'RGBA')
colour.save(out + '/colour.png'); normal.save(out + '/normal.png')
info = dict(joints=joints, bones=[n.replace('mixamorig:', '') for n in names], parts=[]); data = b''
for spot, P, S, T, V in parts:
    order = np.argsort(-S, 1)[:, :4]; w = np.take_along_axis(S, order, 1); w /= w.sum(1, keepdims=True)
    info['parts'].append(dict(spot=spot, vertices=len(P), triangles=len(T)))
    data += P.astype('<f4').tobytes() + order.astype('<u4').tobytes() + w.astype('<f4').tobytes() + T.astype('<u4').tobytes() + V.astype('<f4').tobytes()
json.dump(info, open(out + '/mesh.json', 'w')); open(out + '/mesh.bin', 'wb').write(data)
