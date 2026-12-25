"""The estates east of x 4640, on the hills behind Kålltorp: Stabbegatan, Robertshöjd, Spåntorget; and what stands north of Björkekärr, up to the motorway. Writes public/data/far-houses.json, for src/features/eastern-estates.js.

Usage: python3 -I pipeline/far_houses.py [RAW_DIR] [DATA_DIR] [AREA]   (defaults: data-raw public/data, all AREAS; with one of them the lines of the others stay as they are; needs pyarrow, shapely, pyproj, pyshp, tifffile, pillow, numpy)

beyond_edge.py stops at x 4640 and z -1910, and the height grid of the city ends at x 4784: houses farther out cannot stand in buildings.json, so these are built once outskirts.js has brought its hills.
Everything else is as for the houses west of there, see beyond_edge.py: outlines from Overture Maps, eaves off the city's base map, colours off its photo of 2025.
A wide house whose roofs lie more than 3 m apart, as at the hospital, is cut along the roof outlines of the base map.
Garages, sheds, annexes and what else Overture Maps lacks come off the base map as well, in the area "far", see small().
One house a line: r, h, c, e, g, ro as in buildings.json, k the colour of the roof, d the way the doors of a garage face, towards its street, and that of a shed against a house, away from it (0 to 7, eighths of a turn from east over north).
A home in a row of Robertshöjd or Sörensens gata has t, its place in the row from left to right seen from its front, and d for the way that front looks, see homes().
"""
import json, pathlib, sys

import numpy as np
import pyarrow.parquet as pq
import shapely
import shapely.ops

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import beyond_edge as edge
import measure_heights as heights
import roof_colours
from build_city import ORIGIN

AREAS = {"far": (4640, 300, 5800, 1910), "north": (3760, 1910, 4640, 2360)}  # m east and north: west, south, east, north. The second joins the "east" of beyond_edge.py
GROUND = {"WEST": 151600, "EAST": 154400}  # EPSG:3007
# The valley of Säveån north of the yards of the railway: the works at Sävenäs, the estate and the barracks at Kviberg, villas in Utby (T68). It has a piece of ground of its own, as heights() keeps only one.
AREAS["kviberg"] = (3759, 2360, 4500, 3330)
GROUNDS = {"kviberg": {"WEST": 151600, "EAST": 153600, "SOUTH": 6400800, "MIDDLE": 6401500, "NORTH": 6402400}}
LEAST = 60  # m2: smaller ones are sheds, which small() takes off the base map in "far"
COTTAGE = 18  # m2: but not the cottages of the allotments, which stand along the edge of the map; all but a few have a ridge, whatever the colour of their roofs
WIDE, PART, STEP = 1500, 200, 3  # m2: houses that may be cut, and the smallest part; m between the roofs of two parts
APART = {(4846.9, -786.7): 100, (4196.1, -2598.6): 150, (4376.6, -2892.2): 60}  # x, z and smallest part, m2: cut whatever the heights, because the photo shows another roof on each: the school, with a wing under tiles between two flat ones; the works with saw teeth and a low wing; two stables at Kviberg under one outline
SHED = 400  # m2: a smaller house that nobody measured and the map has no word for is taken for a shed or a row of garages
GONE = [(4945, -1502), (4874.5, -959.7), (4948.5, -1372.8), (5090.1, -1743.2), (4860.4, -1519), (5538.4, -1453.9), (5350.8, -876.5),  # x, z: not there in the photo: an old wing of the hospital, a patch of ground by the school, sheds that made way for lawn, bays and a building site
        (5066.2, -542.9), (5066, -544.6),  # the water tower: src/features/bjorkekarr-tower.js
        (3774.5, -2269.6),  # a shed by the railway where cars are parked
        (4764.7, -757.2),  # Björkekärrs kyrka, one outline for five roofs: in ADDED
        (4641.2, -824.6), (4660, -794.6), (3804.2, -2486.05), (3772.8, -2477.2), (3793.65, -2479.5),  # buildings.json has these
        (5156, -1455.7), (4745.2, -867), (4833.2, -895.5), (4973.9, -1424.6), (4990.8, -1338.7), (5062.6, -1869),  # "roofs" of the base map that the photo does not show: a car park, a fringe, spots under trees and in a flower bed
        (4714.5, -681.8), (5320.9, -1466.7), (5334.3, -1502.4), (5413.8, -1386.3), (5579.1, -1322.4), (5594.4, -1323.4), (5732.6, -966.2), (5655.6, -994.8),  # ... and pieces of balconies, bays and a ridge, and two sheds as one that the look of the homes has
        (4082.8, -2456.5), (4128.2, -2491.8), (4135.9, -2482.8), (4139.9, -2474.3), (4092.7, -2530.2), (4075.3, -2518.0), (4050.3, -2487.0),  # the heating plant: a slab and bunkers without a roof, a bridge, and what src/features/savenas-heat.js builds: tanks and the chimney
        (3838.3, -2481.2), (3978.3, -2492.8), (3884.9, -2495.8), (4136.6, -3101.3), (3960.4, -2887.6), (3981.7, -3100.1), (4210.3, -2504), (4205.7, -2502.2)]  # two houses pulled down, a lorry, a playground, a row of patios, a house in two parts that ADDED has, and the foot of the conveyor

