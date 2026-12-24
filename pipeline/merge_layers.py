"""Merges the map layers in public/data item by item, where git sees a conflict.

Usage: git merge origin/main; python3 -I pipeline/merge_layers.py        in the middle of that merge, then finish it as usual

For every layer that conflicts: what only one side changed is taken from that side, down to a single field of a house (one side sets its
height, the other the colour of its roof). An item is known by its outline or its course. The order is that of main, so no house gets
another number; pieces that this branch added go behind the house they were cut from, marked "new" (see pack.py). Works with the old
form of the files, one line each, as well. If both sides cut the same house, or gave one field two values, main's stays. The script lists every
change that got lost, and you run your own script again for them. The packed .bin files are taken out of git, except those pack.py still keeps there.
"""
import collections, json, pathlib, subprocess, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

DATA = "public/data"


def git(*args, check=True):
    return subprocess.run(["git", *args], capture_output=True, check=check).stdout


def key_of(item):
    """What an item is known by: its place. The other fields may change."""
    if not isinstance(item, dict):
        return json.dumps(item)
    return json.dumps([item[f] for f in ("r", "p", "l") if f in item] or item)


def keyed(items):
    """{key: item}, in order; the second item in the same place gets a key of its own."""
    seen, out = collections.Counter(), {}
    for item in items:
        k = key_of(item)
        out[k, seen[k]] = item
        seen[k] += 1
    return out


def corner(item):
    flat = item.get("r", [item.get("p") or item.get("l")])[0]
    return flat[0], flat[1]


def merge_items(base, ours, theirs, notes):
    base, ours, theirs = keyed(base), keyed(ours), keyed(theirs)
    out = {}
    for k, item in theirs.items():  # main's order
        if k not in base or k not in ours:
            if k not in base or item == base[k]:
                if k in base:
                    continue  # this branch took it away
            else:
                notes.append(("cut or taken away here, so what main changed on it is gone", item))
                continue
            out[k] = item
            continue
        if isinstance(item, dict):
            b, o = base[k], ours[k]
            item = dict(item)
            for f in dict.fromkeys([*b, *o]):
                if o.get(f) == b.get(f) and (f in o) == (f in b):
                    continue
                if f != "new" and item.get(f) not in (b.get(f), o.get(f)):
                    notes.append((f"another value for {f} on main, which stays: {item.get(f)}, not {o.get(f)}", item))
                    continue
                if f in o:
                    item[f] = o[f]
                else:
                    item.pop(f, None)
        out[k] = item

    for k, item in ours.items():
        if k in base and k not in theirs and item != base[k]:
            notes.append(("changed here, but main cut it or took it away", item))

    # What this branch added: in the place of an item it took away, or behind the one before it.
    gone, added, slot, behind = [], [], {}, collections.defaultdict(list)
    order = {k: i for i, k in enumerate(base)}
    left = collections.deque(k for k in base if k not in ours)
    run, last = [], None

    def close(upto):
        while left and order[left[0]] < upto:
            k = left.popleft()
            if run:
                slot[k] = run.pop(0)
        for a in run:
            behind[last].append(a)
        run.clear()

    for k in ours:
        if k in base:
            close(order[k])
            last = k
        elif k not in theirs:
            run.append(k)
    close(len(base))

    twice = [k for k in slot if k not in theirs]  # main took the same item away: did it cut it too?
    for k in twice:
        notes.append(("cut or moved on both sides", base[k]))
    put = {k: ours[a] for k, a in slot.items() if k in theirs}
    parents = {k: corner(v) for k, v in put.items() if isinstance(v, dict)}
    lost = [corner(ours[slot[k]]) for k in twice if isinstance(ours[slot[k]], dict)]
    extra = collections.defaultdict(list)
    far = lambda a, b: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
    for k, new in behind.items():
        for a in new:
            item = ours[a]
            if not isinstance(item, dict):
                extra[k].append(item)
                continue
            near = min(parents, key=lambda p: far(parents[p], corner(item)), default=None)
            if lost and (near is None or min(far(c, corner(item)) for c in lost) < far(parents[near], corner(item))):
                continue  # a piece of what main cut as well
            extra[near if near is not None else k].append({**item, "new": 1})

    result = list(extra.pop(None, []))
    for k in dict.fromkeys([*theirs]):
        if k in put:
            result.append(put[k])
        elif k in out:
            result.append(out[k])
        result += extra.pop(k, [])
    for rest in extra.values():  # behind something main took away
        result += rest
    return result


def pairs(flat):
    return [[flat[i], flat[i + 1]] for i in range(0, len(flat), 2)]


def merge_layer(layer, base, ours, theirs, notes):
    out = {}
    for name, kind, _ in pack.SPEC[layer]:
        b, o, t = base[name], ours[name], theirs[name]
        if kind == "dict":
            out[name] = {k: [v for p in merge_items(pairs(b.get(k, [])), pairs(o.get(k, [])), pairs(t.get(k, [])), notes) for v in p]
                         for k in dict.fromkeys([*t, *o]) if k in t or k not in b}
        else:
            out[name] = merge_items(b, o, t, notes)
    return out


def main():
    conflicts = set(git("diff", "--name-only", "--diff-filter=U").decode().split())
    bad = 0
    for path in sorted(conflicts):
        p = pathlib.PurePosixPath(path)
        if str(p.parent) != DATA:
            continue
        if p.suffix == ".bin" and p.stem in pack.SPEC:
            if p.stem not in pack.IN_GIT:
                git("rm", "-q", "--cached", path, check=False)
                pathlib.Path(path).unlink(missing_ok=True)
        elif p.name == "meta.json":
            pathlib.Path(path).write_bytes(git("show", f":3:{path}"))
            git("add", path)
        elif p.suffix == ".json" and p.stem in pack.SPEC:
            base, ours, theirs = (json.loads(git("show", f":{n}:{path}")) for n in (1, 2, 3))
            notes = []
            merged = merge_layer(p.stem, base, ours, theirs, notes)
            pack.write_layer(path, merged)
            git("add", path)
            if p.stem in pack.IN_GIT:
                git("add", str(p.with_suffix(".bin")))
            count = lambda o: sum(len(v) for v in o.values())
            print(f"{p.name}: {count(base)} items before, {count(ours)} here, {count(theirs)} on main, {count(merged)} together")
            for why, n in collections.Counter(w.split(":")[0] for w, _ in notes).items():
                print(f"  {n} x {why}")
            for why, item in notes[:10]:
                print(f"    {corner(item) if isinstance(item, dict) else item}  {why}")
            bad += len(notes)
    rest = git("diff", "--name-only", "--diff-filter=U").decode().split()
    print("Run your own script again for the ones above." if bad else "Nothing lost on either side.")
    if rest:
        print("Still to solve by hand:", ", ".join(rest))


if __name__ == "__main__":
    main()
