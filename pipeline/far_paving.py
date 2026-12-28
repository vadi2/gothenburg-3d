"""Drives, forecourts and patios round the homes of a place beyond the height grid (pipeline/far/<place>.json), read off five of the city's aerial photos by garden_paving.py: src/yards/far/<place>-paving.js, which far-yards.js lays on the ground there (T56).

Usage: python3 -I pipeline/far_paving.py RAW_DIR DATA_DIR PLACE [PLACE ...]    (after far_houses.py and far_hedges.py; needs what garden_paving.py needs; the photos go to RAW_DIR/orto-<year>, some 25 MB for a square kilometre; a minute or two)
Source: Ortofoto 2017 to 2025 by Göteborgs Stad, CC0: nothing beyond the city's limits, but for "photos".
garden-paving.json is not for this: garden-paving.js lays it on the height grid, which ends there. Asphalt becomes YARDS, slabs PAVED; which of the two is a guess from the tone and the size. Look at the result over the photo: worn lawn, rock and bare earth can be in it. A spot in pipeline/far/<place>.json, "bare": [[x, z], ...], takes a piece out.
Seven more keys there, all optional: "drives": [[x0, z0, x1, z1], ...], where to look, if not in all "boxes" (works have yards traced by hand); "asphalt": [[x, z], ...], a spot in a piece that is asphalt, though its tone says slabs; "street" and "slabs": other values for STREET and SLABS; "slabs": "photo": each piece in a tone of its own, tones(); "photos": [year, ...], which photos to read, where those of 2023 and 2025 are blank (in Partille 2015, 2017, 2019 and 2021 are there), and "walls": m round a house that stay out, where the roofs lean out of their outlines in them; "unpaved": [[[x, z], ...], ...], outlines where nothing is paved, though the photos look like it: worn ground under trees.
"""
import json, math, pathlib, subprocess, sys, tempfile

import numpy as np
import shapely
from PIL import Image, ImageDraw

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
import far_layers
import garden_paving
from western_villas import PER_M, YEAR, Photo


SHADE = 95  # of 255: what the photo shows darker lies in the shade
DYED = 1.18  # times the green of a piece, beside the others of the place: more red or blue than setts and decks have
SLABS, STREET = "#8b867e", 250  # their colour; m2: a piece larger than this is a lane or a yard for all, of asphalt
YEARS, WALLS = garden_paving.YEARS, garden_paving.HOUSE
HEDGE = 0.6  # m: half as wide as one


def tones(slabs, photo):
    """The colour of each piece: SLABS, as much lighter, darker and redder as the photo shows it beside the others of the place. Its darker part is left out, for that is mostly shade; a piece wholly in the shade stays SLABS, and so does one as red as a roof that leans over it or a car, or as blue as a pool (DYED)."""
    seen = []
    for p in slabs:
        inner = max(getattr(p.buffer(-0.5), "geoms", [p.buffer(-0.5)]), key=lambda q: q.area)
        inner = inner if inner.area > 2 else p
        x0, y0, x1, y1 = (math.floor(inner.bounds[0]), math.floor(inner.bounds[1]), math.ceil(inner.bounds[2]), math.ceil(inner.bounds[3]))
        px = photo.crop(x0, y0, x1, y1)
        mask = Image.new("L", px.shape[1::-1])
        for ring, fill in ((inner.exterior, 1), *((hole, 0) for hole in inner.interiors)):  # not what stands in its holes
            ImageDraw.Draw(mask).polygon([((x - x0) * PER_M, (y1 - y) * PER_M) for x, y in ring.coords], fill=fill)
        px = px[np.asarray(mask) > 0]
        light = px.mean(axis=1)
        seen.append(np.median(px[light >= np.percentile(light, 40)], axis=0))
    seen = np.array(seen)
    clear = seen.mean(axis=1) > SHADE
    base = np.array([int(SLABS[i:i + 2], 16) for i in (1, 3, 5)])
    share = np.where(clear[:, None], np.clip(seen / np.median(seen[clear], axis=0), 0.72, 1.2), 1) if clear.any() else np.ones_like(seen)
    share[(share[:, 0] > share[:, 1] * DYED) | (share[:, 2] > share[:, 1] * DYED)] = 1
    return ["#" + "".join(f"{round(v / 6) * 6:02x}" for v in base * k) for k in share]


def whole(p):
    """The polygon in pieces without holes, for a layer that knows none: cut through the middle of each hole."""
    if not p.interiors:
        return [p]
    x, (x0, y0, x1, y1) = p.interiors[0].centroid.x, p.bounds
    halves = [q for box in (shapely.box(x0, y0, x, y1), shapely.box(x, y0, x1, y1)) for q in getattr(p.intersection(box), "geoms", [p.intersection(box)])]
    return [r for q in halves if q.area > 1 for r in whole(q)]


