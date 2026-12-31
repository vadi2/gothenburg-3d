"""Trees in yards of the inner city, read by eye off the city's aerial photo of 2025 (Ortofoto, CC0), to about a metre (T42).

Usage: python3 -I pipeline/yard_trees.py [DATA_DIR]   (default: public/data)
Run it after build_city.py, build_trees.py, crowns.py and wood_edges.py; running it again changes nothing. The trees that other sources have inside an outline go, as does a wood, and those below come. The photo is of
April, without leaves: which sort a tree is, is a guess.
"""
import json, pathlib, sys

import shapely
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

# Name: (outline, {kind in trees.json: [(x, z), ...]}), in m, x east and z south
YARDS = {
    "the oval court on Kvarnberget": ([(-484, 300), (-404, 300), (-404, 366), (-484, 366)], {
        "broad": [(-457, 328), (-446.4, 336.5), (-434.6, 351.5), (-463, 353), (-459, 345.5), (-454, 342)], "leafy": [(-464.6, 335), (-435.5, 336.5)], "birch": [(-461.5, 311), (-479.2, 333)]}),
    "schoolyard on Bangatan": ([(-1658, 1396), (-1619, 1396), (-1619, 1432), (-1658, 1432)], {
        "broad": [(-1653.5, 1423), (-1648, 1425), (-1645.8, 1420.8), (-1641.5, 1426.5), (-1638.5, 1422), (-1635, 1427)], "any": [(-1616.8, 1416.4), (-1616.4, 1427.6), (-1616.4, 1423.2)]}),
    "the yard of Lundbyskolan": ([(-2292, -1476), (-2243, -1476), (-2243, -1428), (-2272, -1428), (-2292, -1436)], {  # the city's own survey has them all; planted with the school in 2024
        "young": [(-2287.6, -1463.2), (-2284.8, -1452.4), (-2281.6, -1441.2), (-2277.6, -1466), (-2275.6, -1456.8), (-2274.8, -1433.2), (-2274.4, -1441.6), (-2272.4, -1454.8), (-2270, -1465.6), (-2268.4, -1469.2), (-2264.4, -1450), (-2264, -1453.6), (-2260, -1436.4), (-2257.2, -1446.4), (-2254.8, -1454.4), (-2250.4, -1440.8), (-2254, -1473.2)]}),
    "Löjtnanten's yard in Haga": ([(-656, 910), (-630, 910), (-630, 942), (-656, 942)], {
        "broad": [(-650.4, 925.6), (-648.4, 919.6)], "birch": [(-638.2, 926.8)], "any": [(-652, 915.4)]}),
    # by the shadows of trees in a photo of the square (docs/reference/police-headquarters.md) two young ones on each side of the porch; the southern two mirror the northern
    "the square before the police": ([(949, 190), (968, 190), (968, 224), (949, 224)], {"any": [(957.6, 196), (963.2, 200), (957.6, 218.8), (963.2, 214.8)]}),
    "the garden behind the long house in Olskroken": ([(1994, -1062), (2000, -1080), (2009, -1086), (2016, -1068), (2023, -1052), (2022, -1014), (2011, -1026)], {}),
    "the yard of the eastern closed block on Douglasgatan": ([(-3070.8, -251.8), (-3045.2, -252), (-3031.4, -183.6), (-3070, -183.2)], {  # what stands in its south lay in the house's shadow
        "needle": [(-3057.3, -217.6)], "broad": [(-3054.1, -203.6), (-3047.3, -215.2)], "any": [(-3064.9, -212.4)]}),
    "the yard of the western closed block on Douglasgatan": ([(-3154.6, -250.6), (-3114.4, -251), (-3113.4, -182.8), (-3153.6, -182.2)], {
        "broad": [(-3142.4, -233.6), (-3141.2, -188.4), (-3131.6, -203.6)], "leafy": [(-3131.2, -244.4), (-3128.4, -197.6)], "needle": [(-3145.6, -208.4)]}),
    "the cut along the music school": ([(976, 1152), (984, 1155), (993, 1161), (994.6, 1175), (997, 1190), (1003, 1213), (996, 1219), (976, 1224)], {}),
    "the strip on the edge of Heden": ([(545.1, 586.7), (550.6, 586.7), (572.6, 615.7), (565.6, 616.7), (541.5, 602.5), (541.5, 599)], {
        "birch": [(546.8, 588.8), (548.8, 590.7), (546.8, 593.1), (545.2, 596.7), (546.8, 599.9), (553.6, 604.7), (555.2, 607.1), (557.2, 604.7), (559.6, 606.3), (558, 609.9), (561.2, 608.7), (560.8, 611.9), (563.2, 611.5), (564.8, 614.3)]}),
    "the birches between the railway's store and the street in Gamlestaden": ([(2848, -2028), (2888, -2028), (2888, -2020.5), (2848, -2020.5)], {
        "birch": [(2852.4, -2023.6), (2854.8, -2025.2), (2856.8, -2022.8), (2859.6, -2024.8), (2862, -2023.2), (2864.4, -2025.2), (2866.8, -2024), (2869.2, -2025.6), (2871.6, -2024.4), (2874.4, -2025.2), (2884.8, -2024.8)]}),
    # still in the city's survey, but not in its photo of 2025 (seen_ground.py has the ground there)
    "the terrace of the preschool in Kyrkbyn": ([(-3524.5, 122.5), (-3515, 122.5), (-3515, 130.5), (-3518, 130.5), (-3524.5, 126)], {}),
    "the slabs before the preschool in Kyrkbyn": ([(-3510.5, 138.5), (-3502.5, 139), (-3502.5, 145.5), (-3510.5, 145.5)], {}),
    "the drive of the school in Kyrkbyn, north": ([(-3547, 265), (-3544, 265), (-3544, 268), (-3547, 268)], {}),
    "the drive of the school in Kyrkbyn, south": ([(-3550, 329), (-3547, 329), (-3547, 332), (-3550, 332)], {}),
    "the trodden ground of the school in Kyrkbyn": ([(-3575.5, 305.5), (-3570.5, 305.5), (-3570.5, 312.5), (-3575.5, 312.5)], {}),
    "the dogs' ground in Olskroken": ([(1968.5, -1132), (1971.5, -1132), (1971.5, -1129), (1968.5, -1129)], {}),
    "Ramberget, the west end of the car park at the viewpoint": ([(-2057, -818.5), (-2050, -819.5), (-2035, -814), (-2034, -802), (-2041, -805)], {}),
}


