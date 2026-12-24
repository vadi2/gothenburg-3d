"""Leads a way through the yard of Kvillepiren round the houses instead of through them (T08).

Usage: python3 -I pipeline/yard_ways.py [DATA_DIR]   (default: public/data)
The map draws it as one straight line, through a shed and two houses; people walk round them. Middle of the gaps
between the outlines in buildings.json, in the metres of build_city.py. build_city.py calls fix(); running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out

# The way as the map has it, in decimetres, and as it is walked.
WAYS = {
    (-7889, 7877, -7917, 8479, -7922, 9080):
        [-7889, 7877, -7895, 8100, -7930, 8215, -7955, 8270, -7935, 8345, -7915, 8400, -7892, 8470, -7850, 8545, -7826, 8620, -7826, 8790, -7872, 8915, -7824, 9080],
}


def fix(segs):
    """Returns the number of ways changed."""
    n = 0
    for s in segs:
        to = WAYS.get(tuple(s["p"]))
        if to:
            s["p"], n = list(to), n + 1
    return n


if __name__ == "__main__":
    import pack
    path = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data") / "roads.json"
    layer = json.loads(path.read_text())
    print("ways led round a house:", fix(layer["segments"]))
    path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, layer)
