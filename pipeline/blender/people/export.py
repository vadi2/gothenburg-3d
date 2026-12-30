# export.py <who> <out dir>: the person of cast.py as one mesh in the A-pose of MakeHuman, with one picture for everything.
#   mesh.json   joints (head of every bone) and the names of the parts;  mesh.bin   floats and indices, see the end
#   colour.png, normal.png   3072 x 2048: clothes, shoes and hands on the left, face top right, hair, lashes, brows and eyes bottom right
import bpy, bmesh, sys, os, json, gzip
from mathutils import Vector
import numpy as np
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
from PIL import Image, ImageDraw, ImageFilter
from cast import CAST
who, out = sys.argv[1:3]; more = CAST[who]['export']
os.makedirs(out, exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=f'blend/{who}-draped.blend')
O, rig = bpy.data.objects, bpy.data.objects['Human.rig']
W, H = 3072, 2048
SPOT = dict(top=(0, 0, 1280, 1280), legs=(1280, 0, 768, 1280), shoes=(0, 1280, 768, 768), rhand=(768, 1280, 640, 640), lhand=(1408, 1280, 640, 640), rarm=(768, 1920, 640, 128), larm=(1408, 1920, 640, 128),
            face=(2048, 0, 760, 1024), mouth=(2808, 0, 264, 200), sockets=(2808, 200, 264, 200), neck=(2808, 400, 264, 300), vest=(2808, 700, 264, 324),
            hair=(2048, 1024, 1024, 704), lashes=(2048, 1728, 320, 320), brows=(2368, 1728, 384, 320), eyes=(2752, 1728, 320, 320))
# Where the visible pieces of the body lie on a skin of MakeHuman: u0, v0, u1, v1.
SKIN = dict(face=(.638, .146, .997, .821), mouth=(.755, .009, .927, .139), sockets=(.009, .544, .154, .636), neck=(.255, .858, .503, .977),
            rhand=(.358, .009, .557, .2), lhand=(.567, .008, .766, .199), rarm=(.006, .757, .159, .88), larm=(.602, .757, .755, .88))
if CAST[who].get('short'): SKIN.update(rarm=(.006, .72, .175, .905), larm=(.586, .72, .755, .905)) # up into the sleeve
colour, normal = Image.new('RGBA', (W, H), (90, 80, 75, 255)), Image.new('RGB', (W, H), (128, 128, 255))

rgb = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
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
# ---------- What a face can do, from the face units of MakeHuman: how far every point of the body goes when the lids shut, the corners of the mouth rise, the mouth opens.
UNITS = os.path.expanduser('~/.config/blender/5.3/extensions/user_default/mpfb/data/targets/expression/units/caucasian/')
def unit(*files):
    a = np.zeros((len(O['Human'].data.vertices), 3))
    for f in files:
        for l in gzip.open(UNITS + f + '.target.gz', 'rt'):
            if l.strip() and l[0] != '#': i, x, y, z = l.split()[:4]; a[int(i)] += (float(x) * .1, -float(z) * .1, float(y) * .1)
    return a
SHUT, SMILE, OPEN = unit('eye-left-closure', 'eye-right-closure'), unit('mouth-corner-puller'), unit('mouth-open') * .5
def corners(): # of the whole body in the A-pose, helpers too, before anything is hidden
    o = O['Human']; shown = [(m, m.show_viewport) for m in o.modifiers]
    for m, _ in shown: m.show_viewport = False
    bpy.context.view_layer.update(); me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); P = np.array([(o.matrix_world @ v.co)[:] for v in me.vertices])
    for m, on in shown: m.show_viewport = on
    bpy.context.view_layer.update(); return P
REST = corners()
def tree(ids):
    t = KDTree(len(ids))
    for i in ids: t.insert(REST[i], int(i))
    t.balance(); return t
lash = [g.index for g in O['Human'].vertex_groups if 'eyelashes' in g.name]
NEAR = dict(lashes=tree([v.index for v in O['Human'].data.vertices if any(g.group in lash for g in v.groups)]), face=tree(range(13380)))
def features(spot, P):
    """Per point: x, y, z and what they are (1: way of a lid that shuts, 2: way to a smile, 3: from the middle of the eye), then the way when the mouth opens."""
    F = np.zeros((len(P), 8), np.float32)
    if spot == 'eyes':
        for side in (P[:, 0] > 0, P[:, 0] <= 0): F[side, :3] = P[side] - (P[side].min(0) + P[side].max(0)) / 2 * (1, 0, 1) - (0, P[side][:, 1].min() + np.ptp(P[side][:, 0]) / 2, 0); F[side, 3] = 3
    elif spot in ('face', 'mouth', 'neck', 'lashes'):
        near, count = (NEAR['lashes'], 3) if spot == 'lashes' else (NEAR['face'], 1)
        for i, p in enumerate(P):
            _, k, d = zip(*near.find_n(p, count)); k = list(k); w = 1 / (np.array(d) + 1e-5); w /= w.sum()
            shut = w @ SHUT[k]; way, kind = (shut, 1) if np.abs(shut).max() > 2e-4 else (w @ SMILE[k], 2)
            F[i, :3], F[i, 3], F[i, 4:7] = way, kind, w @ OPEN[k]
    return F

posed = {} # where the parts are while standing, for the shade
# ---------- A bob of MakeHuman stands off the head like a helmet, and its picture is one sheet with a band of light painted across it.
def locks(u, v):
    """How high a lock stands (-1 to 1) at a place in the picture of a bob, which runs from the roots (v 0) to the ends (1): locks of about 3 and 1 cm that wander a little and part towards the ends."""
    rng = np.random.default_rng(9); high = 0
    for wide, much in ((26, .6), (70, .4)):
        n = rng.random((7, wide + 1)); x = np.clip(u, 0, .9999) * wide; y = np.clip(v, 0, .9999) * 5; i, j = x.astype(int), y.astype(int); f, g = x - i, y - j; f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g)
        high = high + much * ((n[j, i] * (1 - f) + n[j, i + 1] * f) * (1 - g) + (n[j + 1, i] * (1 - f) + n[j + 1, i + 1] * f) * g)
    return (high - .5) * 2.6 * (.45 + .55 * np.clip(v * 1.6, 0, 1))
def fit(P, uv, E):
    """The bob closer to the head, and in locks."""
    skull = BVHTree.FromPolygons(np.concatenate([posed['face'], posed['neck']]).tolist(), [t for k, n in (('face', 0), ('neck', len(posed['face']))) for p in parts if p[0] == k for t in (p[3] + n).tolist()])
    count = np.maximum(np.bincount(E.ravel(), minlength=len(P)), 1)[:, None]
    def even(a, rounds): # each point goes towards the middle of its neighbours
        for _ in range(rounds):
            near = np.zeros_like(a)
            for i, j in (E.T, E.T[::-1]): np.add.at(near, i, a[j])
            a = a + (near / count - a) * .5
        return a
    at = [skull.find_nearest(Vector(p)) for p in P]; on = np.array([a[0][:] for a in at]); d = np.array([a[3] for a in at])
    out_ = (P - on) / np.maximum(d, 1e-6)[:, None]; near = np.minimum(d, .008 + np.maximum(d - .008, 0) * more['bob']); print('bob', 'off the head (mm)', np.percentile(d * 1000, (5, 50, 95)).round(1), 'now', np.percentile(near * 1000, (5, 50, 95)).round(1))
    way = even(out_ * (near - d)[:, None], 12); inner = (count[:, 0] > 3)[:, None] # smooth, or the hairs bend where the way changes; the ends stay as they are
    Q = P + way; Q = np.where(inner, even(Q, 6), Q) + out_ * (locks(*uv.T) * np.clip(near / .012, 0, 1) * .003)[:, None]
    z = posed['face'][next(p[3] for p in parts if p[0] == 'face')][..., 2]; crown = z.min() + .72 * np.ptp(z); print('crown', z.min().round(3), crown.round(3), z.max().round(3))
    for i, q in enumerate(Q): # the head nowhere shows through the crown; the hair goes over the ears as it was
        p, n, _, _ = skull.find_nearest(Vector(q)); short = np.clip(d[i], .003, .006) - (Vector(q) - p).dot(n)
        if short > 0 and q[2] > crown: Q[i] += np.array(n) * short
    return Q
