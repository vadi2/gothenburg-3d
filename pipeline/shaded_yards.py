"""What lies in the courtyards of the inner city where the shade of the houses is so deep that inner_yards.py sees nothing there and lays gravel: hard grey ground, or lawn (T42).

Usage: python3 -I pipeline/shaded_yards.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, scipy, pillow, pyproj, pyshp, shapely)
Run it after inner_yards.py, which takes out what this lays, and after front_lawns.py. Running it twice changes nothing: a yard next to a piece of its own is left alone.

Source: Ortofoto 2025 by Göteborgs Stad, CC0, as PNG: JPEG keeps no colour in the shade.
Only the sky lights the shade, and the walls round it, so grey ground turns blue there and gravel does not. What counts is (green - blue) / brightness, more so the
darker it is. HARD comes from ground whose kind the map knows: car parks between houses lie below it, all but one of 19, and most mapped lawns above. PURPLE comes from yards where cars stand on it; of some 45 mapped lawns as dark as that, five pass for it.
Slabs are as grey as asphalt: which of the two lies in a yard the photo does not tell. All of it is drawn as asphalt ("court" with "yard": 10), which is assumed; the lawns are "garden" with "yard": 11.
"""
import json, math, pathlib, sys, time, urllib.request

import numpy as np
import shapely
from PIL import Image
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import inner_yards as yards
import pack
from crowns import PHOTO

SIDE = 200                 # m, a tile of the photo
BLUR = 2.6                 # cells: the photo keeps its colours in blocks of more than a metre
BLIND = 0.08              # brightness below which even PNG tells nothing
HARD = [(0.10, -0.38), (0.13, -0.36), (0.155, -0.28), (0.20, -0.24)]  # brightness, and (green - blue) / brightness below which ground is grey; brighter than the last the light is no longer that of the sky alone
PLANT = 0.05               # (2 green - red - blue) / brightness: more is a plant
PURPLE = 0.15, -0.25, -0.12  # between brick walls the light is warmer, and asphalt purple: brightness up to which, (green - blue) and (2 green - red - blue) / brightness below which
WEAK = [(0.10, -0.25), (0.13, -0.22), (0.16, -0.2), (0.20, -0.16), (0.26, -0.08), (0.34, -0.01), (0.45, 0.03)]  # as HARD, for what is joined to hard ground: the same asphalt runs on where more light falls
RED = 0.05                 # (red - blue) / brightness: more is tiles, brick or gravel
LAWN = 0.1, -0.1           # the same for a lawn, more than this; and its (green - blue) / brightness
DIM = 0.13                 # brightness up to which lawns are looked for: above it inner_yards.py has seen them
OF = {"hard": 10, "garden": 11}  # "yard" in landuse.json
LEAST = {"hard": 60, "garden": 25, "court": 40}  # m2
ROUND = 0.25               # m: what rounding a corner may cost, or it has a point every few centimetres
THIN = 1.2                 # m: gravel less than twice as wide that is left beside hard ground belongs to that


def tile(raw, i, j):
    path = raw / "orto-png" / f"2025_{i}_{j}.png"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        lon, lat = (lambda x: yards.ORIGIN[0] + x / yards.M_LON), (lambda y: yards.ORIGIN[1] + y / yards.M_LAT)
        box = lon(i * SIDE), lat(j * SIDE), lon((i + 1) * SIDE), lat((j + 1) * SIDE)
        data = urllib.request.urlopen(PHOTO.replace("image/jpeg", "image/png") + ",".join(f"{v:.8f}" for v in box), timeout=120).read()
        if data[:4] != b"\x89PNG":
            sys.exit(f"no picture for tile {i}, {j}: {data[:200]}")
        path.write_bytes(data)
        time.sleep(0.7)
    n = int(SIDE / yards.CELL)
    return np.asarray(Image.open(path).convert("RGB").resize((n, n), Image.BOX), np.float32) / 255


