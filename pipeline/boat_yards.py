"""The boats that stand on land beside the western harbours, and six by the brook at the railway works (BROOK), read off the city's aerial photo of April 2025.

    python3 -I pipeline/boat_yards.py <folder of photos> [picture to check them on]

ROWS says where the rows run and which way the bows point, read by eye. Where in its row each boat stands, how it is covered and in
what colour comes from the photo. West of DRAWN the game has no ground: the rows there wait for it. Writes src/yards/boat-yards.json: one boat a line, [x, z, heading, length, kind, colour].
kind: 0 open motor boat, 1 under a cover, 2 sailing boat without its mast.
"""
import json
import pathlib
import sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from western_villas import DRAWN, PER_M, Photo  # noqa: E402

OUT = pathlib.Path(__file__).parent.parent / "src/yards/boat-yards.json"
OPEN, COVERED, SAIL = 0, 1, 2
# The middle of a boat and the way from its stern to its bow (x east, z south, metres), at both ends of a row and where it bends.
ROWS = [
    # Hinsholmskilen, the northern half of the yard
    [(-6378, 4620.5, -9, 1), (-6378, 4639, -7.5, 2)], [(-6369.5, 4621, 7, 2), (-6370, 4640, 6.5, 1)],
    [(-6374.5, 4649, -9, .5), (-6375, 4657.5, -9, 0)],
    [(-6356.5, 4619, -6, 1), (-6356.5, 4646, -7, 1.5)], [(-6350, 4617.5, 6.5, 1.5), (-6350, 4640, 6, 2)],
    [(-6335.5, 4620, -6.5, .5), (-6335, 4642, -7, 1.5)], [(-6327, 4617.5, 8.5, 2.5), (-6327, 4641, 8.5, 1.5)],
    [(-6310, 4616, -9, 2), (-6310, 4638, -8.5, 1.5)], [(-6295, 4617, -7.5, 1), (-6292, 4637, -8, 2.5)],
    [(-6286, 4633.5, 0, 6.5), (-6270, 4632.5, 0, 6.5)],
    # its long rows, from the west
    [(-6356.5, 4657.5, -8.5, 5), (-6355.5, 4688, -9, 4.5), (-6353, 4702, -7.5, 6), (-6350.5, 4730, -5.5, 5.5), (-6350, 4776, -4, 5)],
    [(-6348, 4654, 7, 3), (-6345.5, 4690, 6.5, 4), (-6344, 4730, 7, 2.5), (-6343, 4778, 7, 1.5)],
    [(-6333, 4655, -8, 2), (-6331.5, 4690, -7.5, 1.5), (-6329, 4720, -7.5, 3), (-6327, 4775, -7, 2), (-6324, 4801, -8, 3.5), (-6323, 4813, -9.5, 5)],
    [(-6324, 4653.5, 6.5, 5), (-6322.5, 4700, 5.5, 5), (-6320.5, 4745, 7.5, 3), (-6318.5, 4775, 6, 6), (-6316, 4800, 6, 4.5)],
    [(-6309.5, 4647, -8, 2.5), (-6308, 4690, -8.5, 2), (-6306, 4730, -7, 5), (-6303.5, 4770, -8.5, 4), (-6300, 4812, -9.5, 4.5)],
    [(-6301.5, 4646, 7, 2.5), (-6299.5, 4685, 7.5, 3), (-6297, 4730, 7.5, 5), (-6293, 4775, 6.5, 3.5), (-6291, 4811, 4.5, 5.5)],
    [(-6285.5, 4647, -8, 3.5), (-6282.5, 4690, -8.5, 4), (-6280, 4740, -7.5, 5.5), (-6276.5, 4780, -9, 4.5), (-6274.5, 4813, -9.5, 3)],
    [(-6276, 4647, 7, 5), (-6274, 4678, 7, 7), (-6272, 4720, 7, 7), (-6269.5, 4760, 7.5, 6), (-6266.5, 4801, 6.5, 6.5)],
    [(-6260, 4643, -9, 1.5), (-6258, 4668, -8.5, 1.5)], [(-6256, 4677.5, -11, .5), (-6255, 4695, -9.5, 1)],
    [(-6254.5, 4708, -8.5, .5), (-6253, 4744, -10, 1)], [(-6252.5, 4749, -10.5, -.5), (-6251.5, 4762, -10.5, -.5)],
    [(-6252, 4770, -8.5, -.5), (-6250.5, 4802, -9.5, 0)], [(-6250, 4813, -11.5, 0), (-6249, 4836, -11.5, 0)],
    # along the water
    [(-6372, 4699.5, -10, 0), (-6368.5, 4720, -9, 1)], [(-6366.5, 4724.5, 8, 3), (-6366, 4748, 8, 4), (-6365.5, 4757, 8, 4.5)],
    [(-6366, 4763, 8.5, 3.5), (-6368.5, 4778.5, 9.5, 3)], [(-6368.5, 4787, 11.5, 1)], [(-6367, 4791, 6.5, 1), (-6367, 4795, 6.5, 1)],
    [(-6366, 4805.5, 7.5, 2), (-6368, 4819, 6.5, 2.5)],
    [(-6373.3, 4826.3, 6.5, 3)], [(-6378.5, 4692.5, 1.5, 6), (-6375.5, 4691.5, 2.5, 6.5)],
    [(-6421.5, 4625, 6, 6), (-6410.3, 4624, 3, 7)], [(-6406, 4636.5, 7, -2), (-6397.5, 4648, 8, -1), (-6389, 4663, 7.5, -2)],
    # the southern half
    [(-6347, 4782.5, -11.5, .5), (-6346.5, 4814, -11, .5)], [(-6339, 4792, 4, 7), (-6337, 4812, 4, 8.5)],
    [(-6353, 4832.5, -11, .5), (-6353, 4852, -11, -1), (-6352, 4874, -10, -2.5)], [(-6341, 4827, 12, 0), (-6340, 4867, 11.5, -2)],
    [(-6322, 4827, -11.5, 0), (-6321, 4848, -10, -2.5), (-6320, 4871, -10, -5)], [(-6309, 4828, 11, -3), (-6309, 4847, 10.5, -5), (-6308, 4869, 9, -4)],
    [(-6289, 4832, -9.5, -2.5), (-6289.5, 4850, -8.5, -5), (-6288, 4861, -9, -4)], [(-6277, 4833, 12, -1.5), (-6278, 4860, 10, -2.5)],
    [(-6282.5, 4826.5, 0, -8), (-6273, 4825, -1.5, -9)],
    [(-6371.5, 4853, 8.5, -3), (-6373, 4866, 9, -3.5), (-6372, 4886.5, 11, -5)], [(-6380.7, 4868.5, 3.5, -8)], [(-6383, 4878.5, -8.5, 3), (-6383, 4886.5, -9.5, 3.5)],
    [(-6390, 4855, 6, 2.5), (-6393, 4866, 7.5, 5), (-6403, 4880, 7, 5)], [(-6407, 4886, 6.5, 5), (-6412, 4891, 6, 5)],
    # along the road, south
    [(-6403, 4915, -6, -5.5), (-6361.5, 4899, -3.5, -5.5)], [(-6419, 4897, 5, 7)],
    [(-6499, 4948, 3, 6), (-6489, 4943, 3.5, 6)], [(-6484, 4939.5, 3, 5.5), (-6474.5, 4933.5, 5, 5)],
    [(-6470, 4930.5, 3.5, 5.5), (-6460.5, 4926.5, 3, 7)], [(-6456.5, 4924.5, 5, 6), (-6443.5, 4915.5, 5, 6)],
    [(-6439.5, 4912.5, 6, 7.5), (-6428.5, 4905.5, 7, 8)],
    [(-6487, 4961.5, -4, -8), (-6475.5, 4954.5, -5, -8.5)], [(-6467, 4950.5, -4, -10)],
    [(-6547, 4972, 4, 3.5), (-6537.5, 4968, 4, 3.5)], [(-6529, 4964, 3, 5.5), (-6525, 4962, 3.5, 5)], [(-6519, 4959.5, 3.5, 5), (-6505.5, 4951.5, 5, 5.5)],
    [(-6518, 4974, 8, -4)], [(-6543, 4982.5, -7, 1.5)],
    [(-6547, 4986, -5, -4), (-6572, 4997.5, -5, -3.5)], [(-6575, 4999.5, -6, -1), (-6586, 5008, -7, -2), (-6596, 5018, -5.5, -2.5)],
    [(-6598.5, 5021, -4.5, -4), (-6611, 5031, -4.5, -5)], [(-6616, 5035, -5, -5), (-6623, 5043, -6.5, -7)],
    [(-6656, 5070.5, -4.5, -5.5), (-6665, 5080, -5.5, -4.5), (-6680, 5092, -5, -5.5), (-6693, 5103.5, -5, -4), (-6703, 5118.5, -6.5, -3.5)],
    [(-6705, 5120.5, -7, -2), (-6712, 5131.5, -7.5, -1)], [(-6714.5, 5135, -7.5, -2), (-6720.5, 5144.5, -6, -3.5)],
    [(-6725, 5152, -6.5, -3), (-6733.5, 5167.5, -7.5, -2)], [(-6737, 5172, -7, -1), (-6738, 5175.5, -7, 0)], [(-6741.5, 5182.5, -6.5, 1), (-6752, 5201, -8.5, 0)],
    [(-6756, 5206.5, -6.5, 5)], [(-6754, 5209, -6, 3)],
    # Fiskebäck, the yard before the red halls
    [(-6457, 6620, 5, 5.5), (-6451.5, 6615.5, 5, 5.5), (-6440, 6605.5, 5, 7)],
    [(-6439, 6615, -6.5, 8), (-6435.5, 6617.5, -7, 5)], [(-6446.5, 6623.5, 5, -5), (-6443.5, 6626, 6, -5)],
    [(-6430, 6624, -7, -9)], [(-6442, 6636.5, -6.5, -8.5), (-6436, 6631, -7, -9)], [(-6426, 6635.5, 6, 7)], [(-6423, 6633, -5, -6.5)],
    [(-6463, 6643, -5, -5), (-6460.5, 6640, -5, -5)], [(-6464, 6646, -6.5, -6.5), (-6471, 6655, -7, -5), (-6474, 6660.5, -7, -5.5)],
    [(-6465, 6656.5, -5.5, 8), (-6459, 6656.5, -6.5, 8)], [(-6459.5, 6651.5, 2.5, -5)], [(-6463, 6664, 8, 7), (-6466, 6668, 8, 6.5)],
    [(-6444, 6654.5, -6.5, 7)], [(-6441, 6657, 6.5, -6.5)], [(-6451, 6659, 4, -5), (-6446.5, 6663, 4.5, -4.5)], [(-6429.5, 6651, 7, -6)],
    [(-6462, 6673, -7, 0)], [(-6462, 6676, -7, 0)], [(-6456, 6678.5, 7, -7), (-6453, 6682, 7, -7), (-6450.5, 6684.5, 7, -7.5)],
    [(-6445, 6685, -2, -7.5)], [(-6438.5, 6685, 4, 7.5)], [(-6432, 6690.5, 3, 7), (-6437, 6692.5, 3, 5.5)], [(-6431, 6697, -3, -6)],
    [(-6446.5, 6698, -5, 4.5), (-6445, 6699.5, -7, 5.5), (-6443.5, 6702, -6, 4)], [(-6442.5, 6704.5, -5.5, 3.5), (-6440.5, 6706, -6, 4)],
    [(-6449.5, 6691.5, 6, -6)], [(-6442, 6678.5, 2, -6)],
]


