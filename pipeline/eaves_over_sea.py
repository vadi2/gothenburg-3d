"""Repair the heights of houses whose eaves the game has at another height over the sea than the city's base map (T48).

Usage: python3 -I pipeline/eaves_over_sea.py data-raw/city public/data      (after measure_heights.py has fetched the city's files; twice changes nothing)

measure_heights.py measured from the foot of the wall, on the city's ground as it was then in the game. Where the ground was corrected later, or a house stands on a slope,
the same height put the eaves metres too high or low. Here the eaves are compared over the sea, as the game builds them (eaves_over_sea.mjs), and the height changed by
the difference, in buildings.json and in heights.json, which set_heights.py reads.

Only for houses in ours(), and where the difference is greater than those between the parts of the roof itself: what has parts of different height is for blocks/*.py. Houses whose height is set in src/buildings,
whose look has parts above the eaves (a storey set back, a tower) or that are off by more than MOST stay as they are and are listed, to be looked at one by one.
"""
import json, pathlib, subprocess, sys, tempfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import measure_heights
import pack

OFF = 0.8  # m: smaller differences are left alone, as they come from the ground
SHED = 40  # m2: the ground at one corner decides about a smaller one
MOST = 5  # m: a greater difference may be another house than the one on the map
LEAVE = {  # where the map is no help, by the middle of the house (x, z)
    (-4628, 37), (-4626, 68),  # workshops built after the map, which has only a slab there: the hall is 6.5 m high by its shadow in the photo of 2025
    (-4474, -2079),  # Sjumilaskolan's arcade: the map has the roof of what stands over it
    (-2984, -2433), (-3749, 618),  # end homes 1.5 and 2 m off their row, whose roof goes straight on over them in the photo
}
LEAST = 22  # dm: less has no room for a door


def ours(x, y, district, look):
    """T48's part of Hisingen, in metres: west of x -2600 and north of the river, without Team B's ground (docs/team-b.md)."""
    z = -y
    return x < -2600 and z < 1300 and district != "Slätta Damm" and (district is not None or (z > -2538 and x > -3973) or look.startswith(("biskop", "lansman")))


def in_game(data):
    """[x, y, dm over the sea at the eaves, dm of the house, district, look, 1 if the look has parts above the eaves] of every house."""
    with tempfile.TemporaryDirectory() as folder:
        out = pathlib.Path(folder) / "eaves.json"
        subprocess.run(["node", str(pathlib.Path(__file__).with_suffix(".mjs")), str(out), str(data)], check=True)
        return json.loads(out.read_text())


def main(raw, data):
    measure_heights.REACH = (-5700, -1400), (-2500, 4600)  # m of the game: round ours()
    path = pathlib.Path(data) / "buildings.json"
    layer = json.loads(path.read_text())
    houses, spread = layer["buildings"], {}
    real = measure_heights.measure(houses, pathlib.Path(raw), above_sea=True, spread=spread)
    table = pathlib.Path(__file__).with_name("heights.json")
    rows = json.loads(table.read_text())
    changed, stuck, uneven = {}, {}, {}
    for _ in range(4):  # a lower wall may begin at another height, see lift() in measure_heights.py
        again = False
        for i, (x, y, top, h, district, look, higher) in enumerate(in_game(data)):
            b = houses[i]
            if i not in real or (round(x / 10), round(-y / 10)) in LEAVE or b.get("mh") or not ours(x / 10, y / 10, district, look) or measure_heights.outline(b).area < SHED:
                continue
            off = real[i] - top / 10
            to = max(LEAST, b["h"] + round(off * 10))
            if abs(off) < (0.2 if i in changed else OFF) or to == b["h"]:
                continue
            if i not in changed and abs(off) < spread[i]:
                uneven[i] = f"{x / 10:.0f},{-y / 10:.0f}: {off:+.1f} m {look}"
                continue
            if h != b["h"] or "s" in b or higher or abs(off) > MOST:
                stuck[i] = f"{x / 10:.0f},{-y / 10:.0f}: {off:+.1f} m {look}"
                continue
            changed.setdefault(i, b["h"])
            b["h"], b["e"], again = to, 1, True
        if not again:
            break
        pack.write_layer(path, layer)
    for i in changed:
        x, y = pack.middle(houses[i])
        rows = [r for r in rows if abs(r[0] - x) + abs(r[1] - y) > pack.NEAR] + [[x, y, houses[i]["h"]]]
    table.write_text("[\n" + ",\n".join(json.dumps(r, separators=(",", ":")) for r in sorted(rows)) + "\n]\n")
    for i, h in sorted(changed.items(), key=lambda c: -abs(houses[c[0]]["h"] - c[1])):
        x, y = pack.middle(houses[i])
        print(f"{x / 10:.0f},{-y / 10:.0f}: {h / 10} to {houses[i]['h'] / 10} m, {houses[i].get('c')}")
    print(f"{len(changed)} changed. Left alone (set in src/buildings, cut in levels, with parts above the eaves, or more than {MOST} m): {'; '.join(stuck.values()) or 'none'}")
    print(f"Left alone, with a roof of different heights on the map: {'; '.join(uneven.values()) or 'none'}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
