"""The small streets, drives and paths between the houses of LIVED in build_outskirts.py that outskirts.bin had only as pixels: adds their lines to it, in place (T16).

Usage: python3 -I pipeline/far_streets.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
build_outskirts.py also adds them when it makes the whole file again, but without clear() below: some then run through houses and parked cars. That run takes the radar heights and moves hedges and trees everywhere; this leaves all else as it is.
Afterwards run far_hedges.py, for no real hedge stands in a street, and then far_lanes.py and far_trees.py.
Running it twice changes nothing. Under the new lines the ground map no longer counts road, or a grey blur would lie beside them.
"""
import gzip, json, pathlib, subprocess, sys
import numpy as np
import pyarrow.parquet as pq
import shapely
from rasterio.features import rasterize
from rasterio.transform import Affine

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import beyond_edge
from build_city import proj_geom
from build_outskirts import COLUMNS, LIVED, STREETS, WIDTH, streets
from level_streets import pack

THERE = 4.0  # m from a line that is there already: the same street
LEAST = 6.0  # m: shorter rests are left out
ON_FOOT = {"path", "walk"}
NARROW = {*ON_FOOT, "service"}  # these keep their whole width clear of a house; a street that has one close by goes on
ROOM = 0.3   # m between a street and a house
BESIDE = 4.0     # m from a walk traced off the photo: the same one
CROSSING = 15.0  # m: what lies on such a walk for less only crosses it
YARDS = {"service", "residential", "living_street"}  # that is what the map calls the lanes of car parks


def read(path):
    """The header, the bytes up to the ground map, that map, the houses, and the streets as [(kind, points in units)]."""
    raw = gzip.decompress(path.read_bytes())
    cut = raw.index(b"\n") + 1
    head = json.loads(raw[:cut])
    a = cut + 2 * head["cols"] * head["rows"]
    b = a + head["width"] * head["height"]
    c = b + 9 * head["houses"]
    n, m = head["streets"], head["points"]
    kinds, counts = raw[c:c + n], raw[c + n:c + 2 * n]
    low_high = np.frombuffer(raw, np.uint8, 4 * m, c + 2 * n).reshape(2, 2, m).astype(np.int64)
    steps = low_high[:, 0] | low_high[:, 1] << 8
    at = np.cumsum((steps >> 1) ^ -(steps & 1), axis=1).T
    assert c + 2 * n + 4 * m == len(raw)
    return head, raw[cut:a], np.frombuffer(raw, np.uint8, b - a, a).reshape(head["height"], head["width"]).copy(), raw[b:c], list(zip(kinds, np.split(at, np.cumsum(list(counts))[:-1])))


def write(path, head, heights, ground, houses, pieces):
    two = lambda v: (v.astype("<u2") & 255).astype(np.uint8).tobytes() + (v.astype("<u2") >> 8).astype(np.uint8).tobytes()
    steps = np.diff(np.concatenate([p for _, p in pieces]), axis=0, prepend=0)
    zigzag = lambda v: (v << 1) ^ (v >> 63)
    head = {**head, "widths": list(STREETS.values()), "streets": len(pieces), "points": len(steps)}
    path.write_bytes(pack(b"".join([json.dumps(head, separators=(",", ":")).encode() + b"\n", heights, ground.tobytes(), houses,
                                    bytes(k for k, _ in pieces), bytes(len(p) for _, p in pieces), two(zigzag(steps[:, 0])), two(zigzag(steps[:, 1]))])))