ADDED = [[[47529, 7778, 47568, 7791, 47578, 7760, 47539, 7747]],  # Björkekärrs kyrka, roof by roof off the base map: the bell tower, the church, its higher northern end, the parish hall, and the low part by the door
         [[47543, 7486, 47779, 7564, 47745, 7653, 47602, 7606, 47583, 7665, 47491, 7634]], [[47491, 7634, 47592, 7668, 47566, 7756, 47539, 7747, 47528, 7783, 47463, 7763]],
         [[47760, 7401, 47830, 7429, 47778, 7564, 47705, 7540]], [[47602, 7606, 47648, 7621, 47631, 7705, 47639, 7726, 47615, 7737, 47603, 7714, 47579, 7711, 47583, 7665]],
         [[50035, 14678, 50036, 14586, 50453, 14586, 50450, 14678]],  # outlines as in the file: in the photo, but not in the map; the long low house north of the children's hospital
         [[51119, 13117, 51119, 13001, 51188, 13001, 51184, 12715, 51438, 12711, 51438, 12687, 51552, 12685, 51557, 13112], [51303, 12998, 51441, 12998, 51439, 12824, 51301, 12826]],  # the one round a yard south-east of it, off the base map
         [[50923, 12995, 51045, 12995, 51045, 12905, 50923, 12905]],  # and the dark one beside its western end, not on the base map either
         [[39801, 25070, 39947, 24974, 39899, 24913, 39755, 24995]],  # a new hall by the siding west of the heating plant
         [[39819, 31152, 39940, 31164, 39969, 30891, 39850, 30878]], [[39664, 30950, 39839, 30969, 39851, 30856, 39676, 30838]]]  # a house at the barracks, one part under tiles and one under felt

EXACT = (5465, 952, 5562, 1092)  # m east and north, a box: white houses in steps, each with a roof of one slope. The map has one outline for each group, the base map one for every roof, with the height of each corner
ROWS = {7: [(5573.4, -955.4), (5599.7, -939.1), (5555.7, -899), (5585.9, -881), (5529.2, -814.6), (5577.1, -786.1), (5512.3, -758), (5626.6, -756), (5560.1, -729.5), (5609.9, -699.5), (5485.1, -672), (5542.5, -639.2), (5590.4, -610.4)],
        3: [(5619.6, -927.4), (5605.6, -869.5), (5549.1, -802.6), (5596.9, -773.9), (5531.9, -746.1), (5646.4, -744.2), (5580.2, -717.3), (5629.7, -687.9), (5505.1, -660.1), (5562.3, -627.4), (5610.2, -598.6)],
        1: [(5741.2, -1070), (5710.6, -1054.6), (5680.1, -1038.8), (5652.1, -1022.5), (5638.1, -996.2)]}  # x, z: the 29 rows of Robertshöjd by the way their fronts look, eighths of a turn from east over north: where the sheds are
LONG = {1: [(4805.9, -658.6)], 5: [(4929.9, -687.7)], 2: [(4894.5, -599.4)]}  # and the three at Sörensens gata, whose fronts look to the garages by the street
FRONTS = {p: way for rows in (ROWS, LONG) for way, places in rows.items() for p in places}
END, HOME, EVEN = 7.8, 5.6, 6.9  # m: how wide the homes at the ends of a row of Robertshöjd are, and the six between them, by their chimneys and the steps in the roof; and about how wide all are at Sörensens gata, by the garages
HUT, SLIM = 8, 2.2  # m2 and m: the smallest roof of the base map that becomes a house of its own, and how wide it is at least
BESIDE, ROOM = 0.4, 25  # m: a roof that near to a house is an annexe of it; m2: or a shed against its wall, if it is smaller than this
PORCH = 12, 2.5  # m2 and m: a smaller one that near to a home in a row is its porch
GARAGE, DRIVE, LOW = (11, 70), 9, 45  # m2, m from the middle line of a street to its nearest wall, and dm: those are garages, the others sheds; none is higher
DRIVEN = {"residential", "living_street", "service", "unclassified", "tertiary", "unknown"}
ARCADES = {(5316.6, -960.2): (0.44, -0.9, 4.6), (5331.5, -927.7): (-0.43, 0.9, 4)}  # x, z: (east, north) and m, how far the wall of the shops at Spåntorget stands behind the edge of their roofs, on that side
KINDS = {(4827.4, -877.9): {"c": "garages", "g": 1}}  # x, z: what a house is, where the map has no word for it: the row behind the shops at Stabbetorget
JUMP = 2  # m between two corners on the same spot: there an outline of the base map goes from one roof to the next


