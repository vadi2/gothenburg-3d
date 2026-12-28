"""The parking bays in Mölndal between the railway and the works on both sides of Flöjelbergsgatan, which no map has, and how full they are: into bays.json and car-park-fill.json (T59).
Also those by the pond Svarte mosse in Norra Biskopsgården, off the photo of 2025 (MOSSE).

Usage: python3 -I pipeline/molndal_bays.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; it only adds what is missing: after a change in ROWS take the old lines out first)
Source: the city's aerial photo of 2021 (Ortofoto, CC0), as that of 2025 ends north of here: the rows read by eye to about half a metre, the cars in them counted. The asphalt is in asphalt_yards.py.
"""
import json, pathlib, sys

LONG, WIDE = 50, 25  # dm: a bay
# Middle of the first and of the last bay (m, x east and z south), number of bays, which way they point in degrees from east to north, how many have a car
ROWS = [
    (2657, 3625, 2663.6, 3641.5, 8, 20, 0), (2670, 3659.5, 2673, 3667.6, 4, 20, 0), (2675.5, 3664.7, 2690, 3659.6, 7, 108, 2), (2676.3, 3678.2, 2690.3, 3673.4, 7, 108, 2), (2681.8, 3688, 2696, 3683.2, 7, 108, 2),
    (2695.2, 3698.2, 2697.8, 3705.6, 4, 19, 2), (2703, 3690.4, 2704.7, 3695.3, 3, 20, 1), (2682, 3699, 2685.4, 3709.2, 5, 20, 0), (2689.5, 3713.3, 2723, 3718.3, 12, 55, 1),
    (2790.3, 3694.6, 2812.6, 3734, 14, 72, 3), (2710, 3784.5, 2725.3, 3835.8, 22, 17, 13), (2737.2, 3795, 2742.2, 3812.6, 8, 17, 2), (2731.6, 3764, 2737.2, 3779.2, 7, 19, 1),
    (2846, 3784.6, 2850, 3792, 4, 26, 2),
    # round the shop by the motorway and beside the black tower south of it.
    (2512, 3424, 2523.5, 3460, 15, 17, 8), (2496, 3477.5, 2512, 3472, 7, 107, 2), (2543.5, 3505, 2560, 3560, 22, 17, 7),
    # behind the mill, along the railway
    (2374, 3045, 2386.5, 3092, 19, 17, 6), (2351.5, 3095.5, 2362, 3091.5, 5, 108, 5), (2355, 3100.5, 2363, 3097.5, 4, 108, 4),
    # along the street east of the motorway: the hall at (2958, 4142) and the gatehouse beside it
    (2941, 4119, 2942.6, 4126.8, 4, 10, 2), (2944.6, 4138.5, 2945.6, 4146, 4, 10, 1), (2935, 4090.5, 2937.5, 4103, 6, 10, 2), (2931.5, 4079.5, 2947, 4075.5, 7, 100, 0),
    (2891.4, 3949.2, 2908.2, 3943.4, 7, 107, 5), (2894.4, 3958.6, 2904, 3955.2, 4, 107, 3),  # the walled yard north of the long house
    # behind the shopping hall by the river, and round the works south of it
    (2619.9, 3967.2, 2621.2, 3973, 3, 9, 3), (2669, 4032.5, 2671.7, 4067, 14, 5, 5), (2657, 4125, 2671.5, 4124.6, 7, 90, 6),
    # the car park west of the mill: what its lanes do not have, see LANES
    (2374, 4140.7, 2381.5, 4139.7, 4, 98, 2), (2375, 4146, 2382.4, 4145.3, 4, 98, 3), (2376.8, 4164, 2396, 4161.3, 8, 98, 6),
    # between the halls east of the motorway, and before the largest
    (2813.4, 3957.3, 2816, 3968.3, 5, 14, 4), (2827.2, 3951.8, 2829.6, 3962, 5, 14, 5), (2863.5, 4056.5, 2880.5, 4052, 7, 105, 5), (2805.5, 4095, 2812.9, 4129.2, 15, 12, 3), (2812, 4095, 2818.7, 4124.2, 13, 12, 4),
    # before the two halls north of the mill; those along the eastern one stand slanted
    (2185, 3458.7, 2205.6, 3453.9, 9, 104, 7), (2188, 3449.1, 2206.3, 3444.7, 8, 104, 5), (2218.5, 3451.4, 2271.5, 3438.4, 21, 104, 14), (2224.5, 3439.2, 2250.3, 3433.1, 10, 135, 8), (2255, 3431.7, 2269.5, 3428.2, 6, 104, 2),
]
# The photo has these too, on level terraces. The ground of the game falls 0.8 to 3.4 m over the length of a bay there: bare lines up a slope, on which no car can stand. Not laid until the ground has its terraces
STEEP = [
    (2668.3, 3627.2, 2677.5, 3624.2, 4, 108, 1), (2695.8, 3650, 2697.8, 3655.2, 3, 20, 2), (2695.2, 3631.5, 2697.5, 3638, 3, 20, 2), (2698.8, 3617.5, 2704.2, 3633, 7, 20, 0),
    (2754.8, 3716.6, 2778, 3756.6, 18, 27, 12), (2766.5, 3717.5, 2771.9, 3727, 5, 29, 2), (2780.7, 3741.8, 2786.3, 3751.8, 5, 29, 2), (2781.5, 3759.3, 2807.5, 3747.8, 10, 75, 2),
    (2891.8, 3962.5, 2902.6, 3999.5, 15, 12, 5), (2906.5, 4012, 2918.5, 4043, 13, 12, 4),  # before the long house at (2921, 4011)
    (2625.4, 3919.5, 2632.5, 3966, 19, 9, 14),  # along the wall of the shopping hall by the river
]
# Seen too, but the lanes of the game run over them, or leave no room between lane and house
UNDER_LANES = [(2452.5, 3417, 2483, 3488, 30, 20, 12), (2722.6, 3655, 2734.2, 3684.8, 13, 21, 9), (2565, 3592, 2571, 3607, 6, 20, 1)]

