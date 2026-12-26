"""The parking bays in Mölndal between the railway and the works on both sides of Flöjelbergsgatan, which no map has, and how full they are: into bays.json and car-park-fill.json (T59).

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
]
# The photo has these too, on level terraces. The ground of the game falls 0.8 to 3.4 m over the length of a bay there: bare lines up a slope, on which no car can stand. Not laid until the ground has its terraces
STEEP = [
    (2668.3, 3627.2, 2677.5, 3624.2, 4, 108, 1), (2695.8, 3650, 2697.8, 3655.2, 3, 20, 2), (2695.2, 3631.5, 2697.5, 3638, 3, 20, 2), (2698.8, 3617.5, 2704.2, 3633, 7, 20, 0),
    (2754.8, 3716.6, 2778, 3756.6, 18, 27, 12), (2766.5, 3717.5, 2771.9, 3727, 5, 29, 2), (2780.7, 3741.8, 2786.3, 3751.8, 5, 29, 2), (2781.5, 3759.3, 2807.5, 3747.8, 10, 75, 2),
    (2891.8, 3962.5, 2902.6, 3999.5, 15, 12, 5), (2906.5, 4012, 2918.5, 4043, 13, 12, 4),  # before the long house at (2921, 4011)
]
# Seen too, but the lanes of the game run over them, or leave no room between lane and house
UNDER_LANES = [(2452.5, 3417, 2483, 3488, 30, 20, 12), (2722.6, 3655, 2734.2, 3684.8, 13, 21, 9), (2565, 3592, 2571, 3607, 6, 20, 1)]


def main(out="public/data"):
    bays, fill = [], []
    for x0, z0, x1, z1, n, way, cars in ROWS:
        ends = [round(v * 10) for v in (x0, -z0, x1, -z1)]
        bays.append([*ends, n, LONG, WIDE, way])
        fill.append([*ends, round(100 * cars / n)])
    for name, new in (("bays", bays), ("car-park-fill", fill)):
        path = pathlib.Path(out) / f"{name}.json"
        lines = path.read_text(encoding="utf-8").split("\n")
        have = {tuple(json.loads(line.rstrip(","))[:4]) for line in lines if line.startswith("[")}
        new = sorted(row for row in new if tuple(row[:4]) not in have)
        if new:  # before the first row that lies further east, beyond the middle: the file is not sorted throughout
            at = next(i for i, line in enumerate(lines) if i > len(lines) // 2 and line.startswith("[") and json.loads(line.rstrip(",")) > new[0])
            lines[at:at] = [json.dumps(row, separators=(",", ":")) + "," for row in new]
            path.write_text("\n".join(lines), encoding="utf-8")
        print(f"{name}.json: {len(new)} rows added")


if __name__ == "__main__":
    main(*sys.argv[1:])
