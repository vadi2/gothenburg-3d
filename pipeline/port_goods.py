"""Containers and new cars in rows, one by one, off the city's aerial photo: where each stands, how long it is, what colour it has (T61).

Usage: python3 -I pipeline/port_goods.py RAW_DIR PLACE [look.jpg]     (needs numpy, scipy, pillow, and what western_villas.py needs)
Source: Ortofoto by Göteborgs Stad, CC0, of the year "goods_year" of pipeline/works/<place>.json: over the port the one of 2023 is far sharper than that of 2025, and goods change every day anyway.
"stacks": [x0, z0, x1, z1, the way the containers lie, degrees from east to south, m from the middle of one row to the next, how many on top of each other] and
"fleets": [[[x, z], ... round them], the way the cars point, m from one to the next in a row] say where to look; the rows, their ends and gaps it finds itself. In a list "keep_out" are boxes that hold neither.
"lorries": [x, z, turn, m from one to the next, how many] are rows of new lorries without a load, counted by eye.
Writes src/landmarks/goods/<place>.js: run it again, never edit that by hand. Tops of high stacks lean north in the photo; that is taken off by LEAN.
"""
import json, math, pathlib, sys

import numpy as np
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage, signal

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
PX = 8          # pixels to a metre
LEAN = 0.41     # m north for each metre of height, measured on tanks of known height there
TALL, LONG, SHORT = 2.6, 12.2, 6.1  # m: a container
KINDS = "WGKRONYLTBD"  # white, grey, black, red, orange, brown, yellow, leaf green, turquoise, blue, dark blue


def kind(c):
    """The letter of a colour as the photo shows it: sunlit tops are pale there."""
    r, g, b = c
    high, low = max(c), min(c)
    if high < 75:
        return "K"
    if high - low < 24:
        return "W" if high > 200 else "G" if high > 105 else "K"
    if b == high:
        return ("T" if g > b - 14 else "B") if high > 125 else "D"
    if g == high:
        return "Y" if r > g - 12 else "T" if b > g - 30 else "L"
    if g > r - 28 and b < g - 14:
        return "Y"
    return "O" if g - b > 22 else "R" if r - g > 62 else "N"


def runs(line, least, gap):
    """Where a row of True begins and ends, gaps up to `gap` closed, shorter than `least` left out."""
    line = ndimage.binary_closing(np.pad(line, gap + 1), np.ones(gap + 1))[gap + 1:-gap - 1]
    edge = np.flatnonzero(np.diff(np.concatenate(([0], line.astype(np.int8), [0]))))
    return [(a, b) for a, b in zip(edge[::2], edge[1::2]) if b - a >= least]


def straight(photo, ring, turn, thin=1):
    """The photo turned so that `turn` runs along its rows, and a function from its pixels to m east and south."""
    ring = np.array(ring, float)
    (x0, z0), (x1, z1) = ring.min(0), ring.max(0)
    a, cx, cz = math.radians(turn), (x0 + x1) / 2, (z0 + z1) / 2
    w, h = abs(x1 - x0), abs(z1 - z0)
    half_u, half_v = (w * abs(math.cos(a)) + h * abs(math.sin(a))) / 2, (w * abs(math.sin(a)) + h * abs(math.cos(a))) / 2
    u, v = np.meshgrid(np.arange(-half_u, half_u, thin / PX), np.arange(-half_v, half_v, 1 / PX))
    x, z = cx + u * math.cos(a) - v * math.sin(a), cz + u * math.sin(a) + v * math.cos(a)
    out = photo(x, z)
    out[~shapely.contains_xy(shapely.Polygon(ring), x, z)] = np.nan
    return out, lambda i, j: (cx + (i / PX - half_u) * math.cos(a) - (j / PX - half_v) * math.sin(a), cz + (i / PX - half_u) * math.sin(a) + (j / PX - half_v) * math.cos(a))


