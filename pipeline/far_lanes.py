"""The small streets and drives beyond those of roads.json: public/data/far-lanes.json, so that garages there open towards one.

Usage: python3 -I pipeline/far_lanes.py [DATA_DIR]   (default: public/data)
Run after build_outskirts.py. They are its lines, but outskirts.bin comes only once the game runs, and garages are built before that.

Output: {"lanes": [[x, y, dx, dy, ...], ...]} in metres, x east and y north, each point as its difference from the one before.
"""
import gzip, json, pathlib, sys
import numpy as np

WIDTH = 1100  # m beyond roads.json: farther out no house has a shape of its own
CARS = range(4, 10)  # the places in STREETS of build_outskirts.py, from "tertiary" to "service": no garage opens onto a larger one


def main(out="public/data"):
    out = pathlib.Path(out)
    text, columns = gzip.decompress((out / "outskirts.bin").read_bytes()).split(b"\n", 1)
    head = json.loads(text)
    streets, points = head["streets"], head["points"]
    last = np.frombuffer(columns, np.uint8)[-2 * streets - 4 * points:]  # they come last in the file
    kinds, many, rest = last[:streets] & 15, last[streets:2 * streets], last[2 * streets:].reshape(4, points).astype(np.uint16)
    zigzag = rest[[0, 2]] | rest[[1, 3]] << 8
    x, z = np.cumsum((zigzag >> 1).astype(np.int64) ^ -(zigzag & 1).astype(np.int64), 1) & 65535
    xy = np.round(np.c_[head["x0"] + x * head["unit"], -head["z0"] - z * head["unit"]]).astype(int)
    west, south, east, north = json.loads((out / "meta.json").read_text(encoding="utf-8"))["extent_m"]
    away = np.max([west - xy[:, 0], xy[:, 0] - east, south - xy[:, 1], xy[:, 1] - north], 0)  # from the edge, below 0 inside
    lanes = []
    for kind, p, d in zip(kinds, np.split(xy, np.cumsum(many)[:-1]), np.split(away, np.cumsum(many)[:-1])):
        if kind in CARS and len(p) > 1 and d.max() > 0 and d.min() < WIDTH:
            lanes.append(np.r_[p[:1], np.diff(p, axis=0)].ravel().tolist())
    target = out / "far-lanes.json"
    target.write_text(json.dumps({"lanes": lanes}, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(lanes)} lanes, {target.stat().st_size // 1000} kB, {len(gzip.compress(target.read_bytes())) // 1000} kB on the way")


if __name__ == "__main__":
    main(*sys.argv[1:])
