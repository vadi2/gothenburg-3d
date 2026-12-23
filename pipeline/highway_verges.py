"""Grass verges along the highways, and in the loops of their ramps, where the ground map shows paved or waste land.

Usage: python3 -I pipeline/highway_verges.py [DATA_DIR]   (default: public/data)
Needs: pip install numpy shapely. build_terrain.py runs it at the end; running it again changes nothing.
Only the "how paved" half of the map in terrain.bin changes: see build_terrain.py for the format.
"""
import gzip, json, pathlib, sys
import numpy as np
import shapely
from shapely.geometry import LineString, Polygon

HIGHWAYS = {"motorway", "motorway_link", "trunk", "trunk_link"}
GRASS_TO, PAVED_FROM = 15.0, 38.0  # m from the middle of a carriageway: all grass up to here, as before from here
LOOP = 15000.0                     # m2: land this small with ramps all around it is grass throughout


def add(data):
    head, buf = json.loads((data / "terrain.json").read_text()), gzip.decompress((data / "terrain.bin").read_bytes())
    p, start = head["paved"], head["cols"] * head["rows"] * 2
    ground = np.frombuffer(buf, np.uint8, offset=start).reshape(p["rows"], p["cols"])
    step = head["cell"] * p["step"]
    x, y = np.meshgrid(head["x0"] + np.arange(p["cols"]) * step, -head["z0"] - np.arange(p["rows"]) * step)

    roads = json.loads((data / "roads.json").read_text())["segments"]
    # Not in tunnels, nor under bridges: what lies below those is not the highway's.
    lines = [LineString(np.reshape(s["p"], (-1, 2)) / 10) for s in roads if s["t"] == "road" and s["c"] in HIGHWAYS and not s.get("tu") and not s.get("br")]
    near = shapely.union_all(shapely.buffer(lines, GRASS_TO))
    parts = [Polygon(q.exterior, [r for r in q.interiors if Polygon(r).area > LOOP]) for q in shapely.get_parts(near)]
    away = shapely.distance(shapely.union_all(parts), shapely.points(x, y))
    most = np.round(np.clip(away / (PAVED_FROM - GRASS_TO), 0, 1) * 15).astype(np.uint8)
    paved = np.minimum(ground >> 4, most)
    print(f"verges: {((ground >> 4) - paved.astype(float)).sum() / 15 * step ** 2 / 1e4:.0f} ha of grass along the highways")
    (data / "terrain.bin").write_bytes(gzip.compress(buf[:start] + (paved * 16 + (ground & 15)).astype(np.uint8).tobytes(), 9, mtime=0))


if __name__ == "__main__":
    add(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