def crop(P, most):
    """Short hair lies on the head: what stands off it, like the peak of a cap over the forehead, is drawn in to less than `most` metres. Its layers keep their order."""
    head = BVHTree.FromPolygons(posed['face'].tolist(), next(p[3] for p in parts if p[0] == 'face').tolist()); Q = P.copy(); most_ = 0
    for i, p in enumerate(P):
        q, n, _, d = head.find_nearest(Vector(p)); way = Vector(p) - q
        if way.dot(n) > 1e-4: Q[i] = np.array(q) + np.array(way) * (most * (1 - np.exp(-d / most)) / d); most_ = max(most_, d)
    print('crop', 'stood off', round(most_, 4), 'moved', np.abs(Q - P).max().round(4)); return Q
def beneath(P, T, room=.008):
    """Shoes under trousers: what lies higher than the hem stays well behind the cloth, or tongue and laces come through it; then the faces that reach from there to below the hem, too."""
    legs = BVHTree.FromPolygons(posed['legs'].tolist(), next(p[3] for p in parts if p[0] == 'legs').tolist()); Q = P.copy(); left = P[:, 0] < 0
    mids = np.array([P[on & (P[:, 2] > P[on, 2].max() - .02), :2].mean(0) for on in (~left, left)])[left.astype(int)] # the ankle on either side
    def over(p, mid):
        """How far p is from the ankle, and how far the cloth is there: None below the hem."""
        way = p[:2] - mid; far = np.linalg.norm(way); return far, legs.ray_cast(Vector((*mid, p[2])), Vector((*(way / far), 0)), .2)[3] if far > .005 else None
    at = [over(p, m) for p, m in zip(P, mids)]; covered = np.array([d is not None for _, d in at])
    for i in np.flatnonzero(covered): far, d = at[i]; Q[i, :2] = mids[i] + (P[i, :2] - mids[i]) * min(1, max(d - room, .005) / far)
    edge = T[covered[T].any(1) & ~covered[T].all(1)]; bary = np.array([(a, b, 6 - a - b) for a in range(7) for b in range(7 - a)]) / 6
    for turn in range(12):
        push = np.zeros(len(P))
        for t in edge:
            for k in bary:
                far, d = over(k @ Q[t], mids[t[0]])
                if d is not None and far > d - .002: push[t] = np.maximum(push[t], (far - d + .002) * k / (k @ k))
        if push.max() < 5e-4: break
        way = Q[:, :2] - mids; far = np.maximum(np.linalg.norm(way, axis=1), 1e-6); Q[:, :2] = mids + way * (np.maximum(far - push, np.minimum(far, .005)) / far)[:, None]
    print('shoes under the cloth', covered.sum(), 'came through', sum(d is not None and far > d for far, d in at), 'moved', int((np.abs(Q - P).max(1) > 1e-6).sum()), 'most', np.abs(Q - P).max().round(3), 'turns', turn, 'left', push.max().round(4)); return Q
def add(o, spot, faces=None, window=None):
    """window: the part of the texture (u0, v0, u1, v1) that is used."""
    if spot == 'hair' and 'bob' in more: o.modifiers.new('finer', 'SUBSURF').levels = 1 # round, not cornered, and fine enough for locks
    if spot == 'shoes' and len(o.data.vertices) < 2000: o.modifiers.new('finer', 'SUBSURF').levels = 1 # of few faces: a toe with corners
    dg = bpy.context.evaluated_depsgraph_get()
    e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e); me.calc_loop_triangles()
    P = np.array([(o.matrix_world @ v.co)[:] for v in me.vertices]); group = {g.index: names.index(g.name) for g in o.vertex_groups if g.name in names}
    S = np.zeros((len(P), len(names)), np.float32)
    for v in me.vertices:
        for g in v.groups:
            if g.group in group: S[v.index, group[g.group]] += g.weight
    empty = S.sum(1) < 1e-4; S[empty, names.index('mixamorig:Head')] = 1; S /= S.sum(1, keepdims=True)
    if spot in ('legs', 'top'): # a point that goes with other bones than all around it would stick out as a spike when they sit down
        near = np.zeros_like(S); count = np.zeros(len(P)); E = np.array([e.vertices[:] for e in me.edges])
        for a, b in (E.T, E.T[::-1]): np.add.at(near, a, S[b]); np.add.at(count, a, 1)
        near /= np.maximum(count, 1)[:, None]; odd = np.abs(S - near).sum(1) > .6; S[odd] = near[odd]; print(spot, 'odd weights', odd.sum())
    if spot == 'top' and 'swing' in more: # a loose hem goes along with both legs: bound to the thigh under it alone, it tears up in the middle at every step. Sitting stays as it was, both thighs rise then
        l, r = (names.index('mixamorig:' + k + 'UpLeg') for k in ('Left', 'Right')); both = S[:, l] + S[:, r]; own = (S[:, l] - S[:, r]) * more['swing']; S[:, l] = (both + own) / 2; S[:, r] = (both - own) / 2
    if spot == 'top' and not tucked: # the hem goes with the legs as one piece: its middle bound to the hips and the cloth beside it to a thigh, it breaks into steps while walking
        E = np.array([e.vertices[:] for e in me.edges]); count = np.maximum(np.bincount(E.ravel(), minlength=len(P)), 1)[:, None]; body_ = [i for i, n in enumerate(names) if any(k in n for k in ('Hips', 'Spine', 'UpLeg'))]
        much = np.clip((level(o)[1] + .2 - P[:, 2]) / .15, 0, 1) * (S[:, body_].sum(1) > .9)
        for _ in range(40):
            near = np.zeros_like(S)
            for a, b in (E.T, E.T[::-1]): np.add.at(near, a, S[b])
            S += (near / count - S) * (much * .5)[:, None]
        S /= S.sum(1, keepdims=True)
    if spot == 'top' and not CAST[who].get('short'): # a sleeve bends over 16 cm: from bone to bone within three, thick cloth folds over itself at the elbow and a dark line runs round it
        for side in ('Left', 'Right'):
            up, fore, hand = (np.array(rig.pose.bones['mixamorig:' + side + n].head) for n in ('Arm', 'ForeArm', 'Hand')); way = (fore - up) / np.linalg.norm(fore - up) + (hand - fore) / np.linalg.norm(hand - fore)
            a, b = (names.index('mixamorig:' + side + n) for n in ('Arm', 'ForeArm')); both = S[:, a] + S[:, b]; q = np.clip((P - fore) @ way / np.linalg.norm(way) / .16 + .5, 0, 1); q = q * q * (3 - 2 * q); on = both > .5
            S[on, b] = both[on] * q[on]; S[on, a] = both[on] * (1 - q[on])
    if spot == 'hair' and 'crop' in more: P = crop(P, more['crop'])
    if spot == 'hair' and 'bob' in more:
        l = np.array([l.vertex_index for l in me.loops]); q = np.array([d.uv[:] for d in me.uv_layers.active.data]); at = np.zeros((len(P), 2)); at[l] = q % 1; P = fit(P, np.stack([at[:, 0], 1 - at[:, 1]], 1), np.array([e.vertices[:] for e in me.edges]))
    if spot == 'shoes': P = beneath(P, np.array([t.vertices[:] for t in me.loop_triangles]))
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
    parts.append((spot, P, S, T, V, features(spot, P))); print(spot, len(P), 'vertices', len(T), 'triangles', 'window', [round(float(q), 3) for q in (u0, v0, u1, v1)])
    return (u0, v0, u1, v1)
def dye(img, spot):
    """Cloth in another colour: its light and dark stay. What is nearly black gets a middle tone first."""
    if spot not in more: return img
    a = np.asarray(img.convert('RGB')).astype(np.float32); g = a @ np.array([.3, .59, .11], np.float32); dark = (g > 20).mean() < .5; mid = np.median(g if dark else g[g > 20])
    if dark: g, mid = 90 + (g - mid) * 1.5, 90
    c = np.array(rgb(more[spot]), np.float32)
    return Image.fromarray(np.uint8(np.clip(c * (np.clip(g / mid, 0, 1.9) ** (1 - more.get('even', {}).get(spot, 0)))[..., None], 0, 255)))
