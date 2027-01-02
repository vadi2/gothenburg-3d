# The villas by Rådasjön (Mölndal, beyond the map's south-eastern corner)

x 4784 to 5420, z 4430 to 5040, east and south of Kristinedal ([kristinedal.md](kristinedal.md)), down to the lake. Until 25 December every house here was one of the plain boxes of `outskirts.js`.
Houses: `pipeline/mapped/homes/radasjon-south.json`, 132 houses and 63 garages and sheds. `pipeline/mapped_places.py` puts them into `far-houses.json` with those of [radasjon-north.md](radasjon-north.md), as the place `radasjon-villas`, and lays the ground between them. They have no look of their own. They stand on the ground as it is drawn out here, not on `ctx.heightAt`: see [stensjon-south.md](stensjon-south.md), "The ground".

## Read off
- **Outlines**: Overture Maps (from OpenStreetMap), laid over the City of Gothenburg's aerial photo of 2021 (CC0). Three are left out: the photo shows bare ground at (5212, 4588) and rows of boats at (5354, 4619) and (5370, 4613).
- **Six flat roofs** round (5265, 4515), one even surface with an edge all round.
- **Colours of the roofs north of z 4750**: that photo, house by house. Read again on 27 December by `pipeline/roofs_2021.py`, in the tones of the newer photo of 2025: the first reading was a third too dark.

## Guesses
- **All heights, that every other villa has gables, and which garages have a flat roof**: the city of Gothenburg's survey ends at its border. One storey for most, two for some, among them many where the ground falls steeply along the house; a one-storey villa whose uphill wall the slope would cover is up to 2 m higher, still with one row of windows.
- **Colours of the roofs south of z 4750**, where the photo ends: tiles in red, brown or grey by chance.
- Walls and windows: as for any villa of the suburbs.

## Streets and gardens (26 December)
`src/yards/far/radasjon-villas.js`, for both shores: small streets, car parks and walks from OpenStreetMap; which house has a drive, where its door and its path are, and the hedges are guesses, made by that script from the place of each house. No way fits to the gates of 11 of the 76 garages.
Where the street is on the upper side of a slope, the ground floor lies at the street and the cellar shows towards the lake (18 houses): before, their doors lay up to 2 m deep in the lawn. Walls that the slope buried are higher.
These floors are heights above the sea. When the lakes were made level on 29 December (#2092) the ground beside them sank by several metres and two villas stood like towers: if the ground changes here, run `pipeline/mapped_places.py` again (`tests/beyond-edge.mjs` looks), and take only `h` and `floor` from it.
The slope under (5254, 4821) and (5227, 4820) now falls 7 to 9 m along the house, more than the real one: the top of their high foot is a storey of its own (`under`).

## On the water (28 December)
What stands where: `src/yards/radasjon-jetties.js` (jetties, rafts, 61 boats, the boardwalk, the bridge) and `src/yards/far/radasjon-shore.js` (sand, the paths to the bridge); drawn by `src/features/radasjon-shore.js`. One can ride on all of it but the rafts.
- **Read off the photo of 2021**: the harbour at (5350, 4640) with its long jetty and nine boats in the water, the jetty with a corner, the boards along the shore, the rowing boats turned over on land; the long jetty from the sand, two rafts, two rows of boats
  west of it; the boat club's jetties at (5484, 4545); the gravel of both yards (`yards` in `pipeline/mapped/radasjon-villas.json`): there are no marked bays there. The small beach at (4427, 4283), at the end of Stensjön, too.
- **From OpenStreetMap**, south of where the photo ends: the boardwalk, 0.1 km of wood along the shore, the footbridge at (5312, 4931) with the paths on both sides, and three jetties round (5370, 4900).
- **Guesses**: how high all of it lies, posts, rails, that the bridge is an arch of wood with a railing, the widths of boardwalk and bridge, the boats' shape and which have an engine. The game's bank is steeper than the real one, so the boardwalk lies on the slope, 2 to 4 m above the lake. By its northern end the map has steps up the slope; the game has a path of gravel.
