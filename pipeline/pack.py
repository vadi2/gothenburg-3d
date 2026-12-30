"""The JSON layers in public/data: how they are written, and the small binary files the client loads instead (T05).

Usage: python3 -I pipeline/pack.py public/data           write every <layer>.json with one item a line
       python3 -I pipeline/pack.py public/data --bins    write <layer>.bin where it is missing or does not belong to this <layer>.json
       python3 -I pipeline/pack.py public/data --squeeze compress every .bin there again, terrain and statues too

Git keeps the JSON, with one item a line, so that two pull requests which change houses in different places of the file merge by themselves (where two
changes stand next to each other git still sees a conflict: merge_layers.py solves it). The .bin files are not in git: `npm run build` and `npm run dev` make
them when they start (vite.config.js), and so does write_layer. The layers in IN_GIT, below, still have one line and their .bin in git. src/core/unpack.js turns them back into
exactly the same objects. With `pip install zopfli` the files come out about 5% smaller, in the same format.

If a script changes a layer, end with write_layer(path, layer), or run this file afterwards.

Items are numbered by their place in the file, and colours and other choices hang on that number. So a new item in the middle gets
"new": 1 (split_blocks.py does so for the pieces of a block, right behind the first): the build moves it to the end and drops the mark.
Then only other pieces marked "new", further on in the file, get another number. Without the mark everything behind it would; and at the end of the file any two pull
requests would meet in the same line.

Format: gzip of
  "G3D2" | u32le header length | header JSON | varint streams
The header lists the tables (see SPEC) and the byte length of each stream. Fields are stored column by
column, each as a stream of LEB128 varints, with 0 meaning "this item has no such key":
  int    zigzag(v) + 1
  str    1 = null, otherwise 2 + index into header.strings (most frequent first)
  flat   point count + 1; the points go to two more streams, x, y, x, y...
  rings  ring count + 1, then the point count of every ring; points as for flat
Points are zigzag differences from the previous point of the column, across rings and items. One stream has the low
byte of each, the next the rest as varints: apart they compress better. A third entry in SPEC says what is taken off
the difference first, where that helps:
  line   the step before (streets go on the way they went)
  box    minus the step two before (the sides of a house come in pairs)
"""
import collections, gzip, json, os, pathlib, struct, sys

try:
    import zopfli.gzip as zopfli
except ImportError:
    zopfli = None

# layer -> [(key, kind, [(field, type[, points])])]. kind: "objects" | "rows" (arrays) | "dict" ({k: p}).
SPEC = {
    "buildings": [("buildings", "objects", [("r", "rings", "box"), ("h", "int"), ("c", "str"), ("mh", "int"), ("g", "int"), ("e", "int"),
                                            ("n", "str"), ("rs", "str"), ("ro", "str"), ("rx", "int"), ("fc", "str"), ("rc", "str"), ("s", "int"), ("wa", "int"), ("wh", "int"), ("f", "int")])],
    "roads": [("segments", "objects", [("t", "str"), ("c", "str"), ("p", "flat", "line"), ("sc", "str"), ("br", "int"),
                                       ("tu", "int"), ("lv", "int"), ("n", "str"), ("bs", "flat"), ("w", "int"), ("e", "int"),
                                       ("no", "int"), ("ow", "int"), ("s", "int"), ("f", "int"), ("ln", "int"), ("np", "flat"), ("fl", "flat"), ("pv", "flat"), ("cl", "int"), ("wk", "int")])],
    "water": [("water", "objects", [("r", "rings"), ("l", "flat"), ("c", "str"), ("n", "str")])],
    "landuse": [("landuse", "objects", [("r", "rings"), ("c", "str"), ("yard", "int")])],
    "furniture": [("points", "dict", [("k", "str"), ("p", "flat")]),
                  ("lines", "objects", [("c", "str"), ("p", "flat", "line")])],
    "trees": [("trees", "dict", [("k", "str"), ("p", "flat")]), ("woods", "objects", [("r", "rings")]), ("groves", "objects", [("r", "rings")])],
    "canopy": [("rows", "objects", [("h", "str")])],
    "roofs": [("roofs", "objects", [("p", "flat"), ("k", "str"), ("w", "str")])],
    "places": [("places", "rows", [(0, "int"), (1, "int"), (2, "str")])],
}
IN_GIT = {"roads", "furniture", "trees"}  # still in one line, with the .bin beside it, until the open PRs that change them are in
LEFT_OUT = {("places", 3)}  # the real names of shops: never shown (names are invented), so not downloaded
STOREYS = pathlib.Path(__file__).with_name("storeys.json")  # [x, y, floors] by set_floors.py: they go into the .bin only, as "f"
NEAR = 10  # dm between the middle of an outline and the point that belongs to it
FLOOR = 25, 60  # dm: the least and the most a floor can be
MISSING = object()


