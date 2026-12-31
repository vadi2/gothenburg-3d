# T42 paused, 31 December 2026

**Done:** rounds 1 to 30 are on `main`. Round 31 (walls and yards of Lorensberg's villas, the gravel pitch by Valhalla's bath) is on its own branch, `claude/t42-valhalla-pitch-lorensberg`, with its own PR if its tests passed; if there is no PR, merge `main` there, run `node tests/run-all.mjs` and open it.

**Next**, all in the inner city, places read off the aerial photo of 2025, x and z in metres:
- Lorensberg: slanting bays on the western side of the road at (823,1402), with T14 and T16; brick wall and iron fence at Lennart Torstenssonsgatan 3; `SEEN_KEPT` of round 31 into a file in `src/yards/near/`.
- Skansberget's bands of grass (-745,1250); Burgården's two small goals; rock knoll in the court at Stigberget (-2070,1585); Heden: reddish triangle of setts (562,626), narrow white roof (664.5,358), grey object (680,383.8).
- Long low shed (530,1050); fenced works yard with sheds by Artisten (975,1290); tent hall (1292,-988); blue cabins under a grey roof by Sofierogatan (1695,1105); containers on rough grass (1578,-1216).
- Haga park by Residenset: pergola and white chairs. Small gardens behind the slab at Chapmans torg. Low walls before the police station.
- Southern rows of Valhalla's car park (z 542 to 570) are reddish; planters and rails near (-2760,1060); ragged lawn at Frihamnen; denser brush behind Kungsladugård; ground comes through Klippan's kerb at (-3410,1953).
- For others: the car park by the white house at (450,810) is nearly empty, full in the photo (T14, T16); 40 cars at (985,-590) (T14).

**Delete before a PR:** this file and `paused-t42/` (helper scripts for pictures, the aerial photo with a grid, and the chain that rewrites `landuse.json`; the paths in them lead to a scratch folder that may be gone).