def laid(place, ends=("-ground", "")):
    """What is laid there already, by far_osm_ground.py (<place>-ground.js) and by hand (<place>.js): nothing comes on top of it. x east, z south."""
    files = [p for p in (HERE.parent / "src/yards/far" / f"{place}{end}.js" for end in ends) if p.exists()]
    dump = "for (const f of process.argv.slice(1)) { const m = await import(f); console.log(JSON.stringify([...m.YARDS ?? [], ...m.GRAVEL ?? [], ...[...m.COURTS ?? [], ...m.PAVED ?? []].map(([, ...rings]) => rings)])); }"
    lines = subprocess.run(["node", "--input-type=module", "-e", dump, *map(str, files)], capture_output=True, text=True, check=True).stdout.splitlines()
    return shapely.union_all([shapely.make_valid(shapely.Polygon(ring, holes)) for line in lines for ring, *holes in json.loads(line)])


def beside(p, laid, room=0.1):
    """What is left of a piece beside that, without slivers."""
    rest = shapely.make_valid(p).difference(laid.buffer(room)).buffer(-0.3, join_style=2).buffer(0.3, join_style=2).simplify(0.15)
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


def houses_at(data, area):
    """The houses there."""
    rings = [np.reshape(b["r"][0], (-1, 2)) / 10 for b in json.loads((data / "far-houses.json").read_text())["buildings"]]
    return shapely.union_all([h for h in map(shapely.make_valid, map(shapely.Polygon, rings)) if h.intersects(area)])


REACH = 1.6  # m: a drive that ends within twice that of its lane goes on to it


def branch(pieces, lanes, solid):
    """What is left of these beside the lanes, as drives that begin at the edge of theirs: no strips along it, no gap before it."""
    out, fringe = [], lanes.buffer(2 * REACH)
    for p in pieces:
        if p.intersects(fringe):
            closed = shapely.union_all([p, lanes.intersection(p.buffer(9))]).buffer(REACH, join_style="mitre").buffer(-REACH, join_style="mitre")
            p = (p | closed.intersection(fringe).intersection(p.buffer(2 * REACH)).difference(solid)).difference(lanes).buffer(-0.9, join_style="mitre").buffer(0.9, join_style="mitre").simplify(0.1)
        out += [q for q in getattr(p, "geoms", [p]) if q.geom_type == "Polygon" and q.area >= 6]
    return out


def main(raw, data, *places):
    raw, data = pathlib.Path(raw).resolve(), pathlib.Path(data).resolve()
    far_layers.main(data)
    for place in places:
        asked = json.loads((HERE / "far" / f"{place}.json").read_text())
        there_already = shapely.transform(shapely.union_all([laid(place), laid("../far-yards-plan", [""]), *map(shapely.Polygon, asked.get("unpaved", []))]), lambda q: q * [1, -1]) | far_layers.pools(data)
        area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in asked.get("drives", asked["boxes"])])
        garden_paving.outlines = lambda: {place: area}
        garden_paving.DISTRICTS, garden_paving.PART, garden_paving.BARE = [place], {}, asked.get("bare") or [(0, 0)]
        garden_paving.YEARS, garden_paving.HOUSE = asked.get("photos", YEARS), asked.get("walls", WALLS)
        with tempfile.TemporaryDirectory() as folder:  # the same layers, for a file of its own
            there = pathlib.Path(folder)
            for name in ("roads.json", "car-parks.json", "landuse.json", "rocks.json", "trees.json", "far-trees.txt", "outskirts.bin", "buildings.json"):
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
        lanes = shapely.transform(laid(place, ["-lanes"]), lambda q: q * [1, -1])  # of far_small_streets.py: asphalt runs into asphalt, but slabs would lie on top of it
        if "joined" in asked and not lanes.is_empty:
            solid = houses_at(data, area).buffer(0.1) | green | there_already
            asphalt, slabs = branch(asphalt, lanes, solid), branch(slabs, lanes, solid)
        slabs = slabs if lanes.is_empty else [q for p in slabs for q in beside(p, lanes, 0)]
        colours = tones(slabs, Photo(raw / "west", asked.get("year", YEAR))) if colour == "photo" and slabs else [colour] * len(slabs)
        lists = {"YARDS": [[ring(c) for c in (p.exterior, *p.interiors)] for p in asphalt], "PAVED": [[k, ring(q.exterior)] for p, k in zip(slabs, colours) for q in whole(p)]}
        lists = [f"export const {name} = [\n" + "".join(f"  {json.dumps(row, separators=(',', ':')).replace('.0,', ',').replace('.0]', ']')},\n" for row in rows) + "];\n" for name, rows in lists.items()]
        years = "2017 to 2025" if "photos" not in asked else f"{', '.join(map(str, asked['photos'][:-1]))} and {asked['photos'][-1]}"
        head = f"// Drives and patios of {place}, read off the city's aerial photos of {years} (CC0) by pipeline/far_paving.py, which writes this file: asphalt, then slabs. m, x east and z south.\n"
        (HERE.parent / "src/yards/far" / f"{place}-paving.js").write_text(head + "".join(lists))


if __name__ == "__main__":
    main(*sys.argv[1:])
