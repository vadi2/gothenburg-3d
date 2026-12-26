"""Drives, forecourts and patios round the homes of a place beyond the height grid (pipeline/far/<place>.json), read off five of the city's aerial photos by garden_paving.py: src/yards/far/<place>-paving.js, which far-yards.js lays on the ground there (T56).

Usage: python3 -I pipeline/far_paving.py RAW_DIR DATA_DIR PLACE [PLACE ...]    (after far_houses.py and far_hedges.py; needs what garden_paving.py needs; the photos go to RAW_DIR/orto-<year>, some 25 MB for a square kilometre; a minute or two)
Source: Ortofoto 2017 to 2025 by Göteborgs Stad, CC0: nothing beyond the city's limits.
garden-paving.json is not for this: garden-paving.js lays it on the height grid, which ends there. Asphalt becomes YARDS, slabs PAVED; which of the two is a guess from the tone and the size. Look at the result over the photo: worn lawn, rock and bare earth can be in it. A spot in pipeline/far/<place>.json, "bare": [[x, z], ...], takes a piece out.
Four more keys there, all optional: "drives": [[x0, z0, x1, z1], ...], where to look, if not in all "boxes" (works have yards traced by hand); "asphalt": [[x, z], ...], a spot in a piece that is asphalt, though its tone says slabs; "street" and "slabs": other values for STREET and SLABS.
"""
import json, pathlib, subprocess, sys, tempfile

import numpy as np
import pyarrow.parquet as pq
import shapely
import shapely.ops

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
import beyond_edge
import far_layers
import garden_paving


SLABS, STREET = "#8b867e", 250  # their colour; m2: a piece larger than this is a lane or a yard for all, of asphalt
HEDGE = 0.6  # m: half as wide as one
KERB = 4, 12  # m: how far from such a street its edge may lie, and how long a strip there must be, with its width, to be one


def shape(rings):
    return shapely.make_valid(shapely.Polygon(rings[0], rings[1:]))


def laid(place, area):
    """The ground in the area that src/yards/ paves already, apart from what this script wrote for the place, as one shape, x east and y north. Needs node: some of it is worked out there."""
    yards = HERE.parent / "src/yards"
    files = json.dumps([f.as_uri() for f in [*sorted(yards.glob("*.js")), *sorted((yards / "far").glob("*.js"))] if f.name not in ("far.js", f"{place}-paving.js")])
    ask = f"""const out = [];
for (const m of await Promise.allSettled({files}.map((f) => import(f)))) for (const [k, v] of Object.entries(m.value ?? {{}})) if (/YARDS|PAVED|COURTS|GRAVEL/.test(k) && Array.isArray(v))
  for (const it of v) {{ const rings = Array.isArray(it) ? it.filter(Array.isArray) : []; if (rings.length && rings.every((r) => r.length > 2 && r.every((q) => q.length === 2 && q.every(Number.isFinite)))) out.push(rings); }}
console.log(JSON.stringify(out));"""
    found = json.loads(subprocess.run(["node", "--input-type=module", "-e", ask], capture_output=True, text=True, check=True).stdout)
    print(len(found), "yards and courts are there already")
    shapes = np.array([shape([[(x, -z) for x, z in r] for r in rings]) for rings in found])
    return shapely.union_all(shapes[shapely.intersects(shapes, area)])


def streets(source, area):
    """The streets of the place as Overture Maps has them, as wide as garden_paving.py takes them: farther out outskirts.bin has none as lines, and a whole street would count as patios."""
    beyond_edge.fetch(source, area.buffer(50).bounds, "segments")
    found = [(s["class"], beyond_edge.proj_geom(shapely.from_wkb(s["geometry"]))) for s in pq.read_table(source).to_pylist() if s["subtype"] == "road"]
    return [g.buffer(garden_paving.WIDTH[c], cap_style="flat") for c, g in found if c in garden_paving.WIDTH]


def off_kerbs(piece, street):
    """A piece of paving without what lies along a street that the game does not draw: the real street is wider than WIDTH, and its edge alone would lie there as a strip in the grass. Where paving goes on behind, up to KERB[1] wide, its way to the street stays, at its own width."""
    tidy = lambda g: g.buffer(-0.4, join_style=2).buffer(0.4, join_style=2)
    beside = street.buffer(KERB[0])
    strips = shapely.union_all([g for g in shapely.get_parts(piece.intersection(beside)) if g.length / 2 > KERB[1]])
    if strips.is_empty:
        return [piece]
    behind, ways = [g for g in shapely.get_parts(tidy(piece.difference(strips))) if g.area > 3], []
    for g in behind:
        for edge in shapely.get_parts(shapely.line_merge(g.boundary.intersection(beside.buffer(0.05)))):
            if 1.5 < edge.length < KERB[1]:
                ends = [shapely.Point(c) for c in (edge.coords[0], edge.coords[-1])]
                ways.append(shapely.union_all([edge, *(shapely.ops.nearest_points(street, p)[0] for p in ends)]).convex_hull.buffer(0.05).intersection(piece))
    return shapely.get_parts(tidy(shapely.union_all([*behind, *ways])).simplify(0.1))


def whole(p):
    """The polygon in pieces without holes, for a layer that knows none: cut through the middle of each hole."""
    if not p.interiors:
        return [p]
    x, (x0, y0, x1, y1) = p.interiors[0].centroid.x, p.bounds
    halves = [q for box in (shapely.box(x0, y0, x, y1), shapely.box(x, y0, x1, y1)) for q in getattr(p.intersection(box), "geoms", [p.intersection(box)])]
    return [r for q in halves if q.area > 1 for r in whole(q)]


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
    drawn = garden_paving.ribbons
    for place in places:
        asked = json.loads((HERE / "far" / f"{place}.json").read_text())
        area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in asked.get("drives", asked["boxes"])])
        there_already = laid(place, area)
        garden_paving.outlines = lambda: {place: area}
        garden_paving.DISTRICTS, garden_paving.PART, garden_paving.BARE = [place], {}, asked.get("bare") or [(0, 0)]
        mapped = streets(raw / f"streets-{place}.parquet", area)
        there_too = shapely.union_all(drawn(data)).buffer(3)
        undrawn = shapely.union_all([g for g in mapped if g.intersection(there_too).area < g.area / 2])
        garden_paving.ribbons = lambda out: drawn(out) + mapped
        with tempfile.TemporaryDirectory() as folder:  # the same layers, for a file of its own
            there = pathlib.Path(folder)
            for name in ("roads.json", "car-parks.json", "landuse.json", "rocks.json", "trees.json", "outskirts.bin", "buildings.json"):
                (there / name).symlink_to(data / name)
            garden_paving.main(raw, there)
            paved = json.loads((there / "garden-paving.json").read_text())["paved"]
        ring = lambda c: [[round(x, 1), round(-y, 1)] for x, y in list(c.coords)[:-1]]
        points = lambda r: np.array(r).reshape(-1, 2) / 10
        pieces = [(kind, q) for kind, outer, *holes in paved for p in off_kerbs(shapely.Polygon(points(outer), [points(h) for h in holes]), undrawn) for q in beside(p, there_already)]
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
