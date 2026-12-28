"""Lawn or asphalt between the houses beyond the edge of the map, for the ground map of public/data/outskirts.bin (T63).

Usage: python3 -I pipeline/far_yard_ground.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data; needs rasterio; a few seconds)
Run after build_outskirts.py, outer_woods.py and build_terrain.py. Running it again changes nothing. Sources: Copernicus Sentinel-2 (DAYS: summer days without a cloud, squares of 10 m; free for
every use), fetched from the open bucket "sentinel-cogs", and the land use of Overture Maps, as in build_outskirts.py.

1. The map says "industrial", "commercial" or "retail" of a whole plot with its lawns, trees and car parks, and build_outskirts.py calls all of it a yard: the game draws gravel with weeds there, and fields of
   broken slabs. From space each square is green or it is not. What is green becomes grass, what is not becomes "paved", plain asphalt: of 36 such squares looked at on the city's photo, one was gravel.
   ROUGH land stays the yard it is where it is not green.
2. terrain.js draws rock on every slope. Where one is green and a house stands near, it is a garden: "lawn", a green that hides the rock.
3. For 1 km round the map terrain.js has a coarse map of paved ground of its own, and draws the same gravel there. That ground becomes "lawn" or "paved" too.
"""
import gzip, json, os, pathlib, sys

import numpy as np
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import build_outskirts, level_streets, pack
from build_outskirts import KINDS, STRIP, YARD
from far_parks import head_of, heights
from measure_heights import M_LAT, M_LON, ORIGIN

DAYS = "20260528_S2B", "20260715_S2C", "20260824_S2C"
TILE = "https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/33/V/UE"
RED, NEAR = "B04", "B08"  # leaves are dark in red light and bright just beyond it
ROUGH = {"brownfield", "landfill", "quarry"}  # not "construction": most of those sites are finished, and asphalt; nor "railway", whose ballast is as dark as that
GREEN = 0.4          # of (near - red) / (near + red), the most of the days, for a meadow is brown once it is mown: roofs and asphalt have 0 to 0.2, lawns 0.6 to 0.9
GARDEN = 0.3         # the same beside a house on a slope, whose roof and drive are in the same squares
STEEP = 0.2          # m of rise per m: on less terrain.js draws no rock
HOME = 40            # m from the middle of a house
LAID = 0.3           # of terrain.js's own paved ground, 0 to 1: from there some of it shows
SPECK = 3            # squares: fewer in one piece, asphalt in a lawn or lawn in asphalt, are taken for what lies around


def greenness(raw, head):
    """How green each pixel of the ground map is in summer."""
    import rasterio
    from rasterio.warp import Resampling, reproject
    file = raw / "sentinel" / f"green-{'-'.join(DAYS)}.npy"
    if not file.exists():
        file.parent.mkdir(parents=True, exist_ok=True)
        os.environ.setdefault("GDAL_DISABLE_READDIR_ON_OPEN", "EMPTY_DIR")
        lon, lat = ORIGIN[0] + head["x0"] / M_LON, ORIGIN[1] - head["z0"] / M_LAT
        to = rasterio.Affine(head["pixel"] / M_LON, 0, lon, 0, -head["pixel"] / M_LAT, lat)
        days = []
        for day, satellite in (d.split("_") for d in DAYS):
            red, near = (np.zeros((head["height"], head["width"]), np.float32) for _ in range(2))
            for band, a in ((RED, red), (NEAR, near)):
                with rasterio.open(f"/vsicurl/{TILE}/{day[:4]}/{int(day[4:6])}/{satellite}_33VUE_{day}_0_L2A/{band}.tif") as source:
                    reproject(rasterio.band(source, 1), a, dst_transform=to, dst_crs="EPSG:4326", resampling=Resampling.bilinear)
            if not (red > 0).all():
                sys.exit(f"{day}: the picture does not cover all of the ground")
            days.append((near - red) / (near + red))
        np.save(file, np.max(days, 0))
    return np.load(file)


def covered(raw, head, classes):
    """The pixels whose middle lies in land of these classes."""
    from rasterio.features import rasterize
    use = build_outskirts.table(raw, "land_use")
    shapes = [g for g, c in zip(use["geometry"], use["class"]) if c in classes and g.area > 0]
    to = build_outskirts.Affine(head["pixel"], 0, head["x0"], 0, -head["pixel"], -head["z0"])
    return rasterize(shapes, (head["height"], head["width"]), transform=to, dtype="uint8") > 0


