# T28, paused on 31 December

**Built, no pull request yet:** round 48, branch `claude/t28-school-yards` at af5385a98: raised beds, yards and a preschool in Kyrkbyn, two playgrounds by Burgården. Its last full run, 31 December 10:50 UTC:
215 of 216 passed. `parked-cars` failed at once, alone too: `src/yards/near.js` (#2852) uses `import.meta.glob`, which that test, run in node, does not have. The branch does not touch either file; main has the same fault (T22).
First thing to do: when `parked-cars` passes on main, merge main (no conflict on 31 December), run the tests, and open the pull request with the text below.

**Next**, from `docs/reference/worst-first.md`:
- Row 360: the yard on Snickaregången in Annedal (-495,1640): trodden gravel under large trees, a green soft floor with orange mounds.
- Row 272: the playground by Värmlandsgatan (-1195,1078): blue floor 8 x 8 m, sand.
- Row 309: the building site north of Eriksberg's slabs (-3060,360): bare earth and gravel, site huts.
- Row 174: the garden behind the board fence at Klippan. Row 28: front gardens at Uddevallaplatsen (2385,-1140).
- `TASKS.md`, line of T28: surveyed hedges in Björkekärr.
- Smaller: Mariaplan's yards; the beams on the old slipway at Eriksberg (-3321,984); Karl Staaffsgatan's paved strips, which should be lawn and shrubs.

A new place is one file in `src/yards/near/` (see `src/yards/near.js`).

**Delete before a pull request:** this file. The branch holds nothing else.

## Text for the pull request of `claude/t28-school-yards`
Title: Raised beds, yards and a preschool in Kyrkbyn, and two playgrounds by Burgården (T28)

Four yards in Kyrkbyn and two playgrounds by Burgården now follow the city's aerial photo of 2025.

**What is new**
- **Raised beds in Kyrkbyn (-3600,-348) and (-3293,130):** plank boxes with soil and plants, on pinkish gravel between hedges, on both sides of the path. The southern one has a sand place beside it. It was open lawn, with an invented pergola at the first.
- **Douglasgatan, the western block (-3134,-218):** lawns, paths, planted corners, a play place and trees where they are on the photo. With the eastern block, merged before, the whole row is done.
- **The preschool on Äringsgatan (-3467,-325):** a large sand yard with toys, slabs along the house, shrubs and a mesh fence.
- **The nursery by Burgården (1205,315):** pale sand, round beds, a willow, stumps and a small green court.
- **The strip along the long school south of it (1208,636):** blue, green and red rubber floors with toys, beds and hedges.

**Pictures**, same camera, `main` before and this branch after:

**Before | After** Raised beds in Kyrkbyn, Standard, 14:00
![Before and after: Raised beds in Kyrkbyn, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t28-school-yards/20261231064444-21690.jpg#at=-3600,-348)
**Before | After** Douglasgatan's western yard from above, Standard, 14:00
![Before and after: Douglasgatan's western yard from above, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t28-school-yards/20261231064446-21754.jpg#at=-3134,-218)
**Before | After** The nursery by Burgården from above, Standard, 14:00
![Before and after: The nursery by Burgården from above, Standard, 14:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t28-school-yards/20261231064449-21818.jpg#at=1205,315)

**What I saw:** the boxes hold soil and read as raised beds from the bike, and the rubber floors lie flat without flicker. I looked at the beds, the preschool and the school strip in Cinematic too. The pages gave no errors, and `city-sense` found nothing over its limits.

The smoke pictures (fly-over, start and ride at Gustaf Adolfs Torg) look as usual.

**Load time:** not measured. There are no new downloads: ground, shrubs, planks and toys go into the lists that are there already.

**Where it lives:** `src/yards/near/kyrkbyn-yards.js` and `near/burgarden-play.js`, one file per place as #2852 asks. The planks and the fence, which other files build, are in `src/yards/kyrkbyn-beds.js`.

**Taken off the map:** a shed at (-3292,131) and a loop of footway at (-3600,-350). The photo shows the raised beds in both places.

**Not certain or not done**
- Which sort each toy is, how high things are and what grows in the boxes are guesses. Places are good to about half a metre.
- The blue floor by the school lies 1.5 m further north than on the photo and is a little flatter, because the map's parking bays reach further in there.
- A mapped footpath crosses the school's strip, so the reddish paving on the photo is not there.
- The boxes are solid for the bike.

**For T29**
- Row 305 is done: both yards on Douglasgatan.
- Row 345 is done.
- Row 320: the nursery and the school's strip are done; Kungshöjd is T46's.
- Rambergskyrkan's yard (-1650,-1430) already looks right in the game.

TESTLINE

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_013FrhV87Q8d64pn67mZfvY5