def stacks(photo, x0, z0, x1, z1, way, side, tiers):
    lean = LEAN * TALL * tiers
    im, at = straight(photo, [(x, z - lean) for x, z in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))], way)
    high, low, light = im.max(2), im.min(2), im.mean(2)
    ground = np.nanmedian(light[(high - low < 22) & (light > 150) & (light < 192)])
    seen = ((high - low > 26) | (light > ground + 20) | ((im[..., 2] - im[..., 0] > 10) & (light > 95))) & (light > 62) & (high > 85)
    step, apart, best = side * PX, side > 3, (-1, 0)
    if apart:  # grey and pale ones too: only the ground and the shadows are out
        seen = (seen | (np.abs(light - ground) > 12)) & (light > 80)
    seen = ndimage.binary_opening(seen, np.ones((9, 9)))
    change = np.nan_to_num(np.nanmean(np.abs(np.diff(light, axis=0)), 1))
    for phase in np.arange(0, step, 1):  # where the rows lie: between them it is dark, or the colour changes
        mid, edge = (np.arange(phase + s, seen.shape[0] - 2, step).astype(int) for s in (step / 2, 0))
        best = max(best, ((seen[mid].mean() - seen[edge].mean() if apart else change[edge].mean()), phase))
    slot, start = (LONG + 0.85) * PX, 0
    if apart:  # a yard where machines drive over the rows: every container has a place of its own there
        across = seen.mean(0)
        start = max(np.arange(0, slot, 1), key=lambda p: -across[np.arange(p, seen.shape[1] - 1, slot).astype(int)].mean())
    out = []
    for m in np.arange(best[1] + step / 2, seen.shape[0] - 4, step).astype(int):
        line = seen[max(m - 5, 0):m + 6].mean(0) > 0.5
        if apart:
            pieces = [(a, a + slot, 1, LONG) for a in np.arange(start, seen.shape[1] - slot + 2 * PX, slot) if line[int(a) + 6:int(a + slot) - 6].mean() > 0.4]
        else:
            pieces = []
            for a, b in runs(line, 4.6 * PX, 3):
                size = (b - a) / PX
                long = SHORT if size / SHORT < 1.6 else LONG
                pieces.append((a, b, max(1, round(size / (long + 0.4))), long))
        for a, b, n, long in pieces:
            word = ""
            for k in range(n):
                part, sure = (v[m - 5:m + 6, round(a + (k + 0.12) * (b - a) / n):round(a + (k + 0.88) * (b - a) / n)] for v in (im, seen))
                word += kind(np.nanmedian(part[sure] if sure.any() else part.reshape(-1, 3), 0))
            x, z = at((a + b) / 2, m)
            row = round(x, 1), round(z + lean, 1), way, round(max((b - a) / PX / n, long + 0.1), 2), tiers, word if long == LONG else word.lower()
            if apart and out and out[-1][1] == row[1] and abs(out[-1][0] + (len(out[-1][5]) + 1) / 2 * row[3] - x) < 0.3:  # the next one in the same row
                x = out[-1][0] + row[3] / 2
                row = (round(x, 2), *row[1:5], out.pop()[5] + word)
            out.append(row)
    return out


def whites(im):
    """How much of each line of a turned photo is white paint: most new cars are."""
    known = ~np.isnan(im[..., 0])
    return ndimage.gaussian_filter1d(((im.min(2) > 200) & known).sum(1) / np.maximum(known.sum(1), 1), 2)


def fleet(photo, ring, turn, pitch):
    best = None
    for off in np.arange(-2.5, 2.6, 0.25):  # the rows are never quite as they were measured by eye
        score = np.var(np.diff(whites(straight(photo, ring, turn + off, 6)[0])))
        if best is None or score > best[0]:
            best = score, off
    off = best[1]
    im, at = straight(photo, ring, turn + off)
    white = whites(im)
    light = im.mean(2)
    ground = np.nanmedian(light[(light > 135) & (light < 200)])
    peaks, _ = signal.find_peaks(white, distance=int(2.1 * PX), prominence=0.012)
    there = np.abs(light - ground) > 26
    out = []
    for m in peaks:
        line = np.nanmean(there[max(m - 5, 0):m + 6], 0) > 0.45
        for a, b in runs(line, 3.6 * PX, int(1.1 * PX)):
            n = max(1, round((b - a) / PX / pitch))
            word = ""
            for k in range(n):
                part = im[max(m - 5, 0):m + 6, a + round((k + 0.1) * (b - a) / n):a + round((k + 0.9) * (b - a) / n)].reshape(-1, 3)
                part = part[~np.isnan(part[:, 0])]
                tone = part.mean(1)
                top = part[tone >= np.percentile(tone, 62)].mean(0) if len(part) else np.zeros(3)  # paint, not the windows
                word += "R" if top[0] - top[1] > 45 else "W" if top.min() > 185 and (tone > 200).mean() > 0.3 else "B" if top[2] - top[0] > 22 and top[2] > 90 else "G" if top.mean() > 120 and np.abs(top - ground).max() > 14 else "K"
            x, z = at((a + b) / 2, m)
            out.append((round(x, 1), round(z, 1), round(turn + off, 1), round(max((b - a) / PX / n, 4.7), 2), word))
    return out