def sampled(photo, xs, zs):
    x0, x1, z0, z1 = xs.min() - 1, xs.max() + 1, zs.min() - 1, zs.max() + 1
    x0, z1 = np.floor(x0), np.ceil(z1)
    im = photo.crop(x0, -z1, np.ceil(x1), -np.floor(z0))
    i, j = ((xs - x0) * PER_M).astype(int), ((zs - np.floor(z0)) * PER_M).astype(int)
    return im[j, i]


def along(row, step=0.1):
    """Points every `step` metres on the line through the middles of a row, with the bow's direction there."""
    p = np.array(row, float)
    if (p[1:, 2:] * p[:-1, 2:]).sum(1).min() <= 0:
        raise SystemExit(f"Bows that turn round between {row}: write two rows")
    far = np.r_[0, np.cumsum(np.hypot(*np.diff(p[:, :2], axis=0).T))]
    d = np.arange(-1.2, far[-1] + 1.2, step)
    out = np.stack([np.interp(d, far, p[:, k]) for k in range(4)], 1)
    u = (p[-1, :2] - p[0, :2]) / max(far[-1], 1e-6)
    for end, at in ((d < 0, 0), (d > far[-1], far[-1])):
        out[end, :2] += np.outer(d[end] - at, u)
    return d, out


