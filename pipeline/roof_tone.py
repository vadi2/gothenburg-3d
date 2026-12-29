"""Roofs read off the aerial photo of 2021 in the tones of that of 2025, from which most other roofs of the city come. The older one is washed out: the same roofs are lighter in it, and red ones paler.

Usage: python3 -I pipeline/roof_tone.py PLACE ...   ("savedalen-end": changes "k" in pipeline/far/<place>-houses.json, once; its pipeline/far/<place>.json then says "toned": 1)
Then: python3 -I pipeline/far_layers.py
western_villas.py reads the roofs of a place with "toned" in these tones, so this is only for places read before.

CHANGE says what is added to a colour, by its brightness and by its warmth (red less blue). A pale and nearly grey roof is a darker, cooler grey in the newer photo; tiles only get redder.
Measured on 879 homes at x 4400 to 5900, z -2540 to -570, each read off both photos with colour() of western_villas.py: medians of the difference, near ones counting most. For the middle one
of them the largest of its three differences was 32 of 255 and is 24, and it was 8 (red) and 16 (green, blue) too light and is not any more. The rest is chance: another side of the roof was read, or a tree.
roof_colours_molndal.py does the same for Mölndal, with one factor for each kind of roof; on these homes the table comes nearer (22 of 255 off in the mean, not 24).
"""
import json, pathlib, sys

import numpy as np

FAR = pathlib.Path(__file__).resolve().parent / "far"
LIGHT, WARM = [70, 105, 140, 175], [-25, -8, 4, 16, 30, 48, 72]
CHANGE = np.array([  # red, green, blue of 255: a row for each of WARM, in it one for each of LIGHT
    [[8, 0, 8], [-8, -8, 0], [-8, -16, -8], [-32, -24, -24]],
    [[0, 8, 8], [-8, -8, 0], [-16, -24, -16], [-40, -32, -32]],
    [[0, 0, 8], [0, 0, 8], [-24, -24, -16], [-40, -40, -32]],
    [[0, 0, 0], [0, -8, 0], [0, -8, -8], [-24, -40, -40]],
    [[0, -8, -8], [0, 0, -8], [8, -8, -8], [-24, -32, -32]],
    [[0, -8, -16], [0, -8, -8], [0, -8, -16], [0, -24, -32]],
    [[0, -16, -16], [0, -8, -8], [0, -8, -8], [0, -16, -24]],
])
WHITE = 215  # brighter than this is white sheet or white felt, and stays


def toned(k):
    rgb = np.array([int(k[i:i + 2], 16) for i in (1, 3, 5)])
    light = rgb @ [0.3, 0.59, 0.11]
    if light > WHITE:
        return k
    at = np.array([[np.interp(light, LIGHT, row[:, c]) for c in range(3)] for row in CHANGE])
    green = rgb[1] > max(rgb[0], rgb[2])
    rgb = rgb + [np.interp(rgb[0] - rgb[2], WARM, at[:, c]) for c in range(3)]
    if rgb[0] >= rgb[2]:
        rgb[1] = max(rgb[1], rgb[2] + (rgb[0] - rgb[2]) / 3)  # brown or red, as in the photo of 2025, never mauve
    elif not green:
        rgb[1] = min(rgb[1], (rgb[0] + rgb[2]) / 2 - 1)  # or the rounding makes grey ones greenish, and the game takes them for copper (verdigris() in colours.js)
    return "#" + "".join(f"{int(v):02x}" for v in np.clip(np.round(rgb / 8) * 8, 0, 248))


def main(*places):
    for name in places:
        plan, houses = FAR / f"{name}.json", FAR / f"{name}-houses.json"
        text = plan.read_text()
        said = json.loads(text)
        if said.get("year") != 2021 or "toned" in said:
            raise SystemExit(f"{name}: not off the photo of 2021, or done already")
        lines = houses.read_text().splitlines()
        for i, line in enumerate(lines):
            if '"k":"' in line:
                at = line.index('"k":"') + 5
                lines[i] = line[:at] + toned(line[at:at + 7]) + line[at + 7:]
        houses.write_text("\n".join(lines) + "\n")
        plan.write_text(text.replace('"year": 2021,', '"year": 2021,\n  "toned": 1,', 1))
        print(f"{name}: {sum(chr(34) + 'k' + chr(34) in line for line in lines)} roofs")


if __name__ == "__main__":
    main(*sys.argv[1:])
