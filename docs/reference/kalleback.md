# Kallebäck

Used in `src/buildings/districts/kalleback.js` (79 houses). Sources: the city's aerial photo of 2025 (opengeodata.goteborg.se, CC0), which leans enough to show a strip
of wall beside most roofs and whole fronts of the towers; the city museum's books (*Kulturhistoriskt värdefull bebyggelse*, part 2, and *Moderna Göteborg*); a Chalmers
thesis of 2022 on Kallebäcks Terrasser with the authors' own photos (odr.chalmers.se, T. Gustafsson and O. Svärd). None of the pictures is in the repository.

| What | Where (x, z) | Seen or read | In the game |
|---|---|---|---|
| Three free-standing landshövdingehus of 1932 | 2359–2420, 2540 | Museum: "three, in the northwest"; three equal houses with orange tiles | Boards, light yellow; the colour is a guess |
| Long low houses, three floors | 2355–2460, 2268–2480 | White or cream strip of wall, pink-red tiles, chimneys | Light render, colours of the roofs from the photo |
| The same with dormers | 2522–2619, 2340–2450 | Dormers of pink sheet on both sides, white balconies to the west | Light render with dormers |
| Slabs, 8 floors | 2503–2557, 2522–2661 | Photo of 2021: cream walls to the south and west, glazed pale grey balconies 3 to 9 m wide on the parts that stand out to the south, mid-grey sheet roof; only the lift houses are of brown brick | The same. Walls to the north and east not seen: a guess |
| Slabs, 8 floors, rebuilt | 2602–2639, 2780–2875 | Pale green roofs; balconies pink-red on the northernmost, white on the southernmost | The same; yellow-brown brick is a guess |
| Towers, pairs | 2592–2599, 2696–2729 | Deep red walls, white balconies, grey sheet roof | Red brick |
| | 2570–2696, 2511–2556 | Cream walls; green copper edges on the two eastern ones | Cream brick, copper edge |
| | 2688–2745, 2630–2711 | Upright fields of orange-red and grey-white panels; the two eastern ones light grey | The same |
| Ostkupan, students | 2544, 2716 | 14 floors; light grey-white strip of wall | Off-white |
| Five slabs, three floors | 2771–2919, 2771–2808 | Low ridges of dark sheet, two halves each (molndal-works.md) | Cream; the walls themselves are hardly seen: a guess |
| Smörgatan's slabs | 2827–2979, 2930–3126 | Red brick on every gable; roofs grey, green, blue-grey and brown; red balconies on the one with the green roof | The same |
| Smörgatan's towers, 13 to 16 floors | 2777–2793, 3196–3276 | White, dark green, charcoal, all with gold-coloured balconies, concrete at street level | The same, with balconies of one size; the real ones differ from side to side |
| Kallebäcks Terrasser, from 2019 | 2600–2806, 2912–3131 | Render, brick, painted concrete, tiles; ground floor in another material; roofs of dark sheet; fronts that change colour along the wall: rose, sage green, ochre, terracotta, charcoal | `hues`: the colour changes about every 17 m. Which colour stands where is only roughly right |
| School, nursery school | 2658, 3079; 2757, 3156 | "Cedar shingles"; the school's east part is a low deck with a playground on it (photo) | Brown, flat roof; the deck without the swings and sand |
| Office along the motorway, 2022 (`districts/kalleback-office.js`) | 2519, 3062 | Beige-grey fronts, slabs like Bohuslän granite in black, green and red. Four parts that step up the slope, eaves at 32.1, 34.8, 38.5 and 42.7 m above the sea and set back floors at 38.8, 42.6 and 46 m (survey); roofs grey, with rows of solar panels (photo) | The same levels to about half a metre; the northernmost set back floor (36.1 m) is a guess after the others; one beige-grey, darker on top |

Roofs of Kallebäcks Terrasser and of the office are nearly black in the photo of 2025; since the third round they are dark grey here too. The office's four parts and set back floors lie where the photo has them, once its lean (10 m to the north for a roof 23 m up) is taken off.

