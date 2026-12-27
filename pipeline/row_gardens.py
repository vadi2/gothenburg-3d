"""The gardens of terraced rows with a line of sheds: a terrace before and behind every home, the fences between them, and what colour the roof of each shed has (T73).

Usage: python3 -I pipeline/row_gardens.py RAW_DIR DATA_DIR     after far_houses.py and far_doors.py; again when the houses or yards there change
Fences: the city's survey (Baskarta SHP). Roofs of the sheds: its aerial photo of 2025, every home's piece white or grey. How deep a terrace is and of what is a guess, always the same one; patios that far_doors.py saw stay.
Writes src/yards/far/<PLACE>-gardens.js and src/buildings/districts/<PLACE>-sheds.js for the places in ROWS.
"""
import json, math, pathlib, subprocess, sys

import numpy as np
import shapely
import shapely.affinity

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import far_ground
import far_layers
from western_villas import PER_M, Photo

ROOT = pathlib.Path(__file__).resolve().parent.parent
ROWS = {"grinnekullen": (-3060, -4710, -2640, -4320)}  # where: x0, z0, x1, z1 in m
FENCE = {"long": 3.0, "thick": 0.1, "tall": 1.5, "colour": "#7c6d5d"}
HOME = 6     # m of a row that one home has
DEEP = 5.5   # m from a house in which its terraces lie
LEAST = 3    # m2 of a terrace
SHED = 12    # m: a shorter shed is not a line of them
WHITE = 172  # how bright a white roof is in the photo, of 255
PIECE = 1.0  # m of a line of sheds that the photo is read in
STEP = 0.5   # m: where a line of sheds steps sideways by more, a white piece ends
AT = 0.66    # m: the roof of a shed over the foot of the usual parapet, from which roof-works.js counts


def ground_of(place):
    """What is drawn there already, but for what this script wrote."""
    files = [p.as_uri() for p in sorted((ROOT / "src/yards/far").glob("*.js")) if p.name != f"{place}-gardens.js"]
    code = f"Promise.all({json.dumps(files)}.map((f) => import(f))).then((all) => console.log(JSON.stringify(all.flatMap((m) => [...(m.YARDS ?? []), ...(m.PAVED ?? []).map((c) => c.slice(1)), ...(m.COURTS ?? []).map((c) => c.slice(1))]))))"
    out = subprocess.run(["node", "--input-type=module", "-e", code], capture_output=True, text=True, check=True).stdout
    return [shapely.make_valid(shapely.Polygon(outer, holes)) for outer, *holes in json.loads(out)]


def white_pieces(shed, photo):
    """Where a line of sheds is white: [ax, az, bx, bz, cx, cz, dx, dz], the first side along it."""
    a, b = far_ground.long_side(shed)
    long, way = math.dist(a, b), (b - a) / math.dist(a, b)
    over = np.array([-way[1], way[0]])
    flat = shapely.affinity.affine_transform(shed, [*way, *over, -a @ way, -a @ over])  # u along the line, v over it
    bounds = shed.buffer(2).bounds
    x0, z0 = map(math.floor, bounds[:2])
    x1, z1 = map(math.ceil, bounds[2:])
    px = photo.crop(x0, -z1, x1, -z0).astype(float)
    n = max(1, round(long / PIECE))
    runs = []  # [first metre, end, v0, v1] of what is white: a line can step sideways, and a piece ends there
    for i in range(n):
        u0, u1 = (i + 0.2) / n * long, (i + 0.8) / n * long
        _, v0, _, v1 = (flat & shapely.box(u0, -99, u1, 99)).bounds
        us, vs = np.linspace(u0, u1, 5), np.linspace(v0 + 0.6, v1 - 0.6, 5)
        at = a + us[:, None, None] * way + vs[None, :, None] * over
        if np.median(px[((at[..., 1] - z0) * PER_M).astype(int), ((at[..., 0] - x0) * PER_M).astype(int)].min(-1)) <= WHITE:
            continue
        if runs and runs[-1][1] == i and abs(runs[-1][2] - v0) < STEP:
            runs[-1][1] = i + 1
            runs[-1][2:] = max(runs[-1][2], v0), min(runs[-1][3], v1)
        else:
            runs.append([i, i + 1, v0, v1])
    out = []
    for i, j, v0, v1 in runs:
        if j - i < 2:  # one metre alone is a glint
            continue
        u0, u1, v0, v1 = i / n * long + 0.05, j / n * long - 0.05, v0 + 0.1, v1 - 0.1
        out.append([round(float(c), 1) for p in ((u0, v0), (u1, v0), (u1, v1), (u0, v1)) for c in a + way * p[0] + over * p[1]])
    return out


def main(raw, data):
    far_layers.main(data)
    houses = []
    for name in ("far-houses", "buildings"):
        for b in json.loads((data / f"{name}.json").read_text())["buildings"]:
            houses.append((b.get("c"), shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10 * [1, -1]))))
    far_ground.FENCE, far_ground.HOME = FENCE, HOME
    photo = Photo(raw / "west")
    for place, box in ROWS.items():
        land = shapely.box(*box)
        near = [(c, h) for c, h in houses if land.contains(h)]
        built = shapely.union_all([h for _, h in houses if land.buffer(20).intersects(h)])
        taken = shapely.union_all([g for g in ground_of(place) if land.intersects(g)]).buffer(0.1)
        courts = []
        for c, h in near:
            if c != "terrace":
                continue
            a, b = far_ground.long_side(h)
            way = (b - a) / math.dist(a, b)
            side = np.array([-way[1], way[0]]) * DEEP
            garden = shapely.union_all([shapely.affinity.translate(h, *(side * k)) for k in (-1, -0.5, 0.5, 1)]) - built.buffer(0.05) - taken
            for colour, g in far_ground.terraces(h, "row", garden):
                courts += [[colour, *far_ground.rings(p)] for p in far_ground.tidy(g, LEAST)]
                taken = taken | g
        fences = far_ground.boards(far_ground.lines_of(raw, land, {"markdetaljer": ("Staket",)}), built)
        dump = lambda rows: "[\n" + "".join(f"  {json.dumps(r, separators=(',', ':'))},\n" for r in rows) + "]"
        (ROOT / f"src/yards/far/{place}-gardens.js").write_text(
            f"// Written by pipeline/row_gardens.py: don't edit. Terraces of the rows (a guess), and the fences between them from the city's survey (CC0).\nexport const COURTS = {dump(courts)};\nexport const BLOCKS = {dump(fences)};\n")
        sheds = [(h, white_pieces(h, photo)) for c, h in near if c == "annexe" and math.dist(*far_ground.long_side(h)) > SHED]
        listed = [[round(h.centroid.x, 1), round(h.centroid.y, 1), [{"at": at, "skin": "white", "walls": AT} for at in white]] for h, white in sheds if white]
        (ROOT / f"src/buildings/districts/{place}-sheds.js").write_text(
            f"// Written by pipeline/row_gardens.py: don't edit. The white pieces of the lines of sheds, off the city's aerial photo of 2025 (CC0): [x, z of the line, what lies on it, see ../roof-works.js].\nexport const SHEDS = {dump(listed)};\n")
        print(place, len(courts), "terraces,", len(fences), "pieces of fence,", sum(len(s[2]) for s in listed), "white roofs on", len(listed), "of", len(sheds), "lines of sheds")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]))