def calmer(img, steep=.22, fine=5):
    """The relief that came with trousers: folds steeper than cloth has them shade black, as if stained. Broad ones get at most about `steep`, seams and weave stay."""
    n = np.asarray(img.convert('RGB')).astype(np.float32) / 127.5 - 1; q = n[..., :2]
    def blur(a, axis):
        k = np.exp(-(np.arange(-3 * fine, 3 * fine + 1) / fine) ** 2 / 2); k /= k.sum(); return np.apply_along_axis(lambda l: np.convolve(np.pad(l, 3 * fine, 'edge'), k, 'valid'), axis, a)
    broad = blur(blur(q, 0), 1); tilt = np.linalg.norm(broad, axis=-1, keepdims=True); q = q - broad + broad / np.sqrt(1 + (tilt / steep) ** 2)
    q /= np.maximum(1, np.linalg.norm(q, axis=-1, keepdims=True) / .95); n = np.concatenate([q, np.sqrt(1 - (q ** 2).sum(-1, keepdims=True))], -1)
    return Image.fromarray(np.uint8(np.clip(n * .5 + .5, 0, 1) * 255))
def mend(img, spot):
    """Signs of a maker on trousers go under a piece of plain cloth from elsewhere in the picture: where (u0, v0 from the top, u1, v1), from where (u0, v0)."""
    if spot != 'legs': return img
    w, h = img.size
    for u0, v0, u1, v1, x, y in more.get('mend', []):
        size = int((u1 - u0) * w), int((v1 - v0) * h); on = Image.new('L', size); e = w // 300; on.paste(255, (e, e, size[0] - e, size[1] - e))
        img.paste(img.crop((int(x * w), int(y * h), int(x * w) + size[0], int(y * h) + size[1])), (int(u0 * w), int(v0 * h)), on.filter(ImageFilter.GaussianBlur(e / 2)))
    return img
