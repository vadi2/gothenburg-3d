"""Drives, forecourts and patios round the homes of a place beyond the height grid (pipeline/far/<place>.json), read off five of the city's aerial photos by garden_paving.py: src/yards/far/<place>-paving.js, which far-yards.js lays on the ground there (T56).

Usage: python3 -I pipeline/far_paving.py RAW_DIR DATA_DIR PLACE [PLACE ...]    (after far_houses.py and far_hedges.py; needs what garden_paving.py needs; the photos go to RAW_DIR/orto-<year>, some 25 MB for a square kilometre; a minute or two)
Source: Ortofoto 2017 to 2025 by Göteborgs Stad, CC0: nothing beyond the city's limits.
garden-paving.json is not for this: garden-paving.js lays it on the height grid, which ends there. Asphalt becomes YARDS, slabs PAVED; which of the two is a guess from the tone and the size. Look at the result over the photo: worn lawn, rock and bare earth can be in it. A spot in pipeline/far/<place>.json, "bare": [[x, z], ...], takes a piece out.
Five more keys there, all optional: "drives": [[x0, z0, x1, z1], ...], where to look, if not in all "boxes" (works have yards traced by hand); "asphalt": [[x, z], ...], a spot in a piece that is asphalt, though its tone says slabs; "street" and "slabs": other values for STREET and SLABS; "unpaved": [[[x, z], ...], ...], outlines where nothing is paved, though the photos look like it: worn ground under trees.
"""
import json, pathlib, subprocess, sys, tempfile

import numpy as np
import shapely

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
import far_layers
import garden_paving


SLABS, STREET = "#8b867e", 250  # their colour; m2: a piece larger than this is a lane or a yard for all, of asphalt
HEDGE = 0.6  # m: half as wide as one


def whole(p):
    """The polygon in pieces without holes, for a layer that knows none: cut through the middle of each hole."""
    if not p.interiors:
        return [p]
    x, (x0, y0, x1, y1) = p.interiors[0].centroid.x, p.bounds
    halves = [q for box in (shapely.box(x0, y0, x, y1), shapely.box(x, y0, x1, y1)) for q in getattr(p.intersection(box), "geoms", [p.intersection(box)])]
    return [r for q in halves if q.area > 1 for r in whole(q)]


def laid(place):
    """What is laid there already, by far_osm_ground.py (<place>-ground.js) and by hand (<place>.js): nothing comes on top of it. x east, z south."""
    files = [p for p in (HERE.parent / "src/yards/far" / f"{place}{end}.js" for end in ("-ground", "")) if p.exists()]
    dump = "for (const f of process.argv.slice(1)) { const m = await import(f); console.log(JSON.stringify([...m.YARDS ?? [], ...m.GRAVEL ?? [], ...[...m.COURTS ?? [], ...m.PAVED ?? []].map(([, ...rings]) => rings)])); }"
    lines = subprocess.run(["node", "--input-type=module", "-e", dump, *map(str, files)], capture_output=True, text=True, check=True).stdout.splitlines()
    return shapely.union_all([shapely.make_valid(shapely.Polygon(ring, holes)) for line in lines for ring, *holes in json.loads(line)])


def beside(p, laid):
    """What is left of a piece beside that, without slivers."""
    rest = shapely.make_valid(p).difference(laid.buffer(0.1)).buffer(-0.3, join_style=2).buffer(0.3, join_style=2).simplify(0.15)
    return [q for q in getattr(rest, "geoms", [rest]) if q.area > 3]


def hedges(place):
    """Those that far_hedges.py found there: from above some look like a strip of asphalt."""
    file, lines = HERE / "far-hedges" / f"{place}.json", []
    if file.exists():
        layer = json.loads(file.read_text())
        lines = [np.reshape(h, (-1, 2)).cumsum(0) * layer["unit"] * [1, -1] for h in layer["hedges"]]
    return shapely.union_all([shapely.LineString(line).buffer(HEDGE, cap_style="flat") for line in lines])


def clear(p, green):
    """What is left of a piece beside the hedges, without slivers."""
    if not p.intersects(green):
        return [p]
    left = p.difference(green).buffer(-0.5, join_style="mitre").buffer(0.5, join_style="mitre").intersection(p)
    return [q.simplify(0.1) for q in getattr(left, "geoms", [left]) if q.area >= 6]


def main(raw, data, *places):
    raw, data = pathlib.Path(raw).resolve(), pathlib.Path(data).resolve()
    far_layers.main(data)
    for place in places:
        there_already = shapely.transform(laid(place), lambda q: q * [1, -1])
        asked = json.loads((HERE / "far" / f"{place}.json").read_text())
        there_already = shapely.union_all([there_already, *(shapely.Polygon([(x, -z) for x, z in ring]) for ring in asked.get("unpaved", []))])
        area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in asked.get("drives", asked["boxes"])])
        garden_paving.outlines = lambda: {place: area}
        garden_paving.DISTRICTS, garden_paving.PART, garden_paving.BARE = [place], {}, asked.get("bare") or [(0, 0)]
        with tempfile.TemporaryDirectory() as folder:  # the same layers, for a file of its own
            there = pathlib.Path(folder)
            for name in ("roads.json", "car-parks.json", "landuse.json", "rocks.json", "trees.json", "outskirts.bin", "buildings.json"):
                (there / name).symlink_to(data / name)
            garden_paving.main(raw, there)
            paved = json.loads((there / "garden-paving.json").read_text())["paved"]
        ring = lambda c: [[round(x, 1), round(-y, 1)] for x, y in list(c.coords)[:-1]]
        points = lambda r: np.array(r).reshape(-1, 2) / 10
        pieces = [(kind, shapely.Polygon(points(outer), [points(h) for h in holes])) for kind, outer, *holes in paved]
        if not there_already.is_empty:
            pieces = [(kind, q) for kind, p in pieces for q in beside(p, there_already)]
        green = hedges(place)
        pieces = [(kind, q) for kind, p in pieces for q in clear(p, green)]
        street, colour, spots = asked.get("street", STREET), asked.get("slabs", SLABS), shapely.MultiPoint([(x, -z) for x, z in asked.get("asphalt", [])])
        if lost := [(x, -y) for x, y in shapely.get_coordinates(spots).tolist() if not any(p.intersects(shapely.Point(x, y)) for _, p in pieces)]:
            print(f'{place}: no piece at these spots of "asphalt": {lost}')
        black = [kind == 0 or p.area > street or p.intersects(spots) for kind, p in pieces]
        asphalt, slabs = [p for (_, p), b in zip(pieces, black) if b], [p for (_, p), b in zip(pieces, black) if not b]
        lists = {"YARDS": [[ring(c) for c in (p.exterior, *p.interiors)] for p in asphalt], "PAVED": [[colour, ring(q.exterior)] for p in slabs for q in whole(p)]}
        lists = [f"export const {name} = [\n" + "".join(f"  {json.dumps(row, separators=(',', ':')).replace('.0,', ',').replace('.0]', ']')},\n" for row in rows) + "];\n" for name, rows in lists.items()]
        head = f"// Drives and patios of {place}, read off the city's aerial photos of 2017 to 2025 (CC0) by pipeline/far_paving.py, which writes this file: asphalt, then slabs. m, x east and z south.\n"
        (HERE.parent / "src/yards/far" / f"{place}-paving.js").write_text(head + "".join(lists))


if __name__ == "__main__":
    main(*sys.argv[1:])
