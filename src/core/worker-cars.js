// Web Worker: shapes the cars (features/cars/body.js), a second of work, while the page builds the city. Asked by traffic/car-shapes.js.
// Straight from the source files: all of three.js would make this worker several times as large.
import { Color } from 'three/src/math/Color.js';
import { buildCar } from '../features/cars/body.js';
import { specOf } from '../traffic/car-specs.js';

/** As much of the classes as Mesher.geometry() uses. Colours are those of three.js, which knows about sRGB. */
class Attribute { constructor(list, itemSize) { this.array = Float32Array.from(list); this.itemSize = itemSize; } }
class Geometry {
  attributes = {};
  setAttribute(name, a) { this.attributes[name] = a; }
  setIndex(list) { this.index = list.some((i) => i >= 65535) ? Uint32Array.from(list) : Uint16Array.from(list); } // as three.js does
}
const THREE = { BufferGeometry: Geometry, BufferAttribute: Attribute, Float32BufferAttribute: Attribute, Color };

self.onmessage = ({ data: { jobs } }) => {
  for (const { name, detail } of jobs) {
    let step;
    for (const steps = buildCar(THREE, specOf(name), detail); !(step = steps.next()).done;);
    const { body, glass } = step.value;
    const plain = (g) => g && { index: g.index, attributes: Object.fromEntries(Object.entries(g.attributes).map(([k, a]) => [k, { array: a.array, itemSize: a.itemSize }])) };
    const made = { name, detail, body: plain(body), glass: plain(glass) };
    self.postMessage(made, [made.body, made.glass].flatMap((g) => (g ? [g.index.buffer, ...Object.values(g.attributes).map((a) => a.array.buffer)] : [])));
  }
};
