"""Roof colours read where the roofs stand in the aerial photo of 2021, for villas in Partille. The photo is no true map: high things lean away from the point below the aeroplane, a roof by 1 to 4 m. unsurveyed.py looks for that too,
but lets a house's garage and those next door have a say, which hardly lean. In western Sävedalen it often stopped halfway, and took the wall or the terrace behind for the roof: dark roofs came out pale blue, red ones pink.

Usage: python3 -I pipeline/leaning_roofs.py RAW_DIR pipeline/far/<place>-houses.json ...   (changes "k" in the lists, a house a line; twice changes nothing. The photos are kept in RAW_DIR/west)
So far for savedalen-west alone: in the other lists of Sävedalen it changes little, for better or worse. Then: python3 -I pipeline/far_layers.py
Every house of the list and its neighbours are moved by the same shift for a metre of height, and the shift where their outlines meet the most edges in the photo counts. The photo is put together from many pictures, each with a lean
of its own; so near houses count more, and a house's own edges again. Garages and sheds are low and keep their colour. The tones are those of the photo of 2025 (roof_tone.py). Source: orto_2021 by Göteborgs Stad, CC0.
"""
import json, pathlib, sys

import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from western_villas import PER_M, Photo, colour

LEANS = np.arange(-1.2, 1.21, 0.1)  # m of shift for a metre of height
EDGE, NEAR, OWN = 11, 70, 0.05  # m round a house that is looked at; m within which other houses count; what the house's own edges count, against all others together
SLIP = 2  # steps of LEANS by which a house may leave what its neighbours say
LOW = 32  # dm: lower than this is a garage or shed

BY_EYE = [(5714, -2325, "#b04c38"), (5662, -2474, "#606468"), (5461, -2147, "#4c5860"), (5669, -1426, "#586064"), (5735, -1483, "#a87058")]  # x, z, colour: where the outline still lands on the garden, the wall or the shady side


def edges(ring, high, px, west, north):
    """How strong the edges of the photo are along the outline for every shift of LEANS, east and north, less their mean and over their spread."""
    soft = np.asarray(Image.fromarray(px).filter(ImageFilter.GaussianBlur(2.5)), float)
    down, right = np.gradient(soft, axis=0), np.gradient(soft, axis=1)
    at, across = [], []
    for a, b in zip(ring, np.roll(ring, -1, 0)):
        if (long := np.hypot(*(b - a))) > 0.3:
            t = (np.arange(n := max(2, int(long * 3))) + 0.5) / n
            at.append(a + (b - a) * t[:, None])
            across.append(np.tile([(b - a)[1] / long, -(b - a)[0] / long], (n, 1)))
    (x, y), (nx, ny) = np.concatenate(at).T, np.concatenate(across)[..., None].transpose(1, 0, 2)
    score = np.zeros((len(LEANS), len(LEANS)))
    for i, east in enumerate(LEANS * high):
        for j, up in enumerate(LEANS * high):
            u, v = ((x + east - west) * PER_M).astype(int).clip(0, px.shape[1] - 1), ((north - y - up) * PER_M).astype(int).clip(0, px.shape[0] - 1)
            score[i, j] = np.minimum(np.abs(right[v, u] * nx - down[v, u] * ny).sum(1), 60).mean()
    return (score - score.mean()) / (score.std() + 1e-6)


def leaning(houses, photo):
    """For every house its outline (m, east and north), how far it lies beside that in the photo, and the photo round it with its north-western corner."""
    rings, views = [np.array(h["r"], float).reshape(-1, 2) / 10 for h in houses], []
    for ring in rings:
        (west, south), (east, north) = (ring.min(0) - EDGE).round(), (ring.max(0) + EDGE).round()
        views.append((np.asarray(photo.crop(west, south, east, north)).astype("uint8"), west, north))
    scores = np.array([edges(r, h["h"] / 10, *v) for r, h, v in zip(rings, houses, views)])
    middles = np.array([r.mean(0) for r in rings])
    for n, (ring, house, view) in enumerate(zip(rings, houses, views)):
        weight = np.exp(-((middles - middles[n]) ** 2).sum(1) / NEAR**2)
        weight[n] = 0
        both = np.tensordot(weight, scores, 1) / max(weight.sum(), 1) + OWN * scores[n]
        if weight.sum() > 1:  # near what the neighbours say: alone, a house slips by half a roof, from its eaves to its ridge
            i, j = np.unravel_index(both.argmax(), both.shape)
            both = np.where(np.hypot(*(np.indices(both.shape) - [[[i]], [[j]]])) <= SLIP, both + scores[n], -np.inf)
        yield ring, LEANS[list(np.unravel_index(both.argmax(), both.shape))] * house["h"] / 10, *view


def roof(px, ring):
    """The colour of the roof there. A grey one that came out with less green than red and blue is plain grey: in the game it would look purple."""
    if not (k := colour(px, ring, 1)):
        return k
    r, g, b = (int(k[c:c + 2], 16) for c in (1, 3, 5))
    return f"#{r:02x}{min(r, b):02x}{b:02x}" if g < min(r, b) and abs(r - b) <= 24 else k


def main(raw, *lists):
    photo = Photo(pathlib.Path(raw) / "west", 2021)
    for path in map(pathlib.Path, lists):
        lines, high = path.read_text().splitlines(), {}
        for n, line in enumerate(lines):
            row = line.strip().rstrip(",")
            if row.startswith("{") and '"k"' in row and (house := json.loads(row))["h"] >= LOW and house["c"] == "detached":
                high[n] = house
        changed = 0
        for (n, house), (ring, shift, px, west, north) in zip(high.items(), leaning(list(high.values()), photo)):
            at = np.array([(ring[:, i].min() + ring[:, i].max()) / 2 for i in (0, 1)]) * (1, -1)
            k = next((k for x, z, k in BY_EYE if np.hypot(*(at - (x, z))) < 3), None) or roof(px, [((x - west) * PER_M, (north - y) * PER_M) for x, y in ring + shift])
            if k and k != house["k"]:
                lines[n] = lines[n].replace(house["k"], k)
                changed += 1
        path.write_text("\n".join(lines) + "\n")
        print(f"{path.name}: {changed} of {len(high)} roofs changed")


if __name__ == "__main__":
    main(*sys.argv[1:])
