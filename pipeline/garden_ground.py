"""Grass where the city's aerial photo shows it, instead of paving, in districts of villas and small blocks of flats (T56; T28 for Team A's).

Usage: python3 -I pipeline/garden_ground.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, scipy, pillow)
Run after build_terrain.py and estate_lawns.mjs. Running it twice changes nothing.

build_terrain.py paves wherever houses stand close together. That is right for the old town and wrong for streets of villas, whose houses stand in gardens.
Only the "how paved" half of the map in terrain.bin changes, and it only ever gets greener: see build_terrain.py for the format.
Source: Ortofoto 2025 by Göteborgs Stad, CC0, taken before the leaves came out. Streets, houses and water do not count.
Unlike estate_lawns.mjs it also greens the ground beside shops and restaurants, but only as far as the photo shows grass there: Björcksgatan has front gardens.
Does terrain.bin conflict in a merge? Take the one from main and run this again.
"""
import gzip, json, math, pathlib, re, sys, urllib.request

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from roof_colours import M_PER_DEG, WMS

# Outlines in metres east and north, corner by corner, one for each district that is not taken whole from the map
AREAS = {
    "Kålltorp": [3130, 1870, 3240, 1690, 3380, 1560, 3390, 1480, 3235, 1270, 3400, 1120, 3480, 1050, 3375, 430, 3420, -125, 3800, -125, 3800, 1890, 3420, 1850],
    "Krokslätt": [1036, -3247, 1068, -3246, 1056, -3274, 1126, -3253, 1188, -3273, 1881, -3217, 1964, -3272, 1975, -3365, 2293, -3284, 2253, -3210, 2423, -3163, 2404, -3113, 2365, -2831, 1830, -1589, 1677, -1619, 1679, -1675, 1504, -1723, 1379, -1533, 1212, -1223, 1226, -1327, 1140, -1352, 1158, -1529, 1196, -1588, 1276, -1849, 1276, -1910, 1178, -2231, 1134, -2300, 1081, -2339, 950, -2383, 810, -2405, 777, -2402, 746, -2381, 661, -2427, 641, -2432, 627, -2411, 596, -2424, 705, -2657, 729, -2649, 784, -2825, 915, -2999, 1012, -2969, 1051, -3086],
    "Landala Egnahem": [328, -1974, 205, -1970, 204, -1921, 112, -2005, 114, -2061, 188, -2138, 241, -2228, 317, -2474, 398, -2550, 437, -2567, 534, -2582, 611, -2701, 647, -2807, 775, -2796, 729, -2649, 705, -2657, 596, -2424, 627, -2411, 613, -2381, 564, -2394, 528, -2312],
    "Landala": [-8, -1448, -202, -1472, -280, -1654, -238, -1688, -102, -1696, -108, -1689, 22, -1664, 203, -1835, 205, -1970, 328, -1974, 403, -1906, 420, -1641, 349, -1425, 244, -1175, 206, -1235, 139, -1296, 48, -1330, -13, -1338],
    "Johanneberg": [564, -2394, 613, -2381, 641, -2432, 746, -2381, 777, -2402, 810, -2405, 950, -2383, 1081, -2339, 1134, -2300, 1178, -2231, 1276, -1910, 1276, -1849, 1196, -1588, 1158, -1529, 1129, -1541, 1050, -1437, 958, -1469, 955, -1510, 898, -1604, 853, -1616, 799, -1549, 747, -1516, 776, -1355, 766, -1333, 714, -1315, 611, -1398, 377, -1519, 420, -1641, 403, -1906, 328, -1974, 528, -2312],
    "Skår": [3772, -2496, 3900, -2498, 3900, -1300, 2839, -1356, 2824, -960, 2756, -816, 2539, -867, 2177, -881, 2126, -903, 2090, -947, 1923, -1014, 1926, -990, 1901, -972, 1895, -887, 1744, -961, 1760, -1037, 1717, -1042, 1719, -1067, 1830, -1589, 2060, -1760, 2290, -1800, 2290, -2000, 2093, -2200, 2235, -2529, 2397, -2292, 2440, -2135, 2698, -2437, 3231, -2221, 3219, -2083, 3049, -1952, 3000, -1788, 3301, -1924, 3514, -1766, 3606, -2169, 3673, -2279, 3783, -2365, 3759, -2391, 3822, -2442],  # without the motorway junction in the west
    "Kallebäck": [2397, -2292, 2235, -2529, 2365, -2831, 2404, -3113, 2471, -3099, 2500, -3184, 2532, -3184, 2565, -3272, 2771, -3291, 2777, -3305, 2976, -3311, 3071, -3497, 3171, -3625, 3324, -3786, 3363, -3756, 3356, -3521, 3513, -3533, 3587, -3502, 3713, -3550, 3819, -3537, 3818, -3558, 3900, -3565, 3900, -2498, 3772, -2496, 3822, -2442, 3759, -2391, 3783, -2365, 3673, -2279, 3606, -2169, 3514, -1766, 3301, -1924, 3000, -1788, 3049, -1952, 3219, -2083, 3231, -2221, 2698, -2437, 2440, -2135],
    "Högsbohöjd, between the terraces": [-3340, -3740, -3250, -3740, -3250, -3835, -3340, -3835],
    "Högsbohöjd, the rock by the gravel path": [-2560, -3725, -2505, -3725, -2505, -3815, -2560, -3815],
}
ALL = (-9999, 9999)
# Districts with their outline in src/ui/map/districts.js, and how far west and east in them (m): the rest of Kvillebäcken and of Gamlestaden is industry and docks (T28)
WHOLE = {"Kvillebäcken": (-9999, -1260), "Gamlestaden": (1650, 9999), **dict.fromkeys((
    "Rambergsstaden", "Brunnsbo", "Slätta Damm", "Kärrdalen", "Jättesten", "Kyrkbyn", "Sanna", "Kungsladugård",
    "Lunden", "Härlanda", "Bagaregården", "Redbergslid", "Olskroken", "Överås", "Kärralund"), ALL)}
