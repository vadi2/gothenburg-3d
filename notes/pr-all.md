Two causes that made cycle paths beside streets look wrong all over the city, and the streets round Grimmereds by.


**1. A ribbon of grass between the kerb and the path.** Where the drawn path ended 20 to 80 cm short of the kerb, the game showed grass. At 12 places in the city's aerial photo of 2025 that gap is kerb or paving, never grass; from about 1.2 m on it can be a real verge.
- `pathRise()` now also gives strips that fill gaps of 0.2 to 0.8 m, in the path's own asphalt: 1500 strips, 23 km. They end where another street crosses and stop just under the kerbstone. Wheels and people stand on them.
- Finding them takes 50 to 75 ms at load (measured in node), about 13,200 points in the merged road mesh.
- Real verges stay, for example on Tröskaregatan and Munkebäcksgatan.

**2. Divided paths lay about 1 m beside the real line.** Where a line divides a path, the city's survey often has only the edges of the side for bikes, 2.4 m apart. Our script looked for edges as far apart as the whole path, found none, and guessed 4.6 m from the kerb.
- New `pipeline/ride_side.py` puts the side for bikes between its measured edges, with up to 2 m beside it for people on foot: 28 paths, 4.6 km, on Övre Husargatan, Stigbergsliden, Polhemsplatsen, Södra Vägen and elsewhere. The side for bikes is now within 0.3 m of the survey at 90% of places (27% before), and more than 0.5 m off at 7% (58% before).
- Two of them have grass on both sides of those edges in the photo, so everybody shares them, 2.3 and 2.6 m wide (last picture). One has a row of trees beside it (1782, -835) and is for bikes only.
- Linnégatan's east side is left as it is: there the measured gap by the kerb is the strip of lime trees. It is noted in `docs/found/t49.md` as a round of its own.
- The ground under them was levelled again (`terrain-fine.bin`).

**3. Grimmereds by is inside the map** (in the same pull request because both rewrite `roads.json` and `terrain-fine.bin`). Its houses were real already (#1969, #2033), but round them the game had only the bare ribbons of `outskirts.js`: no names, and nothing the search, the cyclists or the route planner knew.
- **263 streets, lanes, footways and cycle paths** in roads.json, 17.5 km, for x -5000 to -4330, z 4350 to 5150, and x -4330 to -4000, z 4700 to 5150. They have their real names, and measured widths where the city has them. Two new strips, `grimmeredsby` and `kavas`, in `pipeline/beyond_edge_streets.py`.
- One can ride from Grimmeredsvägen by Krokelyckan and through Grimmereds by to the cycle path south of it and on to Kavåsvägen.
- The map had the lanes round both greens up to 5 m beside the real ones and too narrow. They now lie in the middle of the lanes in the city's aerial photo of 2025, and are as wide (2.6 to 3 m): twelve entries in `pipeline/seen_streets.py`.
- The bridge by Tonhöjdsgatan widens in two steps, not one, where the slip road joins.
- T70's asphalt goes on under the real streets, where it had left room for the old ribbons (`pipeline/grimmered_grounds.py`).
- The lanes round the greens are grey asphalt now, under the footways and beside them. They are reddish in reality, but the drawn footway knows no such colour. Noted in `docs/found/t49.md`.
- Trees beyond the edge were set again beside the new streets (`far-trees.bin`).
- Not there yet: the cycle bridge over the trunk road at (-4550, 4817). It was missing before too, and is in `docs/found/t49.md`.

**Tests:** five new checks of the strips on made-up streets, and ten divided paths added to the places that `bike-routes` holds to the survey (now 110). No limit was changed.

**Before | After** Grimmereds by, Standard, 14:00
![Before and after: Grimmereds by, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t49-kerb-strips/20261226124206-25708.jpg#at=-4374,4712)

**Before | After** Emigrantvägen, Standard, 14:00
![Before and after: Emigrantvägen, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t49-kerb-strips/20261226051221-25561.jpg#at=-1342,711)

**Before | After** Kyrkbyn, a path everybody shares, Standard, 14:00
![Before and after: Kyrkbyn, a path everybody shares, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t49-kerb-strips/20261226061926-3118.jpg#at=-3625,138)

**What I saw.** Standard and Cinematic, 14:00, from the saddle and from above: the grass ribbon is gone on Danska Vägen, Emigrantvägen, Herkulesgatan, Härlandavägen and Ringögatan, and the side streets at Stålverksgatan, Alströmergatan and Första Långgatan are clean. On the divided paths the line, the symbols, trees and shelters stand where they should. In Grimmereds by the rider now stands on a named lane, on its own grey asphalt; Grimmeredsvägen has kerbs, pavements, lamps, buses and the cycle path beside it, where bare ribbons lay. Cinematic shows the same. Smoke picture: Gustaf Adolfs torg in evening light, the rider on the setts, people, benches and lamps as before.

**Review.** Grimmereds by, one round: 17 trees would have stood in the new streets, and two lanes and a footway ran through halls and a garage. All repaired. The other two parts, five rounds with a reviewer, until the last brought nothing to repair. Repaired: strips that ran across side streets or stuck out before the kerb, wheels sinking into them, Linnégatan's path on the trees, Linnéplatsen's end pulled off its crossing, a walkway on a row of trees at (1782, -835), and a lane that left its edges where one of them ends. Left: about 4 m at (1773, -868) still lie 0.6 to 0.9 m off, in a sharp bend.

@TESTS@

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_013FrhV5gEzxTZrr2WFWKikB