MOSSE = [
    # at the end of Klarvädersgatan
    (-4407.8, -1665.3, -4411.3, -1639.8, 11, 172, 7), (-4403.6, -1660, -4406, -1642.2, 8, 172, 0), (-4422.4, -1648.6, -4424, -1641.4, 4, 170, 2),
    # with the garages in the north
    (-4728.4, -2499.6, -4733, -2464.4, 14, 172, 5), (-4723.5, -2499, -4728.1, -2464, 14, 172, 6), (-4711.8, -2496.7, -4716.4, -2462, 14, 172, 6), (-4706.9, -2496, -4711.5, -2461.4, 14, 172, 7), (-4694, -2496.7, -4697.8, -2466.7, 12, 172, 5),
    (-4658, -2492, -4662, -2462, 12, 172, 3), (-4642.7, -2489, -4646.7, -2461, 11, 172, 3), (-4637.8, -2488.4, -4641.8, -2460.4, 11, 172, 3), (-4627.5, -2485.5, -4630.8, -2460, 10, 172, 2), (-4669, -2444, -4673, -2409, 14, 173, 0),
    # along the street between the yards
    (-4621, -2413, -4623, -2371, 16, 177, 5), (-4603, -2426.7, -4608, -2360, 26, 176, 12), (-4615.5, -2319, -4625.5, -2251, 27, 172, 17), (-4583, -2302, -4592, -2244, 23, 171, 16), (-4599, -2295.5, -4603, -2269, 10, 171, 5),
    (-4627, -2089, -4639, -2011, 31, 171, 10), (-4610, -2075.5, -4622, -2022, 21, 167, 13), (-4598, -2091, -4607.5, -2010, 32, 173, 12),
    # by the pond
    (-4781, -2232, -4763, -2229, 8, 81, 4), (-4787, -2215.5, -4764, -2211, 9, 79, 6), (-4798, -2181, -4766, -2176, 12, 81, 3), (-4801, -2145.5, -4768, -2140.5, 13, 81, 4), (-4800, -2110, -4770, -2105, 12, 81, 3),
    (-4800, -2087, -4767, -2081.5, 13, 81, 4), (-4799, -2070, -4767, -2064.5, 13, 81, 5), (-4796, -2034, -4755, -2029, 16, 83, 6),
    (-4692, -1911, -4631, -1886.6, 26, 68, 9),
    # among the rows of Solvädersbyn
    (-4723.5, -1723.6, -4709.75, -1722.8, 6, 86, 2), (-4722.5, -1711.6, -4707, -1710.6, 7, 86, 4), (-4684, -1720.8, -4669.8, -1719.6, 6, 85, 1), (-4688, -1708.7, -4672, -1707.3, 7, 85, 0),
    (-4637.6, -1714.3, -4626, -1711.7, 5, 76, 2), (-4637, -1701.3, -4623.5, -1698, 6, 76, 3), (-4597, -1716.6, -4581, -1712.8, 7, 77, 4), (-4617, -1797, -4605, -1795.2, 5, 81, 3),
    (-4615.5, -1785.8, -4604, -1784, 5, 81, 3), (-4582, -1790.6, -4568.5, -1788.4, 6, 81, 3), (-4589.5, -1779.8, -4573.5, -1777.2, 7, 81, 5), (-4729, -1660.4, -4715.5, -1657.6, 6, 79, 4),
    (-4738, -1633.4, -4732.5, -1632.2, 3, 78, 1), (-4724, -1633.8, -4719.3, -1632.8, 3, 78, 0), (-4739.5, -1622.2, -4723, -1618.2, 7, 77, 5), (-4697, -1641.8, -4683.5, -1638.4, 6, 76, 1),
    (-4655, -1629.8, -4645, -1627.2, 5, 76, 4), (-4654, -1642.7, -4646.7, -1640.8, 4, 76, 1), (-4612, -1676.3, -4594.5, -1671.9, 8, 76, 2), (-4612.5, -1663.8, -4596, -1659.6, 7, 76, 4),
    (-4687, -1804.3, -4669, -1803.1, 8, 86, 3), (-4679, -1792.2, -4669, -1791.8, 5, 88, 4), (-4716.7, -1844.5, -4706.2, -1844.1, 5, 88, 3), (-4715.5, -1833, -4704, -1832.6, 5, 88, 1),
]

