"""The small streets, drives and paths between the houses of LIVED in build_outskirts.py that outskirts.bin had only as pixels: adds their lines to it, in place (T16).

Usage: python3 -I pipeline/far_streets.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
build_outskirts.py also adds them when it makes the whole file again, but without clear() below: some then run through houses and parked cars. That run takes the radar heights and moves hedges and trees everywhere; this leaves all else as it is.
Afterwards run far_hedges.py, for no real hedge stands in a street, plot_edges.py for its districts there, and then far_lanes.py, far_trees.py and far_trees_aside.mjs.
Running it twice changes nothing. Under these streets, paved ones too, the ground map no longer counts road, or a grey blur would lie beside them.
"""
import gzip, json, pathlib, subprocess, sys
import numpy as np
import pyarrow.parquet as pq
import shapely
from rasterio.features import rasterize
from rasterio.transform import Affine

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import beyond_edge, far_layers
from build_city import proj_geom
from build_outskirts import COLUMNS, LIVED, STREETS, WIDTH, streets
from level_streets import pack

THERE = 4.0  # m from a line that is there already: the same street
LEAST = 6.0  # m: shorter rests are left out
ON_FOOT = {"path", "walk"}
NARROW = {*ON_FOOT, "service"}  # these keep their whole width clear of a house; a street that has one close by goes on
THROUGH = {*STREETS} - {*NARROW, "hedge", "bed"}  # these must not have a hole: only what lies on traced paving is left out, or beside some that is broad enough to be the street
BROAD = 4.4  # m
ROOM = 0.3   # m between a street and a house
WALL = 0.4   # m from a house to the middle of a walk that squeezes past it
WIDE = 7.0       # m: where paving traced off the photo is narrower it is a walk or a lane, not a yard
SHORT = 20.0     # m: a shorter rest between two such, or on one, is nothing
BESIDE = {True: 4.0, False: 1.5}  # m from such a one that a line on foot, or another, is the same one
ASIDE = 5.0      # m from paving: farther off, a short rest is a link over the grass and stays
CROSSING = 15.0  # m: what lies on such a one for less only crosses it
YARDS = {"service", "residential", "living_street"}  # that is what the map calls the lanes of car parks
TRACED = shapely.box(5285, 2672, 5800, 2990)  # the works in western Partille: src/yards/far/partille-works.js has their yards off the aerial photo, with bays where the map has its drives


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


