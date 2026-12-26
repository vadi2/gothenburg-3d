# Nya Varvet

The naval station by the harbour mouth, a shipyard from 1699, and the villas on the hill west and south of it: 178 houses, garages and sheds in place of the plain boxes of `outskirts.js` at x -5005 to -4500, z 2500 to 2950,
and x -4766 to -4500 down to z 3130 (`pipeline/nya-varvet.json`, `src/buildings/districts/nya-varvet.js`, T69, 25 December).

- **Measured in the city's base map and height model:** outlines, eaves, and floors where the ground slopes. Sheds that get less than 1.9 m from the height model are 2.3 m, a guess, and so is the height of the hall under white cloth at (-4731,2508), which the survey does not have.
- **Seen in the city's photo of 2025,** roof by roof: ridges, hips, dormers, the colour of each roof, solar panels on two villas.
- **Written in the city museum's book** on buildings worth keeping (*Kulturhistoriskt värdefull bebyggelse i Göteborg*, part I, pages 322 to 329,
  https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_1_del_2.pdf): which old house is of wood, stone or brick, its storeys, the shape of its roof, its year. So Nobis has its pilasters, the middle one of the three
  wooden barracks pilasters and a broad gable to the north, the marketenteri, the villas of 1916 and Virginska huset their own roofs, and the prison yellow brick.
- **Seen in photos on Wikimedia Commons,** looked at only: Långa längan in yellow plaster under a black roof; Nobis in yellow boards with white pilasters, a green door and three chimneys of brick; the red wooden house
  at (-4540,2625) with white dormers; the prison pale yellow under red tiles; the hall by the harbour with white panels, and dark roofs on its low parts.
- **A guess:** the colour of every other wall. The old wooden houses with a look of their own are yellow, red or cream, the plaster houses pale; every house in the list of villas is white or cream, also the old ones
  (hus 59, 68, 69 and 71, the two villas of 1916); also where most doors and windows are.
- **Hus 59**, (-4734,2829), has a roof that is longer on one side than the other, says the book; in the game both sides are alike.
- **Not there yet:** Långa längan goes on east of x -4500, with its middle part and clock tower, as do the houses by the square there; and what stands by the quays north of z 2500. They are still boxes. The graves and
  paths of the cemetery, and drives.
- **The ground:** walls, fences and hedges are the city's survey (`pipeline/plot_edges.py`), also the wall round the cemetery. Eleven car parks and yards are traced off the photo of 2025 (`pipeline/asphalt_yards.py`). So is the outline of the
  cemetery, which stands only in `public/data/landuse.json`: put it back if that is ever built anew. How high the hedges are is a guess.
- **Two boxes had no house in the photo:** a lawn at (-4588,3001), a yard with containers at (-4682,2776).
