# Sky and light

## Summer and early autumn evening
Seen [haga-street, haga-above, tredje-lang, magasin-air]:
- The sky near the horizon is **almost white**, warm, much brighter than any wall. Blue only high up. Clouds are broken, grey-brown
  underneath and lit at the edges. The game has photographed skies since #391: at -395,989,
  19:15, broken clouds and a near-white horizon, a good match.
- With the sun behind the houses the street lies in soft shade **without hard shadows**; colour comes from the bright sky. Contrast
  within the street is low, and nothing is black.
  In the game since T18's round 43 a shaded wall also gets darker and warmer towards the ground, as the houses across the street hide the sky (`sky-open.js`).
- Setts shine along the view towards the light: the polished tops mirror the sky.
- **Lamps, windows and bulb strings are already lit** while the sky is bright, clearly orange against the grey street.
- Upper windows mirror the sky; lower ones show the room.

## Summer day
Seen [canal, jarntorget-trams]: deep blue overhead, paler down, real heaped clouds with flat grey bases and sharp white tops. Shadows
have clear edges but are filled with blue and with light from sunlit walls. On a day of broken cloud the clouds' own
shadows cross the streets with soft edges [browser-finds A2]; in the game since T18's round 31 (`sky-cloud-shade.js`), fading out as the sun gets low.

## Cloudy
Seen [avenyn-air]: no shadows, wet-looking dark asphalt, and painted roofs look *more* colourful than in sun.

## Night
Seen [night-ljus, canal-night, bf A4, H4, M3, J5]. Game compared at 22:30 in Standard (six places) and Cinematic (four), and at 20:48 on Kyrkogatan (Standard).
- **The sky is lit by the city.** Clouds are brown to violet-brown (`#482a19`), a clear or rainy sky brown-black (`#1a1108`, `#1c1915`). None of the
  night photos shows a sky full of stars. Game, both levels: navy blue; since #391 the stars are fewer and
  smaller (22:30, -395,989 and -190,108), but the sky has the wrong colour. This is the first thing that gives a night picture away.
- Dusk is a different matter: deep saturated blue (`#01234c` to `#2246c6`) for the half hour in which most publicity photos are taken.
  In the game since T18's round 44: blue sky away from the sunset, and unlit walls darker than it (21:12 to 21:48; `tests/blue-hour.mjs`).
- **Light comes from low down and in pools**: shop windows light the nearest 2–3 m of paving [bf M3], small lamps by the doors light the wall around
  them, and walls get darker upwards. Upstairs about one window in five is lit [bf H4].
- Colours under lamps: setts `#6b4b38`, pale wall `#be9c7f` (Kyrkogatan); asphalt `#7e6652` under the lamp and `#3b3127` in the tram lanes (Avenyn, bf A4).
- **Rails are the brightest lines on the ground**, long thin highlights towards the camera; dry asphalt still has a broad soft sheen [bf A4].
- Wet setts are thousands of single glints, not a mirror; coloured signs stretch 5–10 m towards the viewer and break at each joint [bf H4].
- Trees near a lamp are lit from below or inside, trunks nearly black [bf J5].

**Lit on purpose** (each seen in a photo; in the game when a line says so):
| What | How |
|---|---|
| Konstmuseet, Götaplatsen | Seven high arches glow orange from inside (`#a54a0f` to `#cc7213`), a lit line under the cornice, the wall between dark; low granite walls in front washed with light. In the game since #395: arches lit yellow, wall too |
| Götaplatsen | Thin lines of light along the flights of stairs and under the coping of the low granite walls. In the game since T18's round 34 |
| Poseidon | Green light on the bronze. In the game |
| Älvsborgsbron | Main cables as bright white lines, towers and road lit. Compared at -4350,2000: dark |
| Järntorget's fountain | White light in the bowl; the brick corner house behind it washed pink |
| Centralstationen | Roofs of sheet with a diamond pattern washed blue (`#0b438b` to `#0e5fa6`), brighter by the lamps; warm light under the eaves, running down the brown-yellow brick; the name in blue tubes standing free on the canopy (a sharper night photo from goteborg.com shows no board behind them); the clock's dial lit yellow. In the game since T23's round 95, with the house itself. No photo of its back at night was found: in the game it is nearly dark there, a guess |
| Feskekörka | Orange light under each gable, mirrored in still water. The light is in the game since T18's round 28 |
| Gothia Towers and the wheel | The lift shaft in the middle of each front outlined in thin green tubes, a broad green strip on either side; blue-white wheel. In the game since T18's round 29. The photo also shows **flat** roofs with a lower, set-back cap; the game's are flat since #1287 |
| Kungsgatan | One corner house of several: a small lamp at the foot of each pier, on the moulding above the shops, throws a fan of warm light up; a light line under the eaves; the houses beside it are dark. In the game since T18's round 32 (`sky-facades.js`), on some of the old houses: which one the photo shows is not known |

**Far away**: by day a tower is a little darker than the sky behind it, for kilometres. In the game since T18's round 33
(`src/core/tall-fog.js`): what is taller than 48 m keeps about a third of its colour in the haze, more the higher up, and its foot goes under with the
houses round it. Since round 36 that haze is darker and bluer than the sky, as on the hills. In rain only the tallest show, and from above 250 m none, or they float in the grey. The hills are in the game since round 35: the haze
itself gets a little darker and bluer with height above the sea, on ground, houses and trees alike, and `src/features/sky-ridges.js` draws the high
ground beyond the reach of the fog as one coarse mesh in just that colour. In rain they are lost, as in life.
From high up (round 37) the haze over land is darker and bluer than the horizon, on the dome below the horizon too, and above some 80 m it lets a little
of the ground through: the mesh carries a small map of the city, so river, parks and roofs run on to the edge of the map.
On a dry day the haze begins at 600 m on the ground and 2 m further out for every metre up (round 39): from 317 m up it begins at 1.2 km and is complete at 2.4. That is Standard; Cinematic sees 600 m further
(`CLEAR` in `tall-fog.js`). In Standard that would cost 16 to 44% more triangles and 35 to 75% more draw calls, and by Ramberget three times the triangles (round 40). Rain is as thick in both.
Measure it with the player's own fly camera (`ctx.fly`): a camera moved by a test after the frame's updates keeps the haze of street level.
Whatever multiplies or adds to the picture in a shader of its own must fade with the fog as well: the shade on the floors of gateways stood as black specks in the haze.

## Winter
Seen [haga-snow, haga-winter]. The game has no winter; these are for whoever builds one.
- Trampled snow is **grey-pink, not white** (`#c7c3c1`): smooth and packed in the middle, clean banks only along the walls, a thin layer on awnings, sills and signs.
- With snow the night is much brighter: the ground reflects the lamps and clouds turn grey-violet.
- December in Haga: garlands with lit hearts across the street, small spruces in pots at nearly every shop door, stars and candle arches in the windows.
- By about 16:40 in December [bf H4] it is full night while the shops are open and the street is busy.

Cinematic at 19:15 in Haga gets the glare and the warm haze towards the sun right, better than Standard. What it lacks is the lit windows and
the clouds.