**What stands on the roofs** (`districts/kalleback-tops.js`), towers and slabs from Smörgatan to Terrasser: *seen* on the photo of 2025: which roof has a set back storey, lift houses, a raised strip or a rim, and where on the roof.
*Measured*: the height of the walls (survey; it gives one height a house, 2.1 m lower than the game's base throughout, so the walls here agree with it). *Guess*: how high each thing on a roof stands (from its shadow, to about a metre), its walls and windows, and the
place of the lift house on the northern cream tower, half hidden by the lean of the photo. The four pale slabs have three lift houses each. The raised parts have the tone of the roof below them; the grey tops over the white roof of the brown-ribbed tower are not told apart.
The three slabs under green sheet (2602, 2780; 2620, 2827; 2639, 2875) have two broad lift houses and a narrow one between them in the same sheet, the northernmost also three grey boxes on its north side (T55): place and size *seen*, 2.2 m high a *guess*.

**The long house 2459, 2268** (T55): *seen* white balconies on the south front, four on the middle part and two on each wing, and the paved ways that end between them; that there is a door at the end of each way, and none to the north, is a *guess*.

**The round house** at (3034, 2755): 15 m across (survey) under a low cone of pale grey sheet with a pipe in the middle (photo of 2025). *Guess*: its walls and windows, and how steep the cone is. The pipe is not there.

Not done: what stands on the towers' roof terraces, glazed corners of the panelled towers,
the buildings by the river west of the motorway (the printing works of 1960 among them), Däckshuset (`landmarks/friberger-deck.js`, see below). The site at 2560, 3000 was a building site in 2025.

## Houses in steps (`pipeline/blocks/kalleback_levels.py`, `districts/kalleback-hill.js`)

One height each on the map; the survey has several. Metres above the sea; in the game the parts reach them to about half a metre, each measured from the ground under it:
- **White tower 2604, 2949**: five strips, 55.7, 64.4, 72.8, 64.4 and 55.7. **School 2670, 3080**: 39.9 and 27.7. **Bent house 2712, 2936**: 36.0, its end 41.4.
- **Hall 2455, 2799** along the motorway: 25.4 in the north, about 21.8 along the middle, 15 to 16 along the west side and round the edges.
- **Office of three wings 3125, 3335**: 110.4, 107 and 107 to 108, a hall at 102 to the west, courts at 99 between, an open loading yard at 3122, 3360 (photo); round stairs up to 116 and 111.
- **Office of 2002, 3226, 3589** (year: its owner's reports): 111.2 round the yards, 121.7 and 130 in the north, 130.6 in the south, a hall at 115.6.
- **Measured:** the levels. **Read off the photo:** most lines between the parts, the panels, that the three wings have ridged roofs of sheet. **Guessed:** every wall and window of both offices and the hall, the slope of the wings' roofs.
- **Asphalt that the map does not know** (photo of 2025; `YARDS` in `pipeline/asphalt_yards.py`): the court between the four towers (2725, 2680), in front of the garages (2800, 2705), the car park by the pitch
  (2857, 2665), round the northern point house (2590, 2505), beside the street at (2545, 2450), and between the third slab and the pavilion (2550, 2680).
- **Asphalt round both** (photo of 2025, T55): between the wings of the office of 2002, along its west side and before the hall in the east; the forecourt with the turning circle and the strip of bays before the other. *Guess*: the two doors by that circle.
- The three round stairs (one at 3166.9, 3341.6 since 25 December) stand on the ground, not on the roof. **Not done:** the glass pyramid between the wings.

## Däckshuset, Smörgatan 23 to 27 (3023, 3048), Erik Friberger 1960

`src/features/landmarks/friberger-deck.js`. Read in the city museum's *Moderna Göteborg* (part 3 of volume 3, pages 180 to 182, text and two photos) and off the city's survey.
- **Measured:** outline of the top roof with its bays, 82 by 14 m with the balconies; top of the roof 13.6 m over the ground at the garages, which lies a metre lower than that behind the house; the three stairs, 28 m apart.
- **Seen or written:** three decks on two rows of pillars, eighteen wooden houses, two on each landing; stairs open to the east and a way in under each (the way through to the back is shut in the game: the landing lies close over the rising ground there); an unbroken white parapet with a thin rail; screens of corrugated grey sheet; dark boards and garage doors below; houses in black, yellow, red, white.
- **Guessed:** height of each deck (3.3 m between them, evenly divided), the plan of the houses on the two lower decks, which house has which colour (brown, grey and green are not in the photos), the windows, everything on the east side but the stairs.

The long hall at 2475, 2826, photo of 2025: eight lanterns with a ridge in two lines, two stair houses and a box of red sheet, a raised part in the west. Place and size are seen, heights are guesses.

The two low houses at the wood, 3652, 2328 and 3680, 2329, photo of 2025: smooth roofs of pale blue sheet, no chimney; a paved strip along the south-east side of the first (its surface is a guess).
Doors: nearly every look of the lamella kind in Kallebäck, along Krokslätts Parkgata and beyond the southern edge has `grounded` (`ground-doors.js`), so that none hangs over a hollow. Where the real doors are is not known.
Twenty doors of works and offices south of z 3600 stand where OpenStreetMap has them, and six by hand, a guess: `src/buildings/districts/entrances-south-east.js`. The school at 2535, 4096 keeps the ones the game gives it: its panels under the windows do not follow a stretch of wall that is moved for a door.

The short pieces of wall on the lawn before the office at 2558, 3149 stand in the city's survey, 2 to 6 m long, and stay. The photo of 2025 has deep shadow there: what they hold cannot be seen.
