# T45, paused on 31 December, 11:00 UTC
This branch is `claude/t45-police-kastellgatan` plus this file and `paused/`. **Delete both before a pull request.** T45's subject: the layout of streets (width, lanes, who may use them).

## Done, not on `main`
- **Motorways and trunk roads with three to five lanes each way** (rows 274 and 290 of `worst-first.md`), and the paved walk by the police headquarters. Text of the pull request with its photos: `paused/pr.md`; `TESTS` there becomes the line that `run-all` prints.
- Three reviews. The third found the outer lane on the cycle path by Svangatan and Ånäsvägen: both paths moved behind the fence (`seen_streets.py`), and `road_medians.py` run after it (nothing changed).
- Quick tests after that all pass: tunnel-mouths, bridge-heights, beyond-edge, highway-medians, street-widths, road-asphalt, underpasses, packed-layers, hard-shoulder.

## Next
1. Merge `origin/main`. In `roads.json`: `python3 -I pipeline/merge_layers.py`, then `highway_lanes.py`, `road_widths.py`, `seen_streets.py` (each should change next to nothing), then `road_medians.py` (9 minutes).
2. Look once at the moved paths, (2090,-1402) and (2255,-1604): nobody has seen them in the game yet.
3. `node tests/run-all.mjs --jobs=2`: the whole run has **not** been done. Pull request "Motorways and trunk roads with three to five lanes each way, as wide as on the photo (T45)".

## Then: Dag Hammarskjöldsleden (row 261), branch `claude/t45-dag-hammarskjoldsleden`
- Both carriageways reach their rails and the lawn between is gone, checked on the aerial photo, by data only. Not seen in the game, not tested, not reviewed. It starts from `main` without the motorway lanes: merge after those.
- Views: (-990,2625) yaw 32 and (-985,2618) yaw 212, 9 m up, and from above. Look whether the 1.5 m between the two rails is asphalt, not grass. The rails and the wall are T16's.

## Tools in `paused/` (paths in them point to a scratch folder: change them)
`edges.py` lays the edges of all roads over the aerial photo; `strips.py` the same along a carriageway; `over.py` measures how much carriageways lie on other roads; `ab.sh` makes before and after pictures of two builds.

## Still open (x, z)
- Highways: long bridges and tunnels keep two lanes. About 5 km with one lane in OpenStreetMap are drawn with two. (2540,-1834): the photo has two lanes and a shoulder in 10 m, the map three. By (2328,-1670) a gap of 1 to 2 m without railing beside the cycle path.
  Ramps on carriageways: (-3737,2283), (-3968,3088), (1154,-1174), (33..70,-444..-467); service road (-3757,2904); streets (3000,2742), (1763,-485).
- `docs/found/t45.md`: Kastellgatan (with T47), Göteborgsvägen (2540,3791), Litteraturgatan's change of colour at z -3450.
- Götaplatsen's lanes (row 186): other sessions have branches there.
- Hisingsbron: the zebra is 21 m long in reality (ours 5 m), three posts on the island are missing.
- To check in the far parts: (-3800,6290) and (-3782,6266); round (-3740,6230); western Tynnered (-5060..-4500, 5800..6750); Eklanda roundabout (-240,5930); (-1000,-4730); (-600,-3410); Sörred (-6310,-4600); (5325,-5000); (-6400,-2350);
  street through a villa's corner (-4245,-3938); streets reaching into houses, worst (3771,-4462); a tertiary through a house (2869,-5846).
- Not on the photo: street (-540,-2978) to (-649,-2948); lanes (-805,-2880), (-857,-2800), (-605,-2741), (1541,1762) to (1605,1695); painted street (3560,-4890) to (3660,-5010).
- Beside where they are: (3565,-1315) 2 to 3 m; (-1911,-4476) 2.5 m; (-2293,4890) and (-2955,5065) 1 to 2 m; Larssons berg (4365..4430, 4500..4530) 2 m; Gibraltargatan (1088,2905) 1.5 m too far west; (718,-2337) under a house.
- Small: gravel path through cars (-3320,5017); gaps (1022,5110), (-2365,4860); walk missing (420..432,-3925); ring drive on gravel at Kviberg (3442,-3994); four short walks at Kalendervägen that end at cars; Rådasjön (4784,4475), (4788,4482).