def boats(photo, row):
    if len(row) == 1:
        return [np.array(row[0], float)]
    d, line = along(row)
    run = np.gradient(line[:, :2], d, axis=0)
    size = np.hypot(line[:, 2], line[:, 3])
    # What a boat takes of the row: its beam, across the way the bow points, seen along the row.
    skew = np.abs(run[:, 0] * line[:, 3] - run[:, 1] * line[:, 2]) / size
    beam = np.clip(0.31 * size, 2.0, 3.6) / np.maximum(skew, 0.4)
    t = np.linspace(-0.3, 0.3, 13)
    px = sampled(photo, line[:, 0, None] + t * line[:, 2, None], line[:, 1, None] + t * line[:, 3, None])
    # A gap between two boats is shadow: dark, without colour. A blue or green cover counts by its brightest channel.
    light = np.median(px.max(axis=2), axis=1)
    k = np.exp(-np.linspace(-1.6, 1.6, 9) ** 2)
    light = np.convolve(np.pad(light, 4, "edge"), k / k.sum(), "valid")
    # The best set of places: as light as possible, none nearer to the next than its beam (dynamic programming along the row).
    n, floor = len(d), np.percentile(light, 5)
    worth, best, take = light - floor - 25, np.zeros(n + 1), np.zeros(n, int)
    for i in range(n):
        before = max(0, int(np.searchsorted(d, d[i] - beam[i], "right")))
        with_it = worth[i] + best[before]
        take[i] = before if with_it > best[i] else -1
        best[i + 1] = max(best[i], with_it)
    at, i = [], n - 1
    while i >= 0:
        if take[i] >= 0:
            at.append(i)
            i = take[i] - 1
        else:
            i -= 1
    return [line[i] for i in sorted(at)]