def clear(rows, side, long):
    """Without the rows that reach into a longer one: two places to look may overlap. side: how far apart two rows lie at least, long(row): how long one thing in it is, m."""
    kept, taken = [], []
    for r in sorted(rows, key=lambda r: -len(r[-1])):
        way, spots = np.array([math.cos(math.radians(r[2])), math.sin(math.radians(r[2]))]), []
        for k in range(len(r[-1])):
            spots.append((np.array(r[:2]) + way * (k - (len(r[-1]) - 1) / 2) * r[3], long(r)))
        if not any(abs((q - p) @ way) < (a + b) / 2 - 0.5 and abs((q - p) @ (-way[1], way[0])) < side for p, a in spots for q, b in taken if abs(q - p).max() < 14):
            kept.append(r); taken += spots
    return [r for r in rows if r in kept]


def main(raw, name, look=None):
    from western_villas import PLACES, Photo
    said = json.loads((PLACES.parent / "works" / f"{name}.json").read_text())
    spots = np.array([p for z in said.get("stacks", []) for p in (z[:2], z[2:4])] + [p for ring, *_ in said.get("fleets", []) for p in ring])
    (x0, z0), (x1, z1) = np.floor(spots.min(0)) - 16, np.ceil(spots.max(0)) + 16
    whole = Photo(raw / "west", said["goods_year"]).crop(x0, -z1, x1, -z0)
    photo = lambda x, z: whole[np.clip(((z - z0) * PX).astype(int), 0, whole.shape[0] - 1), np.clip(((x - x0) * PX).astype(int), 0, whole.shape[1] - 1)].copy()
    out = lambda x, z: any(a <= x <= c and b <= z <= d for a, b, c, d in said.get("keep_out", []))
    boxed = [r for z in said.get("stacks", []) for r in stacks(photo, *z) if not out(r[0], r[1])]
    cars = [r for z in said.get("fleets", []) for r in fleet(photo, *z) if not out(r[0], r[1])] + [(*z[:4], "H" * z[4]) for z in said.get("lorries", [])]
    boxed, cars = clear(boxed, 1.6, lambda r: LONG if r[5].isupper() else SHORT), clear(cars, 1.1, lambda r: 4.6)
    path = ROOT.parent / "src" / "landmarks" / "goods" / f"{name}.js"
    path.parent.mkdir(exist_ok=True)
    say = lambda r: "  [" + ", ".join(f"'{v}'" if isinstance(v, str) else f"{v:.10g}" for v in r) + "],\n"
    path.write_text(f"// The containers and the new cars there, one letter each, off the city's aerial photo of {said['goods_year']} (CC0) by pipeline/port_goods.py: run it again, never edit this by hand (T61).\n"
                    "/** Middle of a row, x and z; the way the containers lie, degrees from east to south; m from one to the next; how many on top of each other; their colours, small letters: 6.1 m long, not 12.2. */\nexport const STACKS = [\n" + "".join(map(say, boxed)) + "];\n"
                    "/** Middle of a row, x and z; the way the cars point, degrees from east to south; m from one to the next; their colours, H: a lorry. */\nexport const FLEETS = [\n" + "".join(map(say, cars)) + "];\n")
    print(f"{path.name}: {sum(len(r[5]) for r in boxed)} containers, {sum(len(r[4]) for r in cars)} cars in {len(cars)} rows")
    if look:
        im = Image.fromarray(whole.astype(np.uint8)); d = ImageDraw.Draw(im)
        tone = dict(zip(KINDS, ("white", "grey", "black", "red", "orange", "brown", "yellow", "lime", "cyan", "blue", "navy")))
        def mark(x, z, a, long, wide, c):
            u, v = np.array([math.cos(a), math.sin(a)]) * long / 2, np.array([-math.sin(a), math.cos(a)]) * wide / 2
            d.polygon([((x + p - x0) * PX, (z + q - z0) * PX) for p, q in (u + v, u - v, -u - v, v - u)], outline="magenta", fill=None, width=2)
            d.ellipse([(x - x0) * PX - 5, (z - z0) * PX - 5, (x - x0) * PX + 5, (z - z0) * PX + 5], fill=tone.get(c.upper(), "white"), outline="magenta")
        for x, z, way, pitch, tiers, word in boxed:
            for k, c in enumerate(word):
                s = (k - (len(word) - 1) / 2) * pitch
                mark(x + s * math.cos(math.radians(way)), z + s * math.sin(math.radians(way)) - LEAN * TALL * tiers, math.radians(way), LONG if c.isupper() else SHORT, 2.44, c)
        for x, z, turn, pitch, word in cars:
            a = math.radians(turn)
            for k, c in enumerate(word):
                s = (k - (len(word) - 1) / 2) * pitch
                mark(x + s * math.cos(a), z + s * math.sin(a), a, 4.7, 1.85, c)
        im.save(look, quality=85)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
