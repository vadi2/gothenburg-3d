# Stora Änggården and the park's work yard on Vedbacken

Sources: the city's base map (Baskarta, CC0: outlines, eaves, roof edges, with their height above the sea), its ground model and its aerial photo of 2025, and the city museum's survey "Kulturhistoriskt värdefull bebyggelse",
volume 1, pages 238 and 254 (read and looked at, nothing copied). Positions are x, z in the game.

## The manor of 1813, -801,2749

In the game: `src/features/landmarks/stora-anggarden.js`; y = 0 there is 27.5 m above the sea. Before, it was a red cottage.

- **Measured:** the outline, 26 by 13 m; the eaves 3.8 m up; the half-round canopy and the low roof in the east.
- **Read off a photo of the north front:** a gabled middle of two floors, a broken roof, how many windows and where. Heights are scaled from the length of the house.
- **Seen from above, 2025:** red tiles, five dormers in the south, the chimneys, gravel in front with one round bed and six others (`GRAVEL` in `pipeline/asphalt_yards.py`).
- **Guessed:** the colours (yellow boards, green door), both ends and the windows in the south.

## The work yard, -1845,2645

Asphalt from the aerial photo (`YARDS` in `pipeline/asphalt_yards.py`); before, it was lawn. Looks in `src/buildings/districts/anggarden-new.js`.

| House | Seen from above, 2025 |
|---|---|
| Long shed, -1842,2674 | Blue-grey sheet, one long field of solar panels on the western slope; carts and pallets stand along that side, so its gates are there. Its roof is level, 33.2 m above the sea, over ground that falls 2.3 m (base map): in the game five lengths, each as high as the ground asks (`pipeline/blocks/vedbacken_shed.py`) |
| -1869,2630 | Slate-grey sheet |
| -1874,2642 | Brown tiles, solar panels on the northern slope. Its small gable in the south is not in the game |
| Three wings round a yard, -1843,2618 | Old tiles, brown with moss. The survey knows a house of about 1880 here, and a former glasshouse with a gable of wood, partly replaced in 1990 |

**Guessed:** every wall and its colour, and the kind of the gates: no photo shows them.
