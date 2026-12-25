"""Änggården's gardens, and the woods by its sports halls: grass instead of paving. build_terrain.py paves wherever houses stand close together; the city's aerial photo
of 2025 (CC0) shows lawns, beds and fruit trees behind the houses, leaves under the trees, and paving only on streets and yards, which are layers of their own.
Only the "how paved" half of the map in terrain.bin changes, see build_terrain.py for the format. Run it after that; running it again changes nothing.

Usage: python3 -I pipeline/anggarden_gardens.py [DATA_DIR]   (default: public/data)"""
import gzip, json, pathlib, sys

# m: west, east, north and south edge; the squares of 32 m whose middle lies in here: the rows and villas of the south part, the villas by the Botanical Garden,
# the three small woods round the sports halls (their yards are in asphalt_yards.py) and the slope behind the ice hall
GARDENS = [(-1290, -920, 2830, 3290), (-900, -820, 2590, 2660), (-1940, -1690, 3140, 3450), (-1715, -1655, 3390, 3500)]


def main(data):
    head, path = json.loads((data / "terrain.json").read_text()), data / "terrain.bin"
    paved, side = head["paved"], head["cell"] * head["paved"]["step"]
    old = gzip.decompress(path.read_bytes())
    new, start, cleared = bytearray(old), head["cols"] * head["rows"] * 2, 0
    for r in range(paved["rows"]):
        for c in range(paved["cols"]):
            x, z, i = head["x0"] + c * side, head["z0"] + r * side, start + r * paved["cols"] + c
            if new[i] > 15 and any(w < x < e and n < z < s for w, e, n, s in GARDENS):
                new[i] &= 15  # the lower four bits say how far the next house is
                cleared += 1
    if cleared:
        path.write_bytes(gzip.compress(bytes(new), 9, mtime=0))
    print(f"{cleared} squares are garden now")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