WORKS = {"industrial", "commercial", "retail", "railway", "construction", "brownfield"}  # stay as they are, as in build_terrain.py: pale concrete looks like dry grass
PX = 2000                    # pixels of a tile of 1 km
WIDE = {"primary": 12, "secondary": 11, "tertiary": 9, "footway": 2, "path": 2, "cycleway": 3, "service": 4}  # m, others 7
GREEN = 0.03                 # (green - the mean of red and blue) / brightness, from where it is grass, moss or a hedge
NEAR = 14                    # m, the sigma of the blur that gives each point of the map the share of green round it
SEEN = 0.1                   # share of open ground round a point below which the photo tells little: a strip along a big roof or a quay
PAVED, LAWN = 0.15, 0.55     # share of green ground: up to the first it stays as paved as it was, from the second on it is all lawn


def photo(raw, meta, i, j):
    path = raw / "orto" / f"orto2025_{i}_{j}.png"  # as in roof_colours.py
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        lon, lat = meta["origin"]
        kx = M_PER_DEG * math.cos(math.radians(lat))
        box = (lon + i * 1000 / kx, lat + j * 1000 / M_PER_DEG, lon + (i + 1) * 1000 / kx, lat + (j + 1) * 1000 / M_PER_DEG)
        data = urllib.request.urlopen(f"{WMS}&width={PX}&height={PX}&bbox={','.join(f'{v:.8f}' for v in box)}", timeout=180).read()
        if data[:4] != b"\x89PNG":
            sys.exit(f"no picture for tile {i},{j}: {data[:300]}")
        path.write_bytes(data)
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.float32) / 255


