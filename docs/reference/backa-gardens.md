# The gardens of Backa's villas (x 0 to 470, z -3790 to -3450; x 0 to 800, z -5152 to -4600)
Seen from above only, on the city's aerial photos of 2017 to 2025 (CC0). T72.

- **Patios:** one at most houses, on the sunny side, 10 to 40 m2 of pale slabs or boards; wider ones run round a corner of the house.
- **Drives:** short, from the street to the garage or beside the house, asphalt or slabs about equally often. Most houses at a slope have none, the car stands along the street.
- **The terraces at (45 to 120, -4925):** one strip of slabs from the street to the doors, along the whole row.
- **Hedges:** between plots and along the street, straight, cut; the city's survey has 386 pieces here.
- Rock comes through the lawns behind the houses in the north-west (30 to 50, -5070), bare or with moss.

**In the game:** hedges from the survey (`pipeline/far_hedges.py`), drives and patios off the photos (`pipeline/far_paving.py`), both by the boxes in `pipeline/far/backa-gardens.json` and `backa-north-gardens.json`. The houses are those of `far_houses.py`, and south of z -3557 of `beyond_edge.py`.
**A guess:** asphalt or slabs, from the tone and the size. Boards are slabs too. Each piece has its own tone, off the photo beside the others of the place ("slabs": "photo").
**Not in the game:** walls and steps, sheds the survey lacks, pools, what stands on the patios.
**The streets they stop at** are those of T45's branch `claude/t45-backa-selma` (its `outskirts.bin` of 26 December), which was not on `main` then: north of z -4600 `main` had hardly a street. Once it is, run `far_hedges.py` and `far_paving.py` for both places again and look what changed. On a tree without those streets `far_paving.py` takes them for yards: don't.
