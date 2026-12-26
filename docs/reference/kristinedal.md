# Kristinedal (Mölndal, beyond the map's south-eastern corner)

x 4640 to 5040, z 4440 to 4770. Until 25 December every house here was one of the plain boxes of `outskirts.js`.
Houses: `pipeline/kristinedal.json` (put in by `pipeline/krokslatt_sheds.py`) and, where the height grid of the city has ended (x 4784), `pipeline/kristinedal-east.json` (put into
`far-houses.json` by `pipeline/far_houses.py`, `LISTS`). Looks: `src/buildings/districts/kristinedal.js`. These stand, carports too, on the ground as it is drawn out here, not on `ctx.heightAt`: see [stensjon-south.md](stensjon-south.md), "The ground".

## Read off
- **Outlines**: Overture Maps, laid over the City of Gothenburg's aerial photo of 2021 (CC0). The long terrace is cut into its 12 homes, at the steps in its outline.
- **The low houses are all one plan**, some of them turned or the other way round: two slopes that meet in a ridge off the middle, a low wing beside the garden, a carport on the street side. The plan was
  laid over each of the 48 outlines; it covers them to 77 to 99%. What stands out of it by more than 5 m² is a flat piece of its own.
- **Built in 1964, materials and colours**: the city of Mölndal's guide for the owners of these houses ("Kristinedal, riktlinjer"), text and photos, used as reference only. Red brick with pale joints; blue upright
  boards on the main fronts, white ones towards the garden, dark brown ones on sheds; black roofs that hardly stand out over the walls, with red-brown trim; carports with a broad white edge; white fronts of the
  balconies; doors of teak with white slats beside them; brown garage doors. The deep slope starts a step above the short one.
- **The two-storey houses** (17.8 x 9 m) have one slope, the higher side to the north, and a white foot with door and garage at the end towards the street. **The terrace** has a place for the car under the upper
  floor, between slanting brackets of concrete, a white balcony and blue boards, and closed side walls of brick over a white foot.
- **Pale roofs**: the first home of the terrace, one garden wing (4697, 4658), and the carports that are white on the photo. The other roofs are black felt or tiles that shine in the photo's low sun: only a third of their differences was kept.

## Guesses
- **All heights**: the city of Gothenburg's survey ends at its border. 2.6 m to the eaves of the low houses, 4.4 m (south) for the two-storey ones, 5.8 m for the terrace, 5.6 m for the cubes; from the photos of the guide.
- **The eight cubes** in the north-west, (4670 to 4750, 4450 to 4510): that they are of the same brick and boards. None of the guide's photos shows them for sure.
- Where in the walls the windows are. The slanting brackets are left out.

- Where the ground floors lie (`FLOORS` in `kristinedal.js`): west of x 4784 the two slopes of each low house are lifted until their ridges meet, before they stood up to 1.4 m apart; the five in the far west also until 1.3 m of the upper wall shows. Seven of them have their street door down at the ground, where the game had it before.
  East of x 4784 the same (`FLOORS_EAST`, 25 halves, up to 1.3 m), reckoned from the ground as the game draws it there; where the raised floor is too high for a few steps, the street door is down at the ground, at the place with the least drop.

## Left as they were
The older villas west of x 4784, the drives before the garages, and the streets, which are still the plain ones of `outskirts.js`.
