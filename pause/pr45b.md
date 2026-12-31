Two places from `worst-first.md`, after the city's aerial photos of 2021 and 2025 (T46).

- **Stora Katrinelund** (row 91): the grey road that ran through the manor's yard is gone. Now a ring of gravel round a lawn with a curved hedge, beds and the flagpole; planted strips and tables before the house; on the terrace behind, a round stone table with a ring of stone seats and the short asphalt way past it; brown gravel round the house and in the avenue; and 18 young trees with bark round their feet where grown ones stood.
- **Wieselgrensplatsen** (row 265): the tram loop is one paved floor, with paved track all the way round, where lawn, slab paths and open sleepers lay. The three curved walls people sit on were there already.

Left: at Katrinelund the mounds and stairs, which the aerial photos don't show; at Wieselgrensplatsen the small white building (about -1853,-1505), and our outer ring is redder than the real one. Rows 107 (orchard) and 180 (Brunnsparken's beds) were already put right by earlier PRs and can be struck.

**Guessed:** what grows in the beds; the heights of seat, table and hedge; that the grey disc between the avenues is a bed; where exactly the tables stand.

**What I saw:** Katrinelund from above, in the yard and on the terrace, and Wieselgrensplatsen from above and from two sides at eye level, all in Standard at 14:00. The yard's ring, hedge and flagpole stand free of the grass, no tree stands in the way past the terrace, and no path cuts through the loop's paving any more.

**Shared code touched:** one paved stop in `track-beds.js`, two surfaces in `pitches.js`, one of them also in the list of floors at which paths end (`laid-ground.js`).

**New tests** (`tests/park-data.mjs`): every young tree at Stora Katrinelund has its round of bark; nothing planted by hand in the parks stands on a fence or wall traced by hand. Both fail when the fault is put back.

**Review:** my first version put hedges on top of the loop's walls, left the old slab paths across its floor and forgot one round of bark: all repaired. It also found two helpers I had written again. A second round found nothing.

**Before | After** Stora Katrinelund from above, Standard, 14:00
![Before and after: Stora Katrinelund from above, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/tmp46r29/20261231093128-25985.jpg#at=1270,370)
**Before | After** Stora Katrinelund's yard, Standard, 14:00
![Before and after: Stora Katrinelund's yard, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/tmp46r29/20261231093131-26049.jpg#at=1270,370)
**Before | After** Wieselgrensplatsen's tram loop, Standard, 14:00
![Before and after: Wieselgrensplatsen's tram loop, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/tmp46r29/20261231093134-26113.jpg#at=-1886,-1490)

TESTLINE

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_013FrhV5m7Sx3nvKnRyDsgNe
