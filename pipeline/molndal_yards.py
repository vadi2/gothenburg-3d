"""The ground of yards in Mölndal between Krokslätt and the motorway, beyond the city's own surveys: lawns, gravel and asphalt off its aerial photo of 2021 (T59).

Usage: python3 -I pipeline/molndal_yards.py [DATA_DIR]   (default: public/data; needs shapely)
Run it after build_city.py; running it again changes nothing. Writes into landuse.json, just before the first allotments, so that two pull requests that add areas do not meet at its end.
"""
import json, pathlib, sys

import shapely
import shapely.affinity
from shapely.geometry import LineString, Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

SMALL = 2  # m2
LOOK = {"grass": {"yard": 4}, "bare": {"yard": 5}, "playground": {}}  # "yard" of an area: no kerb stones round the lawn (lawn-edges.js), and gravel that is grey (landuse-mesh.js)
# World metres, x east and z south. In each yard what comes first lies on top.
YARDS = {
    # inside the fence; what stands there: src/features/landmarks/molndal-switchyard.js. Its lanes are streets of the map
    "the power yard at Flöjelbergsgatan": (Polygon([(2729.4, 3855.4), (2803.9, 3830.9), (2854.7, 3926), (2756.8, 3953.5)]), [
        ("bare", [LineString([(2768.6, 3844), (2772.5, 3858), (2781, 3886), (2791, 3919), (2796, 3930), (2801, 3939)]).buffer(2.6),
                    LineString([(2767.5, 3892.5), (2782, 3890)]).buffer(0.9), LineString([(2791, 3925), (2775, 3921.5), (2762, 3921), (2757, 3908), (2752.5, 3893), (2751, 3880)]).buffer(1.6),
                    LineString([(2760, 3921), (2762.5, 3936), (2767, 3949.5)]).buffer(2.2),
                    *(shapely.affinity.rotate(shapely.box(x - 4.6, z - 3.6, x + 4.6, z + 3.6), -17.8) for x, z in [(2784.4, 3866.4), (2790.6, 3877.6), (2793, 3888.4), (2795.6, 3899.8)]),
                    shapely.affinity.rotate(shapely.box(2796.5, 3908.5, 2803, 3915.5), -17.8)]),
        ("grass", None)]),  # all the rest
    # Lawns in the yards of three blocks by the main street: one with a car park in its southern half, one all green, one with a path round it. Partly in the shade of the houses
    "Krokslätts Parkgata, north": (Polygon([(2363.5, 3518), (2393, 3508.4), (2402.5, 3527), (2388, 3533), (2370.5, 3533)]), [
        ("bare", [LineString([(2391, 3509), (2384, 3520), (2386, 3534)]).buffer(0.9)]), ("grass", None)]),
    "Krokslätts Parkgata, west": (Polygon([(2323, 3562), (2341, 3556), (2350.5, 3577), (2332.5, 3582.5)]), [
        ("bare", [LineString([(2341, 3556), (2338, 3566), (2342, 3580)]).buffer(0.9)]), ("grass", None)]),
    "Krokslätts Parkgata, south": (Polygon([(2349.5, 3622), (2368.5, 3615), (2396.5, 3674.5), (2376.5, 3682.5)]), [
        ("bare", [LineString([(2367, 3617), (2393.5, 3674), (2377, 3680.5)]).buffer(0.9), LineString([(2366, 3633), (2374, 3630)]).buffer(0.8)]), ("grass", None)]),
    # The garden between two long houses, and the lawn at the western end of the northern one; its bushes and trees are not here
    "Göteborgsvägen, the garden at 2410, 3730": (Polygon([(2379, 3731.5), (2387, 3729.5), (2398, 3723), (2412, 3719), (2419, 3715.5), (2432, 3709.5), (2438.5, 3730), (2437, 3732.3), (2386, 3748), (2383, 3742)]), [("grass", None)]),
    "Göteborgsvägen, its western end": (Polygon([(2366.5, 3716), (2371, 3713), (2377.5, 3728), (2371.5, 3727.5)]), [("grass", None)]),
    # Between the halls east of the motorway: two edges of the car parks, the bank between two lanes, the strip under a hedge between two rows of cars, and that along a wall
    "the halls at 2840, 4050, by the northern cars": (Polygon([(2826, 3949.3), (2840, 3945.3), (2850, 3942.3), (2857, 3941.5), (2861, 3943.2), (2860.5, 3945.3), (2857, 3945), (2854, 3944), (2845, 3946.5), (2835, 3949.5), (2838, 3960), (2832.3, 3963.5), (2829.9, 3951.5)]), [("grass", None)]),
    "the halls, the island": (Polygon([(2809, 3955), (2815, 3952.5), (2815.5, 3955), (2811, 3957.5), (2811.3, 3963), (2809.5, 3963)]), [("grass", None)]),
    "the halls, the bank": (Polygon([(2854, 4060.5), (2864, 4059.5), (2872, 4057.5), (2880, 4055.8), (2885, 4055), (2885.4, 4061.3), (2882, 4060.5), (2874, 4059.8), (2870, 4060.6), (2866, 4063.3), (2862.5, 4066), (2860, 4062.5)]), [("grass", None)]),
    "the halls, under the hedge": (Polygon([(2807.7, 4092), (2810, 4092), (2812.6, 4107), (2815.2, 4120), (2817.6, 4131), (2825, 4132), (2825, 4135), (2817, 4136), (2815, 4127), (2812.8, 4116), (2810.5, 4106)]), [("grass", None)]),
    "the halls, along the pale one": (Polygon([(2823.3, 4101), (2825, 4101), (2830.8, 4131), (2829, 4131.5)]), [("grass", None)]),
    # between the long house and two of the towers south of the mill; the map has one from house to house. The asphalt round it: asphalt_yards.py. What stands on it is invented by src/yards/play.js
    "the play yard at 2535, 4247": (Polygon([(2524, 4252), (2530, 4245), (2538, 4238), (2545, 4238), (2546, 4247), (2536, 4251), (2527, 4256)]), [("playground", None)]),
}


def rings(p):
    return [[int(v) for x, z in r.coords[:-1] for v in (round(x * 10), round(-z * 10))] for r in (p.exterior, *p.interiors)]


def main(data="public/data"):
    path = pathlib.Path(data) / "landuse.json"
    layer, out = json.loads(path.read_text(encoding="utf-8")), []
    for yard, areas in YARDS.values():
        left = yard
        for kind, shapes in areas:
            shape = left if shapes is None else shapely.union_all(shapes).intersection(left)
            left = left.difference(shape)
            out += [{"r": rings(p), "c": kind, **LOOK[kind], "new": 1} for p in shapely.get_parts(shape.simplify(0.1)) if p.geom_type == "Polygon" and p.area > SMALL]
    whole = shapely.union_all([y.buffer(0.5) for y, _ in YARDS.values()])
    play = shapely.union_all([y for y, areas in YARDS.values() if areas[0][0] == "playground"])
    outline = lambda a: Polygon([(x / 10, -y / 10) for x, y in zip(a["r"][0][::2], a["r"][0][1::2])])
    # Out go those of the last run ("new": see pack.py), and the playground of the map in whose place a smaller one comes
    kept = [a for a in layer["landuse"] if not ("new" in a and whole.contains(outline(a))) and not (a["c"] == "playground" and outline(a).buffer(0).intersects(play))]
    here = next(i for i, a in enumerate(kept) if a["c"] == "allotments")
    layer["landuse"] = kept[:here] + out + kept[here:]
    pack.write_layer(path, layer)
    print(f"{len(out)} areas")


if __name__ == "__main__":
    main(*sys.argv[1:])
