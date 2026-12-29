// Files that features ask for only when their turn comes, some after minutes on a slow machine, and then wait for. The line has long been idle by then: fetch them right behind the
// first layers instead, so that the browser has them. Nobody reads them here: who needs one asks for it as before, and gets it from the browser's own store.
// A file that is missing here only comes later, as before. tests/packed-layers.mjs says which of these no longer exists.
export const AHEAD = {
  data: ['bays.json', 'bedrock.json', 'canopy.bin', 'car-park-fill.json', 'cemetery-hedges.json', 'cemetery-quarters.json', 'cemetery-walls.json', 'far-cemeteries.json', 'far-hedges.json', 'far-houses.json',
    'far-parks.json', 'far-paving.json', 'garden-bushes.json', 'garden-paving.json', 'garden-steps.json', 'highway-signs.json', 'kerb-parking.json', 'outskirts.bin', 'park-fences.json',
    'park-hedges.json', 'park-walls.json', 'pitches.json', 'plot-edges.json', 'rocks.json', 'soil.json', 'tram-lines.json', 'trees.bin'],
  models: ['backpack.glb', 'bench.glb', 'helmet.glb', 'house-kit.glb', 'lime-wood.glb', 'rider.glb', 'shelter.glb'],
  materials: ['leaves.webp', 'trees-above-colour.webp', 'trees-above-sun.webp', 'trees-colour.webp', 'trees-sun.webp'],
  shops: ['rooms.webp'],
};

export function fetchAhead() {
  for (const [dir, files] of Object.entries(AHEAD)) for (const file of files) {
    fetch(`${import.meta.env.BASE_URL}${dir}/${file}`, { priority: 'low' }).catch(() => {}); // who needs it says so
  }
}