def main(raw, data):
    path, rows = data / "outskirts.bin", {}
    for area in shapely.get_parts(LIVED):
        bounds = area.buffer(50).bounds
        source = raw / f"far-streets-{'_'.join(f'{v:.0f}' for v in bounds)}.parquet"
        beyond_edge.fetch(source, bounds, "segments")
        for row in pq.read_table(source, columns=COLUMNS["segments"]).to_pylist():
            rows[row["geometry"]] = row  # a long road crosses more than one of them
    roads = {k: [row[k] for row in rows.values()] for k in COLUMNS["segments"]}
    roads["geometry"] = proj_geom(np.array(shapely.from_wkb(roads["geometry"]), dtype=object))
    head, heights, ground, boxes, pieces = read(path)
    x0, top, unit = head["x0"], -head["z0"], head["unit"]
    names, was = list(STREETS), path.stat().st_size
    place = lambda p: shapely.LineString(np.column_stack([x0 + p[:, 0] * unit, top - p[:, 1] * unit]))
    grid = lambda line: np.round((shapely.get_coordinates(line) * (1, -1) + (-x0, top)) / unit).astype(np.int64)
    # Those on foot are all made again: along the main roads they were there, but as gravel.
    outside = lambda p: [grid(g) for g in shapely.get_parts(place(p).difference(LIVED)) if g.length > unit]
    pieces = [(k, q) for k, p in pieces for q in (outside(p) if names[k & 15] in ON_FOOT and place(p).intersects(LIVED) else [p])]
    there = {on: shapely.union_all([place(p) for k, p in pieces
                                    if (names[k & 15] in ON_FOOT) == on and names[k & 15] not in ("hedge", "bed")]).intersection(LIVED.buffer(9)).buffer(THERE) for on in (True, False)}
    walls = shapely.STRtree([shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10).buffer(0) for name in ("far-houses", "buildings")
                             for b in json.loads((data / f"{name}.json").read_text())["buildings"]])

    traced = json.loads(subprocess.run(["node", "pipeline/far_bays.mjs"], capture_output=True, text=True, check=True).stdout)
    bays = shapely.STRtree(shapely.linestrings(np.reshape(traced["bays"], (-1, 2, 2))))
    ways = shapely.union_all([shapely.Polygon(np.reshape(ring, (-1, 2))).buffer(0) for ring in traced["ways"]])
    beside = {on: ways.buffer(BESIDE if on else 0) for on in (True, False)}

    # far-yards.js lays these paths, as surveyed
    graves = shapely.union_all([shapely.Polygon(np.reshape(ring, (-1, 2)) / 10).buffer(0) for place in json.loads((data / "far-cemeteries.json").read_text())["places"] for ring in place["land"]])

    def clear(line, name):
        """The line without what lies in a cemetery or a house or runs along a walk or lane traced off the photo, and one of YARDS without what lies across the bays that someone traced off the photo: there the map's aisles are metres off."""
        half, line = STREETS[name] / 2, line.difference(graves)
        along = [g for g in shapely.get_parts(line.intersection(beside[name in ON_FOOT])) if g.length > CROSSING]
        line = line.difference(shapely.union_all(along).buffer(0.1))
        for things, room in ((walls, half + ROOM if name in NARROW else 0), *([(bays, half)] if name in YARDS else [])):
            line = line.difference(shapely.union_all(things.geometries[things.query(line, "dwithin", room)]).buffer(room))
        return line

    lines = [(k, bridge, part) for k, bridge, line in streets(roads, shapely.Polygon(), LIVED)[0] if names[k] not in ("motorway", "trunk")
             for part in shapely.get_parts(clear(line, names[k]).difference(there[names[k] in ON_FOOT])) if part.length >= LEAST]
    for k, bridge, line in lines:
        q = grid(line)
        pieces += [(k | bridge << 4, q[i:i + 255]) for i in range(0, max(len(q) - 1, 1), 254)]
    under = rasterize([g.buffer(WIDTH[names[k]] / 2 + head["pixel"] / 2) for k, _, g in lines if names[k] in WIDTH] or [shapely.Point(0, 0)], ground.shape,
                      transform=Affine(head["pixel"], 0, x0, 0, -head["pixel"], top), dtype="uint8")
    ground[under > 0] &= 0b11100111
    write(path, head, heights, ground, boxes, pieces)
    print(f"{len(lines)} lines, {sum(g.length for *_, g in lines) / 1000:.1f} km, {(path.stat().st_size - was) / 1000:.1f} kB more than before:",
          {n: round(sum(g.length for k, _, g in lines if names[k] == n)) for n in names if any(names[k] == n for k, *_ in lines)})


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "data-raw"), pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "public/data"))
