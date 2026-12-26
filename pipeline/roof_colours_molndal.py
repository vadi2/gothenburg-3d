"""The colours of the roofs in Mölndal, beyond the city's border: there the City of Gothenburg's photo of 2025 is blank, and roof_colours.py leaves them out.
The city's photo of 2021 (CC0) goes on across the border. This reads the same roofs off that one and writes them to roofs.json.

Usage: python3 -I pipeline/roof_colours_molndal.py [RAW_DIR] [DATA_DIR] [WEST EAST]   (defaults: data-raw public/data -4000 3760; needs pillow and numpy)
Run after roof_colours.py. WEST and EAST are metres east of the middle of the map. It fetches one tile per square kilometre into RAW_DIR/orto, about 1 MB each.
Only roofs that are white or missing in roofs.json are read, so nothing in the city changes and running it twice changes nothing.
"""
import json, math, pathlib, sys, time, urllib.request

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
import roof_colours as city

WMS = city.WMS.replace("orto_2025", "orto_2021").replace("image/png", "image/jpeg")
SOUTH, BLANK = city.BLANK_SOUTH, "#ffffff"  # the photo of 2025 ends about there (north, m)
# The lean of the houses, as in roof_colours.py: two lines of flight, and the seam between their photos. Fitted by eye to 40 houses over 8 m.
LINES, SEAM, FLIGHT = (-3240, -4075), (-3450, -3490), 1300
# The photo of 2021 is paler than that of 2025: roofs are made this much darker, and their distance from grey this much larger. From the medians of
# 1,015 roofs just north of the border, which both photos show: 574 grey ones and 441 of tiles.
DARKER, COLOUR = .92, 1.4
# Grey roofs come out of that greener than they are in the photo of 2025 (118, 127, 122 where that has 112, 120, 128), and the game takes a greenish
# grey for verdigris. Fully corrected where red is no stronger than blue, not at all on tiles.
GREY = np.array([112 / 118, 120 / 126.5, 128 / 122.2])


def leans(north):
    return [(north - line) / FLIGHT for line, use in zip(LINES, (north > SEAM[1], north < SEAM[0])) if use]


def fetch(folder, lon, lat, tiles):
    """As city.fetch, for the photo of 2021."""
    kx, m = city.M_PER_DEG * math.cos(math.radians(lat)), city.TILE
    folder.mkdir(parents=True, exist_ok=True)
    paths = {}
    for i, j in sorted(tiles):
        path = paths[i, j] = folder / f"orto2021_{i}_{j}.jpg"
        if path.exists():
            continue
        box = (lon + i * m / kx, lat + j * m / city.M_PER_DEG, lon + (i + 1) * m / kx, lat + (j + 1) * m / city.M_PER_DEG)
        with urllib.request.urlopen(f"{WMS}&width={city.PX}&height={city.PX}&bbox={','.join(f'{v:.8f}' for v in box)}", timeout=180) as r:
            data = r.read()
        if data[:3] != b"\xff\xd8\xff":
            sys.exit(f"no picture for tile {i},{j}: {data[:300]}")
        path.write_bytes(data)
        print(path.name, len(data), flush=True)
        time.sleep(1)
    return paths


def read(b, photo):
    """The roof's colour in the photo of 2021, in the tones of the photo of 2025, or None."""
    fits = city.roof_pixels(b, photo)
    pixels = city.roof_pixels(b, photo, int(np.argmax(fits)))
    col = city.dominant(pixels)
    if col is None or (pixels.min(1) >= 254).mean() > .05:
        return None  # too small or dark, or this photo ends across the roof and is white from there on
    if col[1] >= col[0] and col[1] > 1.2 * col[2]:
        return None  # the grass round a shed
    col = np.clip(DARKER * (col.mean() + COLOUR * (col - col.mean())), 1, 255)
    return np.clip(col * GREY ** np.clip((1.25 - col[0] / col[2]) / .25, 0, 1), 0, 255)


def written(col):
    """As in roofs.json, in steps of 8."""
    r, g, blue = (min(255, int(v / 8 + .5) * 8) for v in col)
    if r < g == blue <= r + 16:
        g -= 8  # a dark grey that the rounding made greenish would pass for verdigris
    return f"#{r:02x}{g:02x}{blue:02x}"


def tiles_of(b):
    r = b["r"][0]
    lean = b["h"] / 10 * .46 + 1
    return {(math.floor(x / city.TILE), math.floor(y / city.TILE)) for x in (min(r[::2]) / 10 - 1, max(r[::2]) / 10 + 1) for y in (min(r[1::2]) / 10 - lean, max(r[1::2]) / 10 + lean)}


def main(raw, data, west, east):
    meta = json.loads((data / "meta.json").read_text())
    path = data / "roofs.json"
    roofs = {tuple(r["p"]): r for r in json.loads(path.read_text())["roofs"]}
    houses = [b for b in json.loads((data / "buildings.json").read_text())["buildings"]
              if city.middle(b)[1] < SOUTH and west <= city.middle(b)[0] < east and roofs.get(city.middle_m(b), {"k": BLANK})["k"] == BLANK]
    if not houses:
        sys.exit("nothing to read")
    lon, lat = meta["origin"]
    photo = city.Photo(fetch(raw / "orto", lon, lat, set().union(*map(tiles_of, houses))))
    city.leans = leans
    n = 0
    for b in houses:
        col = read(b, photo)
        if col is None:
            roofs.pop(city.middle_m(b), None)  # too dark to read: better the map's colour than white
            continue
        middle = city.middle_m(b)
        roofs[middle] = {**roofs.get(middle, {"p": list(middle)}), "k": written(col)}
        n += 1
    pack.write_layer(path, {"roofs": [roofs[p] for p in sorted(roofs, key=lambda p: (p[0] // 256, p[1], p[0]))]})
    print(f"{n} of {len(houses)} roofs read")


if __name__ == "__main__":
    a = sys.argv[1:]
    main(pathlib.Path(a[0] if a else "data-raw"), pathlib.Path(a[1] if len(a) > 1 else "public/data"), *(map(float, a[2:4]) if len(a) > 3 else (-4000, 3760)))
