"""Drives, forecourts and patios round the homes of a place beyond the height grid (pipeline/far/<place>.json), read off five of the city's aerial photos by garden_paving.py: src/yards/far/<place>-paving.js, which far-yards.js lays on the ground there (T56).

Usage: python3 -I pipeline/far_paving.py RAW_DIR DATA_DIR PLACE [PLACE ...]    (after far_houses.py; needs what garden_paving.py needs; the photos go to RAW_DIR/orto-<year>, some 25 MB for a square kilometre; a minute or two)
Source: Ortofoto 2017 to 2025 by Göteborgs Stad, CC0: nothing beyond the city's limits.
garden-paving.json is not for this: garden-paving.js lays it on the height grid, which ends there. Asphalt becomes YARDS, slabs PAVED; which of the two is a guess from the tone. Look at the result over the photo: worn lawn, rock and bare earth can be in it. A spot in pipeline/far/<place>.json, "bare": [[x, z], ...], takes a piece out.
"""
import json, pathlib, subprocess, sys, tempfile

import pyarrow.parquet as pq
import shapely

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
import beyond_edge
import garden_paving

SLABS = "#928c81"  # PAVED begins with its colour, see src/yards/far.js


def shape(rings):
    return shapely.make_valid(shapely.Polygon(rings[0], rings[1:]))


def laid(place):
    """The ground that src/yards/ paves already, apart from what this script wrote for the place, as one shape, x east and z south. Needs node: some of it is worked out there."""
    yards = HERE.parent / "src/yards"
    files = json.dumps([f.as_uri() for f in [*sorted(yards.glob("*.js")), *sorted((yards / "far").glob("*.js"))] if f.name not in ("far.js", f"{place}-paving.js")])
    ask = f"""const out = [];
for (const m of await Promise.allSettled({files}.map((f) => import(f)))) for (const [k, v] of Object.entries(m.value ?? {{}})) if (/YARDS|PAVED|COURTS|GRAVEL/.test(k) && Array.isArray(v))
  for (const it of v) {{ const rings = Array.isArray(it) ? it.filter(Array.isArray) : []; if (rings.length && rings.every((r) => r.length > 2 && r.every((q) => q.length === 2 && q.every(Number.isFinite)))) out.push(rings); }}
console.log(JSON.stringify(out));"""
    found = json.loads(subprocess.run(["node", "--input-type=module", "-e", ask], capture_output=True, text=True, check=True).stdout)
    print(len(found), "yards and courts are there already")
    return shapely.union_all([shape(r) for r in found])


def streets(source, area):
    """The streets of the place as Overture Maps has them, as wide as garden_paving.py takes them: farther out outskirts.bin has none as lines, and a whole street would count as patios."""
    beyond_edge.fetch(source, area.buffer(50).bounds, "segments")
    found = [(s["class"], beyond_edge.proj_geom(shapely.from_wkb(s["geometry"]))) for s in pq.read_table(source).to_pylist() if s["subtype"] == "road"]
    return [g.buffer(garden_paving.WIDTH[c], cap_style="flat") for c, g in found if c in garden_paving.WIDTH]


def rest(piece, taken):
    """What is left of a piece of paving beside `taken`, without slivers. A piece that touches none of it stays as it is."""
    left = [piece] if not piece.intersects(taken) else [piece.difference(taken).buffer(-0.4, join_style=2).buffer(0.4, join_style=2).simplify(0.1)]
    return [g for h in left for g in shapely.get_parts(shapely.get_parts(h)) if g.geom_type == "Polygon" and g.area > 3]


def main(raw, data, *places):
    raw, data = pathlib.Path(raw).resolve(), pathlib.Path(data).resolve()
    drawn = garden_paving.ribbons
    for place in places:
        asked = json.loads((HERE / "far" / f"{place}.json").read_text())
        area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in asked.get("ground", asked["boxes"])])
        garden_paving.outlines = lambda: {place: area}
        garden_paving.DISTRICTS, garden_paving.PART, garden_paving.BARE = [place], {}, asked.get("bare") or [(0, 0)]
        garden_paving.ribbons = lambda out: drawn(out) + streets(raw / f"streets-{place}.parquet", area)
        with tempfile.TemporaryDirectory() as folder:  # the same layers, but with the houses out there
            there = pathlib.Path(folder)
            for name in ("roads.json", "car-parks.json", "landuse.json", "rocks.json", "trees.json", "outskirts.bin"):
                (there / name).symlink_to(data / name)
            (there / "buildings.json").symlink_to(data / "far-houses.json")
            garden_paving.main(raw, there)
            paved = json.loads((there / "garden-paving.json").read_text())["paved"]
        there_already, lists = laid(place), []
        for kind, name in enumerate(("YARDS", "PAVED")):
            left = [g for row in paved if row[0] == kind for g in rest(shape([[(x / 10, -y / 10) for x, y in zip(r[::2], r[1::2])] for r in row[1:]]), there_already)]
            rings = lambda g: ([SLABS] if kind else []) + [[[round(v, 1) for v in q] for q in r.coords[:-1]] for r in (g.exterior, *g.interiors)]
            lists.append(f"export const {name} = [\n" + "".join(f"  {json.dumps(rings(g), separators=(',', ':')).replace('.0,', ',').replace('.0]', ']')},\n" for g in left) + "];\n")
        head = f"// Drives and patios of {place}, read off the city's aerial photos of 2017 to 2025 (CC0) by pipeline/far_paving.py, which writes this file: asphalt, then slabs. m, x east and z south.\n"
        (HERE.parent / "src/yards/far" / f"{place}-paving.js").write_text(head + "".join(lists))


if __name__ == "__main__":
    main(*sys.argv[1:])