def named(b, places):
    """The first of these places that is the middle of the box round the house, or None."""
    x0, y0, x1, y1 = edge.outline(b).bounds
    return next((p for p in places if abs((x0 + x1) / 2 - p[0]) < 1 and abs((y0 + y1) / 2 + p[1]) < 1), None)


def within(b, area):
    x, y = edge.outline(b).centroid.coords[0]
    return edge.within(area, x, y)


def there(b):
    return named(b, GONE) is None  # the garages round the water tower have nearly the same middle


def parts(b, shapes, corners, tree):
    """The house, or the parts of it that have roofs of their own height, and what is left of it if there is a roof on that."""
    whole, apart = edge.outline(b), named(b, APART)
    if whole.area < WIDE and not apart:
        return [b]
    least = APART[apart] if apart else PART
    on = [k for k in tree.query(whole, "intersects") if shapes[k].intersection(whole).area >= least]
    level = [float(np.median(corners[k][:, 2])) for k in on]
    if len(on) < 2 or (max(level) - min(level) < STEP and not apart):
        return [b]
    left, out = whole, []
    for k in sorted(on, key=lambda k: shapes[k].area):  # a small roof inside the outline of a large one is a part of its own
        out.append(left.intersection(shapes[k]))
        left = left.difference(shapes[k].buffer(0.05))
    if apart:
        out[-1] = out[-1].union(left.buffer(0.06))  # over the gap cut above; nothing of these houses is a yard: what lies under no roof of the base map goes to the largest
    else:
        out.append(left)
    rings = []
    for g in out:
        for p in shapely.get_parts(g.buffer(-1, join_style="mitre").buffer(1, join_style="mitre")):  # without slivers along the walls
            p = p.simplify(0.2)
            if p.area >= least and shapely.union_all(shapes[tree.query(p, "intersects")]).intersection(p).area > p.area / 2:  # else a yard
                rings.append([[round(v * 10) for xy in r.coords[:-1] for v in xy] for r in (p.exterior, *(r for r in p.interiors if shapely.Polygon(r).area > 20))])
    return [{**b, "r": r} for r in rings]


def exact(shapes, corners, tree):
    """The houses of EXACT, one for every roof: {r, low}, low the lowest corner of the roof in metres above the sea."""
    out = []
    for k in tree.query(shapely.box(*EXACT), "contains"):
        ring = corners[k][:-1] if np.allclose(corners[k][0], corners[k][-1]) else corners[k]
        n = len(ring)
        steps = [i for i in range(n) if abs(ring[i][2] - ring[(i + 1) % n][2]) > JUMP] or [n - 1]
        for a, b in zip(steps, steps[1:] + steps[:1]):
            part = ring[[(a + 1 + i) % n for i in range((b - a - 1) % n + 1)]]
            out.append({"r": [[round(v * 10) for x, y, _ in part.tolist() for v in (x, y)]], "low": float(part[:, 2].min())})
    return out


def homes(b):
    """The homes of one of the ROWS, eight of them, or of the LONG ones, or the house as it is."""
    place = named(b, FRONTS)
    if place is None:
        return [b]
    d = FRONTS[place]
    front = np.array([np.cos(d * np.pi / 4), np.sin(d * np.pi / 4)])
    p = np.array(edge.outline(b).minimum_rotated_rectangle.exterior.coords[:4])
    # the side that looks away from the front: its left and right end for one who sees the front, then the right and left end of the front
    a, z, y, c = max((np.roll(p, -i, axis=0) for i in range(4)), key=lambda q: float(np.dot(front, [q[1][1] - q[0][1], q[0][0] - q[1][0]])))
    if place in LONG.get(d, []):
        cuts = np.linspace(0, 1, round(float(np.hypot(*(z - a))) / EVEN) + 1).tolist()
    else:
        cuts = [0, *((END + HOME * i) / (END * 2 + HOME * 6) for i in range(7)), 1]
    at = lambda s, e, k: [round(v * 10) for v in (s + (e - s) * k).tolist()]
    return [{**b, "c": "terrace", "r": [at(a, z, k) + at(a, z, m) + at(c, y, m) + at(c, y, k)], "d": d, "t": i} for i, (k, m) in enumerate(zip(cuts, cuts[1:]))]