def mend(pieces, names, place, grid, known):
    """The small streets of LIVED that stop short of the street they meet, though the map's go on, run up to its middle."""
    small = {i for i, (k, _) in enumerate(pieces) if names[k & 15] not in ON_FOOT | {"hedge", "bed", "motorway", "trunk"}}
    lines = {i: place(pieces[i][1]) for i in small}
    lines = {i: g for i, g in lines.items() if len(pieces[i][1]) > 1 and g.intersects(LIVED)}
    keys, tree, known = list(lines), shapely.STRtree(list(lines.values())), known.buffer(1)
    shapely.prepare(known)
    for i, g in lines.items():
        points, longer = pieces[i][1], [[], []]
        for side in (0, -1):
            at = shapely.Point(g.coords[side])
            others = [lines[keys[j]] for j in tree.query(at, "dwithin", THERE + 0.5) if keys[j] != i]
            gap = min((shapely.shortest_line(at, o) for o in others), key=lambda v: v.length, default=None)
            if gap and gap.length > 1 and known.covers(gap) and g.distance(shapely.Point(gap.coords[1])) > 1:
                longer[side] = [grid(gap)[-1:]]
        if any(longer) and len(points) < 254:
            pieces[i] = (pieces[i][0], np.concatenate([*longer[0], points, *longer[1]]))
    return pieces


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
    outside = lambda p: [grid(g) for g in shapely.get_parts(place(p).difference(LIVED)) if g.length > 2 * unit]
    pieces = [(k, q) for k, p in pieces for q in (outside(p) if names[k & 15] in ON_FOOT and place(p).intersects(LIVED) else [p])]
    known = [v for v in streets(roads, shapely.Polygon(), LIVED)[0] if names[v[0]] not in ("motorway", "trunk")]
    old = {on: shapely.union_all([place(p) for k, p in pieces if (names[k & 15] in ON_FOOT) == on and names[k & 15] not in ("hedge", "bed")]).intersection(LIVED.buffer(9)) for on in (True, False)}
    there = {on: g.buffer(THERE) for on, g in old.items()}
    far_layers.main(data)
    walls = shapely.STRtree([shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10).buffer(0) for name in ("far-houses", "buildings")
                             for b in json.loads((data / f"{name}.json").read_text())["buildings"]])

    traced = json.loads(subprocess.run(["node", "pipeline/far_bays.mjs"], capture_output=True, text=True, check=True).stdout.splitlines()[-1])
    bays = shapely.STRtree(shapely.linestrings(np.reshape(traced["bays"], (-1, 2, 2))))
    paved = [shapely.make_valid(shapely.Polygon(*(lambda first, *holes: (first, holes))(*(np.reshape(ring, (-1, 2)) for ring in rings)))) for rings in traced["paved"]]
    ways = shapely.STRtree([part for g in paved for part in ([g] if 2 * g.area < WIDE * g.length else shapely.get_parts(g.difference(g.buffer(-WIDE / 2).buffer(WIDE / 2 + 0.1)))) if part.length / 2 > CROSSING])
    paved = shapely.STRtree(paved)
    near = lambda things, line, room: shapely.union_all(things.geometries[things.query(line, "dwithin", room)])
    ways = shapely.STRtree([g for g in ways.geometries if near(bays, g, 0).buffer(1.3, cap_style="flat").intersection(g.buffer(0)).area < 0.5 * g.area])  # a row of parked cars is no walk
    broad = shapely.STRtree([part for g in ways.geometries for part in shapely.get_parts(g.buffer(0).buffer(-BROAD / 2).buffer(BROAD / 2)) if part.length / 2 > CROSSING])

    # far-yards.js lays these paths, as surveyed
    graves = shapely.union_all([shapely.Polygon(np.reshape(ring, (-1, 2)) / 10).buffer(0) for place in json.loads((data / "far-cemeteries.json").read_text())["places"] for ring in place["land"]])

    def clear(line, name):
        """The parts of the line that lie in no cemetery and no house and do not run along a walk or lane traced off the photo; one of YARDS also not across the bays that someone traced off the photo: there the map's aisles are metres off. One on foot may cross a row of bays, but not run along it."""
        half, room, line = STREETS[name] / 2, BESIDE[name in ON_FOOT], line.difference(graves)
        traced = near(broad if name in THROUGH else ways, line, room)
        on = near(ways, line, 0)
        # Between the paths to two rows of front doors, a line that touches none and only passes the end of each is a walk of its own.
        passes = lambda g: not g.intersects(on) and all(shapely.length(g.intersection(way.buffer(room))) < CROSSING + room for way in shapely.get_parts(traced))
        along = shapely.union_all([g for g in shapely.get_parts(line.intersection(traced.buffer(room) | on)) if g.length > CROSSING and not passes(g)])
        line = line.difference(along.buffer(0.1))
        if name == "service":
            line = line.difference(TRACED)
        if name in ON_FOOT:
            # more than three bays, each with two sides
            line = line.difference(shapely.union_all([g for g in shapely.get_parts(line.intersection(near(bays, line, 0).buffer(1.5))) if len(bays.query(g, "intersects")) > 6]).buffer(0.1))
        clearance = half + ROOM if name in NARROW else 0
        for things, room in ((walls, clearance), *([(bays, clearance or half)] if name in YARDS else [])):
            cut = shapely.get_parts(line.intersection(near(things, line, room).buffer(room)))
            if things is walls and name in ON_FOOT:  # a short way along a wall leaves no hole in a walk
                cut = [g for g in cut if g.length > CROSSING or g.dwithin(line.boundary, 0.1) or len(walls.query(g, "dwithin", WALL))]
            line = line.difference(shapely.union_all(cut).buffer(0.01))
        rest = lambda g: g.length < SHORT and (name not in THROUGH and all(along.dwithin(shapely.Point(g.coords[i]), 0.2) for i in (0, -1)) and near(paved, g, ASIDE).buffer(ASIDE).covers(g) or g.intersection(near(paved, g, 0)).length > 0.8 * g.length)
        return [g for g in shapely.get_parts(line) if g.length and not rest(g)]

    def end(part, i, name):
        """What to add to a line that ends here: the middle of the street, or a point just inside the traced walk or lane, that it comes from or goes to."""
        at, on, width = shapely.Point(part.coords[i]), name in ON_FOOT, STREETS[name]
        reach = BESIDE[on] + 0.2
        beyond = near(maps[on], at, 2 * WIDE).intersection(at.buffer(2 * WIDE)).difference(part.buffer(0.3))
        onto = [g for g in ways.geometries[ways.query(at, "dwithin", reach)] if beyond.intersection(g.buffer(reach)).length > THERE]  # the map's line goes on there
        for goal, reach, into in ((old[on], THERE + 0.1, 0), (shapely.union_all(onto), reach, 0.5)):
            gap = shapely.shortest_line(at, goal)
            if not gap or not 0 < gap.length < reach:
                continue
            (x, y), (u, v) = gap.coords
            more = 1 + into / gap.length
            tip = (x + (u - x) * more, y + (v - y) * more)
            piece = shapely.LineString([(x, y), tip]).buffer(width / 2 if name in NARROW else 0.1, cap_style="flat")
            if LIVED.covers(gap) and not near(walls, piece, 0):
                return [tip]
        return []

    def join(line, name):
        """The parts of the line that are not there already, up to what they come from and go to."""
        for part in shapely.get_parts(line.difference(there[name in ON_FOOT])):
            if part.length >= (THERE / 2 if name in THROUGH else LEAST) or part.length > 1 and all(len(maps[name in ON_FOOT].query(shapely.Point(part.coords[i]), "dwithin", 0.3)) > 1 for i in (0, -1)):  # or a link between two
                yield shapely.LineString([*end(part, 0, name), *part.coords, *end(part, -1, name)])

    maps = {on: shapely.STRtree([g for k, _, g in known if (names[k] in ON_FOOT) == on]) for on in (True, False)}
    lines = [(k, bridge, part) for k, bridge, line in known
             for g in clear(line, names[k]) for part in join(g, names[k])]
    for k, bridge, line in lines:
        q = grid(line)
        pieces += [(k | bridge << 4, q[i:i + 255]) for i in range(0, max(len(q) - 1, 1), 254)]
    pieces = mend(pieces, names, place, grid, shapely.union_all([g for k, _, g in known if names[k] not in ON_FOOT]))
    under = rasterize([g.buffer(WIDTH[names[k]] / 2 + head["pixel"] / 2) for k, _, g in known if names[k] in WIDTH], ground.shape,
                      transform=Affine(head["pixel"], 0, x0, 0, -head["pixel"], top), dtype="uint8")
    ground[under > 0] &= 0b11100111
    # Two points on one spot: a street that covers all paint around it (unpainted() in far-streets.js)
    pieces = [(k, p[np.append(True, (np.diff(p, axis=0) != 0).any(axis=1))]) for k, p in pieces]
    write(path, head, heights, ground, boxes, [(k, p) for k, p in pieces if len(p) > 1])
    print(f"{len(lines)} lines, {sum(g.length for *_, g in lines) / 1000:.1f} km, {(path.stat().st_size - was) / 1000:.1f} kB more than before:",
          {n: round(sum(g.length for k, _, g in lines if names[k] == n)) for n in names if any(names[k] == n for k, *_ in lines)})


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "data-raw"), pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "public/data"))
