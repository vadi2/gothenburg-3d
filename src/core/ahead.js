// Files that features ask for only when their turn comes, some after minutes on a slow machine, and then wait for. The line has long been idle by then: fetch them right behind the
// first layers instead, so that the browser has them. Nobody reads them here: who needs one asks for it as before, and gets it from the browser's own store.
// A file that is missing here only comes later, as before. tests/packed-layers.mjs says which of these no longer exists.
import { MATERIALS } from './material-table.js';

export const AHEAD = {
  data: ['bays.json', 'bedrock.json', 'canopy.bin', 'car-park-fill.json', 'cemetery-hedges.json', 'cemetery-quarters.json', 'cemetery-walls.json', 'far-cemeteries.json', 'far-hedges.json', 'far-houses.json',
    'far-parks.json', 'far-paving.json', 'garden-bushes.json', 'garden-paving.json', 'garden-steps.json', 'highway-signs.json', 'kerb-parking.json', 'outskirts.bin', 'park-fences.json',
    'park-hedges.json', 'park-walls.json', 'pitches.json', 'plot-edges.json', 'rocks.json', 'soil.json', 'tram-lines.json', 'trees.bin'],
  models: ['backpack.glb', 'bench.glb', 'helmet.glb', 'house-kit.glb', 'lime-wood.glb', 'rider.glb', 'shelter.glb'],
  materials: ['leaves.webp', 'trees-above-colour.webp', 'trees-above-sun.webp', 'trees-colour.webp', 'trees-sun.webp'],
  shops: ['rooms.webp'],
};
/** The same for Standard alone: Cinematic has larger ones of its own. */
export const STANDARD = {
  'models/people': ['female_01.glb', 'female_05.glb', 'female_07.glb', 'female_11.glb', 'female_13.glb', 'female_15.glb', 'female_17.glb', 'female_child_01.glb', 'hair.webp', 'male_02.glb', 'male_04.glb', 'male_06.glb', 'male_07.glb', 'male_08.glb', 'male_12.glb', 'male_20.glb', 'male_child_01.glb', 'moves.glb', 'people.json'],
  materials: Object.keys(MATERIALS).filter((name) => MATERIALS[name].standard !== false).flatMap((name) => [`${name}-colour.webp`, `${name}-relief.webp`]),
};

export function fetchAhead(quality) {
  for (const [dir, files] of [AHEAD, quality === 'standard' ? STANDARD : {}].flatMap(Object.entries)) for (const file of files) {
    fetch(`${import.meta.env.BASE_URL}${dir}/${file}`, { priority: 'low' }).catch(() => {}); // who needs it says so
  }
}
