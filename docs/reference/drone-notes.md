# Drone footage: what it could give us

**No drone video has been watched.** The videos in question are on YouTube, which on 23 December 2026 asked this machine to sign in to prove it is not a robot. I stopped there.
So nothing below comes from anyone's footage. What stands and what is being built, from other sources: [building-sites-2026.md](building-sites-2026.md), [towers.md](towers.md), the cranes in T08's #560.
Nothing from drone videos goes into the game before the owner says that permission has been given.

## Can we turn drone pictures into roofs and houses here? Tested
**Yes for roof colours, roof shapes, heights and courtyards. No for anything a rider sees close up.**

The test used no real footage: 84 pictures of **our own game city**, Inom Vallgraven round -240,330, taken like a drone would. 44 looking nearly straight down from 115 m, 20 m apart in lanes
50 m apart, and 40 in a circle of 175 m radius, looking down at 32°. The program was not told where the pictures were taken. The game knows the truth, so every error can be measured.
A second run used the same pictures made worse, like compressed web video: 1120 pixels wide, a little motion blur, noise, uneven exposure, hard compression.

| | Clean pictures | Like web video |
|---|---|---|
| Pictures the program could place | 84 of 84 | 84 of 84 |
| Error in where the camera was, middle and worst | 0.02 m, 0.07 m | 0.09 m, 0.23 m |
| Height map, half a metre per cell: share filled | 91% | 85% |
| Open ground: middle error; share within 0.5 m | 0.14 m; 90% | 0.3 m; 48% |
| Roofs above the wall height in our data, middle | 2.2 m | 2.0 m |
| Time, four processor cores, no graphics card | 13 min to place the pictures, under 2 min for heights | about the same |

- **Seen in the result**: every courtyard, single trees, chimneys and skylights, the ridge and slope of each roof, one roof colour from the next. Tram tracks and crossings are readable from above.
- **Even the web-video version gives house heights and roof colours.** What it loses: smooth pale and dark roofs get holes and spikes, small roof objects sink into the noise, the street loses its tracks and lines.
- **Wrong or missing**: narrow yards and the foot of walls (black holes), edges of roofs frayed by about half a metre, moving cars smeared. Walls hardly appear in pictures from straight above.
- **Heights**: roofs came out 1 to 3 m above the height in our data (middle 2.2 m). That is the pitched roof on top of the wall height, not an error (assumed, not checked house by house).
- **Real flights will be worse than both columns**: moving people, trees in wind, glass and water that mirror, lens faults, changing light. Glass towers and the river are likely to fail (assumed).

**At our sizes**
| Use | Needs | From a drone at 60 to 120 m |
|---|---|---|
| Replace guessed heights and flat roofs | 0.5 m | Yes. The best use: 19,581 of 23,660 heights are guessed |
| Roof colour and kind, plant, skylights | 10 to 20 cm | Yes |
| Paving pattern of squares seen from the air | 5 cm | Yes, from below 100 m with original files |
| Ground or wall under the rider's nose | 0.2 to 0.5 cm | **No**: 2 to 5 cm per pixel. Keep the photographed materials |
| Finished 3D houses straight from the program | clean edges | **No**: lumpy, heavy, shadows baked in. Use the result to measure, then build with our own parts |

Size of one pixel on the ground with an ordinary drone camera (24 mm): at 60 m 2.3 cm in 4K video and 1.7 cm in a 20-megapixel still, at 100 m 3.9 and 2.8 cm. HD video from YouTube: 4.7 to 7.8 cm, blurred by its compression.

**What this machine lacks**: a graphics card, which the usual program for dense 3D models needs. The simple method used here was enough for a height map. One square kilometre
is some 1,000 pictures; comparing each with all others would take about a day, comparing only neighbours by their stored position a few hours (estimated from this test).

## Shopping list, if permission comes
**Files**
1. **Original files from the camera**, not YouTube's: video in 4K or better with its flight log (position, height, camera angle), or best of all **stills**, 20 megapixels, with the position stored in them.
2. Video: a still every 15 to 20 m of flight is enough. Fixed exposure and focus, no colour filter or grading, shutter 1/500 s or shorter, no fast turns.
3. **Even cloud**, near midday, dry ground. Sunshine paints shadows on every roof. If there is sun, one pass within half an hour.
4. In writing: which uses are allowed (measuring only, textures in the game, publishing), and the credit line.

**Flights**, for each site: a grid looking straight down at 80 to 100 m, pictures overlapping by 80% along and 65% across, then one circle looking down at 30 to 45°.

| Order | Site | x,z | What we would learn |
|---|---|---|---|
| 1 | Masthuggskajen and Järntorget | -880,560 | State of the two towers on the water, the new deck, Draken's place and foot |
| 2 | Centralen, Hisingsbron | 380,-450 | New station's roof and arches, Park Central, what stands south of them |
| 3 | Götaverken and Lindholmen | -1000,0 | Cranes and piers, sheds' roofs, Lindholmshamnen |
| 4 | Inom Vallgraven and Haga | -240,330; -600,950 | Real roofs and courtyards, which the game mostly guesses |
| 5 | Gårda along the motorway | 1600,250 | Three towers, their low houses, Mölndalsån |
| 6 | Frihamnen, Kvillepiren, Backaplan | -780,-860; -800,-1600 | Stacked homes, the park, what is left of the shopping area |
| 7 | Karlastaden | -1600,-280 | Ground and fences round the finished tower |
| 8 | Korsvägen and Haga station sites | 1210,1195; -420,850 | Seen in other photos of 2026 since: [station sites](station-sites.md) |

Flying over a city needs permits, which is the pilot's matter. Existing pictures are fine for everything except 1, 2 and 8, which change by the month.
Faces, number plates and private gardens are left out of anything we keep.
