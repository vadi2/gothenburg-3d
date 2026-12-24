// What greengrocers, bakeries, bookshops and florists have in the window, for pipeline/shop_stands.mjs: three places of 1.3 m each,
// on wooden stands made here. The goods are CC0 models from Poly Haven. Every function returns the things to photograph; x = 0 is the middle.
export const MODELS = ['croissant', 'hamburger_buns', 'carrot_cake', 'strawberry_chocolate_cake', 'food_apple_01', 'food_avocado_01', 'food_kiwi_01', 'food_lime_01',
  'food_pears_asian_01', 'food_pomegranate_01', 'lemon', 'bananas', 'sweet_potato', 'yellow_onion', 'wicker_basket_01', 'book_encyclopedia_set_01',
  'potted_plant_01', 'potted_plant_02', 'potted_plant_04', 'anthurium_botany_01', 'calathea_orbifolia_01', 'flower_gazania', 'planter_pot_clay'];
const PLACE = 1.3, WIDTH = 1.18;

export function createGoods(THREE, models, timber) {
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, between = (a, b) => a + (b - a) * random();
  const wood = (tint) => new THREE.MeshStandardMaterial({ map: timber, color: tint, roughness: 0.75 }), pale = wood('#e2b67c'), dark = wood('#8d6040');
  const group = (...things) => { const g = new THREE.Group(); g.add(...things); return g; };
  const at = (thing, x, y, z) => { thing.position.set(x, y, z); return thing; };

  function board(w, h, d, material, x, y, z) {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, off = random();
    for (let i = 0; i < uv.count; i++) { // metres; the grain runs up on boards higher than wide and on their ends, else along the width
      const face = i >> 2, u = uv.getX(i) * (face < 2 ? d : w), v = uv.getY(i) * (face === 2 || face === 3 ? d : h);
      uv.setXY(i, ...(face < 2 ? [u + off, v] : h > w ? [u + off, v] : [v + off, u]));
    }
    return at(new THREE.Mesh(g, material), x, y, z);
  }
  /** One part of a model (all of it without a name), its foot on the floor and its middle at 0, as often as wanted. */
  const parts = new Map();
  function thing(model, name = '', scale = 1, tint = '') {
    const key = `${model}/${name}/${tint}`;
    if (!parts.has(key)) {
      const g = new THREE.Group();
      models[model].updateMatrixWorld(true);
      models[model].traverse((o) => { if (o.isMesh && (o.name.endsWith(name) || o.parent.name.endsWith(name))) { const c = o.clone(); o.matrixWorld.decompose(c.position, c.quaternion, c.scale); if (tint) { c.material = c.material.clone(); c.material.color.set(tint); } g.add(c); } });
      if (!g.children.length) throw new Error(`${model} has no part ${name}`);
      const box = new THREE.Box3().setFromObject(g, true), mid = box.getCenter(new THREE.Vector3());
      for (const c of g.children) c.position.sub(new THREE.Vector3(mid.x, box.min.y, mid.z));
      g.userData.size = box.getSize(new THREE.Vector3());
      parts.set(key, g);
    }
    const copy = group(parts.get(key).clone());
    copy.children[0].scale.set(...(Array.isArray(scale) ? scale : [scale, scale, scale]));
    copy.userData.size = parts.get(key).userData.size.clone().multiply(copy.children[0].scale);
    return copy;
  }
  /** A layer of things over w x d metres, a second one in the gaps of the first; `lie`: how far they may be turned over. */
  function heap(make, w, d, { gap = 0.92, lie = 0.5, turn = Math.PI, layers = 2 } = {}) {
    const g = new THREE.Group(), { x: sx, y: sy, z: sz } = make().userData.size, long = lie > 0.9 ? Math.max(sx, sy, sz) * 0.9 : 0, dx = Math.max(sx, long) * gap, dz = Math.max(sz, long) * gap;
    for (let l = 0; l < layers; l++) for (let z = -d / 2 + dz * (l + 1) / 2; z <= d / 2 - dz * (l + 1) / 2 + 1e-6; z += dz) for (let x = -w / 2 + dx * (l + 1) / 2; x <= w / 2 - dx * (l + 1) / 2 + 1e-6; x += dx) {
      const one = make(); one.children[0].position.y = -sy / 2; // turned about its middle
      one.rotation.set(between(-lie, lie), between(-turn, turn), between(-lie, lie));
      const low = Math.min(sx, sy, sz) / 2; // how high its middle lies
      g.add(at(one, x + between(-0.08, 0.08) * sx, low * (1 + l * 1.35 + between(0, 0.15)), z + between(-0.08, 0.08) * sz));
    }
    return g;
  }
  /** Three steps, each further back and higher than the one before it: [height of its front edge, middle]. */
  const STEPS = [[0.16, 0.3], [0.52, 0.02], [0.88, -0.26]], TILT = 0.5;
  function steps(x, material, tilt, fill) {
    const g = group(...[-1, 1].flatMap((s) => STEPS.map(([y, z]) => board(0.035, y + 0.12, 0.05, material, s * (WIDTH / 2 - 0.02), (y + 0.12) / 2, z - 0.1))));
    STEPS.forEach(([y, z], i) => {
      const shelf = group(board(WIDTH, 0.02, 0.36, material, 0, 0, 0), board(WIDTH, 0.075, 0.018, material, 0, 0.03, 0.18));
      shelf.rotation.x = tilt; at(shelf, 0, y + 0.18 * Math.sin(tilt), z);
      shelf.add(...fill(i, material));
      g.add(shelf);
    });
    return at(g, x, 0, 0);
  }
  const places = (make) => [0, 1, 2].map((i) => make((i - 1) * PLACE, i));

  return {
    fruit() {
      const kinds = {
        apple: () => heap(() => thing('food_apple_01', '', 0.85), 0.52, 0.31), avocado: () => heap(() => thing('food_avocado_01', '', 0.85), 0.52, 0.31, { lie: 1.4 }),
        kiwi: () => heap(() => thing('food_kiwi_01', '', 0.9), 0.52, 0.31, { lie: 1.4 }), lime: () => heap(() => thing('food_lime_01'), 0.52, 0.31, { lie: 1.4 }),
        pear: () => heap(() => thing('food_pears_asian_01', '_a', 1.35), 0.52, 0.31, { lie: 1.2 }), pomegranate: () => heap(() => thing('food_pomegranate_01', '', 0.9), 0.52, 0.31),
        lemon: () => heap(() => thing('lemon'), 0.52, 0.31, { lie: 1.5 }), potato: () => heap(() => thing('sweet_potato', '', [1.1, 1.3, 1.1]), 0.52, 0.31, { lie: 1.5 }),
        onion: () => heap(() => thing('yellow_onion'), 0.52, 0.31, { lie: 1 }), banana: () => heap(() => thing('bananas', '_bunch'), 0.5, 0.3, { lie: 0.25, turn: 0.5, layers: 1, gap: 0.8 }),
      };
      const rows = [[['potato', 'onion'], ['apple', 'lime'], ['banana', 'pomegranate']], [['onion', 'avocado'], ['lemon', 'pomegranate'], ['pear', 'kiwi']], [['apple', 'potato'], ['kiwi', 'lemon'], ['avocado', 'banana']]];
      return places((x, i) => steps(x, dark, TILT, (step, m) => [board(0.018, 0.09, 0.36, m, 0, 0.04, 0), ...rows[i][step].map((k, s) => at(kinds[k](), (s - 0.5) * 0.57, 0.012, 0))]));
    },

    bread() {
      const loaf = () => thing('hamburger_buns', '_01', [2.5, 1.7, 1.15], '#d9ab78'), stick = () => thing('hamburger_buns', '_02', [4.4, 1.0, 0.62], '#e6bd88'), bun = () => thing('hamburger_buns', '_03', 0.85, '#ecc592');
      const basket = (goods) => { const b = thing('wicker_basket_01', '', [0.98, 0.8, 1.05]); goods.position.y = 0.045; return group(b, goods); };
      const kinds = {
        croissant: () => basket(heap(() => thing('croissant', '', 0.85), 0.33, 0.25, { lie: 0.2, turn: 0.4 })), bun: () => basket(heap(bun, 0.33, 0.25, { lie: 0.2 })),
        loaf: () => basket(heap(loaf, 0.33, 0.25, { lie: 0.06, turn: 0.1 })),
        carrot: () => cake('carrot_cake'), strawberry: () => cake('strawberry_chocolate_cake'),
      };
      const china = new THREE.MeshStandardMaterial({ color: '#f2efe8', roughness: 0.25 });
      const cake = (model) => { const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.145, 0.012, 48), china), foot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.09, 32), china); return group(at(foot, 0, 0.045, 0), at(plate, 0, 0.095, 0), at(thing(model), 0, 0.1, 0)); };
      const rows = [[['loaf', 'bun', 'loaf'], ['croissant', 'loaf', 'bun'], ['carrot', 'croissant', 'strawberry']], [['bun', 'loaf', 'croissant'], ['stick'], ['bun', 'carrot', 'loaf']], [['loaf', 'croissant', 'bun'], ['bun', 'croissant', 'loaf'], ['strawberry', 'loaf', 'carrot']]];
      return places((x, i) => steps(x, pale, 0.3, (step) => (rows[i][step][0] === 'stick' ? [at(heap(stick, 1.04, 0.32, { lie: 0.02, turn: 0.05, gap: 1.02, layers: 1 }), 0, 0.012, 0)]
        : rows[i][step].map((k, s) => { const g = at(kinds[k](), (s - 1) * 0.385, 0.012, 0); if (k === 'carrot' || k === 'strawberry') g.rotation.x = -0.3; return g; }))));
    },

    books() {
      const covers = ['#8f2a1e', '#b8923f', '#1f4a60', '#c9bfa6', '#38553a', '#161c2b', '#a85a26', '#5a1826', '#6f8f96', '#cfcabd', '#1d1d1f', '#101a1c', '#7a6a50', '#c8b48a'];
      const cloth = covers.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })), paper = new THREE.MeshStandardMaterial({ color: '#efe6d3', roughness: 0.9 });
      const pick = (list) => list[Math.floor(random() * list.length)];
      const label = (material) => pick(cloth.filter((c) => c !== material));
      /** A block of paper between two boards. Its back to the front, with one band of colour; with `face`: its cover, with bands for title and picture. */
      const book = (h, t, d, face) => {
        const m = pick(cloth), g = group(at(new THREE.Mesh(new THREE.BoxGeometry(t - 0.004, h - 0.006, d - 0.004), paper), 0, h / 2, -0.002)), l = label(m);
        for (const s of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.002, h, d), m), s * (t / 2 - 0.001), h / 2, 0));
        const back = new THREE.Mesh(new THREE.CylinderGeometry(t / 2, t / 2, h, 12, 1, false, -Math.PI / 2, Math.PI), m); back.scale.z = 0.35; g.add(at(back, 0, h / 2, d / 2 - 0.002));
        const band = new THREE.Mesh(new THREE.CylinderGeometry(t / 2 + 0.0004, t / 2 + 0.0004, h * between(0.12, 0.35), 12, 1, true, -Math.PI / 2, Math.PI), l); band.scale.z = 0.36; g.add(at(band, 0, h * between(0.55, 0.75), d / 2 - 0.002));
        if (!face) return g;
        const front = (w2, h2, y, c) => at(new THREE.Mesh(new THREE.BoxGeometry(0.001, h2, w2), c), t / 2 + 0.0005, y, 0);
        g.add(front(d * 0.7, h * 0.42, h * 0.36, l), front(d * 0.7, h * 0.05, h * 0.8, l), front(d * 0.45, h * 0.03, h * 0.7, l));
        g.rotation.y = -Math.PI / 2; const stand = group(g); stand.rotation.x = -0.16; return stand;
      };
      const old = () => { // a set of leather volumes
        const g = new THREE.Group(); let x = 0;
        for (let i = 1; i <= 12; i++) { const b = thing('book_encyclopedia_set_01', `_book${String(i).padStart(2, '0')}`), w = b.userData.size.x; b.children[0].rotation.y = 0; g.add(at(b, x + w / 2, 0, 0)); x += w + 0.001; }
        g.userData.width = x; return g;
      };
      return places((x, place) => {
        const H = 1.95, D = 0.27, frame = place === 1 ? dark : pale, g = group(board(WIDTH, H, 0.012, frame, 0, H / 2, -D / 2)), GAP = 0.318;
        for (const s of [-1, 1]) g.add(board(0.026, H, D, frame, s * (WIDTH / 2 - 0.013), H / 2, 0));
        for (let i = 0; i <= 6; i++) {
          const y = 0.03 + i * GAP; g.add(board(WIDTH - 0.05, 0.024, D, frame, 0, y, 0));
          if (i === 6) break;
          const top = y + 0.012; let u = -WIDTH / 2 + 0.035; const end = WIDTH / 2 - 0.035;
          if ((i + place) % 3 === 2) { for (; u + 0.16 < end; u += 0.185) g.add(at(book(between(0.21, 0.26), between(0.015, 0.03), 0.16, true), u + 0.08, top, 0.06)); continue; }
          if (i === (place + 3) % 6) { const set = old(); g.add(at(set, u, top, 0)); u += set.userData.width + 0.02; }
          while (true) {
            if (random() < 0.1 && u + 0.2 < end) { let h = top; for (let k = 0; k < 4; k++) { const t = between(0.02, 0.035), b = book(0.2, t, 0.15); b.rotation.set(0, 0, Math.PI / 2); g.add(at(b, u + 0.2, h + t / 2, 0.03)); h += t; } u += 0.215; continue; }
            const t = between(0.014, 0.042); if (u + t > end) break;
            g.add(at(book(between(0.18, 0.27), t, between(0.13, 0.17)), u + t / 2, top, 0.03)); u += t + 0.0015;
          }
        }
        return at(g, x, 0, 0);
      });
    },

    flowers() {
      const pot = (model, part, scale, size = 0.75) => () => group(thing('planter_pot_clay', '', size), at(thing(model, part, scale), 0, 0.17 * size, 0));
      const kinds = {
        tree: () => thing('potted_plant_01', '', 0.56), broad: () => thing('potted_plant_02', '', 0.5), aloe: () => thing('potted_plant_04', '', 1), striped: pot('calathea_orbifolia_01', '_b', 0.75, 0.62),
        round: pot('calathea_orbifolia_01', '_c', 0.75, 0.62), tall: pot('anthurium_botany_01', '_b', 0.5, 0.62), slim: pot('anthurium_botany_01', '_c', 0.55, 0.62), bloom: pot('flower_gazania', '_h_LOD0', 1.05, 0.6), blooms: pot('flower_gazania', '_f_LOD0', 0.95, 0.6), small: pot('calathea_orbifolia_01', '_e', 0.9, 0.5),
      };
      const rows = [[['aloe', 'bloom', 'aloe', 'small'], ['bloom', 'broad', 'blooms'], ['tall', 'tree', 'slim']], [['bloom', 'aloe', 'small', 'bloom'], ['round', 'tall', 'striped'], ['broad', 'blooms', 'broad']], [['small', 'blooms', 'aloe', 'bloom'], ['broad', 'striped', 'bloom'], ['bloom', 'tree', 'round']]];
      return places((x, i) => steps(x, i === 1 ? pale : dark, 0, (step) => rows[i][step].map((k, s, all) => { const g = at(kinds[k](), (s - (all.length - 1) / 2) * (WIDTH - 0.38) / (all.length - 1), 0.012, 0); g.rotation.y = between(-3, 3); return g; })));
    },
  };
}
