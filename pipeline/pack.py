"""Pack the JSON layers in public/data into small binary files the client loads instead (T05).

Usage: python3 -I pipeline/pack.py public/data           write <layer>.bin next to each <layer>.json
       python3 -I pipeline/pack.py public/data --check   exit 1 if a .bin does not match its .json
       python3 -I pipeline/pack.py public/data --squeeze compress every .bin there again, terrain and statues too

With `pip install zopfli` the files come out about 5% smaller, in the same format. Without it everything works as well.

build_city.py calls this for every layer it writes. If you change a layer's JSON any other way, re-run it.
The JSON stays the readable reference; src/core/unpack.js turns the .bin back into exactly the same objects.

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
import collections, gzip, json, pathlib, struct, sys

try:
    import zopfli.gzip as zopfli
except ImportError:
    zopfli = None

# layer -> [(key, kind, [(field, type[, points])])]. kind: "objects" | "rows" (arrays) | "dict" ({k: p}).
SPEC = {
    "buildings": [("buildings", "objects", [("r", "rings", "box"), ("h", "int"), ("c", "str"), ("mh", "int"), ("g", "int"), ("e", "int"),
                                            ("n", "str"), ("rs", "str"), ("ro", "str"), ("rx", "int"), ("fc", "str"), ("rc", "str")])],
    "roads": [("segments", "objects", [("t", "str"), ("c", "str"), ("p", "flat", "line"), ("sc", "str"), ("br", "int"),
                                       ("tu", "int"), ("lv", "int"), ("n", "str"), ("bs", "flat"), ("w", "int"), ("e", "int"),
                                       ("no", "int"), ("ow", "int"), ("s", "int"), ("f", "int")])],
    "water": [("water", "objects", [("r", "rings"), ("l", "flat"), ("c", "str"), ("n", "str")])],
    "landuse": [("landuse", "objects", [("r", "rings"), ("c", "str")])],
    "furniture": [("points", "dict", [("k", "str"), ("p", "flat")]),
                  ("lines", "objects", [("c", "str"), ("p", "flat", "line")])],
    "trees": [("trees", "dict", [("k", "str"), ("p", "flat")]), ("woods", "objects", [("r", "rings")]), ("groves", "objects", [("r", "rings")])],
    "canopy": [("rows", "objects", [("h", "str")])],
    "roofs": [("roofs", "objects", [("p", "flat"), ("k", "str")])],
    "places": [("places", "rows", [(0, "int"), (1, "int"), (2, "str")])],
}
LEFT_OUT = {("places", 3)}  # the real names of shops: never shown (names are invented), so not downloaded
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


def pack(layer, obj):
    tables = SPEC[layer]
    if set(obj) != {key for key, _, _ in tables}:
        raise ValueError(f"{layer}: top-level keys {sorted(obj)} are not the ones in pack.py SPEC")
    items = {key: items_of(obj[key], kind) for key, kind, _ in tables}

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


def write_bin(json_path, obj):
    path = pathlib.Path(json_path).with_suffix(".bin")
    path.write_bytes(compress(pack(path.stem, obj)))
    print(f"{path.name}: {path.stat().st_size/1e6:.2f} MB")


def main(folder, check):
    stale = []
    for layer in SPEC:
        src = pathlib.Path(folder) / f"{layer}.json"
        obj = json.loads(src.read_text())
        if not check:
            write_bin(src, obj)
            continue
        # Compare unzipped: other zlib versions may compress the same content differently.
        dst = src.with_suffix(".bin")
        if not dst.exists() or gzip.decompress(dst.read_bytes()) != pack(layer, obj):
            stale.append(dst.name)
    if stale:
        sys.exit(f"out of date: {', '.join(stale)} - run python3 -I pipeline/pack.py {folder}")


if __name__ == "__main__":
    if "--squeeze" in sys.argv[2:]:
        squeeze(sys.argv[1])
    else:
        main(sys.argv[1], "--check" in sys.argv[2:])
