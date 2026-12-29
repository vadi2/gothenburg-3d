"""The roofs of houses in lists, read off the city's aerial photo of 2021 (CC0) in the tones of that of 2025, as roof_tone.py explains: for Mölndal, where the newer photo is blank and the older one ends near z 4750.

Usage: python3 -I pipeline/roofs_2021.py RAW_DIR LIST.json ...   (changes "k" in the lists, one house a line; needs pillow, numpy and what western_villas.py needs. RAW_DIR: data-raw, the pictures are kept there)
A roof keeps its colour where the photo ends across it, where a tree hides it (it would be green), and where too little of it is lit. Running it twice changes nothing.
Then: python3 -I pipeline/mapped_places.py for lists in mapped/homes; krokslatt_sheds.py public/data LIST.json for kristinedal.json, whose houses are in the city's own layers; and far_layers.py.
kikas-hill.json has one colour for all, the middle of what this reads there, also in its look.
"""
import io, json, math, pathlib, sys, time, urllib.request

import numpy as np
from PIL import Image

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from western_villas import PHOTOS, colour

ROOT = pathlib.Path(__file__).resolve().parent.parent
LON, LAT = json.loads((ROOT / "public/data/meta.json").read_text())["origin"]
M = 111320
SIDE, EDGE, PX = 200, 40, 5  # m of a picture, and more round it for roofs across its border; pixels to a metre


def picture(folder, i, j):
    """The square i, j of SIDE m with EDGE m round it, as an array."""
    path = folder / f"roofs2021_{i}_{j}.jpg"
    if not path.exists():
        kx, wide = M * math.cos(math.radians(LAT)), (SIDE + 2 * EDGE) * PX
        west, south = i * SIDE - EDGE, j * SIDE - EDGE
        box = (LON + west / kx, LAT + south / M, LON + (west + SIDE + 2 * EDGE) / kx, LAT + (south + SIDE + 2 * EDGE) / M)
        data = urllib.request.urlopen(f"{PHOTOS}&layers=orto_2021&width={wide}&height={wide}&bbox={','.join(f'{v:.8f}' for v in box)}", timeout=180).read()
        if data[:3] != b"\xff\xd8\xff":
            raise SystemExit(f"no picture for {i},{j}: {data[:200]}")
        path.write_bytes(data)
        time.sleep(0.5)
    return np.asarray(Image.open(path).convert("RGB"))


def read(ring, folder):
    """The colour of the roof with this outline (m, x east and y north), or None."""
    i, j = (int(v // SIDE) for v in ring.mean(0))
    px = picture(folder, i, j)
    at = np.column_stack([ring[:, 0] - i * SIDE + EDGE, (j + 1) * SIDE + EDGE - ring[:, 1]]) * PX
    (x0, y0), (x1, y1) = np.maximum(at.min(0).astype(int), 0), at.max(0).astype(int) + 1
    if (px[y0:y1, x0:x1].min(2) >= 254).mean() > 0.05:
        return None  # the photo ends here
    k = colour(px, [tuple(p) for p in at], 1)
    if not k:
        return None
    r, g, b = (int(k[c:c + 2], 16) for c in (1, 3, 5))
    return None if g > r and g > b + 8 else k


def main(raw, *files):
    folder = pathlib.Path(raw) / "orto-2021"
    folder.mkdir(parents=True, exist_ok=True)
    for file in map(pathlib.Path, files):
        lines, changed, light = file.read_text().splitlines(), 0, []
        for n, line in enumerate(lines):
            row = line.strip().rstrip(",")
            if '"k"' not in row or not row.startswith("{"):
                continue
            b = json.loads(row)
            k = read(np.array(b["r"] if not isinstance(b["r"][0], list) else b["r"][0], float).reshape(-1, 2) / 10, folder)
            if k:
                light.append([sum(int(v[c:c + 2], 16) for c in (1, 3, 5)) / 3 for v in (b["k"], k)])
                changed += k != b["k"]
                lines[n] = line.replace(f'"{b["k"]}"', f'"{k}"', 1)
        file.write_text("\n".join(lines) + "\n")
        print(f"{file.name}: {len(light)} roofs read, {changed} changed; their middle brightness was {np.median(light, 0)[0]:.0f} and is {np.median(light, 0)[1]:.0f}")


if __name__ == "__main__":
    main(*sys.argv[1:])
