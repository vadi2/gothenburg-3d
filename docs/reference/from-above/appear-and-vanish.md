# What appears and vanishes as one flies

T77, 2 January 2027, `main` f9b67c0bf, Standard, 12:00, looking straight down, in the built game with the houses baked as on the live site. The network was held at 60 ms and 5 MB/s, and the browser drew few frames a second, so the seconds below are long: compare them with each other, not with a real machine.

## Flying: the loading near the rider does not show
Near pieces come from `src/core/near-pieces.js`; until they are there, `src/features/sky-far-city.js` shows plain boxes in the right place and colour.

| Flight | Squares of plain boxes at most | All real houses there |
|---|---|---|
| 450 m high (405 m/s); 1000 m high; slanting view from 700 m | 0 | always; the picture on arrival is the same as after a wait, but for 0.2 to 0.4% of its pixels |
| 900 m high, north | 115 | 3.5 s after stopping |
| 2200 m high (1980 m/s) | 434 | 16 s after stopping |

## After a jump over the whole map
These jumps were made with the test hook, which does not wait. The game itself waits up to 4 s after a click on the map.
- (-5000, -3500) to (4500, 3000): 158 squares of plain boxes, 7.2 s. To (-5300, 5900): 120, 7.9 s. They stand right and have the right colours: hardly a fault.
- **To (-3100, 3650), 500 m high: no houses at all for up to 11.2 s**, 169 pieces, only bare yards and streets, and no plain boxes either. Seen on this one jump. Graves come some moments after the ground too.

## Coming down: what appears at a stroke
The same 50 m of ground from 450, 300, 170, 150, 100 and 60 m. Each limit is a fixed height (`MAX_ABOVE`), so a whole cemetery or district changes in one frame. The most visible first:
- **Cemeteries are empty lawns above 160 m** and have all their graves below. From higher up Västra kyrkogården (-2960, 2703), Lundby nya kyrkogård (-3222, -5) and the large cemetery at (2967, -3286) look like parks. A grey tone on the lawn where the rows are would hide the change.
- Allotments look like a chequerboard of flat brown, pink and beige squares above 160 m, for instance (-4029, 2457), (-3968, -4310), (-2558, 6681); below it beds and sheds stand on them.
- Kerbs, pavements and lane lines come between 300 and 170 m.
- The shadows of trees change from plain round blobs to leafy ones between 150 and 60 m.
- Hedges, fences and garden beds come between 100 and 60 m. At that height little of the city is in the picture, and it is hardly noticed.