def described(photo, x, z, hx, hz):
    size = float(np.hypot(hx, hz))
    u, v = np.meshgrid(np.linspace(-0.32, 0.2, 14), np.linspace(-0.09, 0.09, 6))
    px = sampled(photo, x + u * hx - v * hz, z + u * hz + v * hx).reshape(-1, 3)
    tone = np.median(px, axis=0)
    rough = float(np.std(px.max(axis=1)))
    # Cloth is even, or coloured, or darker than a white deck in the sun.
    covered = tone.max() - tone.min() > 26 or rough < 17 or tone.max() < 170
    kind = COVERED if covered else SAIL if size > 7.6 else OPEN
    # The photo shows what the sun makes of a cover: a fifth of its light away gives the cloth.
    tone = np.clip(tone * 0.78, 0, 255).astype(int) if covered else np.array([244, 242, 236])
    return [round(x, 1), round(z, 1), round(float(np.arctan2(hx, hz)), 2), round(size, 1), kind, "#%02x%02x%02x" % tuple(tone)]


def hull(x, z, heading, size):
    """The line from stern to bow with the beam round it, y north."""
    dx, dz = np.sin(heading) * size * 0.36, np.cos(heading) * size * 0.36
    return shapely.LineString([(x - dx, -z + dz), (x + dx, -z - dz)]).buffer(size * 0.14)


def apart(found):
    """Boats that would stand in each other, stern to stern in a double row, a little shorter both; None for one that finds no room."""
    found, whole = [list(b) for b in found], [b[3] for b in found]
    for _ in range(40):
        hulls = [hull(*b[:4]) if b else shapely.Point() for b in found]
        a, b = shapely.STRtree(hulls).query(hulls, "intersects")
        pairs = [(i, j) for i, j in zip(a, b) if i < j]
        if not pairs:
            break
        for i, j in pairs:
            if not found[i] or not found[j]:
                continue
            if found[i][3] < 0.8 * whole[i] and found[j][3] < 0.8 * whole[j]:
                found[min(i, j, key=lambda k: whole[k])] = None
                continue
            for k in (i, j):
                found[k][3] = round(found[k][3] - 0.1, 1)
    else:
        raise SystemExit("Boats still stand in each other")
    return [b for b in found if b]


