"""Two houses in northern Backa, each cut in two where the city's base map has a step in the roof (T65): the block at 251,-4054, which Overture Maps draws in one with the low house at its end and its balconies, and the house for culture and sport at Selma Lagerlöfs torg.

Usage: python3 -I pipeline/backa_blocks.py   (changes pipeline/far-houses-areas.json, a house a line; twice changes nothing; again after far_houses.py with the area "sagengatan" or "backatop")
Then: python3 -I pipeline/far_houses.py data-raw public/data lists
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import far_layers

# By the corner the outline begins at: (height in dm, its corners x and z in m). Heights: the roof's edges in the base map less the foot of the walls there
PARTS = {
    (250.1, -4031.6): [
        (252, [(242.7, -4023.1), (231.2, -4029), (260.1, -4085), (271.5, -4079.1)]),
        (30, [(233.1, -4028), (242.7, -4023.1), (247.9, -4033.3), (254.2, -4030), (245.6, -4013.4), (229.8, -4021.6)])],  # its foot is not in the base map: about one floor
    (917.9, -4798.5): [
        (121, [(917.9, -4798.5), (874.4, -4804.8), (872.5, -4791.5), (913.7, -4782)]),
        (166, [(913.7, -4782), (872.5, -4791.5), (868.3, -4762.7), (906.2, -4753)])],
}


def main():
    houses, out, cut = json.loads(far_layers.AREAS.read_text(encoding="utf-8"))["buildings"], [], 0
    for b in houses:
        ring = b["r"][0]
        parts = PARTS.get((ring[0] / 10, -ring[1] / 10))
        if not parts or b["r"] == [flat(parts[0][1])]:  # another house, or cut already
            out.append(b)
            continue
        out += [{**b, "r": [flat(corners)], "h": height} for height, corners in parts]
        cut += 1
    far_layers.write_areas(out)
    print(f"{cut} houses cut")


def flat(corners):
    return [v for x, z in corners for v in (round(x * 10), round(-z * 10))]


if __name__ == "__main__":
    main()
