# Helgered, north-western Hisingen (T52)

x -5500 to -4000, z -5152 to -3750, on both sides of Björlandavägen. 283 homes, 170 garages, 118 sheds, a preschool and a works in place of 279 plain boxes.
Read off the city's aerial photo of 2025 and its survey; no photo from the street was found.

- **Lists:** `pipeline/far/helgered.json` (corrections by eye, 85 rows), `helgered-by-hand-houses.json` (four houses the survey lacks or draws as one with a neighbour), `src/buildings/districts/helgered.js`, `src/yards/far/helgered.js` and `helgered-paving.js`.
- **Every roof was compared** with the photo, in the game from straight above. About one in four was wrong at first: hips, wings and cross gables taken for a plain ridge.
- **Thirteen linked houses** in two rows, x -4560 to -4490, z -4115 to -4043: white gables to the lane, dark roofs, a low garage between each two. The white is seen, the plaster and the doors are a guess.
- **Works** at (-4434, -4247): one flat dark roof, a wall of white towards the forecourt in the south-west.
- **Preschool** at (-4786, -4658): 32 m long under pink sheet, a yard of sand west of it, a hard court, six bays by the lane. The red walls and the sorts of play things are a guess.
- **Walls of the villas** come by chance, as in all villas beyond the old edge; heights are the survey's.
- **Drives and patios** come from five photos (2017 to 2025). Along Björlandavägen the road works of 2025 looked like paving: those pieces are taken out by hand (`"bare"`).
- **Lanes where drives were found in pieces** (Klaralidsvägen, Skogsvägen, Skalbacksvägen, Asplyckevägen and nine more, `"joined"`) are one strip of asphalt from end to end since 27 December, after OpenStreetMap: `helgered-lanes.js`, by `far_small_streets.py`. They are ground, not streets: the map and the cyclists don't know them. Run that script first, then `far_paving.py`: it lets the drives begin at the edge of the lane.
- **Missing:** Lyckhöjdsvägen, Forsbäcksvägen, Hagvägen and Helgeredsvägen are not drawn. The drives there end in the lawn.
- **The works west of it,** Östergärde: `ostergarde.md`.
