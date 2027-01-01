// What the start of the game writes into its lists of houses (heights, looks, the way to the street), as plain data: scripts/bake.mjs keeps it, and the next visitor's browser only copies it.

const text = (house) => Object.fromEntries(Object.entries(house).map(([key, value]) => [key, JSON.stringify(value)]));

/** Remembers how the houses are now. The function it returns says what has changed since: [[number of the house, { key: value }, [keys that say nothing any more]], ...]. */
export function watchChanges(houses) {
  const before = houses.map(text);
  return () => houses.flatMap((house, i) => {
    const now = text(house), keys = Object.keys({ ...before[i], ...now }).filter((key) => now[key] !== before[i][key]), gone = keys.filter((key) => now[key] === undefined);
    for (const key of keys) if (ArrayBuffer.isView(house[key])) throw new Error(`changes: ${key} is no plain data`);
    return keys.length ? [[i, Object.fromEntries(keys.filter((key) => !gone.includes(key)).map((key) => [key, house[key]])), gone]] : [];
  });
}

export function applyChanges(houses, changes) {
  for (const [i, values, gone] of changes) {
    Object.assign(houses[i], values);
    for (const key of gone) houses[i][key] = undefined;
  }
}
