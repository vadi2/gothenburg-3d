# T49 (cycle paths), paused 31 December 2026 until the weekly reset

**Delete before a pull request:** this file and the folder `paused-t49/`. The work itself is on `claude/t49-inner-city-paths` (`e98dc65fc`), without them; this branch adds only them.

## Done
- Merged: everything up to #2858. No pull request is open.
- Round 9, committed, not yet reviewed, not merged with `main`, full tests not run:
  - Viktor Rydbergsgatan west of Götaplatsen: a painted lane beside parked cars, instead of a path behind the kerb.
  - Streets no longer cover the path at Landsvägsgatan (Haga), Vasaplatsen, Berzeliigatan, Stora Badhusgatan (two places), Norra Allégatan and Eklandagatan. In the whole city 9.2 km are left (9.7 before).
  - A painted bike is left out where a street or kerb covers half of it. Cars may park in a bay right beside a parallel path (`src/traffic/parked.js`): this counts in the whole city.
- Checked: `tests/types.mjs`, `tests/bike-routes.mjs` (before the check at (681, 1144.6) was added; that place was measured by itself: 1 lane), before/after pictures at 14:00, Standard.
- The before/after pairs are stored on `pr-photos`; their lines are in `paused-t49/pr-r9.md`.

## Next
1. On `claude/t49-inner-city-paths`: own review from the start (it was stopped before it reported). To look at: points of `roads.json` torn apart, signals and crossings left behind on moved points, paths in houses, `parked.js` in the whole city.
2. Merge `main`, `node tests/run-all.mjs`, look at the pictures, fill in @REVIEW@, @SMOKE@ and @TESTS@ in `paused-t49/pr-r9.md`, open the pull request.
3. Then `docs/found/t49.md`. Looked at and left: Valdemar Noréns Gata, Första Långgatan, Kanaltorgsgatan, Rosenlundsgatan (building sites or nothing to measure), Södra Vägen (1037, 1082) and Östra Larmgatan (305, 40) (unclear), Läraregatan (424, 1485) (0.4 m).

## To know
- `pipeline/seen_streets.py` puts back points that `calm_paths.py` took out of three paths: run `calm_paths.py` after it.
- `paused-t49/bin/`: `plan7.py` (streets, paths and measured kerbs on the aerial photo), `kkb.py` (distances to kerbs and houses along a line), `fit.py` (makes entries for `seen_streets.py` from them), `shoot.mjs`. Their paths name a scratch folder that may be gone; `data-raw/kerbs.json` has to be fetched again on a new machine.
