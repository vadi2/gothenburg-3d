# Villas on western Hisingen: the colour of their walls (x west of -2600, north of the river)

Source: the city's aerial photos of 2015, 2017, 2019, 2021, 2023 and 2025 (open data, CC0). A house leans away from the middle of the photo it was cut
from, so one or two of its walls show, and each year other ones. Each villa was looked at in the two years in which a wall shows best.

**Read by eye, one word a house** (`pipeline/wall_colours.json`): 639 houses (534 of 1429 villas, then 105 more, 91 of these without a type in the map): 537 white, 72 cream, 18 red, 8 yellow, 2 blue, 1 brown, 1 peach.
Look there first when a villa has the wrong colour; a line in that file and `pipeline/wall_colours.py` set it right.

A house with a look of its own (`src/buildings/districts/`) keeps the walls of that look; the detached Kubhusen ask for the word themselves.

What it does not tell:
- **Light walls are easier to read than dark ones.** A white gable in the sun stands out as a bright strip, a dark red one looks like shadow. The share of white
  is that of the houses that could be read, not of the district.
- Houses that could not be read keep the colour they get by chance, as before.
- **White against cream** depends on the light of that day; take them as one group.
- Whether a wall is plaster, boards or brick can not be seen from the air. The game still decides that by itself.
- Mostly the south wall was read. A house with gables of another colour than its long walls has the gable's.