def ring(r):
    return Polygon(list(zip(r[::2], r[1::2]))).buffer(0)


def main(data="public/data"):
    file = pathlib.Path(data) / "trees.json"
    layer = json.loads(file.read_text(encoding="utf-8"))
    grid = lambda v: round(v * 10 / 4) * 4  # dm, as the file has them
    gone = come = 0
    for outline, planted in YARDS.values():
        yard = Polygon(outline)
        for kind, flat in layer["trees"].items():
            mine = {(grid(x), -grid(z)) for x, z in planted.get(kind, [])}
            points = list(zip(flat[::2], flat[1::2]))
            kept = [p for p in points if p in mine or not yard.contains(Point(p[0] / 10, -p[1] / 10))]
            new = sorted(mine - set(kept))
            gone, come = gone + len(points) - len(kept), come + len(new)
            layer["trees"][kind] = [v for p in kept + new for v in p]
    cut = 0
    yards = unary_union([Polygon([(x * 10, -z * 10) for x, z in outline]) for outline, _ in YARDS.values()])
    for sort in ("woods", "groves"):
        kept = []
        for w in layer[sort]:
            g = ring(w["r"][0]).difference(unary_union([ring(r) for r in w["r"][1:]]))
            if g.intersection(yards).buffer(-2).is_empty:  # a corner rounded to the decimetre is no overlap
                kept.append(w)
                continue
            cut += 1
            left = [p for p in shapely.get_parts(g.difference(yards)) if p.area > 2000]  # dm2: no scraps
            kept += [{**w, "r": [[round(v) for xy in r.coords[:-1] for v in xy] for r in (p.exterior, *p.interiors)]} for p in left]
        layer[sort] = kept
    if gone or come or cut:
        pack.write_layer(file, layer)
    print(f"{gone} trees gone, {come} planted, {cut} woods cut")


if __name__ == "__main__":
    main(*sys.argv[1:2])
