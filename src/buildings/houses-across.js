import * as THREE from 'three';

/**
 * The street fronts that window panes mirror: three photographed houses side by side, see pipeline/build_houses_across.py.
 * Their walls are 0.4 of white on average; alpha 1 = house, 0.5 = sky. Below them six pictures
 * of what stands on window sills (384 rows, pipeline/build_sill_things.mjs) and four rooms (768, pipeline/build_rooms.py), 1584 rows in all.
 * Until the photo is in, plain walls 8 to 12 m high, bare sills and rooms.
 */
export function housesAcross(later) {
  const n = 264, rooms = 128, sills = 192, data = new Uint8Array(n * 4), wall = [170, 160, 142];
  for (let i = 0; i < n; i++) data.set([...wall, i < rooms ? 255 : i < sills ? 0 : i < sills + 60 ? 255 : 128], i * 4); // as sRGB
  const plain = new THREE.DataTexture(data, 1, n), across = { value: plain };
  plain.colorSpace = THREE.SRGBColorSpace; plain.magFilter = plain.minFilter = THREE.LinearFilter; plain.needsUpdate = true;
  later?.('houses in the panes', async ({ texture }) => {
    across.value = await texture('sky/houses.webp', { srgb: true, anisotropy: 1 });
    plain.dispose();
  }, { standard: true, first: true });
  return across;
}
