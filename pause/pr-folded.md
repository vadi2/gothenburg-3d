The finished city needs about 400 MB less memory in the page (Standard), and loading peaks lower too. Part of issue #2003.

**What it was.** Most of the city is never drawn in one ride, yet all its shapes wait in full size. Now they wait folded and are unfolded shortly before they are drawn.

- `src/core/folded.js` (new): the places of corners in 8 bytes instead of 12, at most 0.1 mm off (0.25 mm in shapes wider than 256 m); lists of corners and normals smaller without any loss.
- `src/core/one-copy.js` and `perf.js`: fold behind the loading screen, and unfold in spare time what comes into reach; before a landing, while the picture waits.
- WebGL only: our WebGPU renderer reads the arrays for its rays.

NUMBERS

**The same city:** about 9,450 shapes at each of four places compared: the same colours and normals, places on average at most 0.13 mm off. Two shop lights differ, as they do between two loads of `main`. (Compared before the last two repairs, which don't change what folding gives.)
38 pairs of pictures from the same cameras, both levels: the same but for leaves, people, traffic and drifting cloud shadows, so there are no pairs here.

**Review:** two readers and a simplifier. Five faults found, all true and repaired, among them unfolding ahead that threw an error as soon as something came into reach.

PICTURES

TESTS

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_013FrhV6cLP9qVCACf1WSWSf
