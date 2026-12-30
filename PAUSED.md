# T03 (inspector from the street, Team A south of the river): paused 30 December, 09:30 UTC

Remove this file and `t03-tools/` before any pull request. No pull request is open, no check-in is planned, no code is unfinished. This branch is `main` d5361fd3e plus these files.

## Done
- Merged last: #2576 (notes on Sanna, preschool pitch, garages, path ends) and #2600 (windows of the round corner of Wijkska huset; note for T23 on the loose awning of Betlehemskyrkan; "For Team B": speckled half-round gable windows in Härlanda, `fronton.js`).
- Night walk n1 (120 places, 22:00, Cinematic; Avenyn, Haga, Linnégatan, Vasagatan, Järntorget, Hamngatorna, Kungsgatan and so on): read to the end, all that held is written down or repaired.

## Next
1. Night walk n2: `t03-tools/n2.json`, 133 places on Majorna's, Masthugget's, Annedal's and Olivedal's streets and Slottsskogen's edge, 22:00, Cinematic. It had made about 50 of them; **none of its pictures was read**, so begin again at 0.
2. Look again at repaired places: Centralstationen (#2473), Järntorget (#2519), and the sugar works in Klippan once `claude/t23-klippan-sugar-yard` is merged.
3. At the start: merge `main`, read CLAUDE.md again, `node scripts/usage-gate.mjs`, look once at the CI of `main`.

## Seen but not written down
- Thin strips of brick in the gateway of the sugar works (-3625, 1990), seen from (-3621, 1988) and (-3628, 1987). Not noted because T23 is rebuilding there: look again after the merge.
- Blank cream shop windows without a room behind them, seen in n1 on 7aa1835de, before #2586 (rooms for 27 more hand-built houses): Betlehemskyrkan (35, 962), (-327, 395), (-312, 457), Nordstan's tall panes (210, -17). Look again on a new build before writing anything.
- Looked at and no fault: Haga's doors with plain lit glass ((-417, 998), (-559, 965), (-489, 993)): they can pass for frosted panes before a lit stairwell.

## Tools (`t03-tools/`)
Written for a scratch folder: the constant `P` and the `cd` in them name it, so change these first. They need a build of the game in a folder beside them (`npx vite build --outDir <folder>/wdistNN --emptyOutDir`). One browser at a time.
- `Q=cinematic D=wdistNN bash walkall.sh <tag> <stations.json> <from> <to> <hour>`: four directions at every place, then contact sheets in `walk/`. `mk.py` made the places of n2.
- `Q=cinematic node see.mjs <list.json> <tag> <port> <hour> <build>`, then `python3 seesheet.py <list.json> <tag>`: second views of single places.
- `node dist.mjs " x,z"` names the district; `python3 -I at.py " x,z,R"` houses and `segd.py` streets near a point; `python3 orto.py out.jpg <metres> " x,z"` the city's aerial photo of 2025 with the game's outlines.
- `spk.mjs`, `h30.mjs`, `who.mjs`: examples of checks inside the page.