def cloth(o, spot):
    """The picture of a garment; what is not cloth in it (bright orange) takes the colour of the cloth, or it shines through at the hems."""
    c, n = images(o); p = mend(picture(c, 'RGBA'), spot); a = np.asarray(p).astype(np.float32).copy(); off = np.abs(a[..., :3] - (240, 102, 0)).max(2) < 60
    if off.mean() > .05: off = np.asarray(Image.fromarray(np.uint8(off * 255)).filter(ImageFilter.MaxFilter(5))) > 0; a[off] = 0; a[~off, 3] = 255; p = spread(Image.fromarray(np.uint8(a)), True)
    p = dye(p.convert('RGB'), spot)
    if spot == 'top' and 'knobs' in more: a = np.asarray(p).copy(); a[a.max(2) < 14] = rgb(more['knobs']); p = Image.fromarray(a) # black squares of buttons
    if spot == 'top' and 'dots' in more: # white buttons, and their thread as black and white noise, glitter like metal
        a = np.asarray(p).copy(); a[a.min(2) > 225] = rgb(more['dots']); p = Image.fromarray(a); w, h = p.size; f = np.float32
        q = np.asarray(p.resize((w // 8, h // 8), Image.BOX).resize((w, h), Image.BICUBIC)).astype(f); rough = np.asarray(Image.fromarray(np.uint8(np.clip(np.abs(a.astype(f) - q).max(2), 0, 255))).resize((w // 16, h // 16), Image.BOX).resize((w, h), Image.BICUBIC)) > 25
        a[rough] = np.median(a[~rough], 0) * .85; p = Image.fromarray(a); print('thread', round(float(rough.mean()), 4))
    return p, n
def comb(img):
    """The picture of a bob without the band of light that is painted across it (the game puts light there), with the light and dark of its locks and of single hairs."""
    a = np.asarray(img).astype(np.float32).copy(); h, w = a.shape[:2]; on = a[..., 3] > 127; g = a[..., :3].mean(2); rows = np.array([np.median(r[o]) if o.sum() > 9 else np.nan for r, o in zip(g, on)]); ok = ~np.isnan(rows); rows = np.interp(np.arange(h), np.flatnonzero(ok), rows[ok])
    k = h // 20 * 2 + 1; rows = np.convolve(np.pad(rows, k // 2, 'edge'), np.ones(k) / k, 'valid'); v, u = np.mgrid[:h, :w]; v, u = v / h, u / w; rng = np.random.default_rng(11); deep = 2.5 if np.median(g[on]) < 60 else 1 # black hair shows its locks by their shine alone
    hairs = sum(np.asarray(Image.fromarray(np.uint8(rng.random((5, w // n)) * 255)).resize((w, h), Image.BICUBIC)).astype(np.float32) / 255 - .5 for n in (2, 5))
    light = np.median(g[on]) / rows[:, None] * (1 + deep * .14 * locks(u, v)) * (1 + deep * .3 * hairs) * (.85 + .15 * np.clip(v * 1.5, 0, 1)); a[..., :3] *= light[..., None]; a[..., :3] *= np.minimum(1, 235 / np.maximum(a[..., :3].max(2, keepdims=True), 1)); return Image.fromarray(np.uint8(a))
def level_out(img):
    """Short hair without the large light and dark places that are painted into its picture: they look like stains. Its locks stay; what is pure black gets a dark tone of the hair."""
    a = np.asarray(img).astype(np.float32).copy(); g = a[..., :3].mean(2); wide = np.asarray(Image.fromarray(np.uint8(g)).filter(ImageFilter.GaussianBlur(img.width / 45))).astype(np.float32)
    a[..., :3] = np.clip(a[..., :3] * np.clip((np.median(g[a[..., 3] > 127]) / np.maximum(wide, 6)) ** .8, .5, 4)[..., None], 0, 235)
    tint = np.median(a[a[..., 3] > 127][:, :3], 0); a[..., :3] += tint * np.maximum(.5 - a[..., :3].mean(2) / tint.mean(), 0)[..., None] * .8; return Image.fromarray(np.uint8(a))
def curls(img):
    """Tight curls: small bright rings on dark, whatever the picture was."""
    rng = np.random.default_rng(2); w, h = img.size; c = np.array(rgb(more['hair']), np.float32)
    n = sum(np.asarray(Image.fromarray(np.uint8(rng.random((h // k, w // k)) * 255)).resize((w, h), Image.BICUBIC)).astype(np.float32) * s for k, s in ((w // 400, .7), (w // 200, .3))) / 255
    return Image.fromarray(np.uint8(np.clip(c * (.7 + .7 * np.exp(-((n - .5) / .07) ** 2))[..., None], 0, 255))).convert('RGBA')
def pale(img, share):
    a = np.asarray(img).astype(np.float32).copy(); g = a[..., :3].mean(2, keepdims=True); a[..., :3] = g + (a[..., :3] - g) * share; return Image.fromarray(np.uint8(a))
def paste(img, spot, window=(0, 0, 1, 1), on=None, box=Image.LANCZOS):
    x, y, w, h = SPOT[spot]; a, b = img.size; u0, v0, u1, v1 = window
    (on or colour).paste(img.crop((int(u0 * a), int((1 - v1) * b), int(u1 * a), int((1 - v0) * b))).resize((w, h), box), (x, y))

def texels(spot, T, V):
    """For every triangle: its corners, which part of the picture of this spot it covers, where in there, and how much the second and third corner count at each point."""
    x, y, w, h = SPOT[spot]
    for t, v in zip(T, V):
        a, b, c = v * (W, H) - (x, y); x0, y0 = np.maximum(np.floor(np.min((a, b, c), 0)) - 2, 0).astype(int); x1, y1 = np.minimum(np.ceil(np.max((a, b, c), 0)) + 3, (w, h)).astype(int); area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(area) < 1e-6 or x1 <= x0 or y1 <= y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); m = ((X - a[0]) * (c[1] - a[1]) - (Y - a[1]) * (c[0] - a[0])) / area; n = ((b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0])) / area
        on = (m > -.1) & (n > -.1) & (m + n < 1.1); yield t, (slice(y0, y1), slice(x0, x1)), on, m, n

def folds(deep, spot='top'):
    """Plain cloth is smooth as a balloon where it fell without folds. They go into the normal map and a little into the colour, where cloth has them: on a top
    slanting down from the armpits, across at the waist, round the elbow and above the cuff; on trousers from the crotch outwards, round the knee and above the shoe. deep: 1 is about 4 mm."""
    x, y, w, h = SPOT[spot]; _, _, S, T, V, _ = parts[-1]; P = posed[spot]; at = np.zeros((h, w, 3), np.float32); arm = np.zeros((h, w), np.float32); used = np.zeros((h, w), bool)
    sleeve = S[:, [i for i, n in enumerate(names) if 'Arm' in n or 'Hand' in n]].sum(1)
    for t, part, on, m, n in texels(spot, T, V):
        k = np.stack([1 - m - n, m, n], -1)[on]; at[part][on] = k @ P[t]; arm[part][on] = k @ sleeve[t]; used[part][on] = True
    rng = np.random.default_rng(len(P)); grid = rng.random((32, 32, 32), np.float32)
    def noise(q):
        i = np.floor(q).astype(int); f = q - i; f = f * f * (3 - 2 * f); out = 0
        for a in range(8): d = np.array([a & 1, a >> 1 & 1, a >> 2]); out = out + np.prod(np.where(d, f, 1 - f), -1) * grid[tuple(np.moveaxis((i + d) % 32, -1, 0))]
        return out
    fold = lambda q: np.clip((noise(q) - .42) / .45, 0, 1.2) ** 1.4 # long folds that begin and end, flatter cloth between them; lines of equal noise would close into rings
    bump = lambda v, mid, wide: np.exp(-((v - mid) / wide) ** 2)
    bone = lambda n: np.array(rig.pose.bones['mixamorig:' + n].head); X, Y, Z = np.moveaxis(at, -1, 0); warp = noise(at / .11) * .03
    if spot == 'top':
        low = P[sleeve < .2][:, 2].min(); pit, waist = bone('LeftArm')[2] - .1, max(low + .07, bone('Spine')[2] + .02)
        slant = np.clip((Z - waist) / (pit - waist), 0, 1); across = Z - .8 * slant * np.sqrt(X * X + .003) # the lines run along equal `across`
        trunk = fold(np.stack([X / .16, Y / .16, (across + warp) / .03], -1)) * .7 + fold(np.stack([X / .1, Y / .1, (across - warp) / .018 + 9], -1)) * .4
        strong = .3 + .9 * bump(Z, waist, .075) + .9 * bump(Z, pit - .03, .09) * np.clip((np.abs(X) - .05) / .08, 0, 1)
        tall = trunk * np.clip(strong, 0, 1.2) * np.clip((Z - low) / .03, 0, 1) # the hem itself hangs straight
        for side, sign in (('Left', 1), ('Right', -1)):
            a, b, c = (bone(side + n) for n in ('Arm', 'ForeArm', 'Hand')); up, down = np.linalg.norm(b - a), np.linalg.norm(c - b); along = np.where(np.linalg.norm(at - a, axis=-1) < np.linalg.norm(at - c, axis=-1), (at - a) @ (b - a) / up, up + (at - b) @ (c - b) / down)
            ring = fold(np.stack([X / .08, Y / .08, (along + warp + .25 * sign * (X - a[0])) / .026], -1)); on = np.clip((X * sign - .05) / .03, 0, 1) * np.clip((arm - .3) / .5, 0, 1)
            tall = tall * (1 - on) + on * ring * np.clip(.4 + bump(along, up, .07) + .8 * bump(along, up + down - .07, .06) + .5 * bump(along, .1, .05), 0, 1.3)
    else:
        hip, knee, shoe = (bone('Left' + n)[2] for n in ('UpLeg', 'Leg', 'Foot')); fork = hip - .07; out = np.abs(X); top = np.clip((Z - fork + .12) / .14, 0, 1)
        across = Z - top * .7 * out + (1 - top) * .35 * (out - abs(bone('LeftLeg')[0])) * np.sin(Z * 23) # up and outwards from the crotch, then this way and that round the leg
        ring = fold(np.stack([X / .13, Y / .13, (across + warp) / .034], -1)) * .8 + fold(np.stack([X / .08, Y / .08, (across - warp) / .02 + 9], -1)) * .4
        tall = ring * np.clip(.22 + .9 * bump(Z, fork, .06) + .9 * bump(Z, knee, .08) + bump(Z, shoe + .07, .06), 0, 1.3) * np.clip((P[:, 2].max() - .04 - Z) / .04, 0, 1)
    tall *= .009 * deep; n = np.asarray(normal.crop((x, y, x + w, y + h))).astype(np.float32) / 127.5 - 1; tilt = []
    for axis in (1, 0): # metres of height per metre of cloth; not across the gap between two pieces
        step = np.linalg.norm(np.roll(at, -1, axis) - np.roll(at, 1, axis), axis=-1); fine = used & np.roll(used, 1, axis) & np.roll(used, -1, axis) & (step > 1e-5) & (step < .01)
        tilt.append(np.where(fine, (np.roll(tall, -1, axis) - np.roll(tall, 1, axis)) / np.maximum(step, 1e-5), 0).clip(-.9, .9))
    n[..., 0] -= tilt[0]; n[..., 1] += tilt[1]; n /= np.linalg.norm(n, axis=-1, keepdims=True); normal.paste(Image.fromarray(np.uint8(np.clip(n * .5 + .5, 0, 1) * 255)), (x, y))
    q = np.asarray(colour.crop((x, y, x + w, y + h))).astype(np.float32).copy(); q[..., :3] *= (1 + np.where(used, np.clip(tall / (.009 * max(deep, 1)), 0, 1) * .08, 0) + rng.normal(0, .018, (h, w)))[..., None]; colour.paste(Image.fromarray(np.uint8(np.clip(q, 0, 255))), (x, y))

def leather(nn):
    """Leather shoes whose picture is one plain colour: a sole along the lower edge, a dark line over it where it is sewn on, and seams from the normal map."""
    x, y, w, h = SPOT['shoes']; q = np.asarray(colour.crop((x, y, x + w, y + h)).convert('RGB')).astype(np.float32).copy(); _, _, _, T, V, _ = parts[-1]; P = posed['shoes']
    ground = KDTree(len(P))
    for i, p in enumerate(P): ground.insert((p[0], p[1], 0), i)
    ground.balance(); up = np.array([p[2] - min(P[i][2] for _, i, _ in ground.find_range((p[0], p[1], 0), .03)) for p in P]); high = np.full((h, w), 1., np.float32)
    for t, where, on, m, n in texels('shoes', T, V): # how high over the ground every point of the picture is
        part = high[where]; part[on] = np.minimum(part, up[t[0]] * (1 - m - n) + up[t[1]] * m + up[t[2]] * n)[on]
    if nn: q *= 1 - np.clip((np.abs(np.asarray(picture(nn, 'RGB').resize((w, h))).astype(np.float32)[..., :2] - 128).max(2) - 24) / 90, 0, .5)[..., None]
    line = np.clip(1 - np.abs(high - .017) / .002, 0, 1)[..., None]; low = np.clip((.017 - high) / .001, 0, 1)[..., None]
    q = (q * (1 - low) + np.array(rgb(more['sole']), np.float32) * low) * (1 - .65 * line); colour.paste(Image.fromarray(np.uint8(np.clip(q, 0, 255))).convert('RGBA'), (x, y))

def under(whole, S, T, U):
    """Which triangles of the trousers stay: not those covered by what hangs over them, which would shine through where it lies close."""
    P = posed['legs']; arm, K = next((p[2][:, [i for i, n in enumerate(names) if 'Arm' in n or 'Hand' in n]].sum(1), p[3]) for p in parts if p[0] == 'top') # a sleeve beside the thigh is no hem
    top = BVHTree.FromPolygons(posed['top'].tolist(), K[arm[K].max(1) < .5].tolist()); mid = P[:, :2].mean(0); hid = np.zeros(len(P), bool); back = np.zeros((len(P), 3))
    for i, p in enumerate(P):
        way = Vector((*(p[:2] - mid), 0)).normalized(); over = lambda up: top.ray_cast(Vector(p) - way * .035 + Vector((0, 0, up)), way, .1)[3]; hid[i] = all(over(up) is not None for up in (0, -.012, -.025))
        near, far = next(((1 - k / 16, d) for k in range(16) if (d := over(k * .01)) is not None), (0, 0)); back[i] = .025 * near * near * (3 - 2 * near) * min(1, (.1 - far) / .04) * np.array(way) # what stays lies well behind the hem, also while walking, and comes forward again within 16 cm below it
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); count = np.maximum(np.bincount(E.ravel(), minlength=len(P)), 1)[:, None]
    for _ in range(8): # no step between two points of which only one has cloth in front of it
        near = np.zeros_like(back)
        for a, b in (E.T, E.T[::-1]): np.add.at(near, a, back[b])
        back += (near / count - back) * .5
    posed['legs'] -= back; whole -= back
    return ~hid[T].all(1)
trousers = lambda o: any(k in o.name for k in ('jean', 'pants', 'trouser'))
def rounded(o, coarse=4000):
    """Trousers of few large faces crumple into spikes above the shoe and end in a jagged hem: evened out below the knee, and every face cut into four on a smooth curve."""
    if len(o.data.vertices) > coarse: return
    bm = bmesh.new(); bm.from_mesh(o.data); to = {}
    for v in bm.verts:
        much = min(1, max(0, (.42 - v.co.z) / .12)) * .5; by = [e.other_vert(v).co for e in v.link_edges if e.is_boundary or not v.is_boundary] # a hem follows only itself
        if much and by: to[v] = v.co.lerp(sum(by, Vector()) / len(by), much)
    for v, c in to.items(): v.co = c
    bm.to_mesh(o.data); bm.free(); o.modifiers.new('fine', 'SUBSURF').levels = 1
def level(o):
    """The open edge at the hem of a top, how low its cloth hangs (a hem turned in lies lower than its edge), and how much of every point is sleeve."""
    me = o.data; n = np.bincount([l.edge_index for l in me.loops], minlength=len(me.edges)); by = {}; rims = []
    for e in me.edges:
        if n[e.index] == 1:
            for a, b in (e.vertices, e.vertices[::-1]): by.setdefault(a, []).append(b)
    while by:
        rim = set(); todo = [next(iter(by))]
        while todo:
            v = todo.pop()
            if v in by: rim.add(v); todo += by.pop(v)
        rims.append(np.array([(o.matrix_world @ me.vertices[v].co)[:] for v in rim]))
    rim = max((r for r in rims if abs(r[:, 0].mean()) < .05), key=lambda r: np.ptp(r[:, 0]) - 3 * (r[:, 2].min() - .5)); arm = {g.index for g in o.vertex_groups if 'Arm' in g.name or 'Hand' in g.name}
    sleeve = np.array([sum(g.weight for g in v.groups if g.group in arm) for v in me.vertices]).clip(0, 1); return rim, min((o.matrix_world @ v.co).z for v, a in zip(me.vertices, sleeve) if a < .2), sleeve
def hung(o):
    """A hem in one gentle curve: a shirt ends in a sharp point where its fronts meet, and is drawn in on both sides of it."""
    rim, low, sleeve = level(o)
    if rim[:, 2].max() > low + .15 or rim[:, 2].min() > low + .02: return # open in front: its edge runs up to the neck; or turned in, and smooth where it is folded
    mid = rim[:, :2].mean(0); turn = lambda q: np.arctan2(q[:, 0] - mid[0], q[:, 1] - mid[1]); at = turn(rim); order = at.argsort(); at, rim = at[order], rim[order]
    even = np.linspace(-np.pi, np.pi, 180, endpoint=False); waves = lambda t, n: np.stack([np.ones_like(t)] + [f(k * t) for k in range(1, n + 1) for f in (np.sin, np.cos)], 1)
    P = np.array([(o.matrix_world @ v.co)[:] for v in o.data.vertices]); to = turn(P); far = np.hypot(*(P[:, :2] - mid).T); much = np.clip((low + .22 - P[:, 2]) / .15, 0, 1) * (1 - np.clip(sleeve * 3, 0, 1)); much = much * much * (3 - 2 * much); by = []
    for q, n in ((rim[:, 2], 2), (np.hypot(*(rim[:, :2] - mid).T), 4)):
        q = np.interp(even, at, q, period=2 * np.pi); by.append(np.interp(to, even, waves(even, n) @ np.linalg.lstsq(waves(even, n), q, rcond=None)[0] - q, period=2 * np.pi) * much)
    print('hem moved by', *(round(float(np.abs(q).max()), 3) for q in by)); P[:, 2] += by[0]; P[:, :2] += (P[:, :2] - mid) * (by[1] / np.maximum(far, .05))[:, None]; back = o.matrix_world.inverted()
    for v, p in zip(o.data.vertices, P): v.co = back @ Vector(p)
def calm(o, rounds=20):
    """Where the arm came down the cloth lies crumpled in the armpit and along the upper arm: smoothed there, out and in by turns, so that it keeps its width."""
    P = np.array([(o.matrix_world @ v.co)[:] for v in o.data.vertices]); E = np.array([e.vertices[:] for e in o.data.edges]); count = np.maximum(np.bincount(E.ravel(), minlength=len(P)), 1)[:, None]; much = np.zeros(len(P))
    for side in ('Left', 'Right'):
        a, b = (np.array(rig.pose.bones['mixamorig:' + side + n].head) for n in ('Arm', 'ForeArm')); along = np.clip((P - a) @ (b - a) / ((b - a) @ (b - a)), .15, 1.1); much = np.maximum(much, np.clip((.17 - np.linalg.norm(P - a - along[:, None] * (b - a), axis=1)) / .06, 0, 1))
    n = np.bincount([l.edge_index for l in o.data.loops], minlength=len(E)); much[np.unique(E[n == 1])] = 0
    for k in range(rounds * 2):
        near = np.zeros_like(P)
        for a, b in (E.T, E.T[::-1]): np.add.at(near, a, P[b])
        P += (near / count - P) * (much * (-.53 if k % 2 else .5))[:, None]
    back = o.matrix_world.inverted()
    for v, p in zip(o.data.vertices, P): v.co = back @ Vector(p)
def undressed():
    """The body as it stands, also what clothes hide."""
    o = O['Human']; shown = [m for m in o.modifiers if m.show_viewport and m.type == 'MASK']
    for m in shown: m.show_viewport = False
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    for m in shown: m.show_viewport = True
    return me
def hood(o, start=.075, by=.45, rise=.3):
    """A hood that stands out over the shoulders like wings is drawn in round the neck: what lies further out than `start` (m) keeps `by` of that, and goes up a little, as the shoulder does."""
    P = np.array([(o.matrix_world @ v.co)[:] for v in o.data.vertices]); E = np.array([e.vertices[:] for e in o.data.edges]); count = np.maximum(np.bincount(E.ravel(), minlength=len(P)), 1); neck = rig.pose.bones['mixamorig:Neck'].head
    soft = lambda t: (lambda t: t * t * (3 - 2 * t))(np.clip(t, 0, 1)); much = np.zeros(len(P)); me = undressed(); own = {g.index for g in O['Human'].vertex_groups if g.name == 'body'}; own = [bool(own & {g.group for g in v.groups}) for v in me.vertices]
    tree = BVHTree.FromPolygons([O['Human'].matrix_world @ v.co for v in me.vertices], [p.vertices[:] for p in me.polygons if all(own[i] for i in p.vertices)])
    def beside(q): # the mean of the neighbours
        near = np.zeros_like(q)
        for a, b in (E.T, E.T[::-1]): np.add.at(near, a, q[b])
        return (near.T / count).T
    for v, p in zip(o.data.vertices, P): # far from the body, or its inside turned to it: hood; the rest is the jacket under it
        if p[2] < neck.z - .2: continue
        q, n, _, d = tree.find_nearest(Vector(p)); much[v.index] = soft((d - (.03 if n.dot(v.normal) > 0 else .01)) / .014) if p[2] - q.z > -.01 or q.y > .03 else 0
    much *= soft((P[:, 2] - neck.z + .16) / .05)
    for _ in range(8): much = (much + beside(much)) / 2 # without a step where it is sewn on
    x = np.abs(P[:, 0]); far = np.maximum(x - start, 0) * (1 - by) * much; P[:, 2] += far * rise; P[:, 0] = np.sign(P[:, 0]) * (x - far)
    for k in range(24): P += (beside(P) - P) * (much * (-.53 if k % 2 else .5))[:, None] # its edge falls in one soft curve
    print('hood', int((much > .5).sum()), 'points'); back = o.matrix_world.inverted()
    for v, p in zip(o.data.vertices, P): v.co = back @ Vector(p)
drapes = sorted((o for o in O if o.name.endswith('-drape')), key=trousers) # the top first
tucked = any(c and c.get('hem') == 1 for c in CAST[who]['drape'].values())
for o in drapes:
    for m in list(o.modifiers): o.modifiers.remove(m)
    spot = 'legs' if trousers(o) else 'top'
    if spot == 'legs': rounded(o)
    else:
        if not CAST[who].get('short'): calm(o)
        if not tucked: hung(o)
        if 'hood' in more: hood(o)
    add(o, spot, under if spot == 'legs' and not tucked else None); c, n = cloth(o, spot); paste(c.convert('RGBA'), spot)
    if n: n = mend(picture(n, 'RGB'), spot); paste(calmer(n) if spot == 'legs' else n, spot, on=normal)
    if spot == 'top' and 'folds' in more: folds(more['folds'])
    if spot == 'legs' and 'creases' in more: folds(more['creases'], spot)
body = O['Human']
def vest():
    """A T-shirt under an open collar, or the skin there: the chest of the body itself, a little larger, cut off straight round the neck."""
    me = undressed()
    groups = [g.name for g in body.vertex_groups]; far = {i for i, n in enumerate(groups) if any(k in n for k in ('Arm', 'Hand', 'Head', 'Leg'))}
    neck = rig.pose.bones['mixamorig:Neck'].head; bm = bmesh.new(); bm.from_mesh(me); own = bm.verts.layers.deform.active
    skin_ = {g.index for g in body.vertex_groups if g.name == 'body'}
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if (skin_ and not skin_ & set(v[own].keys())) or v.co.z < neck.z - more.get('bib', .3) or sum(w for g, w in v[own].items() if g in far and groups[g].startswith('mixamorig')) > .75], context='VERTS')
    K = next(p[3] for p in parts if p[0] == 'top'); top = BVHTree.FromPolygons(posed['top'].tolist(), K.tolist()); bm.normal_update()
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not bare and abs(v.co.x) > .13 or ((v.co - neck).length > (.105 if 'hood' in more else .08) if v.co.y > neck.y else abs(v.co.x) > .13) and top.ray_cast(v.co - v.normal * .02, v.normal, .1)[0]], context='VERTS') # covered: an arm that swings would push it out at the shoulder
    bm.normal_update()
    for v in bm.verts: # away from the collar it sinks into the body, or it shows through what is worn over it
        deep = max(0, min(1, ((v.co - neck).length - .08) / .05)) * max(0, min(1, (abs(v.co.x) - .04) / .03) if v.co.y < neck.y else 1); v.co += v.normal * (.0006 - .0126 * deep if bare else .004 - .016 * deep)
    rim, up = neck + Vector((0, -.05, .016 if bare else -.004)), Vector((0, -.42, .91)).normalized(); bmesh.ops.bisect_plane(bm, geom=[*bm.verts, *bm.edges, *bm.faces], plane_co=rim, plane_no=up, clear_outer=True)
    bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('vest', me); o.matrix_world = body.matrix_world; bpy.context.scene.collection.objects.link(o)
    for g in groups:
        if g not in o.vertex_groups: o.vertex_groups.new(name=g)
    uv = np.array([d.uv[:] for d in me.uv_layers.active.data]); add(o, 'vest', None, window := (*(uv.min(0) - .002), *(uv.max(0) + .002)))
    if bare: # the skin of the chest itself, so that it goes on from the neck
        paste(skin.convert('RGBA'), 'vest', window); paste(rough, 'vest', window, normal)
    else:
        x, y, w, h = SPOT['vest']; far = np.ones((h, w), np.float32); down = (np.array(rim) - posed['vest']) @ np.array(up)
        for t, where, on, m, n in texels('vest', *parts[-1][3:5]): far[where][on] = (down[t[0]] * (1 - m - n) + down[t[1]] * m + down[t[2]] * n)[on]
        shade = 1 - .25 * np.clip(1 - np.abs(far - .017) / .0025, 0, 1) - .06 * (far < .017) # a band along the neck, and the seam under it
        colour.paste(Image.fromarray(np.uint8(shade[..., None] * rgb(more['vest']))).convert('RGBA'), (x, y))
bare = 'bare' in more
skin = [n.image for m in body.data.materials if m for n in nodes(m.node_tree) if n.type == 'TEX_IMAGE' and n.image and n.image.size[0] > 1000]
skin = next(i for i in skin if not any(k in i.name.lower() for k in ('nrm', 'spec'))); print('skin', skin.name)
skin = picture(skin, 'RGB'); rough = bumps(skin, .05)
if 'skin' in more: # its own spots and blushes, around another colour
    a = np.asarray(skin).astype(np.float32); u0, v0, u1, v1 = SKIN['face']; h, w = a.shape[:2]; f = a[int((1 - v0 - .6 * (v1 - v0)) * h):int((1 - v0 - .4 * (v1 - v0)) * h), int((u0 + .5 * (u1 - u0)) * w):int((u0 + .8 * (u1 - u0)) * w)].reshape(-1, 3); mid = np.median(f, 0); a = np.power(np.clip(a / mid, .01, 3), 1.15) * rgb(more['skin']); skin = Image.fromarray(np.uint8(np.clip(a, 0, 255)))
if 'calm' in more: # spots and freckles weaker
    a = np.asarray(skin).astype(np.float32); b = np.asarray(skin.filter(ImageFilter.GaussianBlur(skin.width / 120))).astype(np.float32); skin = Image.fromarray(np.uint8(np.clip(b + (a - b) * more['calm'], 0, 255)))
if bare or 'vest' in more: vest()
LIMB = [i for i, n in enumerate(names) if 'Arm' in n or 'Hand' in n]
for spot, w in SKIN.items():
    # The window of the face reaches over parts of the left hand and arm: the bones tell them apart, or those are there twice, flicker, and get half the light in the shade.
    add(body, spot, lambda P, S, T, U: ((U.min(1) >= w[:2]) & (U.max(1) <= w[2:])).all(1) & ((S[T][..., LIMB].sum(2).mean(1) > .5) == ('hand' in spot or 'arm' in spot)), w); paste(skin.convert('RGBA'), spot, w); paste(rough, spot, w, normal)
for o in O:
    if o.type != 'MESH' or not o.name.startswith('Human.') or 'teeth' in o.name or 'tongue' in o.name or any(o.name == 'Human.' + d.name[:-6] for d in drapes): continue
    n = o.name.lower(); spot = 'eyes' if 'high-poly' in n else 'lashes' if 'lash' in n else 'brows' if 'brow' in n else 'shoes' if any(k in n for k in ('boot', 'shoe', 'sneaker')) else 'hair'
    # The clear dome over the iris uses an empty corner of the picture: the shine is the shader's work.
    add(o, spot, (lambda P, S, T, U: ~((U[..., 0] > .8) & (U[..., 1] < .2)).all(1)) if spot == 'eyes' else None); c, nn = images(o); p = pale(Image.open(f"{os.environ['PACKS']}/makehuman_system_assets_cc0/eyes/materials/{more['eyes']}_eye.png").convert('RGBA'), .5) if spot == 'eyes' else cloth(o, spot)[0].convert('RGBA') if spot == 'shoes' else picture(c, 'RGBA')
    clear = 1
    if spot == 'shoes' and 'plain' in more: # no coloured signs, no names
        a = np.asarray(p.convert('RGB')).astype(np.float32); loud = (a.max(2) - a.min(2)) > 40
        if loud.any(): a[loud] = np.median(a[a.min(2) > 150], 0)
        for u0, v0, u1, v1 in more['plain']: # with soft edges
            h, w = a.shape[:2]; q = slice(int(v0 * h), int(v1 * h)), slice(int(u0 * w), int(u1 * w)); on = Image.new('L', (w, h)); on.paste(255, (q[1].start, q[0].start, q[1].stop, q[0].stop)); on = np.asarray(on.filter(ImageFilter.GaussianBlur(w / 200)))[..., None] / 255
            a = a * (1 - on) + np.median(a[q].reshape(-1, 3), 0) * on
        if np.median(a.min(2)) > 150: # white shoes: in the sun their toe cap, heel and stitches vanish in the glare. Not whiter than leather, and the parts clearer
            b = np.asarray(Image.fromarray(np.uint8(np.clip(a, 0, 255))).filter(ImageFilter.GaussianBlur(a.shape[1] / 40))).astype(np.float32); a = np.clip((b + (a - b) * 2) * .84, 0, 255); clear = 2.5
        p = Image.fromarray(np.uint8(a)).convert('RGBA')
    if spot in ('shoes', 'eyes'): p.putalpha(255)
    else: p = spread(p, True)
    if spot == 'brows': # hairs of brown, not paint; thin ones vanish in the smaller sizes of the picture
        a = p.getchannel('A').point(lambda v: min(225, int(v * 1.3))); p = Image.new('RGBA', p.size, (*rgb(more.get('brows', '#422e22')), 255)); p.putalpha(a)
    if spot == 'eyes': # an iris is about half as light as the white round it: as light, eyes glow
        q = np.asarray(p).astype(np.float32).copy(); h, w = q.shape[:2]; Y, X = np.mgrid[:h, :w]
        for x, y in ((.702, .293), (.293, .702)):
            on = np.clip((.125 - np.hypot(X / w - x, Y / h - y)) / .012, 0, 1); light = q[on == 1][:, :3].mean(); q[..., :3] *= (1 + on * (min(1, 78 / light) - 1))[..., None]
        p = Image.fromarray(np.uint8(q * (.84, .84, .84, 1)))
    if spot == 'hair' and 'hair' in more: a = p.getchannel('A'); p = curls(p) if 'curls' in more else dye(p, 'hair').convert('RGBA'); p.putalpha(a); p = comb(p.resize((1024, 1024), Image.LANCZOS)) if 'bob' in more else p if 'curls' in more or 'combed' in more else level_out(p.resize((1024, 1024), Image.LANCZOS))
    paste(p, spot)
    if nn and spot in ('shoes', 'hair'): paste(picture(nn, 'RGB').point(lambda v: 128 + (v - 128) * clear), spot, on=normal)
    elif spot == 'hair': paste(bumps(p.convert('RGB'), .03), spot, on=normal)
    if spot == 'shoes' and 'sole' in more: leather(nn)

def wipe():
    """What no triangle shows (a signature, a web address) goes, in each part of the picture."""
    global colour
    used = Image.new('L', (W, H)); d = ImageDraw.Draw(used); a = np.asarray(colour).copy()
    for _, _, _, _, V, _ in parts:
        for t in V: d.polygon([(x * W, y * H) for x, y in t], fill=255, outline=255)
    used = np.asarray(used.filter(ImageFilter.MaxFilter(9))) > 0
    for spot, (x, y, w, h) in SPOT.items():
        q, on = a[y:y + h, x:x + w], used[y:y + h, x:x + w]
        if on.any(): q[~on] = (*np.median(q[on][:, :3], 0), 3 if spot in ('hair', 'lashes', 'brows') else 255)
    colour = Image.fromarray(a)

def fade(far):
    """Short hair thins out over the skin along its edge, or it sits on the head like a cap: stubble in the colour of the hair, down to `far` metres from it."""
    global colour
    x, y, w, h = SPOT['hair']; q = np.asarray(colour)[y:y + h, x:x + w]; tint = np.median(q[q[..., 3] > 200][:, :3], 0); K = next(p[3] for p in parts if p[0] == 'hair'); hair = BVHTree.FromPolygons(posed['hair'].tolist(), K.tolist())
    rng = np.random.default_rng(6); a = np.asarray(colour).astype(np.float32).copy(); brow = posed['brows'][:, 2].max() + .012; middle = np.median(posed['brows'][:, 0]); front = posed['brows'][:, 1].max() + .02 # the face looks towards -y
    for spot in ('face', 'neck'):
        x, y, w, h = SPOT[spot]; _, _, _, T, V, _ = next(p for p in parts if p[0] == spot); P = posed[spot]; near = np.array([hair.find_nearest(Vector(p))[3] for p in P]).clip(0, 2 * far); part = a[y:y + h, x:x + w]; much = np.zeros((h, w), np.float32)
        near[(P[:, 2] < brow) & (np.abs(P[:, 0] - middle) < .05) & (P[:, 1] < front)] = 2 * far # not on brows and lids
        for t, where, on, m, n in texels(spot, T, V):
            if near[t].min() < far: d = np.maximum(near[t[0]] * (1 - m - n) + near[t[1]] * m + near[t[2]] * n, near[t].min()); part_ = much[where]; part_[on] = np.clip(1 - d / far, 0, 1)[on]
        grain = np.asarray(Image.fromarray(np.uint8(rng.random((h // 2, w // 6)) * 255)).resize((w, h), Image.BICUBIC)).astype(np.float32) / 255 # short hairs; up on the face is left in its picture
        k = np.clip(much * 1.5 - grain * .75, 0, 1)[..., None] * .85; part[..., :3] = part[..., :3] * (1 - k) + tint * k
    colour = Image.fromarray(np.uint8(np.clip(a, 0, 255)), 'RGBA')

# ---------- Hair ends in locks, not along a line cut with scissors: narrow pointed strips along every edge of the hair, and a few loose ones over it.
def strands(combed, curly=False, count=1500, loose=110, tufts=2200, seed=4):
    """combed: long hair whose picture runs from root (top) to end; its strands follow it, and are this many times as long as usual (.3: cut sharp). Short hair just goes on over its edge."""
    rng = np.random.default_rng(seed); _, P, S, T, V, _ = next(p for p in parts if p[0] == 'hair')
    alpha = np.asarray(colour)[..., 3]
    A, B, C = (P[T[:, i]] for i in range(3)); N = np.cross(B - A, C - A); size = np.linalg.norm(N, axis=1); N /= np.maximum(size, 1e-12)[:, None]
    E, D = np.stack([B - A, C - A], 1), np.stack([V[:, 1] - V[:, 0], V[:, 2] - V[:, 0]], 1); det = D[:, 0, 0] * D[:, 1, 1] - D[:, 0, 1] * D[:, 1, 0]
    run = (D[:, 0, :1] * E[:, 1] - D[:, 1, :1] * E[:, 0]) * np.sign(det)[:, None]; run /= np.linalg.norm(run, axis=1)[:, None] + 1e-12 # the way down in the picture
    middle = P[S[:, names.index('mixamorig:Head')] > .5].mean(0)
    t = rng.choice(len(T), 40000, p=size / size.sum()); b = rng.random((len(t), 2)); b[b.sum(1) > 1] = 1 - b[b.sum(1) > 1]; b = np.column_stack([1 - b.sum(1), b])
    at, uv, n, run, skin_ = np.einsum('ni,nij->nj', b, P[T[t]]), np.einsum('ni,nij->nj', b, V[t]), N[t], run[t], np.einsum('ni,nij->nj', b, S[T[t]])
    n = n * np.sign((n * (at - middle)).sum(1))[:, None]
    seen = alpha[np.clip((uv[:, 1] * H).astype(int), 0, H - 1), np.clip((uv[:, 0] * W).astype(int), 0, W - 1)] > 127; at, uv, n, run, skin_ = at[seen], uv[seen], n[seen], run[seen], skin_[seen]
    k = KDTree(len(at)); [k.insert(p, i) for i, p in enumerate(at)]; k.balance()
    pick = rng.permutation(len(at)); out = [[], [], [], [], 0]
    def strip(i, way, inside, long, wide, lift, sag):
        # five corners: two at the root, two in the middle, the tip
        side = np.cross(n[i], way); side /= np.linalg.norm(side) + 1e-9; bent = side * rng.normal(0, .25) * long; root = at[i] - way * .005 + n[i] * .0006
        mid = root + way * long * .55 + bent * .4 + n[i] * lift; tip = root + way * long + bent + n[i] * lift * .4 + np.array([0, 0, -1]) * sag * long
        if combed: mid, tip = mid - n[i] * (long * .55) ** 2 * 5, tip - n[i] * long ** 2 * 5 # round the head, or they stand up from the crown
        pts = np.array([root - side * wide / 2, root + side * wide / 2, mid - side * wide * .33, mid + side * wide * .33, tip]); faces = np.array([[0, 1, 2], [2, 1, 3], [2, 3, 4]])
        if np.cross(pts[1] - pts[0], pts[2] - pts[0]) @ n[i] < 0: faces = faces[:, ::-1]
        near = uv[inside] if np.abs(uv[inside] - uv[i]).max() < .02 else uv[i]; u = np.array([near, near, (near + uv[i]) / 2, (near + uv[i]) / 2, uv[i]])
        out[0].append(pts); out[1].append(np.repeat(skin_[i][None], 5, 0)); out[2].append(faces + out[4]); out[3].append(u[faces]); out[4] += 5
    if not combed: # tufts all over the head, from the crown outwards, or every way where it curls: the roots darker than the ends
        tone = np.asarray(colour)[np.clip((uv[:, 1] * H).astype(int), 0, H - 1), np.clip((uv[:, 0] * W).astype(int), 0, W - 1), :3].astype(int).sum(1)
        for i in rng.permutation(len(at))[:tufts * (2 if curly else 1)]:
            way = rng.normal(0, .3, 3) + (0 if curly else np.array([0, 0, -.6]) + (at[i] - middle) * (9, 9, 0)); way -= n[i] * (way @ n[i]); way /= np.linalg.norm(way) + 1e-9
            some = rng.choice(len(at), 400); some = np.append(some[np.abs(uv[some] - uv[i]).max(1) < .02][:6], i); dark, light = some[tone[some].argmin()], some[tone[some].argmax()] # near it in the picture, or the tuft runs over clear places between them
            strip(i, way, i, rng.uniform(.012, .024) * (.45 if curly else 1), rng.uniform(.0016, .0042), rng.uniform(.0015, .0045), 0); out[3][-1] = uv[[dark, dark, i, i, light]][out[2][-1] - out[4] + 5]
    made = 0
    for i in pick:
        around = [j for _, j, _ in k.find_range(at[i], .012)]; away = at[i] - at[around].mean(0); away -= n[i] * (away @ n[i]); far = np.linalg.norm(away)
        if far < .0032 or len(around) < 6: continue
        way = away / far; j = k.find(at[i] - way * .008)[1]; low = max(0, -way[2]) # ends that hang down are the longest
        if combed:
            if way @ run[i] < -.35: continue
            way = run[i] + way * rng.uniform(.05, .35); way /= np.linalg.norm(way); strip(i, way, i, rng.uniform(.02, .05) * combed, rng.uniform(.0008, .002), rng.uniform(-.001, .002), 0)
        else: strip(i, way, j, rng.uniform(.006, .012) + .012 * low * rng.random(), rng.uniform(.0012, .0036), rng.uniform(0, .0012), .12)
        made += 1
        if made == (count // 3 if combed else count): break
    for i in pick[::-1][:0 if curly else loose]:
        down = np.array([0, 0, -1.]) + (at[i] - middle) * (2, 2, 0); down -= n[i] * (down @ n[i]); down /= np.linalg.norm(down) + 1e-9; strip(i, run[i] if combed else down, i, rng.uniform(.02, .04) * (combed or 1), rng.uniform(.001, .002), rng.uniform(.001, .003), 0)
    Q, X, G, U = np.concatenate(out[0]), np.concatenate(out[1]), np.concatenate(out[2]), np.concatenate(out[3]); parts.append(('strands', Q, X, G, U, np.zeros((len(Q), 8), np.float32))); print('strands', made, 'along edges')

# ---------- The shade between body, hair and clothes, while standing, goes into the picture: under the chin, the hair and the lids, in folds.
s = bpy.data.scenes.new('shade'); bpy.context.window.scene = s; s.render.engine = 'CYCLES'; s.cycles.samples = 48; s.world = bpy.data.worlds.new('shade'); s.world.light_settings.distance = .3
shade = bpy.data.images.new('shade', W // 2, H // 2, float_buffer=True); shade.generated_color = (1, 1, 1, 1)
flat = colour.transpose(Image.FLIP_TOP_BOTTOM); clear = bpy.data.images.new('clear', W, H, alpha=True); clear.pixels.foreach_set((np.asarray(flat).astype(np.float32) / 255).ravel())
all_ = []
for spot, _, _, T, V, _ in parts:
    if spot == 'sockets': continue
    me = bpy.data.meshes.new(spot); me.from_pydata(posed[spot].tolist(), [], T.tolist()); me.uv_layers.new(name='a').data.foreach_set('uv', np.stack([V[..., 0], 1 - V[..., 1]], -1).astype(np.float32).ravel()); o = bpy.data.objects.new(spot, me); s.collection.objects.link(o); all_.append(o)
    m = bpy.data.materials.new(spot); m.use_nodes = True; t = m.node_tree; me.materials.append(m); im = t.nodes.new('ShaderNodeTexImage'); im.image = shade
    if spot in ('hair', 'lashes', 'brows'):
        c = t.nodes.new('ShaderNodeTexImage'); c.image = clear; t.links.new(c.outputs['Alpha'], t.nodes['Principled BSDF'].inputs['Alpha'])
    t.nodes.active = im
    for p in me.polygons: p.use_smooth = True
bpy.context.view_layer.update()
chest = next((o for o in all_ if bare and o.name.startswith('vest')), None)
for own in ([o for o in all_ if o != chest], [chest]): # the skin put in under an open collar shades nothing: its edge would draw a line round the neck
    if own == [None]: continue
    for o in all_: o.select_set(o in own)
    if chest: chest.hide_render = own != [chest]
    bpy.context.view_layer.objects.active = own[0]; bpy.ops.object.bake(type='AO', margin=8, use_clear=False)
a = np.empty(W * H, np.float32); shade.pixels.foreach_get(a); a = Image.fromarray(np.uint8(np.clip(a.reshape(H // 2, W // 2, 4)[::-1, :, 0], 0, 1) * 255)); a.save(out + '/shade.png')
if 'dots' in more: x, y, w, h = [v // 2 for v in SPOT['top']]; q = (x, y, x + w, y + h); a.paste(a.crop(q).filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.MinFilter(21)), q) # spots under buttons
a = np.asarray(a.filter(ImageFilter.GaussianBlur(1)).resize((W, H), Image.BICUBIC)).astype(np.float32)[..., None] / 255; k = np.ones((H, W, 3), np.float32)
x, y, w, h = SPOT['legs']; low = np.zeros((h, w), np.float32); z = posed['legs'][:, 2] - posed['legs'][:, 2].min() # nor a spot where a trouser leg lies on the shoe: the lowest 10 cm stay light, gone at 20
for t, where, on, m, n in texels('legs', *next(p[3:5] for p in parts if p[0] == 'legs')): low[where][on] = np.clip(2 - (z[t[0]] * (1 - m - n) + z[t[1]] * m + z[t[2]] * n)[on] / .1, 0, 1)
low = np.asarray(Image.fromarray(np.uint8(low * 255)).filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(4))).astype(np.float32)[..., None] / 255
a[y:y + h, x:x + w] += np.maximum(.9 - a[y:y + h, x:x + w], 0) * low
x, y, w, h = SPOT['top']; a[y:y + h, x:x + w] = np.maximum(a[y:y + h, x:x + w], .5) # who sits lifts the arms: no black stain beside the chest then
for spot in SPOT: # light goes through skin: its shade is red and weak
    x, y, w, h = SPOT[spot]; k[y:y + h, x:x + w] = (.35, .55, .6) if spot in SKIN or spot == 'vest' and bare else (.5, .5, .5) if spot in ('hair', 'eyes') else 0 if spot in ('lashes', 'brows') else (.7, .7, .7)
if 'bob' in more: x, y, w, h = SPOT['hair']; a[y:y + h, x:x + w] = 1 # its layers share one place in the picture: the shade of one would be a stain on another
c = np.asarray(colour).astype(np.float32).copy(); c[..., :3] *= 1 - k * (1 - a)
if 'curls' not in more: # the scalp takes the colour of the hair over it: no dark crack in a parting
    x, y, w, h = SPOT['hair']; q = c[y:y + h, x:x + w]; tint = np.median(q[q[..., 3] > 200][:, :3], 0) * 1.1; on = Image.new('L', (W, H)); d = ImageDraw.Draw(on); brow = posed['brows'][:, 2].max() + .02
    for spot, _, _, T, V, _ in parts:
        if spot == 'face':
            for t, v in zip(T, V):
                if posed[spot][t, 2].min() > brow: d.polygon([(x * W, y * H) for x, y in v], fill=255)
    on = np.asarray(on.filter(ImageFilter.GaussianBlur(6))).astype(np.float32)[..., None] / 255 * np.clip((.5 - a) / .3, 0, 1); c[..., :3] = c[..., :3] * (1 - on) + tint * on
colour = Image.fromarray(np.uint8(np.clip(c, 0, 255)), 'RGBA')
if 'fade' in more: fade(more['fade'])
wipe()
strands(more.get('combed', 0), 'curls' in more)
colour.save(out + '/colour.png'); normal.save(out + '/normal.png')
info = dict(name=CAST[who]['name'], sex=CAST[who]['sex'], bare=bare, bob='bob' in more, joints=joints, bones=[n.replace('mixamorig:', '') for n in names], parts=[]); data = b''
for spot, P, S, T, V, F in parts:
    order = np.argsort(-S, 1)[:, :4]; w = np.take_along_axis(S, order, 1); w /= w.sum(1, keepdims=True)
    info['parts'].append(dict(spot=spot, vertices=len(P), triangles=len(T)))
    data += P.astype('<f4').tobytes() + order.astype('<u4').tobytes() + w.astype('<f4').tobytes() + F.astype('<f4').tobytes() + T.astype('<u4').tobytes() + V.astype('<f4').tobytes()
json.dump(info, open(out + '/mesh.json', 'w')); open(out + '/mesh.bin', 'wb').write(data)
