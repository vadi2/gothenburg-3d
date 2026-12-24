# Courtyards of the inner city

How the ground between the houses of Haga, Linnéstaden, Vasastaden, Majorna and Masthugget is made (T42, `pipeline/inner_yards.py`, `src/yards/courts.js`, `src/yards/court-plants.js`).

**From data**
- What is a yard: ground from which at least three quarters of all directions end at a house wall before a street (outlines of the houses and the
  streets of the map). Yards the map knows (gardens, playgrounds, squares) stay as mapped.
- Lawn, gravel or paved: the city's aerial photo of 2025, taken before the leaves came out. Green is lawn. Grey in the sun stays paved. The rest is gravel.

**Assumed**
- About a tenth of the yards' ground is too dark in the photo to tell: gravel there, unless it lies on a hillside, which keeps its grass and rock.
- Setts or gravel: the photo cannot tell. About a third of the level pieces have setts.
- Everything that stands or grows there (sheds for bins, bicycle stands, frames for beating carpets, benches, tables, lilacs, strips of shrubs along
  the walls) is a typical yard, not that very yard.

**Left out**
- Heden and the blocks inside the moat (yards of offices, mostly paved), Chalmers and Guldheden (T35).

**Still missing:** plank fences between plots, cellar stairs, the strips along canals and river.
