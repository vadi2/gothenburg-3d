"""Flat or pitched? Reads the roofs nobody tagged off the city's aerial photo of 2025 and writes them to roofs.json (T44).

Usage: pip install onnxruntime scikit-learn pillow pyproj, then
       python3 -I pipeline/read_roofs.py data-raw public/data   (about 20 minutes; set_roofs.py puts the result into buildings.json)

Downloads, once: Göteborgs Stad's orthophoto (CC0, 0.25 m, 170 MB) and the image model DINOv2 small (Apache 2.0, 88 MB). Neither ships.
1. The camera did not hang straight above every house, so high roofs lie beside their outline: each outline is moved to where the photo has edges.
2. The model turns the picture of each roof, everything beside it dimmed, into 768 numbers.
3. A straight line through those numbers tells flat from pitched, learnt from the roofs people tagged on the map and the rows of roofs-by-eye.json without a fourth value.
Only what it is sure of is written; how sure, and how often it was right, is in docs/reference/heights.md.
"""
import json, pathlib, sys, time, urllib.request, warnings
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
import numpy as np
import shapely
from PIL import Image

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from measure_heights import M_LAT, M_LON, ORIGIN, TO_CITY, middle

PHOTO = ("https://opengeodata.goteborg.se/services/ortofoto/wms/v1?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=orto_2025&STYLES="
         "&CRS=EPSG:3007&BBOX={n},{e},{n1},{e1}&WIDTH=2000&HEIGHT=2000&FORMAT=image/jpeg")
MODEL = "https://huggingface.co/onnx-community/dinov2-small/resolve/main/onnx/model.onnx"
TILE, PX = 500, 4  # m; pixels per m
SMALL, SIDE, BATCH = 60, 224, 16  # m2, less is a shed; pixels of a picture for the model
FLAT, PITCHED = 0.2, 0.8  # sure enough
TAGGED = 700  # pitched roofs to learn from; thousands are tagged, few of the flat ones
PITCHES = {"gabled", "hipped"}


def download(raw):
    (raw / "orto").mkdir(parents=True, exist_ok=True)
    if not (raw / "dinov2-small.onnx").exists():
        (raw / "dinov2-small.onnx").write_bytes(urllib.request.urlopen(MODEL, timeout=300).read())

    def tile(at):
        e, n = at
        path = raw / "orto" / f"{e}_{n}.jpg"
        if not path.exists():
            path.write_bytes(urllib.request.urlopen(PHOTO.format(e=e, n=n, e1=e + TILE, n1=n + TILE), timeout=120).read())
    with ThreadPoolExecutor(2) as pool:  # two at a time is polite
        list(pool.map(tile, [(e, n) for n in range(6394000, 6401500, TILE) for e in range(143500, 152000, TILE)]))