# Lanes that the map has as aisles of a car park: the game lays the bays along them itself. First and last point as in roads.json (dm), per cent of the bays on both sides that have a car
LANES = [
    (26189, -39202, 26104, -39591, 92),  # behind the shopping hall by the river
    (24073, -41309, 23751, -41364, 50), (24102, -41477, 23770, -41513, 60),  # the car park west of the mill
]


def main(out="public/data"):
    bays, fill = [], []
    for x0, z0, x1, z1, n, way, cars in ROWS + MOSSE:
        ends = [round(v * 10) for v in (x0, -z0, x1, -z1)]
        bays.append([*ends, n, LONG, WIDE, way])
        fill.append([*ends, round(100 * cars / n)])
    fill += [list(row) for row in LANES]
    for name, new in (("bays", bays), ("car-park-fill", fill)):
        path = pathlib.Path(out) / f"{name}.json"
        lines = path.read_text(encoding="utf-8").split("\n")
        have = {tuple(json.loads(line.rstrip(","))[:4]) for line in lines if line.startswith("[")}
        new = sorted(row for row in new if tuple(row[:4]) not in have)
        for row in reversed(new):  # before the first row that lies further east, west or east of the middle: the file is not sorted throughout
            at = next(i for i, line in enumerate(lines) if i > (len(lines) // 2 if row[0] > 0 else 1) and line.startswith("[") and json.loads(line.rstrip(",")) > row)
            lines.insert(at, json.dumps(row, separators=(",", ":")) + ",")
        path.write_text("\n".join(lines), encoding="utf-8")
        print(f"{name}.json: {len(new)} rows added")


if __name__ == "__main__":
    main(*sys.argv[1:])
