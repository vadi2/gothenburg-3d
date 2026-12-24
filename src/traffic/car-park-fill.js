// How full each car park is, as counted on the aerial photo of the city: public/data/car-park-fill.json, from pipeline/car_park_fill.py.
/** What a row of bays is found by: the first and the last point of its aisle, or of the row itself in bays.json. Decimetres, as in the data. */
export const fillKey = (p, end = p.length - 2) => [p[0], p[1], p[end], p[end + 1]].join();

/** Resolves to of(key): the share of the bays with a car, 0 to 1, or undefined where nothing was counted. */
export async function carParkFill() {
  const answer = await fetch(`${import.meta.env.BASE_URL}data/car-park-fill.json`);
  if (!answer.ok) throw new Error(`car-park-fill.json: ${answer.status}`);
  const shares = new Map((await answer.json()).rows.map((r) => [fillKey(r, 2), r[4] / 100]));
  return (key) => shares.get(key);
}
