# Sahlgrenska Life, the building site (T60)

Between Per Dubbsgatan and Sahlgrenska's central block, about x -550 to -430, z 2612 to 2740. Model: `src/features/landmarks/sahlgrenska-life.js`.

**Known**
- The city's plan (planbeskrivning, "Vård och forskning vid Per Dubbsgatan", figure 19) marks what goes: Öron-, näsa-, halshuset (the bent brick
  house by the street), Per Dubbshuset with its annexe under green copper, and the ambulance hall. Vanföreanstalten across the street stays; its
  annexes go in stage 2, so they still stand.
- In spring 2025 the city's aerial photo shows the east end of the bent house gone, the rest standing, with diggers, a yellow crane, blue huts and
  bundles of piles between them. The city's base map, as downloaded in December 2026, has no building left on the plot.
- The hospital's press release of 28 April 2026: building begins now, the old houses have been pulled down, the first house opens in 2033. It holds
  the emergency ward, theatres, intensive care, laboratories and a helicopter pad.
- The hospital's old roads on the plot (Bruna stråket's northern end, a way without a name and the bend between them) are taken off the map: `pipeline/seen_streets.py` (T45). Gröna stråket stays west of the plot and ends at it: no free photo shows whether it still leads anywhere. The pit was drawn to keep off them.

**Guessed**, for want of a free photo later than spring 2025: the pit's exact edge (it follows those roads), how much of the floor is cast, two
lift cores, two tower cranes, the piling rig, the sheet piles, the line of the fence, and where cabins, containers and pipes stand.

**Not done:** the pit has no depth. The height of the ground is not this team's, so the floor is cast at street level. The hill
rises 1.4 m in the north-western corner, so the pit ends before it.

**Ground:** `pipeline/sahlgrenska_life.py` lays crushed stone on the plot, 8,577 m². Beds of flowers from `src/yards/place.js` keep off every building site now.

# The house of three copper wings, -181,2776

One outline on the map, 6.5 m high all over. `pipeline/blocks/sahlgrenska_south.py` cuts it in six; looks in `src/buildings/districts/sahlgrenska-south.js`.

**Read off the city's aerial photos of 2021, 2023 and 2025:** two long wings and a broader, higher house by the street under low copper gables; between them a
flat grey roof with a dark, nearly flat upper floor; an entrance with a round end under brown sheet. The photo of 2021 shows red brick under the upper floor.

**Guessed:** the height of the house by the street, 9.5 m (from its shadow), and of the low roof, 3.4 m; brick on the walls the photos don't show; doors and windows.
**Not done:** the pale flat strip along the street front, and the grey raised box on the northern wing.