def main(raw, data):
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    meta, head = load("meta"), load("terrain")
    houses, roads, land, water = load("buildings")["buildings"], load("roads")["segments"], load("landuse")["landuse"], load("water")["water"]
    terrain = bytearray(gzip.decompress((data / "terrain.bin").read_bytes()))
    paved, start = head["paved"], head["cols"] * head["rows"] * 2
    side = head["cell"] * paved["step"]
    mapped = re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", (pathlib.Path(__file__).resolve().parent.parent / "src/ui/map/districts.js").read_text())
    areas = [(n, o, ALL) for n, o in AREAS.items()]
    for name, flat in mapped:
        if name in WHOLE:
            areas.append((name, [int(v) * (-1 if n % 2 else 1) for n, v in enumerate(flat.split(","))], WHOLE[name]))  # z counts south
    if missing := WHOLE.keys() - {name for name, _ in mapped}:
        sys.exit(f"not in districts.js: {missing}")
    for place, outline, (first, last) in areas:
        xs, ys = outline[::2], outline[1::2]
        i0, j0, i1, j1 = min(xs) // 1000, min(ys) // 1000, max(xs) // 1000 + 1, max(ys) // 1000 + 1
        k, west, north = PX / 1000, i0 * 1000, j1 * 1000
        at = lambda flat, unit=1: [((flat[n] / unit - west) * k, (north - flat[n + 1] / unit) * k) for n in range(0, len(flat), 2)]
        size = ((i1 - i0) * PX, (j1 - j0) * PX)
        mask = Image.new("1", size, 1)
        d = ImageDraw.Draw(mask)
        for r in [b["r"][0] for b in houses] + [o["r"][0] for o in water if o.get("r")]:
            if min(r[::2]) < i1 * 10000 and max(r[::2]) > i0 * 10000 and min(r[1::2]) < j1 * 10000 and max(r[1::2]) > j0 * 10000:
                d.polygon(at(r, 10), fill=0)
        for s in roads:
            if len(s["p"]) >= 4 and s["t"] != "water":
                d.line(at(s["p"], 10), fill=0, width=round((s["w"] / 10 if s.get("w") else WIDE.get(s.get("c"), 7)) * k) + 2, joint="curve")
        ground = np.array(mask, dtype=np.float32)
        lawn = np.zeros_like(ground)
        for i in range(i0, i1):
            for j in range(j0, j1):
                a = ndimage.gaussian_filter(photo(raw, meta, i, j), (1.5, 1.5, 0))
                r, c = (j1 - 1 - j) * PX, (i - i0) * PX
                lawn[r:r + PX, c:c + PX] = (a[..., 1] - (a[..., 0] + a[..., 2]) / 2) / (a.mean(2) + 0.02) > GREEN
                lawn[r:r + PX, c:c + PX] *= a[..., 1] > a[..., 2]  # asphalt in the shade is blue
        lawn *= ground
        blur = lambda m: ndimage.gaussian_filter(m, NEAR * k)
        share = blur(lawn) / np.maximum(blur(ground), SEEN)
        ring = Image.new("1", size)
        ImageDraw.Draw(ring).polygon(at(outline), fill=1)
        for o in land:
            if o["c"] in WORKS:
                ImageDraw.Draw(ring).polygon(at(o["r"][0], 10), fill=0)
        ring = np.array(ring)
        cells = green = 0
        for row in range(paved["rows"]):
            for col in range(paved["cols"]):
                c, r = int((head["x0"] + col * side - west) * k), int((head["z0"] + row * side + north) * k)
                if not (0 <= c < size[0] and 0 <= r < size[1] and ring[r, c] and first <= head["x0"] + col * side <= last):
                    continue
                n = start + row * paved["cols"] + col
                was, most = terrain[n] >> 4, round(15 * (1 - min(1, max(0, (share[r, c] - PAVED) / (LAWN - PAVED)))))
                cells += 1
                if was > most:
                    terrain[n] = most * 16 + (terrain[n] & 15)
                    green += (was - most) / 15
        print(f"{place}: {cells} squares of {side} m, {np.average(share[ring]):.0%} of the ground green, {green * side * side / 1e4:.0f} ha less paving")
    (data / "terrain.bin").write_bytes(gzip.compress(bytes(terrain), 9, mtime=0))


if __name__ == "__main__":
    main(*(pathlib.Path(v) for v in (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
