// Balconies where the city's aerial photos show them, for slabs that share a look but not the places of their balconies.

/**
 * Gives every listed house a look of its own, made from the one it has: adds those to the table `looks` and names them in `houses`, both changed in place.
 * `rows`: [x, z, [east, north], at, more], x and z as in `houses`; `at`: the parts of the wall that faces this way where a stack hangs, seen from outside from left to right, or none at all for a house
 * without balconies, whose entrances still go to the other side; `more`: other options of `balcony` in suburbs.js.
 */
export function seenBalconies(looks, houses, rows) {
  const names = new Map();
  for (const [x, z, to, at, more] of rows) {
    const house = houses.find((h) => h[0] === x && h[1] === z);
    if (!house) throw new Error(`no house in the list at ${x}, ${z}`);
    const { balcony, ...look } = looks[house[2]], key = JSON.stringify([house[2], to, at, more]);
    if (!names.has(key)) {
      const name = `${house[2]}Seen${names.size}`;
      names.set(key, name);
      looks[name] = { ...look, balcony: { cols: balcony.cols, min: 9, to, every: 1, ...(at ? { at, from: 0 } : { from: 99 }), ...more } }; // 99: beyond every bay, so none
    }
    house[2] = names.get(key);
  }
}
