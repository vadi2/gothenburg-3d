# Small row houses of the 1940s in Tolered and Bräcke (T48)

Kringelgatan in Tolered (13 rows), Londongatan, Kronotorpsgatan and Skagengatan in Bräcke (13 rows and 14 homes that the map already had one by one).
Code: `src/buildings/districts/small-rows.js`; the rows are cut into homes by `pipeline/blocks/tolered_and_bracke.py`.

## Sources
- The city's aerial photos of 2017 to 2025 (Ortofoto, CC0), looked at from above and, where a photo leans, at the walls.
- Listings of homes for sale: Kringelgatan built in 1941 and 1943, 76 to 80 m². Text only. No year was found for Bräcke.
- Eaves from the city's open base map (heights.md): 5.1 to 6.8 m, so two floors.

## Seen
- Homes 5 to 7 m wide on the map, but two of 9 and 10 m with one chimney each; mostly four or five in a row, one chimney each on the ridge.
- Tiles in a colour of their own from home to home, read in the photo of 2023; the colour changes on the line between two homes.
- White gables. Gardens to the south-west in Tolered, to the south-south-west along Bräcke's cross streets.
- Low parts at the end of some rows, a garage or a room.

## Assumed
- White plaster on the long walls too; the photos show the gables clearly, the long walls only under the eaves.
- Doors, windows and their places, the same for every home; gardens to the west for the rows that run north and south; a pitch of 29 degrees.
- That the low parts have a flat roof, white walls and a height of 2.8 m. They have no doors or gates in the game.

## Missing
- Porches, glazed rooms and lean-tos of 2 to 3 m along the rows, also where the map has them in the outline: they tore the eaves. The largest is a glazed
  room of 37 m² at (-3822, 478). Solar panels too.
- Each chimney stands anywhere along its home's ridge, not at one side as in the photo.

## Köpingsgatan (-3257 to -3142, 1180 to 1208; x east, y north)
Six double houses in a bow along the street, a garden each to the south. One chimney in the middle of each roof, tiles in grey, one roof orange and one grey-brown, one of the low parts red:
seen in the photos of 2023 and 2025. The map drew three of the houses and the low parts beside them as one outline; `pipeline/blocks/kopingsgatan.py` cuts it. Two floors: the eaves of the base map lie at 5.9 to 6.2 m.
Assumed: doors, windows, white plaster and the height of the low parts, as above. Missing: the low parts between the three eastern houses, which the map does not have.

The clubhouse at (-2739, 1354) has a roof of dark grey sheet; its colour had been read off the half that shone in the sun.
