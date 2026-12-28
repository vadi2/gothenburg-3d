"""Grass where the map says "works" but the city's aerial photo shows a lawn, beyond the old edge, for the ground map of public/data/outskirts.bin (T65).

Usage: python3 -I pipeline/outer_lawns.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
Run after build_outskirts.py, which starts that file anew. Running it again changes nothing.
The map has one outline round all of an industrial area, and the game draws bare, cracked ground in it. A square of 8 m becomes grass if more than half of what the sun reaches there is green or as brown as last year's grass.
What is a yard after all (gravel, red stone) gets its own ground in src/yards/far/. Source: Ortofoto 2025 by Göteborgs Stad, CC0.
Does outskirts.bin conflict in a merge? Take the one from main and run this again.
"""
import gzip, json, pathlib, sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from western_villas import PER_M, YEAR, Photo

# [x0, z0, x1, z1] in m, x east and z south: the ground of T65. Add yours
AREAS = [[-2000, -5144, 1000, -2544]]
GRASS, YARD = 0, 3  # their places in KINDS of build_outskirts.py
GREEN, WARM, DARK = 0.035, 0.10, 60  # parts of the brightness, as in far_ground.py; what is darker lies in shadow
FINE = 4  # pixels of the photo, half a metre


def lawns(photo, x, z, step):
    """Is most of this square grass?"""
    px = photo.crop(x, -(z + step), x + step, -z)
    n = step * PER_M // FINE
    px = px.reshape(n, FINE, n, FINE, 3).mean((1, 3))
    s = px.sum(2) + 1
    lit = s / 3 > DARK
    grass = ((2 * px[..., 1] - px[..., 0] - px[..., 2]) / s > GREEN) | ((px[..., 0] - px[..., 2]) / s > WARM)
    return lit.mean() > 0.2 and grass[lit].mean() > 0.5


def main(raw="data-raw", out="public/data"):
    path, photo = pathlib.Path(out) / "outskirts.bin", Photo(pathlib.Path(raw) / "west", YEAR)
    whole = bytearray(gzip.decompress(path.read_bytes()))
    first = whole.index(b"\n") + 1
    head = json.loads(whole[:first])
    first += 2 * head["cols"] * head["rows"]
    step, west, north, wide = int(head["pixel"]), int(head["x0"]), int(head["z0"]), head["width"]
    green = yards = 0
    for x0, z0, x1, z1 in AREAS:
        for z in range(z0, z1, step):
            for x in range(x0, x1, step):
                at = first + (z - north) // step * wide + (x - west) // step
                if whole[at] & 7 == YARD:
                    yards += 1
                    if lawns(photo, x, z, step):
                        whole[at] = whole[at] & ~7 | GRASS
                        green += 1
    if green:
        path.write_bytes(pack.compress(bytes(whole)))
    print(f"{green} of {yards} squares of works are grass now")


if __name__ == "__main__":
    main(*sys.argv[1:])
