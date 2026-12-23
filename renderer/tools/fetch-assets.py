#!/usr/bin/env python3
"""Downloads the photographed materials and skies the renderer uses (all CC0) and packs them.

  python3 renderer/tools/fetch-assets.py [--size 1024] [--out renderer/assets]

Per material: <name>_c.jpg colour, <name>_h.jpg (height or opacity, roughness, occlusion), <name>_n.jpg normals (OpenGL).
Colours are scaled so that their mean is mid grey per channel (0.5 linear): the renderer multiplies them with a surface's own
colour. Sets marked `own` keep their colour. The list below is the only place that names sources.
"""
import argparse, concurrent.futures as cf, io, os, urllib.request
import numpy as np
from PIL import Image

PH = 'https://dl.polyhaven.org/file/ph-assets'
#  our name        Poly Haven texture         keep own colour?
SETS = {
    'asphalt':     ('asphalt_pit_lane', 0),
    'setts':       ('cobblestone_floor_04', 0),
    'cobble':      ('cobblestone_floor_08', 0),
    'slabs':       ('granite_tile', 0),
    'granite':     ('granite_wall', 0),
    'concrete':    ('concrete_wall_008', 0),
    'plaster':     ('white_plaster_02', 0),
    'plaster_old': ('plastered_wall_04', 0),
    'brick':       ('brick_wall_001', 0),
    'brick_b':     ('red_brick_03', 0),
    'planks':      ('white_planks_clean', 0),
    'deck':        ('weathered_planks', 0),
    'rooftile':    ('clay_roof_tiles_02', 0),
    'sheet':       ('metal_plate', 0),
    'paint':       ('blue_metal_plate', 0),
    'rust':        ('rusty_painted_metal', 0),
    'corrugated':  ('corrugated_iron_02', 0),
    'gravel':      ('gravel_floor_02', 0),
    'soil':        ('brown_mud_leaves_01', 1),
    'lawn':        ('leafy_grass', 1),
    'bark':        ('bark_brown_02', 0),
    'felt':        ('tarred_gravel', 0),
    'fabric':      ('denim_fabric', 0),
    'wool':        ('poly_wool_herringbone', 0),
    'knit':        ('knitted_fleece', 0),
    'marble':      ('marble_01', 0),
}
SKIES = {'sunset': 'qwantani_sunset_puresky', 'clouds': 'wasteland_clouds_puresky', 'red': 'belfast_sunset_puresky', 'bluehour': 'kloppenheim_06_puresky', 'night': 'kloppenheim_02_puresky', 'evening': 'evening_road_01_puresky'}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'texture-fetch/1.0'}), timeout=60) as r:
        return r.read()


def image(ph, kinds, size, mode):
    for k in kinds:
        for res in ('2k', '1k'):
            try:
                return Image.open(io.BytesIO(get(f'{PH}/Textures/jpg/{res}/{ph}/{ph}_{k}_{res}.jpg'))).convert(mode).resize((size, size), Image.LANCZOS)
            except urllib.error.HTTPError:
                continue
    return None


def pack(name, size, out):
    ph, own = SETS[name]
    if all(os.path.exists(f'{out}/{name}_{k}.jpg') for k in 'chn'):
        return f'{name}: there'
    c = image(ph, ('diff', 'diffuse', 'col', 'col_01', 'col_1'), size, 'RGB')
    n = image(ph, ('nor_gl',), size, 'RGB')
    if c is None or n is None:
        return f'{name}: MISSING ({ph})'
    white = Image.new('L', (size, size), 255)
    h = image(ph, ('disp',), size, 'L') or Image.new('L', (size, size), 128)
    r = image(ph, ('rough',), size, 'L') or Image.new('L', (size, size), 160)
    a = image(ph, ('ao',), size, 'L') or white
    lin = (np.asarray(c, np.float32) / 255) ** 2.2
    if not own:
        lin = lin * (0.5 / lin.reshape(-1, 3).mean(0))
    hh = np.asarray(h, np.float32); lo, hi = np.percentile(hh, [1, 99]); hh = np.clip((hh - lo) / max(hi - lo, 1), 0, 1) * 255
    rr = np.asarray(r, np.float32)
    Image.fromarray((np.clip(lin, 0, 1) ** (1 / 2.2) * 255 + 0.5).astype(np.uint8)).save(f'{out}/{name}_c.jpg', quality=90)
    Image.merge('RGB', (Image.fromarray(hh.astype(np.uint8)), Image.fromarray(rr.astype(np.uint8)), a)).save(f'{out}/{name}_h.jpg', quality=90, subsampling=0)
    n.save(f'{out}/{name}_n.jpg', quality=92, subsampling=0)
    return f'{name}: {ph}, roughness {rr.mean() / 255:.2f}'


def sky(name, out):
    path = f'{out}/{name}.hdr'
    if not os.path.exists(path):
        open(path, 'wb').write(get(f'{PH}/HDRIs/hdr/4k/{SKIES[name]}_4k.hdr'))
    return f'sky {name}: {SKIES[name]}'


if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('--size', type=int, default=1024); p.add_argument('--out', default=os.path.join(os.path.dirname(__file__), '../assets'))
    a = p.parse_args(); t, s = f'{a.out}/textures', f'{a.out}/skies'; os.makedirs(t, exist_ok=True); os.makedirs(s, exist_ok=True)
    with cf.ThreadPoolExecutor(4) as ex:
        jobs = [ex.submit(pack, n, a.size, t) for n in SETS] + [ex.submit(sky, n, s) for n in SKIES]
        for j in jobs:
            print(j.result(), flush=True)
