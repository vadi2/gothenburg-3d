"""Grass, not paving, on the banks and in the cuttings of the tramways that run on land of their own.

Usage: python3 -I pipeline/tram_banks.py [DATA_DIR]    (default: public/data; needs numpy, scipy, shapely, rasterio)
Run after build_terrain.py. Running it twice changes nothing.

The map calls the land of such a tramway "railway", like the big yards of the trains, and build_terrain.py paves those: that put grey patches into the
grass and the woods along Delsjövägen, Kungsladugårdsgatan and through Guldheden. build_terrain.py now leaves the banks out itself; this takes them out of the
terrain.bin that is there. Only the "how paved" half of its map changes, and it only gets greener: see build_terrain.py for the format.
"""
import gzip, json, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out

WIDE = 40.0  # m: a tramway's own land is narrower than this everywhere; where it is wider, it is a depot, and that is paved
SQUARES = [(2360, 2287)]  # m east and north, a point on tramway land that is a paved square in the city's aerial photo of 2025: Gamlestads torg


def banks(land, segments):
    """The pieces of railway land that hold trams, but no trains, no depot and no square."""
    from build_terrain import poly, ring
    tracks = [(s.get("c"), shapely.LineString(ring(s["p"]))) for s in segments if s["t"] == "rail" and len(s["p"]) >= 4]
    found = []
    for item in land:
        if item["c"] == "railway":
            shape = poly(item["r"])
            kinds = {kind for kind, line in tracks if line.intersects(shape)}
            if kinds == {"tram"} and shape.buffer(-WIDE / 2).is_empty and not any(shape.distance(shapely.Point(at)) < 5 for at in SQUARES):
                found.append(item)
    return found


def main(data):
    from build_terrain import CELL, PAVED_LAND, coarse, coverage, paved_by_houses, poly
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    head, land = load("terrain"), load("landuse")["landuse"]
    trams = banks(land, load("roads")["segments"])
    raster = lambda items, sub=1: coverage([poly(i["r"]) for i in items], (head["rows"], head["cols"]), head["x0"], -head["z0"], sub)
    rest = raster([i for i in land if i["c"] in PAVED_LAND and i not in trams])
    without = coarse(np.maximum(paved_by_houses(raster(load("buildings")["buildings"], 4)), rest))
    there = coarse(raster(trams)) > 0

    terrain = gzip.decompress((data / "terrain.bin").read_bytes())
    old = np.frombuffer(terrain[-there.size:], np.uint8).reshape(there.shape)
    new = np.where(there, np.minimum(old >> 4, without), old >> 4).astype(np.uint8)
    side = CELL * head["paved"]["step"]
    print(f"{len(trams)} pieces of tramway: {(new < old >> 4).sum()} squares of {side:.0f} m greener, {((old >> 4) - new).sum() / 15 * side ** 2 / 1e4:.1f} ha less paving")
    (data / "terrain.bin").write_bytes(gzip.compress(terrain[:-there.size] + (new * 16 + (old & 15)).astype(np.uint8).tobytes(), 9, mtime=0))


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
