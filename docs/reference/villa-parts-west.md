# Villas in two heights on western Hisingen (x west of -2600, north of the river)

Many villas here stand in a slope and climb it: one half a storey above the other, each under a ridged roof of its own. Others have a low part built on, mostly under a flat roof.
The map has each as one outline, so the game drew one block with one roof at one of the two heights, or somewhere between.

`pipeline/blocks/villa_parts_west.py` cuts 60 of them into 124 parts (25 December 2026).

- **How they were found**: every house of 50 to 260 m² with two or more roof outlines in the city's base map (CC0) whose edges lie more than 1.5 m apart in height.
- **Outline and height** of each part: the edge of its roof in the base map. The strip between the edge of the roof and the wall of the map goes to the part it lies along.
  Near the edge of the map the ground of the game is flatter than the real one. There the height of 11 parts was lowered, by up to 2.3 m, so that the roof is as high as in the base map.
- **Roofs**: which are flat, and which way the ridges run, was seen in the city's aerial photos of 2021, 2023 and 2025. The low sun of 2021 and 2023 shows ridges that 2025, near noon, hides.
  Three low parts lie in the shade of their house (at (-2940,-2330), (-3835,-381) and (-3189,-2329)): that theirs are ridged, and which way, is a guess. So is the low pitch at (-4118,374).
- **Colours**: of the roofs, read off the photo of 2025 by `pipeline/roof_colours_missing.py`; two flat roofs too dark to read, and one in the shade, have the colour of the house.
  Walls: what was known of the house holds for all its parts; otherwise they have the colour the house had before (`s`, `wa` and `wh` in the list).
- Rows for these houses in `villa-roofs-west.js`, `solar-west.js` and `pipeline/wall_colours.json` were moved to the parts.

Left as they are: (-3030,-424), a landmark's look; (-3325,-1449), one ridge with a lower wall on its north side; (-3577,16), whose parts could not be told apart cleanly. Of 6 more houses the low part
is a terrace or the difference is under 1.4 m when counted from the ground at each part.
