"""Merges the map layers in public/data item by item, where git sees a conflict.

Usage: git merge origin/main; python3 -I pipeline/merge_layers.py        in the middle of that merge, then finish it as usual

For every layer that conflicts: what only one side changed is taken from that side, down to a single field of a house (one side sets its
height, the other the colour of its roof). An item is known by its outline or its course. The order is that of main, so no house gets
another number. A piece this branch cut belongs to the house it lies on: the first takes its place, the others go behind it, marked "new"
(see pack.py). Works with the old form of the files, one line each, as well. If both sides cut or took away the same house, or gave one field two
values, main's stays. The script lists every change that got
lost and ends with an error then (the files are merged all the same): run your own script again for those. The packed .bin files are taken out of git, except those pack.py still keeps there.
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


def points(item):
    flat = item["r"][0] if item.get("r") else item.get("p") or item.get("l") or [0, 0]
    return list(zip(flat[::2], flat[1::2]))


def middle(pts):
    return (min(x for x, _ in pts) + max(x for x, _ in pts)) / 2, (min(y for _, y in pts) + max(y for _, y in pts)) / 2


def inside(at, ring):
    x, y = at
    return sum((y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1 for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1])) % 2 == 1


def box(pts, room=10):
    """The box round pts, with a metre to spare."""
    return min(x for x, _ in pts) - room, min(y for _, y in pts) - room, max(x for x, _ in pts) + room, max(y for _, y in pts) + room


def share(pts, b):
    return sum(b[0] <= x <= b[2] and b[1] <= y <= b[3] for x, y in pts) / len(pts)


def parent_of(item, gone, strict=False):
    """Which of the items in gone ({key: (points, box)}) this one replaces, or is a piece of: the one it lies on. None for a new item.
    strict: only one that fills the same spot, not one that touches it."""
    pts, best, found = points(item), (0, False), None
    mine = box(pts)
    for k, (ring, b) in gone.items():
        if mine[0] > b[2] or b[0] > mine[2] or mine[1] > b[3] or b[1] > mine[3]:
            continue
        part, back = share(pts, b), share(ring, mine)
        if max(part, back) < 0.5:
            continue
        on = "r" in item and (inside(middle(pts), ring) or inside(middle(ring), pts))  # a line has no inside
        if (on or not strict or part == back == 1) and (part + back, on) > best:
            best, found = (part + back, on), k
    return found


def note_doubles(base, ours, theirs, objects, notes):
    """Both sides built or moved something to the same place: both stay, as nobody but the two sessions can say which is right."""
    here = [k for k in ours if k not in base and k not in theirs]
    there = [k for k in theirs if k not in base and k not in ours]
    if objects:
        rings = {k: (p := points(theirs[k]), box(p)) for k in there}
        doubles = [k for k in here if parent_of(ours[k], rings, strict=True)] if rings else []
    else:  # points and shops: within 5 m of one of main's, or of one that both sides moved or took away
        cells, size = collections.defaultdict(list), 50
        for item in [theirs[k] for k in there] + [base[k] for k in base if k not in ours and k not in theirs]:
            cells[item[0] // size, item[1] // size].append(item)
        close = lambda a: any((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 <= size ** 2 for i in (-1, 0, 1) for j in (-1, 0, 1)
                              for b in cells.get((a[0] // size + i, a[1] // size + j), ()))
        doubles = [k for k in here if close(ours[k])]
    notes += [("built or moved here, and main changed something on the same spot: now perhaps one too many", ours[k]) for k in doubles]


def merge_fields(b, o, t, notes):
    """One item that is there on both sides, field by field. b is {} if both added it."""
    item = dict(t)
    for f in dict.fromkeys([*b, *o]):
        if f == "new" or ((f in o) == (f in b) and o.get(f) == b.get(f)):
            continue
        if item.get(f) not in (b.get(f), o.get(f)):
            notes.append((f"another value for {f} on main, which stays: {item.get(f)}, not {o.get(f)}", t))
        elif f in o:
            item[f] = o[f]
        else:
            item.pop(f, None)
    return item


def merge_items(base, ours, theirs, notes, objects=True):
    base, ours, theirs = keyed(base), keyed(ours), keyed(theirs)
    said = set()  # what of ours did not make it, and is in the notes

    def lose(why, k):
        said.add(k)
        notes.append((why, ours[k]))

    placed = lambda k, side: objects and isinstance(side[k], dict)
    away = {k: (p := points(base[k]), box(p)) for k in base if k not in ours and placed(k, base)}
    pieces, extra, last = collections.defaultdict(list), collections.defaultdict(list), None
    main_new = {k: parent_of(theirs[k], away) for k in theirs if k not in base and k not in ours and placed(k, theirs)} if away else {}
    for k in ours:
        if k in base:
            last = k if k in theirs else last
            if k not in theirs and ours[k] != base[k]:
                lose("changed here, but main cut it or took it away", k)
        elif k not in theirs:
            parent = parent_of(ours[k], away) if placed(k, ours) and away else None
            if parent is None:
                extra[last].append({**ours[k], "new": 1} if placed(k, ours) else ours[k])
            elif parent in theirs:
                pieces[parent].append(k)
            else:
                lose("cut, moved or built here, on the place of something main cut, moved or took away", k)

    result = extra.pop(None, [])
    for k, item in theirs.items():  # main's order
        if k in ours:
            result.append(merge_fields(base.get(k, {}), ours[k], item, notes) if isinstance(item, dict) else item)
        elif k not in base:
            result.append(item)
            if main_new.get(k) and main_new[k] not in theirs and main_new[k] not in ours:
                notes.append(("taken away or cut here, but main cut or moved it: this piece of main's stays", item))
        else:
            if item != base[k]:
                notes.append(("taken away, cut or moved here, so what main changed on it is gone", item))
            put = pieces.pop(k, [])
            put.sort(key=lambda a: "new" in ours[a])  # one without the mark takes the place of the old item, and with it its number (and its mark, if it had one)
            result += [{**{f: v for f, v in ours[a].items() if f != "new"}, **({"new": 1} if i or "new" in item else {})} for i, a in enumerate(put)]
        result += extra.pop(k, [])

    note_doubles(*({k: v for k, v in side.items() if k not in said} for side in (base, ours, theirs)), objects, notes)
    there = set(keyed(result))
    missing = [k for k in ours if k not in there and k not in said and k not in base] + [k for k in theirs if k not in there and k not in base]
    if missing or extra or pieces:
        raise SystemExit(f"merge_layers.py lost {missing[:5] or [*extra, *pieces][:5]} without a word: a fault in the script. Merge this layer by hand.")
    return result


def pairs(flat):
    return [[flat[i], flat[i + 1]] for i in range(0, len(flat), 2)]


def merge_layer(layer, base, ours, theirs, notes):
    out = {}
    for name, kind, _ in pack.SPEC[layer]:
        if not all(name in side for side in (base, ours, theirs)):
            sys.exit(f"{layer}.json has no {name} on one of the sides: merge this layer by hand.")
        b, o, t = base[name], ours[name], theirs[name]
        if kind == "dict":
            out[name] = {}
            for k in dict.fromkeys([*t, *o]):
                if k in b and (k not in t or k not in o):  # one side took the whole kind away
                    side, other = (o, "here, but main took") if k in o else (t, "on main, but this branch took")
                    if side[k] != b[k]:
                        notes.append((f"points of the kind {k} changed {other} all of them away", k))
                    continue
                out[name][k] = [v for p in merge_items(pairs(b.get(k, [])), pairs(o.get(k, [])), pairs(t.get(k, [])), notes, False) for v in p]
        else:
            out[name] = merge_items(b, o, t, notes, kind == "objects")
    return out


def main():
    if not git("rev-parse", "-q", "--verify", "MERGE_HEAD", check=False):
        sys.exit("No merge is going on. Run this in the middle of `git merge origin/main` (not of a rebase: there the two sides are swapped).")
    conflicts = set(git("diff", "--name-only", "--diff-filter=U").decode().split())
    bad, layers = 0, 0
    full = pathlib.Path(git("rev-parse", "--git-path", "merge-layers.txt").decode().strip())
    full.write_text("")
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
            print("meta.json: main's taken. Did this branch change it? Then do that again.")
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
            kinds = collections.defaultdict(list)
            for why, item in notes:
                kinds[why.split(":")[0]].append(f"{points(item)[0] if isinstance(item, dict) else item}  {why}")
            for why, lines in kinds.items():
                print(f"  {len(lines)} x {why}", *lines[:10], sep="\n    ")
                if len(lines) > 10:
                    print(f"    and {len(lines) - 10} more, all of them in {full}")
            full.open("a").writelines(f"{p.name}: {line}\n" for lines in kinds.values() for line in lines)
            bad += len(notes)
            layers += 1
    rest = git("diff", "--name-only", "--diff-filter=U").decode().split()
    print("Not everything could be kept: see above, and run your own script again for those." if bad else
          "Nothing lost on either side." if layers else "No layer is in conflict: nothing done.")
    if rest:
        print("Still to solve by hand:", ", ".join(rest))
    sys.exit(bool(bad))  # the files are merged, but look before you commit


if __name__ == "__main__":
    main()