def arcade(b):
    """A house whose roof runs on over an arcade ends at its wall: far-yards-plan.js has the roof and the posts before it."""
    place = named(b, ARCADES)
    if place is None:
        return b
    *way, deep = ARCADES[place]
    p, n = edge.outline(b), np.array(way) / np.hypot(*way)
    end, side = max(np.dot(n, c) for c in p.exterior.coords) - deep, np.array([-n[1], n[0]])
    mid = n * end + side * np.dot(side, p.centroid.coords[0])
    kept = p.intersection(shapely.Polygon([mid + side * 99, mid - side * 99, mid - side * 99 - n * 99, mid + side * 99 - n * 99]))
    return {**b, "r": [[round(v * 10) for c in shapely.geometry.polygon.orient(kept).exterior.coords[:-1] for v in c]]}


def turn(a, b):
    """The way from one point to another, in eighths of a turn from east over north."""
    return round(np.arctan2(b.y - a.y, b.x - a.x) / (np.pi / 4)) % 8


def small(shapes, found, source, area):
    """What the base map has a roof for where none of these houses stands: garages, sheds and annexes, a few larger ones too. Not what is left over of a roof whose house lies a metre beside it."""
    edge.fetch(source, area, "segments")
    streets = [edge.proj_geom(shapely.from_wkb(s["geometry"])) for s in pq.read_table(source).to_pylist() if s["subtype"] == "road" and s["class"] in DRIVEN]
    ours, near, out = shapely.box(*area), shapely.STRtree(streets), []
    houses = [edge.outline(b) for b in found]
    tree, taken = shapely.STRtree(houses), []
    for roof in sorted(shapes, key=lambda s: -s.area):
        if roof.area < HUT or not ours.contains(roof.centroid) or edge.in_city(roof):
            continue
        by = shapely.union_all([houses[k] for k in tree.query(roof, "dwithin", BESIDE)] + [t for t in taken if t.distance(roof) < BESIDE])
        if by.intersection(roof).area > roof.area / 2:
            continue
        for p in shapely.get_parts(roof.difference(by.buffer(0.05)).buffer(-SLIM / 2, join_style="mitre").buffer(SLIM / 2, join_style="mitre").simplify(0.15)):
            if p.area < HUT:
                continue
            b = {"r": [[round(v * 10) for xy in p.exterior.coords[:-1] for v in xy]], "h": 28, "c": "shed", "g": 1}
            if not there(b):
                continue
            taken.append(p)
            away = lambda from_: turn(shapely.ops.nearest_points(p.centroid, from_)[1], p.centroid)
            row = next((h for h in found if "t" in h and edge.outline(h).distance(p) < (BESIDE if p.area > PORCH[0] else PORCH[1])), None)
            if row and p.area < ROOM and (away(edge.outline(row)) - row["d"] + 1) % 8 < 3:
                continue  # the shed or porch before a home in a row: its look has one for each
            if by.distance(p) < BESIDE:
                b.update(d=away(by)) if p.area < ROOM else b.update(c="annexe")
            elif p.area > LEAST:
                b["c"] = None
            k = near.query_nearest(p, max_distance=DRIVE)
            if len(k) and "d" not in b and b["c"] != "annexe" and GARAGE[0] < p.area < GARAGE[1]:
                home = tree.query_nearest(p, max_distance=DRIVE) if streets[k[0]].intersects(p) else []  # Overture Maps has the way to a row of garages through them: then the doors face away from the houses
                b.update(c="garage", d=away(houses[home[0]]) if len(home) else turn(p.centroid, shapely.ops.nearest_points(p.centroid, streets[k[0]])[1]))
            out.append(b)
    return out


