"""What the yards of the schools and kindergartens in Guldheden, a car park and the play place of one court there, the court of Stora Änggården and the walks round the track of Slottsskogsvallen are paved with, and the court painted on one of them -> public/data/pitches.json (T52).

Usage: python3 -I pipeline/guldheden_yards.py [DATA_DIR]   (default: public/data)
Run after pitches.py, which makes the file anew. The map has these yards as lawn. Traced on the city's aerial photo of 2025, metres of the
game (x east, z south); see docs/reference/anggarden.md. Later ones lie on top of earlier ones. Running it twice changes nothing.
It also makes the kitchen garden by the pitch at Doktor Fries Torg, "garden" in the map, a place of vegetable beds -> landuse.json.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

BEDS = (3111, -28644)  # the first corner of its outline

YARDS = [
    # The court of Stora Änggården, between its two wings and the garden.
    ("gravel", [(-1178.3, 3345.2), (-1174.4, 3345.1), (-1174.4, 3343.6), (-1158.6, 3343.1), (-1159.5, 3353.6), (-1170.5, 3354.8), (-1178, 3355.5)]),
    # Slottsskogsvallen: the walk between the terraces and the track, and the way in under the stand.
    ("asphalt", [(-1671.6, 3324), (-1673.8, 3315), (-1675.6, 3301.5), (-1676.9, 3293), (-1677.7, 3284), (-1678.1, 3275), (-1676.9, 3260), (-1675.4, 3251.5), (-1672.8, 3242.4), (-1677.5, 3239.6), (-1680, 3248),
                 (-1682, 3260), (-1683, 3275.8), (-1695.5, 3275.8), (-1695.5, 3285.2), (-1683, 3285.2), (-1680.5, 3305), (-1676.5, 3319)]),
    # The same between the lowest row of its main building and the bend of the track, and in the way through those rows.
    ("asphalt", [(-1652.6, 3360.2), (-1651.4, 3359.3), (-1636.4, 3367.7), (-1624.3, 3367.7), (-1624.3, 3375), (-1620.2, 3375), (-1620.2, 3367.6), (-1607.1, 3367.5), (-1592.2, 3358.5), (-1590.9, 3355.1), (-1595.1, 3358.2), (-1599.8, 3360.9), (-1604.7, 3363.0), (-1609.8, 3364.5), (-1615.0, 3365.4), (-1620.3, 3365.7), (-1625.6, 3365.4), (-1630.8, 3364.5), (-1635.9, 3363.0), (-1640.8, 3360.9), (-1645.5, 3358.2), (-1649.7, 3355.1)]),
    # The same round the northern bend, and the way in between the gate houses.
    ("asphalt", [(-1662.7, 3206.8), (-1659.4, 3203.1), (-1655.7, 3199.8), (-1650.8, 3196.2), (-1646.4, 3193.8), (-1641.8, 3191.9), (-1637.1, 3190.4), (-1632.4, 3189.9), (-1631.6, 3178.6), (-1616.6, 3178.6), (-1615.4, 3189), (-1610.3, 3189.5), (-1606.9, 3191.1), (-1603, 3192.5), (-1598.4, 3194.6), (-1594.1, 3197.3), (-1591.5, 3199.4), (-1586.6, 3203.7), (-1581.9, 3209.7), (-1574.8, 3216.1), (-1574.7, 3218), (-1576.5, 3224.7), (-1578.5, 3218.9), (-1581.2, 3213.4), (-1584.6, 3208.4), (-1588.6, 3203.8), (-1593.2, 3199.8), (-1598.3, 3196.4), (-1603.8, 3193.7), (-1609.6, 3191.8), (-1615.5, 3190.6), (-1621.6, 3190.3), (-1627.7, 3190.7), (-1633.7, 3191.9), (-1639.5, 3193.9), (-1644.9, 3196.6), (-1650, 3200.1), (-1654.5, 3204.1), (-1658.5, 3208.7)]),
    # Guldhedsskolan, the east yard: from the path in the north round the pavilions to the long house, the cars south of the low wing.
    ("asphalt", [(110, 2150), (115, 2150), (121.5, 2154.5), (160, 2173), (167, 2160.5), (173, 2162.5), (168.5, 2171), (167.5, 2180), (170, 2187.5), (174, 2214), (196, 2259), (169, 2270), (155, 2262.5),
                 (130, 2252.5), (124.5, 2259), (168, 2281), (176, 2286), (180, 2293), (170, 2298), (135, 2298), (135, 2284), (116, 2280), (106, 2274), (110, 2267), (142.5, 2199), (142.5, 2192.5), (114, 2175), (110, 2175)]),
    ("sand", [(141.7, 2227.7), (147.5, 2230.5), (143.7, 2239), (146, 2241), (147.5, 2242.5), (153.5, 2244), (157, 2247), (155.2, 2252.5), (140, 2245.5), (133.2, 2242.7), (136.5, 2236.5), (137.7, 2236.5)]),
    ("gravel", [(156, 2239.5), (158, 2237.5), (163.5, 2236.2), (167.5, 2238), (169, 2240), (167.5, 2243), (163.5, 2243.7), (159.5, 2242.2)]),
    ("grass", [(149, 2234.5), (153, 2240.5), (150.5, 2243), (145.7, 2240.2)]),
    ("grass", [(162.5, 2247.5), (167, 2246.2), (170.5, 2249), (169.5, 2253.5), (165.5, 2255), (161.5, 2252.5)]),
    ("turf", [(174.2, 2239.7), (178.2, 2239.7), (178.2, 2247.7), (174.2, 2247.7)]),
    # The west yard, between the old long house and the pitch: asphalt, and sand under the swings.
    ("asphalt", [(39.5, 2191), (48, 2197.5), (77, 2208.5), (69.5, 2219), (55, 2253.5), (51, 2250), (37.5, 2249.5), (27, 2254.5), (40, 2197.5)]),
    ("sand", [(47, 2200), (68, 2210), (63, 2221), (52, 2214)]),
    ("gravel", [(60, 2141), (65, 2147), (58, 2170), (51, 2189), (40, 2188), (47, 2168)]),
    # Syster Estrids gata, the three new slabs: a round place of gravel south of each terrace, west of its wall.
    ("gravel", [(161.8, 2898.8), (166.5, 2899), (173.5, 2908.2), (170.5, 2908.6), (168, 2907.2), (164.5, 2904.2), (161.6, 2901)]),
    ("gravel", [(182.5, 2926.2), (188.5, 2926.4), (195.5, 2935.6), (191, 2934.8), (188, 2934.4), (186, 2932.6), (182.5, 2928.8)]),
    ("gravel", [(205.2, 2953.8), (210, 2953.9), (212.8, 2954.2), (212.9, 2955.6), (208, 2957.6), (206.5, 2957.6), (205, 2955.6)]),
    # Mossebergsskolan: paved in the colour of sand, gravel under the climbing frame, one bed of shrubs.
    ("paved", [(317, 2783), (328, 2794.7), (330.7, 2799.3), (340.7, 2819.3), (341.7, 2822.8), (321.7, 2829.3), (310.8, 2815), (304.7, 2810.7), (298.7, 2806.7), (303.7, 2801.7), (300.3, 2797.8)]),
    ("gravel", [(311, 2808.7), (317.7, 2804.7), (323.3, 2811.3), (317.3, 2816.7)]),
    ("grass", [(319.7, 2798), (323.3, 2796.3), (327.3, 2802.7), (327.7, 2805.3), (324, 2807.7), (320.3, 2802.7)]),
    # Doktor Allards gata: the play yard of the kindergarten in the bent house by the roundabout, inside its fence.
    ("gravel", [(281.7, 3229.2), (286.6, 3231.6), (289.4, 3235.3), (290.9, 3239.9), (299.8, 3235), (300.7, 3218.8), (302.8, 3220.6), (303.1, 3230.4), (300.7, 3237.1), (303.1, 3243.9), (302.5, 3248.8),
                (298.8, 3252.4), (300.7, 3254.9), (297.6, 3259.2), (291.5, 3261), (287.2, 3256.1), (282.9, 3249.1), (283.9, 3243.2), (281.1, 3239)]),
    # Doktor Allards gata, the kindergarten by the tram: slabs along the house and down through the yard, gravel under the trees, sand under the climbing timbers; east of the path a lane of gravel.
    ("gravel", [(481.6, 2646.4), (487.0, 2645.3), (489.2, 2649.7), (490.6, 2653.7), (490.6, 2658.9), (495.1, 2658.9), (495.1, 2662.5), (499.2, 2662.5), (499.3, 2672.6), (494.1, 2672.6), (492.7, 2662.8), (485.9, 2662.8), (482.0, 2663.8), (481.4, 2649.1)]),
    ("paved", [(477.0, 2643.6), (485.4, 2641.6), (491.9, 2642.0), (502.0, 2641.7), (502.0, 2644.2), (493.1, 2644.5), (496.6, 2652.9), (499.3, 2654.7), (504.3, 2654.7), (504.3, 2657.4), (499.3, 2657.6), (499.2, 2662.5), (495.1, 2662.5), (495.1, 2658.9), (490.6, 2658.9), (490.6, 2653.7), (489.2, 2649.7), (487.0, 2645.3), (481.6, 2646.4), (481.4, 2649.1), (480.5, 2646.1)]),
    ("sand", [(489.9, 2649.9), (493.6, 2650.2), (495.7, 2654.0), (492.7, 2656.2), (491.4, 2654.6)]),
    ("gravel", [(512.5, 2653.6), (516.9, 2653.9), (516.1, 2668.6), (511.8, 2668.5)]),
    # The court of the six-sided house at 510, 3255: a round place of gravel with blue rubber beside it.
    ("rubber", [(495.5, 3248.6), (500.8, 3247.8), (503.2, 3248.0), (505.6, 3250.0), (506.8, 3254.8), (504.0, 3255.2), (502.8, 3252.4), (499.1, 3251.0), (496.9, 3251.4)]),
    ("gravel", [(496.9, 3251.4), (499.1, 3250.9), (502.8, 3252.4), (504.0, 3255.2), (506.6, 3255.2), (506.6, 3260.5), (504.4, 3262.5), (501.2, 3263.5), (497.5, 3262.9), (496.1, 3262.1), (497.1, 3259.7), (495.7, 3257.7), (495.7, 3254.0)]),
    # Doktor Bondesons gata: the car park between its two lanes, from kerb to kerb.
    ("asphalt", [(275.5, 2557.8), (226.9, 2607.9), (226.0, 2609.2), (225.7, 2610.7), (226.4, 2613.0), (227.2, 2614.2), (229.1, 2615.2), (232.2, 2614.8), (234.5, 2613.4), (238.0, 2610.0), (257.3, 2589.2), (280.8, 2563.2)]),
]
# Middle, half length and half width (m, with the 0.4 m that pitches.js leaves outside the lines), degrees from east to north.
COURT = [153.3, 2217, 9.45, 7.25, 56, "basketball", "asphalt"]
# Games of four squares painted on the same yard: middle, side in metres, degrees from east to south.
SQUARES, LINE = [(161.8, 2202.6, 3.6, -14), (167.9, 2224.4, 3.5, -4), (155.9, 2231.3, 2.6, 42)], 0.1


def strips(x, z, side, turn):
    """The six lines of one game, each an outline of its own."""
    c, s, h, w = math.cos(math.radians(turn)), math.sin(math.radians(turn)), side / 2, LINE / 2
    at = lambda a, b: (x + a * c - b * s, z + a * s + b * c)
    for v in (-h, 0, h):
        yield [at(-h - w, v - w), at(h + w, v - w), at(h + w, v + w), at(-h - w, v + w)]
        yield [at(v - w, -h), at(v + w, -h), at(v + w, h), at(v - w, h)]


def main(data):
    path = pathlib.Path(data) / "pitches.json"
    pitches = json.loads(path.read_text())["pitches"]
    dm = lambda v: round(v * 10)
    ours = []
    for surface, ring in YARDS + [("painted", r) for game in SQUARES for r in strips(*game)]:
        fine = (lambda v: round(v * 10, 1)) if surface == "painted" else dm
        ring = [n for x, z in ring for n in (fine(x), fine(-z))]
        xs, ys = ring[::2], ring[1::2]
        w, h = max(xs) - min(xs), max(ys) - min(ys)
        ours.append([min(xs) + w // 2, min(ys) + h // 2, w // 2, h // 2, 0, "", surface, ring])
    x, z, length, width, *rest = COURT
    ours.append([dm(x), dm(-z), dm(length), dm(width), *rest])
    pitches = [p for p in pitches if p not in ours] + ours
    path.write_text('{"pitches":[\n' + ",\n".join(json.dumps(p, separators=(",", ":")) for p in pitches) + "\n]}\n")
    print(f"{len(ours)} pieces of ground in {path}")
    path = path.with_name("landuse.json")
    layer = json.loads(path.read_text())
    garden = next((l for l in layer["landuse"] if tuple(l["r"][0][:2]) == BEDS), None)
    if garden is None:
        sys.exit(f"no garden begins at {BEDS}")
    garden["c"] = "allotments"
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "public/data")
