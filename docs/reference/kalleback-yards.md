# Kallebäck: what stands between the slabs (T54)

Source: the City of Gothenburg's aerial photo of 2025 (CC0) and its survey of walls, fences and hedges (Baskarta SHP, CC0). The houses are in Team A's `kalleback.md`.

- **Garage decks** at (2502, 2547) and (2519, 2594), 28 by 25 m each (`src/features/kalleback-decks.js`): raised at the west end, where the ground falls to the car parks; pale slabs in a grid on a dark
  ground; on the east side a square roof of green sheet, 4.6 m wide. *Seen.* Both lie in the shade of the slabs on every photo: what grows there is a **guess**, and so are the posts and all heights.
- **Parking deck** at (2614, 2512): a pale wall all round, two ways in from the east. *Seen.* It stands a storey above the ground in the south; in the game cars stand on the ground itself, so only the wall is built.
- **Court** at (2564, 2707): slabs in two colours like a chessboard, a lawn of 12 by 14 m and a shelter. **Not done:** the game has a car park there, from an aisle in the map's roads (`roads.json`, Team A's).
- **Gardens and lawns** instead of paving: `AREAS` in `pipeline/garden_ground.py`. **Walls, fences and hedges**: `DISTRICTS` in `pipeline/plot_edges.py`.
