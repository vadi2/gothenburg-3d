# The ground between the houses beyond the old edge of the map

Where it comes from, since 28 December (T63). `public/data/outskirts.bin` holds a map of the ground in squares of 8 m, with eight kinds: `KINDS` in `pipeline/build_outskirts.py`, their colours in `GROUND` in
`src/features/outskirts.js`. What is laid by hand or from the survey (`src/yards/far/`, `far-paving.json`) lies on top.

| Kind | What it is | Who writes it |
|---|---|---|
| grass, meadow, rock, water | as the map says | `build_outskirts.py` |
| wood | the map's, and what is wood from space and on the photo | `build_outskirts.py`, `outer_woods.py` |
| grass on a plot of works in the north, x -2000 to 1000 | as the photo of 2025 shows it, finer than from space | `outer_lawns.py` (T65) |
| paved | asphalt, plain: works, shops, rail yards, building sites, wherever it is not green | `far_yard_ground.py` |
| lawn | a garden on a slope, where `terrain.js` alone would draw rock | `far_yard_ground.py` |
| yard | gravel with weeds and fields of old slabs: only quarries, tips and cleared land, 21 ha | `build_outskirts.py` |

**What was wrong.** OpenStreetMap draws "industrial" round a whole plot, lawns, trees and car parks and all. All 1216 ha of it were "yard": pale rubble with squares of cracked slabs between houses.
And every slope steeper than 11 degrees was bare rock, in gardens too: `soil.json`, which keeps the earth on slopes, ends with the city.

**How green ground is told from paved.** By Sentinel-2, three clear days of summer 2026, the greenest of the three: `(near infrared - red) / (near infrared + red)`. Roofs and asphalt have 0 to 0.2, lawns 0.6 to 0.9,
and little lies between, so 0.4 divides them well. It also covers Mölndal and Partille, where the city has no photo in any year. The squares are 10 m wide: a strip of lawn narrower than that is lost.
Checked against the photo of 2025 at some 90 places. Asphalt and gravel look the same from space and nearly so in the photo: of 36 squares that are not green, one was gravel. Rail yards count as paved, because their
ballast is as dark.

**What is left.** It is one plain colour: bays, kerbs and goods need a file of their own in `src/yards/far/`. South of about z 5540 and in other far places small streets are only pixels.
