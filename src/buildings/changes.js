// What the start of the game writes into its lists of houses (heights, looks, the way to the street), as plain data: scripts/bake.mjs keeps it, and the next visitor's browser only copies it.

const text = (house) => Object.fromEntries(Object.entries(house).map(([key, value]) => [key, JSON.stringify(value)]));

/** Remembers how the houses are now. The function it returns says what has changed since: [[number of the house, { key: value }], ...]. */
export function watchChanges(houses) {
  const before = houses.map(text);
  return () => houses.flatMap((house, i) => {
    const now = text(house), keys = Object.keys(now).filter((key) => now[key] !== before[i][key]), gone = Object.keys(before[i]).filter((key) => before[i][key] !== undefined && now[key] === undefined);
    if (gone.length) throw new Error(`changes: a house has lost ${gone}`);
    for (const key of keys) if (ArrayBuffer.isView(house[key])) throw new Error(`changes: ${key} is no plain data`);
    return keys.length ? [[i, Object.fromEntries(keys.map((key) => [key, house[key]]))]] : [];
  });
}

export function applyChanges(houses, changes) { for (const [i, values] of changes) Object.assign(houses[i], values); }
