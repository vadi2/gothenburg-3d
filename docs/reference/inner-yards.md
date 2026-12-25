# Courtyards of the inner city

How the ground between the houses of Haga, Linnéstaden, Vasastaden, Majorna, Masthugget, Stampen and Lunden, and in the closed blocks of Hisingen, Olskroken, Redbergslid and Gamlestaden, is made (T42; the latter T28, `pipeline/inner_yards.py`, `src/yards/courts.js`, `src/yards/court-plants.js`).

**From data**
- What is a yard: ground from which at least three quarters of all directions end at a house wall before a street (outlines of the houses and the
  streets of the map). Yards the map knows (gardens, playgrounds, squares) stay as mapped.
- Lawn, gravel or paved: the city's aerial photo of 2025, taken before the leaves came out. Green is lawn. Grey in the sun stays paved. The rest is gravel, but where the game already draws grass that grass stays unless the photo clearly shows gravel.

- Outside the yards the game knows paved ground only every 32 m. Where the photo shows grass on ground that would be drawn as paving, a strip of grass
  lies there (about 430 strips, 6.3 ha: the oval yard on Kungshöjd, the verge by the opera, lawns at Lindholmen). Where it shows wide grey ground that would be
  drawn as grass, asphalt does (49 pieces, 9.4 ha: the field and the car parks on Heden, Ullevi's forecourt, the oval by Burgården, the bus yard at
  Drottningtorget, the ground round Karlatornet). Not in Team B's districts. The strips add no trees of their own: those stand
  where the photo shows crowns. The hedges, shrubs and sheds the game invents round houses everywhere may stand on them (60 rows of plants do).

- Walls, fences and hedges stand where the city has surveyed them (`INNER` in `pipeline/plot_edges.py`; Baskarta), walls as high as the scanned ground says.
  The survey does not tell what a fence is made of or how high it is: that is invented, one kind for each garden. Hedges and shrubs the game
  invents along paths and bays still stand beside them where there is room.
  Left out: lines more than 25 m from a home, and what the game already draws from another source (bridges, highways, quays, cemeteries, preschools, pitches).
  Where the survey shows a yard closed all round, it can't be entered by bike: a dozen small ones, the largest 460 m² at (-943, 1533).

- Building sites and cleared land (`pipeline/building_sites.py`): the map knows where they are, and the game laid them with slabs. 76 areas, 64 ha, in the whole city
  but Team B's districts, have what the photo shows: grey crushed stone (31 ha: Packhusplatsen, Skeppsbron, Frihamnen), reddish stone (27 ha: Gullbergsvass) or grass (6 ha). Steep ground keeps its rock and turf.
  Scrub looks straw-coloured in the photo, before the leaves came out, and is grass here. The containers, huts and heaps on them are invented, as before.

- Hisingen, Olskroken, Redbergslid and Gamlestaden (`NORTH`): 86 yards, 9.4 ha, whose rim is walls of blocks of flats or offices for at least three quarters
  (`ROUND`, `BLOCKS`), with no gap wider than 30 m (`OPENING`). Between open rows of flats, villas, schools, halls and works nothing is laid: there the photo's
  lawns end in ragged edges beside lawns the game already has. The dark ends of the yards are paved or gravel: brightened, the photo is
  blue-grey there, while lawn in the same shade is still green.

- Masthuggskajen from the terminal in Majorna to Stenabron: asphalt from the edge of the quay to Emigrantvägen, as in the photo (`QUAY`, one outline drawn by hand, 4 ha or so).
  Its surveyed fences are of steel (`TERMINAL` in `pipeline/plot_edges.py`), which is a guess from their thin line in the photo.

**Assumed**
- Asphalt that is left on a building site looks like grey stone in the photo and is drawn as that. A patch of one stone under 2000 m² takes the colour of the stone round it.
- Grey gravel and asphalt look the same in the photo. The field on Heden may be gravel in part.
- About a tenth of the yards' ground is too dark in the photo to tell: gravel there, unless the game already draws grass, which stays, or it lies on a hillside, which keeps its grass and rock.
- In Team B's districts the yards laid before the split stay exactly as they were; nothing new is laid.
- At Linnéplatsen the ground round the kiosk and in front of the houses of 1985 is paving in the photos [linne-tram-report]; setts like those of the square, and the line where it ends at the streets, are a guess.
- Setts or gravel: the photo cannot tell. About a third of the level pieces have setts.
- Everything that stands or grows there (sheds for bins, bicycle stands, frames for beating carpets, benches, tables, lilacs, strips of shrubs along
  the walls) is a typical yard, not that very yard.

**Left out**
- Heden, Ullevi and the blocks inside the moat (yards of offices, mostly paved), Chalmers and Guldheden (T35).

**Still missing:** cellar stairs; what stands on the hard ground (kiosks, posts, markings).