def picture(raw, box):
    x0, y0, x1, y1 = (v // SIDE for v in box)
    return np.vstack([np.hstack([tile(raw, i, j) for i in range(x0, x1)]) for j in range(y1 - 1, y0 - 1, -1)])


def read(raw, group, houses, tree):
    """The yards of one group, together: what is hard and what is lawn in them."""
    x0, y0, x1, y1 = group.bounds
    box = [math.floor((x0 - 3) / SIDE) * SIDE, math.floor((y0 - 3) / SIDE) * SIDE, math.ceil((x1 + 3) / SIDE) * SIDE, math.ceil((y1 + 3) / SIDE) * SIDE]
    yards.look_at(box)
    a = ndimage.gaussian_filter(picture(raw, box), (BLUR, BLUR, 0))
    light = a.mean(2)
    cold, green = (a[..., 1] - a[..., 2]) / light, (2 * a[..., 1] - a[..., 0] - a[..., 2]) / light
    inside = yards.drawn([group]) & ~yards.drawn([houses[n] for n in tree.query(group)])
    seen = inside & (light > BLIND) & (a[..., 0] - a[..., 2] < RED * light)
    at, limit = zip(*HARD)
    hard = seen & (((light < at[-1]) & (cold < np.interp(light, at, limit)) & (green < PLANT)) | ((light < PURPLE[0]) & (cold < PURPLE[1]) & (green < PURPLE[2])))
    lawn = inside & (light > BLIND) & (light < DIM) & (green > LAWN[0]) & (cold > LAWN[1])
    smooth = lambda m, close, open_: ndimage.binary_opening(ndimage.binary_closing(m, iterations=close) & inside, iterations=open_)
    lawn = smooth(lawn, 2, 3)
    hard = smooth(hard & ~lawn, 4, 4) & ~lawn
    at, limit = zip(*WEAK)
    weak = smooth((seen & (cold < np.interp(light, at, limit)) & (green < PLANT) & ~lawn) | hard, 4, 4) & ~lawn
    parts, _ = ndimage.label(weak | hard)
    hard = np.isin(parts, np.unique(parts[hard]))
    return yards.outlines(hard, LEAST["hard"]), yards.outlines(lawn, LEAST["garden"])


def main(raw, data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    houses = [yards.shape(b) for b in json.loads((data / "buildings.json").read_text(encoding="utf-8"))["buildings"]]
    tree = shapely.STRtree(houses)
    own = shapely.union_all([yards.shape(o) for o in layer["landuse"] if o.get("yard") in OF.values()]).buffer(1)
    region = shapely.box(*yards.SOUTH)
    yards.look_at(yards.SOUTH)
    theirs = yards.within(yards.TEAM_B)

    def mine(o, g):
        if o["c"] != "court" or o.get("yard") not in (1, 2) or not region.contains(g) or g.intersects(own):
            return False
        (x, y), = yards.pixel(g.representative_point().coords)
        return not theirs[int(y), int(x)]
    todo = {n: g for n, o in enumerate(layer["landuse"]) if o["c"] == "court" and mine(o, g := yards.shape(o))}
    dm = lambda c: [int(v) for v in np.round(np.asarray(c.coords)[:-1] * 10).ravel()]
    rings = lambda g: [dm(g.exterior), *(dm(h) for h in g.interiors)]
    laid, gone, sizes = [], set(), {"hard": 0, "garden": 0}
    for n, g in todo.items():
        hard, lawn = read(raw, g, houses, tree)
        hard = [p for h in hard for p in shapely.get_parts(shapely.set_precision(h & g, 0.1)) if p.area >= LEAST["hard"]]
        lawn = [p for h in lawn for p in shapely.get_parts(shapely.set_precision(h & g - shapely.union_all(hard), 0.1)) if p.area >= LEAST["garden"]]
        if not hard and not lawn:
            continue
        gone.add(n)
        rest = g - shapely.union_all(hard + lawn)
        if hard:
            wide = [p for p in shapely.get_parts(rest.buffer(-THIN).buffer(THIN + 0.1) & rest) if p.area >= LEAST["court"]]
            beside = (rest - shapely.union_all(wide)) & shapely.union_all(hard).buffer(2 * THIN)
            whole = (shapely.union_all([*hard, beside]).buffer(0.1).buffer(-0.4).buffer(0.3).simplify(ROUND) & g) - shapely.union_all(lawn)
            hard = [p for p in shapely.get_parts(shapely.set_precision(whole, 0.1)) if p.area >= LEAST["hard"] / 2]
            rest = g - shapely.union_all(hard + lawn)
        rest = shapely.set_precision(rest, 0.1)
        kind = layer["landuse"][n]["yard"]
        laid += [{"r": rings(p), "c": "court", "yard": OF["hard"], "new": 1} for p in hard]
        laid += [{"r": rings(p), "c": "garden", "yard": OF["garden"], "new": 1} for p in lawn]
        laid += [{"r": rings(p), "c": "court", "yard": kind, "new": 1} for p in shapely.get_parts(rest) if p.area >= LEAST["court"] / 4]
        sizes["hard"] += sum(p.area for p in hard)
        sizes["garden"] += sum(p.area for p in lawn)
    print(f"{len(todo)} yards read, {len(gone)} changed: {sizes['hard'] / 1e4:.2f} ha of hard ground, {sizes['garden'] / 1e4:.2f} ha of lawn")
    layer["landuse"] = [o for n, o in enumerate(layer["landuse"]) if n not in gone] + laid
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(*(pathlib.Path(v) for v in (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