def steepness(data, whole, first, head, x, y):
    """m of rise per m, by the finer grid of the city as far as that goes, and how paved terrain.js has the ground there (0 beyond)."""
    of = lambda h, cell: np.hypot(*np.gradient(h, cell))
    at = lambda a, h: ndimage.map_coordinates(a, [(-y - h["z0"]) / h["cell"], (x - h["x0"]) / h["cell"]], order=1, mode="nearest")
    far = at(of(heights(whole, first, head) * head["scale"], head["cell"]), head)
    city = level_streets.heights(data)[0]
    buf = gzip.decompress((data / "terrain.bin").read_bytes())
    near = at(of(heights(buf, 0, city) * city["scale"], city["cell"]), city)
    paved, n = city["paved"], city["cols"] * city["rows"]
    laid = (np.frombuffer(buf, np.uint8, paved["cols"] * paved["rows"], 2 * n) >> 4).reshape(paved["rows"], paved["cols"]) / 15
    inner = (x > city["x0"]) & (x < city["x0"] + (city["cols"] - 1) * city["cell"]) & (-y > city["z0"]) & (-y < city["z0"] + (city["rows"] - 1) * city["cell"])
    return np.where(inner, near, far), np.where(inner, at(laid, {**city, "cell": city["cell"] * paved["step"]}), 0)


def without_specks(green, within):
    """The same without pieces of less than SPECK pixels."""
    for value in (True, False):
        parts, _ = ndimage.label((green == value) & within)
        small = np.bincount(parts.ravel()) < SPECK
        small[0] = False
        green = np.where(small[parts], not value, green)
    return green


def main(raw="data-raw", out="public/data"):
    raw, data = pathlib.Path(raw), pathlib.Path(out)
    path = data / "outskirts.bin"
    whole = bytearray(gzip.decompress(path.read_bytes()))
    head, first = head_of(whole)
    W, H, start = head["width"], head["height"], first + 2 * head["cols"] * head["rows"]
    ground = np.frombuffer(whole, np.uint8, W * H, start).reshape(H, W).copy()
    kind, new = ground & 7, {name: i for i, name in enumerate(KINDS)}
    x, y = np.meshgrid(head["x0"] + (np.arange(W) + 0.5) * head["pixel"], -head["z0"] - (np.arange(H) + 0.5) * head["pixel"])
    west, south, east, north = json.loads((data / "meta.json").read_text())["extent_m"]
    beyond = (x < west + STRIP) | (x > east - STRIP) | (y < south + STRIP) | (y > north - STRIP)  # the map is empty where the city itself is
    # A second run begins where the first did: at the yards of build_outskirts.py, which are those of the land use, but where that is grass.
    build_outskirts.COLUMNS = {"land_use": build_outskirts.COLUMNS["land_use"]}
    build_outskirts.fetch(raw / "outer")
    kind[kind == new["lawn"]] = new["grass"]
    yard = np.isin(kind, [new["yard"], new["paved"]]) | (kind == new["grass"]) & beyond & covered(raw, head, YARD) & ~covered(raw, head, {"grass"})
    green = greenness(raw, head)
    lawn = without_specks(green >= GREEN, yard)
    kind[yard] = np.where(lawn, new["grass"], np.where(covered(raw, head, ROUGH), new["yard"], new["paved"]))[yard]

    boxes = np.frombuffer(whole, np.uint8, 4 * head["houses"], start + W * H).reshape(4, -1).astype(int)
    right, down = boxes[0] | boxes[1] << 8, np.cumsum(boxes[2] | boxes[3] << 8) & 65535
    k, empty = head["unit"] / head["pixel"], np.ones((H, W), bool)
    empty[(down * k).astype(int).clip(0, H - 1), (right * k).astype(int).clip(0, W - 1)] = False
    home = ndimage.distance_transform_edt(empty) * head["pixel"] <= HOME
    steep, laid = steepness(data, whole, first, head, x, y)
    grass = (kind == new["grass"]) & beyond
    kind[grass & (laid >= LAID)] = new["paved"]
    kind[grass & (green >= GREEN) & (laid >= LAID) | grass & (green >= GARDEN) & home & (steep >= STEEP)] = new["lawn"]
    ground = ground & 0b11111000 | kind
    was = np.frombuffer(whole, np.uint8, W * H, start).reshape(H, W) & 7
    head["kinds"] = KINDS
    path.write_bytes(pack.compress(json.dumps(head, separators=(",", ":")).encode() + b"\n" + bytes(whole[first:start]) + ground.tobytes() + bytes(whole[start + W * H:])))
    ha = lambda m: f"{m.sum() * head['pixel'] ** 2 / 1e4:.0f} ha"
    print(f"{ha(yard)} of yards: {ha(yard & (kind == new['paved']))} paved, {ha(yard & (kind == new['yard']))} as it was, the rest green; {ha(kind == new['lawn'])} of lawn on slopes and paved ground; {(was != kind).sum()} pixels changed; {path.stat().st_size} bytes")


if __name__ == "__main__":
    main(*sys.argv[1:])