def varint(out, v):
    while v > 127:
        out.append(v & 127 | 128)
        v >>= 7
    out.append(v)


def zigzag(v):
    if type(v) is not int or abs(v) >= 1 << 29:
        raise ValueError(f"expected a small integer, got {v!r}")
    return v * 2 if v >= 0 else -v * 2 - 1


def items_of(value, kind):
    if kind == "dict":
        return [{"k": k, "p": p} for k, p in value.items()]
    if kind == "rows":
        return [dict(enumerate(row)) for row in value]
    return value


def in_order(items):
    """The items as the game numbers them: those marked "new" go last."""
    return [i for i in items if "new" not in i] + [{k: v for k, v in i.items() if k != "new"} for i in items if "new" in i]


def middle(b):
    r = b["r"][0]
    return [(min(v) + max(v)) // 2 for v in (r[::2], r[1::2])]


def by_place(rows):
    """For rows of [x, y, value]: a function from a house to the value within NEAR of its middle, or None."""
    cells = {}
    for x, y, v in rows:
        cells.setdefault((x // NEAR, y // NEAR), []).append((x, y, v))

    def find(b):
        x, y = middle(b)
        near = [(abs(p - x) + abs(q - y), v) for i in (-1, 0, 1) for k in (-1, 0, 1) for p, q, v in cells.get((x // NEAR + i, y // NEAR + k), ())]
        return min(near)[1] if near and min(near)[0] <= NEAR else None
    return find


def with_storeys(buildings):
    """The houses with their number of floors, unless their middle or their height has changed so much since set_floors.py ran that it no longer fits."""
    try:
        find = by_place(json.loads(STOREYS.read_text()))
    except ValueError:  # two sides of a merge; tests/packed-layers.mjs fails if it stays so
        print(f"{STOREYS.name} is no JSON, so no house has its floors: take either side and run pipeline/set_floors.py", file=sys.stderr)
        return buildings
    out = []
    for b in buildings:
        n = find(b)
        out.append({**b, "f": n} if n and b.get("e") and not b.get("mh") and FLOOR[0] <= b["h"] / abs(n) <= FLOOR[1] else b)
    return out


def pack(layer, obj):
    tables = SPEC[layer]
    if layer == "buildings":
        obj = {**obj, "buildings": with_storeys(obj["buildings"])}
    if set(obj) != {key for key, _, _ in tables}:
        raise ValueError(f"{layer}: top-level keys {sorted(obj)} are not the ones in pack.py SPEC")
    items = {key: in_order(items_of(obj[key], kind)) if kind == "objects" else items_of(obj[key], kind) for key, kind, _ in tables}

    freq = collections.Counter()
    for key, _, fields in tables:
        known = {f for f, *_ in fields} | {f for k, f in LEFT_OUT if k == key}
        for it in items[key]:
            if not known.issuperset(it):
                raise ValueError(f"{layer}.{key}: unknown field(s) {set(it) - known}; add them to pack.py SPEC")
        for f, typ, *_ in fields:
            if typ == "str":
                freq.update(it[f] for it in items[key] if it.get(f) is not None)
    strings = [s for s, _ in sorted(freq.items(), key=lambda kv: (-kv[1], kv[0]))]
    index = {s: i + 2 for i, s in enumerate(strings)}

    streams, head = [], []
    for key, kind, fields in tables:
        for f, typ, *guess in fields:
            a, low, high, last = bytearray(), bytearray(), bytearray(), [0, 0]

            def points(flat):
                if len(flat) % 2:
                    raise ValueError(f"{layer}.{key}.{f}: odd coordinate count")
                varint(a, len(flat) // 2 + (typ == "flat"))
                for i, v in enumerate(flat):
                    d = v - last[i & 1]
                    last[i & 1] = v
                    if guess == ["line"] and i >= 4:
                        d -= flat[i - 2] - flat[i - 4]
                    elif guess == ["box"] and i >= 6:
                        d += flat[i - 4] - flat[i - 6]
                    z = zigzag(d)
                    low.append(z & 255)
                    varint(high, z >> 8)

            for it in items[key]:
                v = it.get(f, MISSING)
                if v is MISSING:
                    a.append(0)
                elif typ == "int":
                    varint(a, zigzag(v) + 1)
                elif typ == "str":
                    varint(a, 1 if v is None else index[v])
                elif typ == "flat":
                    points(v)
                else:
                    varint(a, len(v) + 1)
                    for ring in v:
                        points(ring)
            streams += [a, low, high] if typ in ("flat", "rings") else [a]
        head.append({"key": key, "kind": kind, "n": len(items[key]), "fields": fields})
    header = json.dumps({"tables": head, "strings": strings, "streams": [len(s) for s in streams]},
                        separators=(",", ":"), ensure_ascii=False).encode()
    raw = b"G3D2" + struct.pack("<I", len(header)) + header + b"".join(streams)
    return raw


def compress(raw):
    small = gzip.compress(raw, 9, mtime=0)
    return min(small, zopfli.compress(raw, numiterations=15, blocksplittingmax=0), key=len) if zopfli else small


def squeeze(folder):
    if not zopfli:
        sys.exit("needs zopfli: pip install zopfli")
    for path in sorted(pathlib.Path(folder).glob("*.bin")):
        old = path.read_bytes()
        new = compress(gzip.decompress(old))
        if len(new) < len(old):
            path.write_bytes(new)
            print(f"{path.name}: {len(old)} -> {len(new)}")


def in_lines(obj):
    """JSON with a line for every item of a list, and for every point of the flat lists of points."""
    js = lambda v: json.dumps(v, separators=(",", ":"), ensure_ascii=False)
    def points(p):
        return "[\n" + ",\n".join(f"{p[i]},{p[i + 1]}" for i in range(0, len(p), 2)) + "\n]" if p else "[]"
    def table(v):
        if isinstance(v, dict):
            return "{\n" + ",\n".join(f"{js(k)}:{points(p)}" for k, p in v.items()) + "\n}"
        return "[\n" + ",\n".join(map(js, v)) + "\n]" if v else "[]"
    return "{" + ",\n".join(f"{js(k)}:{table(v)}" for k, v in obj.items()) + "}\n"


def stamp(src):
    """The date of a .bin that belongs to this JSON, this script and these floors."""
    return max(f.stat().st_mtime_ns for f in (src, pathlib.Path(__file__), STOREYS))


def write_bin_file(dst, raw, date):
    half = dst.with_suffix(f".{os.getpid()}.bin.new")  # so that nobody reads half a file, and two builds at once don't share it
    half.write_bytes(compress(raw))
    os.utime(half, ns=(date, date))
    half.replace(dst)


def write_layer(json_path, obj):
    path = pathlib.Path(json_path)
    raw, dst = pack(path.stem, obj), path.with_suffix(".bin")  # first, so that a mistake in obj stops here and the files stay as they are
    if path.stem in IN_GIT:
        path.write_text(json.dumps(obj, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
        if dst.exists() and gzip.decompress(dst.read_bytes()) == raw:
            return  # another compressor would only make a difference for git
    else:
        path.write_text(in_lines(obj), encoding="utf-8")
    write_bin_file(dst, raw, stamp(path))


write_bin = write_layer  # the older scripts call it so


def main(folder, bins=False):
    if bins:
        sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
        import far_layers
        far_layers.main(folder)
    for layer in SPEC:
        src = pathlib.Path(folder) / f"{layer}.json"
        dst = src.with_suffix(".bin")
        if not bins:
            write_layer(src, json.loads(src.read_text(encoding="utf-8")))
        elif layer in IN_GIT:
            continue
        elif not dst.exists() or dst.stat().st_mtime_ns != stamp(src):
            date = stamp(src)  # before reading: whatever is written meanwhile makes the file out of date
            write_bin_file(dst, pack(layer, json.loads(src.read_text(encoding="utf-8"))), date)
            print(f"{dst.name}: {dst.stat().st_size/1e6:.2f} MB")


if __name__ == "__main__":
    if "--squeeze" in sys.argv[2:]:
        squeeze(sys.argv[1])
    else:
        main(sys.argv[1], "--bins" in sys.argv[2:])