def read(raw, survey, name, area):
    """The houses of one area, with the colours of their roofs."""
    source, tile = raw / f"beyond-{name}.parquet", roof_colours.TILE
    edge.fetch(source, area)
    vars(heights).update(GROUNDS.get(name, GROUND), REACH=((area[0] - edge.AROUND, area[1] - edge.AROUND), (area[2] + edge.AROUND, area[3] + edge.AROUND)))
    for x, y in ((area[i], area[j]) for i in (0, 2) for j in (1, 3)):  # measure() would give a house outside the ground that of its edge
        e, n = heights.TO_CITY.transform(ORIGIN[0] + x / heights.M_LON, ORIGIN[1] + y / heights.M_LAT)
        assert heights.WEST < e < heights.EAST and heights.SOUTH < n < heights.NORTH, f"{name}: no ground at {x}, {y}"
    heights.download(survey)
    shapes, corners = heights.roofs(survey)
    tree = shapely.STRtree(shapes)
    ours = shapely.box(area[0], area[1], area[2], area[3])
    drawn = [{"r": r, "h": 28, "c": None, "g": 1} for r in ADDED if ours.contains(edge.outline({"r": r}))]
    found = drawn + [p for b in edge.houses(source, area) if edge.outline(b).area >= (COTTAGE if b.get("c") == "allotment_house" else LEAST) and there(b) for p in parts(b, shapes, corners, tree) for p in homes(p)]
    for i, h in heights.measure(found, survey).items():
        found[i].update(h=round(h * 10), e=1)
        found[i].pop("g", None)
    rows = [b for b in found if "t" in b]
    starts = [i for i, b in enumerate(rows) if b["t"] == 0]
    for row in (rows[i:k] for i, k in zip(starts, [*starts[1:], None])):  # one straight eaves on the base map, or with a step that the ground takes as well
        level = round(float(np.median([b["h"] for b in row if "e" in b])))
        for b in row:
            b.update(h=level, e=1)
    for b in found:
        if "e" not in b and not b.get("c") and edge.outline(b).area < SHED:
            b.update(h=28, g=1)
    if shapely.box(*area).contains(shapely.box(*EXACT)):
        own = exact(shapes, corners, tree)
        hut, heights.HUT = heights.HUT, 0  # extrude.js draws none of these as a shed
        sea, high = heights.measure(own, survey, above_sea=True), heights.measure(own, survey)
        heights.HUT = hut
        found = [b for b in found if not shapely.box(*EXACT).contains(edge.outline(b).centroid)]
        for i, h in high.items():
            h += own[i]["low"] - sea[i]
            if h >= heights.LEAST:  # all but a shed
                found.append({"r": own[i]["r"], "h": round(h * 10), "c": "detached", "e": 1})
    if name != "north":
        huts = small(shapes, found, raw / f"streets-{name}.parquet", area)
        high = heights.measure(huts, survey)
        for i, h in high.items():
            huts[i].update(h=round(h * 10), e=1)
            if huts[i]["h"] > LOW and huts[i]["c"] in ("garage", "shed"):
                huts[i]["c"] = None
                huts[i].pop("d", None)
        found += [huts[i] for i in sorted(high)]  # the rest is lower than a house
    box = (*edge.lonlat(area[0] // tile * tile, area[1]), *edge.lonlat(area[2] + edge.AROUND, area[3]))
    photo = roof_colours.Photo(roof_colours.fetch(raw / "orto", {"origin": ORIGIN, "bbox": box}))
    roof_colours.XS = np.arange(area[0], area[2] + 1, 25)  # else no house here has a say in where the strips of the photo meet
    strip = roof_colours.strips(found, photo)
    for i, b in enumerate(found):
        col = roof_colours.dominant(roof_colours.roof_pixels(b, photo, strip[i]))
        if col is None or min(col) > 250:  # white: beyond the edge of the photo
            continue
        b["k"] = "#" + "".join(f"{min(255, int(v / 8 + 0.5) * 8):02x}" for v in col)
        if "rs" not in b:
            b["ro"] = "pitched" if b["c"] in ("detached", "allotment_house") or col[0] > col[2] * edge.TILED else "flat"
    return [arcade({**b, **KINDS.get(named(b, KINDS), {})}) for b in found]


def main(raw, data, only=None):
    def survey(name):
        return raw / (f"city-{name}" if name in GROUNDS else "city-far")

    if only:
        old = json.loads((data / "far-houses.json").read_text())["buildings"]
        mine = [within(b, AREAS[only]) for b in old]
        at = mine.index(True) if True in mine else len(old)
        rest = [b for b, m in zip(old, mine) if not m]
        found = rest[:at] + read(raw, survey(only), only, AREAS[only]) + rest[at:]
    else:
        found = [b for name, area in AREAS.items() for b in read(raw, survey(name), name, area)]
    lines = ",\n".join(json.dumps(b, separators=(",", ":"), ensure_ascii=False) for b in found)
    (data / "far-houses.json").write_text(f'{{"buildings":[\n{lines}\n]}}\n', encoding="utf-8")
    print(f"{len(found)} houses, {sum('e' in b for b in found)} measured, {sum('k' in b for b in found)} roofs")


if __name__ == "__main__":
    given = sys.argv[1:]
    main(*(pathlib.Path(p) for p in given[:2] + ["data-raw", "public/data"][len(given):]), *given[2:])
