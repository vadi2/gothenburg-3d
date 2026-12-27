"""Takes over only what a change of yours does to terrain-fine.bin, and leaves the rest of the city's ground as it is.

level_streets.py makes the whole file, also from streets that others have changed since it last ran: their ground would move with yours. So run it twice, on copies of
public/data: once as `main` has it, once with your change. This adds the difference between the two to the file in public/data.

Usage: python3 -I pipeline/fine_change.py WITHOUT WITH public/data   (three folders, each with a terrain-fine.bin)
"""
import gzip, pathlib, sys
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from level_streets import pack_patches  # noqa: E402

LEAST = 3  # cm: up to that is no change


def read(path):
    """{cell: corrections in cm} of a terrain-fine.bin, as level_streets.py describes it, and N."""
    raw = gzip.decompress(path.read_bytes())
    count, n = np.frombuffer(raw[:8], "<u4").astype(int)
    size, body = count * (n + 1) ** 2, np.frombuffer(raw[8 + 4 * count:], np.uint8).astype(int)
    z = body[:size] | body[size:2 * size] << 8
    patch = ((z >> 1) ^ -(z & 1)).reshape(count, n + 1, n + 1).cumsum(axis=1).cumsum(axis=2)
    return dict(zip(np.frombuffer(raw[8:8 + 4 * count], "<u4").cumsum().tolist(), patch)), n


def main(without, with_, target):
    (a, n), (b, _), (now, _) = (read(folder / "terrain-fine.bin") for folder in (without, with_, target))
    none = np.zeros((n + 1, n + 1), int)
    moved = [c for c in a.keys() | b.keys() if np.abs(b.get(c, none) - a.get(c, none)).max() > LEAST]
    if any(np.array_equal(now.get(c, none), b.get(c, none)) for c in moved):
        sys.exit("your change is in the target already: a second time would double it")
    for cell in moved:
        now[cell] = now.get(cell, none) + b.get(cell, none) - a.get(cell, none)
    cells = np.array(sorted(c for c, v in now.items() if v.any()))
    (target / "terrain-fine.bin").write_bytes(pack_patches(cells, np.array([now[c] for c in cells]), n))
    print(f"{len(moved)} of {len(cells)} patches changed")


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:4]))