class Photo:
    def __init__(self, folder):
        self.folder, self.tiles = folder, {}

    def cut(self, x0, y0, x1, y1):
        """The photo between these corners: pixels, and the place of its upper left one. White where there is none."""
        (x0, y0), (x1, y1) = np.floor([x0, y0]), np.ceil([x1, y1])
        out = np.full((int(y1 - y0) * PX, int(x1 - x0) * PX, 3), 255, np.uint8)
        for e in range(int(x0 // TILE * TILE), int(x1) + 1, TILE):
            for n in range(int(y0 // TILE * TILE), int(y1) + 1, TILE):
                a, b, c, d = max(x0, e), min(x1, e + TILE), max(y0, n), min(y1, n + TILE)
                if a >= b or c >= d:
                    continue
                if (e, n) not in self.tiles:
                    if len(self.tiles) > 6:
                        self.tiles.pop(next(iter(self.tiles)))
                    path = self.folder / f"{e}_{n}.jpg"
                    self.tiles[e, n] = np.asarray(Image.open(path).convert("RGB")) if path.exists() else None
                t = self.tiles[e, n]
                if t is not None:
                    out[int((y1 - d) * PX):int((y1 - c) * PX), int((a - x0) * PX):int((b - x0) * PX)] = \
                        t[int((n + TILE - d) * PX):int((n + TILE - c) * PX), int((a - e) * PX):int((b - e) * PX)]
        return out, x0, y1


def outline(b):
    rings = []
    for r in b["r"]:
        x, y = np.array(r).reshape(-1, 2).T / 10
        rings.append(np.c_[TO_CITY.transform(ORIGIN[0] + x / M_LON, ORIGIN[1] + y / M_LAT)])
    return rings


def lean(photo, rings, height):
    """How far the roof lies beside its outline: the shift at which the photo has the sharpest edges along the walls. None without a photo."""
    all_ = np.vstack(rings)
    pad = min(12, 2 + height * 0.3)
    im, x0, y1 = photo.cut(*(all_.min(0) - pad), *(all_.max(0) + pad))
    if (im.min(2) > 252).mean() > 0.25:
        return None
    gy, gx = np.gradient(np.log(im.astype(np.float32).sum(2) + 20))
    points, across = [], []
    for ring in rings:
        for a, d in zip(ring, np.roll(ring, -1, 0) - ring):
            length = np.hypot(*d)
            if length >= 2:
                t = np.arange(0.5, length, max(0.5, length / 60))
                points.append(a + t[:, None] / length * d)
                across.append(np.repeat([[d[1] / length, d[0] / length]], len(t), 0))
    if not points:
        return None
    points, across = np.vstack(points), np.vstack(across)
    u, v = ((points[:, 0] - x0) * PX).astype(int), ((y1 - points[:, 1]) * PX).astype(int)
    best = (-1, 0, 0)
    for sx in np.arange(1 - pad, pad - 0.9, 0.5):
        for sy in np.arange(1 - pad, pad - 0.9, 0.5):
            i, k = np.clip(v - int(sy * PX), 0, im.shape[0] - 1), np.clip(u + int(sx * PX), 0, im.shape[1] - 1)
            edge = np.minimum(np.abs(gx[i, k] * across[:, 0] + gy[i, k] * across[:, 1]), 0.35).mean() * (1 - 0.02 * np.hypot(sx, sy))
            if edge > best[0]:
                best = (edge, sx, sy)
    return best[1:]


def leans(job):
    folder, houses = job
    photo = Photo(folder)
    return [lean(photo, *h) for h in houses]


def picture(photo, rings, shift):
    """A roof as the model wants it, and how much of each of its 16 x 16 squares is roof."""
    house = shapely.make_valid(shapely.Polygon(rings[0], rings[1:]))
    x0, y0, x1, y1 = house.bounds
    r, cx, cy = max(x1 - x0, y1 - y0) / 2 + 2, (x0 + x1) / 2 + shift[0], (y0 + y1) / 2 + shift[1]
    im, left, top = photo.cut(cx - r, cy - r, cx + r, cy + r)
    size = im.shape[1] / PX / SIDE
    im = np.asarray(Image.fromarray(im).resize((SIDE, SIDE), Image.BICUBIC)).astype(np.float32) / 255
    at = (np.arange(SIDE) + 0.5) * size
    x, y = np.meshgrid(left + at - shift[0], top - at - shift[1])
    roof = shapely.contains_xy(house, x, y)
    im = np.where(roof[..., None], im, im * 0.35 + 0.25)
    im = (im - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    return im.transpose(2, 0, 1).astype(np.float32), roof.reshape(SIDE // 14, 14, SIDE // 14, 14).mean((1, 3)).ravel()


def describe(raw, houses):
    import onnxruntime
    model, photo, out = onnxruntime.InferenceSession(str(raw / "dinov2-small.onnx")), Photo(raw / "orto"), []
    for k in range(0, len(houses), BATCH):
        images, roof = (np.stack(v) for v in zip(*[picture(photo, *h) for h in houses[k:k + BATCH]]))
        found, roof = model.run(None, {"pixel_values": images})[0], np.maximum(roof, 1e-3)
        out.append(np.c_[found[:, 0], (found[:, 1:] * roof[..., None]).sum(1) / roof.sum(1)[:, None]])
    return np.vstack(out)


def learn(x, y, eye):
    """`eye`: read by eye, among them the hard ones, so these count three times."""
    from sklearn.linear_model import LogisticRegression
    from sklearn.pipeline import make_pipeline
    from sklearn.preprocessing import StandardScaler
    weight = np.where(eye, 3.0, 1.0) * np.where(y == 0, (y == 1).sum() / (y == 0).sum(), 1)
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        return make_pipeline(StandardScaler(), LogisticRegression(C=0.001, max_iter=500)).fit(x, y, logisticregression__sample_weight=weight)


def main(raw, data):
    raw, start = pathlib.Path(raw), time.time()
    download(raw)
    here = pathlib.Path(__file__).parent
    buildings = json.loads((pathlib.Path(data) / "buildings.json").read_text())["buildings"]
    at = [tuple(middle(b)) for b in buildings]
    rows = json.loads((here / "roofs-by-eye.json").read_text())  # a fourth value 0: a result, but no example
    by_eye = {(x, y): pitched for x, y, pitched, *_ in rows}
    taught_by = {(r[0], r[1]) for r in rows if len(r) == 3}
    area = [shapely.Polygon(np.array(b["r"][0]).reshape(-1, 2) / 10).area for b in buildings]
    known = {i: by_eye[at[i]] for i in range(len(at)) if at[i] in taught_by}
    for shapes, value, most in (({"flat"}, 0, 10 ** 6), (PITCHES, 1, TAGGED)):
        tagged = [i for i, b in enumerate(buildings) if b.get("rs") in shapes and at[i] not in by_eye and area[i] > SMALL]
        known.update({i: value for i in tagged[::max(1, len(tagged) // most)]})
    want = [i for i, b in enumerate(buildings) if i in known or at[i] in by_eye or not b.get("rs") and not b.get("mh") and area[i] > SMALL and b["c"] not in ("roof", "stadium", "shelter")]
    want.sort(key=lambda i: (at[i][0] // 5000, at[i][1]))  # neighbours share a piece of the photo
    rings = {i: outline(buildings[i]) for i in want}
    with ProcessPoolExecutor() as pool:
        found = pool.map(leans, [(raw / "orto", [(rings[i], buildings[i]["h"] / 10) for i in want[k:k + 200]]) for k in range(0, len(want), 200)])
        shift = dict(zip(want, [s for part in found for s in part]))
    want = [i for i in want if shift[i]]
    x = describe(raw, [(rings[i], shift[i]) for i in want])
    taught = np.array([i in known for i in want])
    sure = learn(x[taught], np.array([known[i] for i in want if i in known]), np.array([at[i] in taught_by for i in want if i in known])).predict_proba(x)[:, 1]
    rows = []
    for i, p in zip(want, sure):
        p = by_eye.get(at[i], p)
        if not buildings[i].get("rs") and (p < FLAT or p > PITCHED):
            rows.append([*at[i], int(p > PITCHED)])
    rows.sort()
    (here / "roofs.json").write_text("[\n" + ",\n".join(json.dumps(r, separators=(",", ":")) for r in rows) + "\n]\n")
    print(f"{len(want)} roofs looked at, {sum(1 - r[2] for r in rows)} flat, {sum(r[2] for r in rows)} pitched, {time.time() - start:.0f} s")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