# Those by the brook at Slätta Damm's railway works (T65), one by one, as they are written: [x, z, heading, length, kind, colour].
BROOK = [[-908.9, -3098.9, 0.2, 6.4, COVERED, "#4a5878"], [-906.0, -3100.2, 0.42, 6.8, COVERED, "#4a5878"], [-902.3, -3094.8, -0.58, 7.2, OPEN, "#f4f2ec"], [-898.9, -3092.6, -1.03, 7.2, OPEN, "#f4f2ec"],
         [-897.8, -3089.6, -1, 7.2, COVERED, "#7d8a80"], [-896.8, -3083.4, -1.04, 6.6, OPEN, "#e6dcc8"]]
# The boat club by Säveån at Bellevue (T54), read off the photo of 2025 in the same way.
SAVEAN = [[3538.5, -2569.5, 1.82, 5.5, COVERED, "#1f78b8"], [3540.0, -2567.3, 1.82, 7.0, COVERED, "#2f86bd"], [3541.7, -2564.0, 1.82, 6.5, OPEN, "#f0e9de"], [3542.5, -2561.0, 1.82, 6.3, COVERED, "#8fb0ac"],
          [3543.5, -2557.8, 1.82, 7.0, COVERED, "#1c7fd0"], [3549.8, -2555.0, 1.82, 5.5, COVERED, "#2a6fb5"], [3518.0, -2566.7, -2.83, 5.5, OPEN, "#f4f2ec"], [3484.3, -2562.3, 1.82, 6.5, COVERED, "#1c86d8"],
          [3486.0, -2559.2, 1.82, 6.3, COVERED, "#8fb5ae"], [3487.2, -2555.7, 1.82, 6.0, OPEN, "#f4f2ec"], [3478.0, -2555.0, 1.82, 5.0, OPEN, "#f4f2ec"], [3479.5, -2551.5, 1.82, 5.5, OPEN, "#ece6cf"]]


def main():
    photo = Photo(pathlib.Path(sys.argv[1]), 2025)
    found = [described(photo, *b) for row in ROWS for b in boats(photo, row)]
    listed = json.loads((OUT.parents[2] / "public/data/far-houses.json").read_text())["buildings"]
    houses = shapely.STRtree([shapely.Polygon(np.reshape(b["r"][0] if isinstance(b["r"][0], list) else b["r"], (-1, 2)) / 10).buffer(0.1) for b in listed])
    kept = []
    for b in found:
        if not len(houses.query(hull(*b[:4]), "intersects")) and b[0] > DRAWN[0] + 4 and all(np.hypot(b[0] - o[0], b[1] - o[1]) > 1.7 for o in kept):
            kept.append(b)
    kept = apart(kept) + BROOK + SAVEAN
    OUT.write_text("[\n" + ",\n".join(json.dumps(b) for b in kept) + "\n]\n")
    print(len(kept), "boats:", [sum(b[4] == k for b in kept) for k in range(3)], "open, covered, sailing")
    if len(sys.argv) > 2:
        picture(photo, kept, sys.argv[2])


def picture(photo, kept, path):
    from PIL import Image, ImageDraw
    for name, (x0, z0, x1, z1) in {"n": (-6430, 4610, -6240, 4760), "s": (-6430, 4750, -6240, 4925), "w": (-6760, 4890, -6420, 5215), "f": (-6485, 6595, -6415, 6715)}.items():
        s = 5 if name == "w" else 9
        im = Image.fromarray(photo.crop(x0, -z1, x1, -z0).astype("uint8")).resize((int((x1 - x0) * s), int((z1 - z0) * s)))
        d = ImageDraw.Draw(im)
        for x, z, a, size, kind, _ in kept:
            c, n, w = np.cos(a), np.sin(a), size * 0.15
            ring = [(((x + n * f * size + c * g * w) - x0) * s, ((z + c * f * size - n * g * w) - z0) * s) for f, g in ((-.5, -1), (.1, -1), (.5, 0), (.1, 1), (-.5, 1))]
            d.polygon(ring, outline=((255, 60, 60), (255, 230, 0), (60, 255, 90))[kind])
        im.save(f"{path}-{name}.jpg", quality=88)


if __name__ == "__main__":
    main()
