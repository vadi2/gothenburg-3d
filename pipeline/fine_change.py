"""Takes over only what a change of yours does to terrain-fine.bin, and leaves the rest of the city's ground as it is.

level_streets.py makes the whole file, also from streets that others have changed since it last ran: their ground would move with yours. So run it twice, on copies of
public/data: once as `main` has it, once with your change. This adds the difference between the two to the file in public/data, also to its patches with steps of 1 m
(sharp_steps.py), which stay where they are: for new ones run that script afterwards.

Usage: python3 -I pipeline/fine_change.py WITHOUT WITH public/data   (three folders, each with a terrain-fine.bin; the last also with terrain.json)
"""
import gzip, json, pathlib, sys
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from level_streets import pack, patch_bytes  # noqa: E402

LEAST = 3  # cm: up to that is no change


def read(path, sharp=False):
    """{cell: corrections in cm} of a terrain-fine.bin, as level_streets.py describes it, and N. sharp: of the patches with steps of 1 m; none, and 0, if it has no such patches."""
    raw = gzip.decompress(path.read_bytes())
    if sharp:
        count, n = np.frombuffer(raw[:8], "<u4").astype(int)
        raw = raw[8 + 4 * count + 2 * count * (n + 1) ** 2:]
        if not raw:
            return {}, 0
    count, n = np.frombuffer(raw[:8], "<u4").astype(int)
    size = count * (n + 1) ** 2
    body = np.frombuffer(raw[8 + 4 * count:][:2 * size], np.uint8).astype(int)
    z = body[:size] | body[size:2 * size] << 8
    patch = ((z >> 1) ^ -(z & 1)).reshape(count, n + 1, n + 1).cumsum(axis=1).cumsum(axis=2)
    return dict(zip(np.frombuffer(raw[8:8 + 4 * count], "<u4").cumsum().tolist(), patch)), n


def patches(path):
    """The patch that the game uses in a cell, in cm, and its steps, as a function of the cell: the sharp one if there is one."""
    (fine, n), (sharp, m) = read(path), read(path, sharp=True)
    none = np.zeros((n + 1, n + 1))
    return lambda cell: (sharp[cell], m) if cell in sharp else (fine.get(cell, none), n)


def write(path, fine, n, sharp={}, m=0):
    """The opposite of read(), for both kinds of patches."""
    out = b""
    for kind, steps in ((fine, n), (sharp, m)):
        cells = np.array(sorted(c for c, v in kind.items() if v.any()))
        if len(cells):
            out += patch_bytes(cells, np.array([kind[c] for c in cells]), steps)
    path.write_bytes(pack(out))


def finer(patch, n, m):
    """A patch of n steps with m steps, between them as the game does it."""
    at = np.arange(m + 1) * n / m
    share = np.maximum(1 - np.abs(at[:, None] - np.arange(n + 1)), 0)
    return share @ patch @ share.T


def sealed(fine, n, cols):
    """The same patches without the cracks that a change leaves where it stops at LEAST: along a cell without a patch they are 0 there, and two that meet have the mean of both."""
    out = {c: v.copy() for c, v in fine.items()}
    for cell, patch in fine.items():
        for j, i in np.ndindex(patch.shape):
            if 0 < j < n and 0 < i < n:
                continue
            downs, rights = ([k for k in (-1, 0, 1) if k == 0 or a == {-1: 0, 1: n}[k]] for a in (j, i))
            there = [fine[c][j - n * k, i - n * m] if (c := cell + k * cols + m) in fine else 0 for k in downs for m in rights]
            low, high = min(there), max(there)
            if low < high <= low + LEAST:
                out[cell][j, i] = 0 if low <= 0 <= high else round((low + high) / 2)
    return out


def main(without, with_, target):
    sharp, m = read(target / "terrain-fine.bin", sharp=True)
    (a, n), (b, _), (now, _) = (read(folder / "terrain-fine.bin") for folder in (without, with_, target))
    none = np.zeros((n + 1, n + 1), int)
    moved = [c for c in a.keys() | b.keys() if np.abs(b.get(c, none) - a.get(c, none)).max() > LEAST]
    if any(np.array_equal(now.get(c, none), b.get(c, none)) for c in moved):
        sys.exit("your change is in the target already: a second time would double it")
    new = sealed({**now, **{c: now.get(c, none) + b.get(c, none) - a.get(c, none) for c in moved}}, n, json.loads((target / "terrain.json").read_text())["cols"])
    for cell in sharp:
        by = new.get(cell, none) - now.get(cell, none)
        sharp[cell] = np.round(sharp[cell] + finer(by, n, m)).astype(int)
    write(target / "terrain-fine.bin", new, n, sharp, m)
    print(f"{len(moved)} of {len(new)} patches changed")


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:4]))
