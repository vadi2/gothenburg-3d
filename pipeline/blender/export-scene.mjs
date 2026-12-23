// Takes the real geometry of a piece of the city out of the running game, for Blender.
// Build first (npm run build). Usage:
//   node pipeline/blender/export-scene.mjs out.bin x0 z0 x1 z1 [margin]
// World metres, z = -north. Everything that touches the box or the margin around it (60 m) goes in: what lies outside still hides the sky.
// Only what stands still and is solid. No people, traffic, plants, wires, water or glass.
//
// out.bin: uint32 number of triangles, then per triangle 9 floats (three corners, x y z in metres), 3 floats (mean
// colour, linear) and 1 float: 1 for a sheet that is seen from both sides, such as an awning, else 0.
import { closeSync, openSync, writeSync } from 'node:fs';
import { inGame, settled } from './game.mjs';

const [file, ...numbers] = process.argv.slice(2), [x0, z0, x1, z1, margin = 60] = numbers.map(Number);
if (!file || !(x1 > x0) || !(z1 > z0)) { console.error('Usage: export-scene.mjs out.bin x0 z0 x1 z1 [margin]'); process.exit(2); }

await inGame(`x=${(x0 + x1) / 2}&z=${(z0 + z1) / 2}&t=13`, 320, 180, async (page) => {
  await settled(page); // kerbs, trim and the like are built while one rides
  const out = openSync(file, 'w');
  writeSync(out, Buffer.alloc(4));
  let bytes = 4;
  await page.exposeFunction('__write', (text) => { const b = Buffer.from(text, 'base64'); writeSync(out, b); bytes += b.length; });
  const found = await page.evaluate(async ([bx0, bz0, bx1, bz1]) => {
    const { ctx } = window.__game, { THREE, scene } = ctx, counts = {};
    // By the name of the outermost object. Anything else is not solid, moves, or is too thin to hide any sky.
    const SOLID = /^(buildings|landmarks|passages|shops|canopies|roads|paths|terrain|street-details|house-kit|tunnel|yard|landuse|bridges|parapet|chimney|roof|ground|Group)/;
    const NOT = /grass|depth-first|glass|bridge-bars|chains|posts|lamp|shadow|floors|wear|spill|Pariserhjul/;
    let part = [];
    const flush = async () => {
      const bytes = new Uint8Array(new Float32Array(part).buffer);
      part = [];
      let s = '';
      for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
      if (s) await window.__write(btoa(s));
    };
    scene.updateMatrixWorld(true);
    const todo = [];
    scene.traverseVisible((o) => {
      if (!o.isMesh || o.geometry.isInstancedBufferGeometry) return;
      const names = []; for (let p = o; p && p !== scene; p = p.parent) names.unshift(p.name || p.type);
      const path = names.join('/'), material = [].concat(o.material)[0];
      if (!SOLID.test(path) || NOT.test(path) || material.transparent || material.isShaderMaterial || material.isMeshBasicMaterial) return;
      todo.push([o, names[0], material]);
    });
    const m = new THREE.Matrix4(), v = [0, 1, 2].map(() => new THREE.Vector3()), c = new THREE.Color();
    for (const [o, name, material] of todo) {
      const { position, color } = o.geometry.attributes, index = o.geometry.index, range = o.geometry.drawRange;
      const end = Math.min(index ? index.count : position.count, range.start + range.count);
      for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
        m.copy(o.matrixWorld);
        if (o.isInstancedMesh) m.multiply(new THREE.Matrix4().fromArray(o.instanceMatrix.array, i * 16));
        for (let t = range.start; t + 2 < end; t += 3) {
          let nx = Infinity, xx = -Infinity, nz = Infinity, xz = -Infinity;
          const rgb = [0, 0, 0];
          for (let k = 0; k < 3; k++) {
            const j = index ? index.getX(t + k) : t + k;
            v[k].fromBufferAttribute(position, j).applyMatrix4(m);
            nx = Math.min(nx, v[k].x); xx = Math.max(xx, v[k].x); nz = Math.min(nz, v[k].z); xz = Math.max(xz, v[k].z);
            if (color) { c.fromBufferAttribute(color, j); rgb[0] += c.r / 3; rgb[1] += c.g / 3; rgb[2] += c.b / 3; } else { rgb[0] += 1 / 3; rgb[1] += 1 / 3; rgb[2] += 1 / 3; }
          }
          if (!(xx > bx0 && nx < bx1 && xz > bz0 && nz < bz1)) continue; // also drops NaN
          const tint = material.color ?? { r: 1, g: 1, b: 1 };
          part.push(...v[0].toArray(), ...v[1].toArray(), ...v[2].toArray(), rgb[0] * tint.r, rgb[1] * tint.g, rgb[2] * tint.b, material.side === THREE.DoubleSide ? 1 : 0);
          counts[name] = (counts[name] ?? 0) + 1;
          if (part.length > 600000) await flush();
        }
      }
    }
    await flush();
    return counts;
  }, [x0 - margin, z0 - margin, x1 + margin, z1 + margin]);
  const triangles = (bytes - 4) / 52, head = Buffer.alloc(4);
  head.writeUInt32LE(triangles);
  writeSync(out, head, 0, 4, 0);
  closeSync(out);
  console.log(`${file}: ${triangles} triangles, ${(bytes / 1e6).toFixed(1)} MB`, JSON.stringify(found));
  if (!found.buildings) throw new Error('No houses in it: is the box right?');
});
