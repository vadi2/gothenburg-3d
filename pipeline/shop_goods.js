// What greengrocers, bakeries, bookshops, florists, toy shops, electronics shops, pharmacies and opticians have in the window, for pipeline/shop_stands.mjs: three places of 1.3 m each,
// on wooden stands made here. The goods are CC0 models from Poly Haven. Every function returns the things to photograph; x = 0 is the middle.
export const MODELS = ['croissant', 'hamburger_buns', 'carrot_cake', 'strawberry_chocolate_cake', 'food_apple_01', 'food_avocado_01', 'food_kiwi_01', 'food_lime_01',
  'food_pears_asian_01', 'food_pomegranate_01', 'lemon', 'bananas', 'sweet_potato', 'yellow_onion', 'wicker_basket_01', 'book_encyclopedia_set_01',
  'potted_plant_01', 'potted_plant_02', 'potted_plant_04', 'anthurium_botany_01', 'calathea_orbifolia_01', 'flower_gazania', 'planter_pot_clay',
  'american_football', 'baseball_01', 'rubber_duck_toy', 'chess_set', 'sungka_board', 'Ukulele_01', 'dutch_ship_medium', 'carved_wooden_elephant', 'horse_statue_01', 'dartboard',
  'gaming_console', 'boombox', 'television_02', 'classic_laptop', 'Camera_01', 'cassette_player', 'portable_cassette_player', 'round_spectacles', 'medical_tape'];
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
      uv.setXY(i, ...(face < 2 || h > w ? [u + off, v] : [v + off, u]));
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
  const STEPS = [[0.16, 0.3], [0.52, 0.02], [0.88, -0.26]];
  function steps(x, material, tilt, fill) {
    const g = group(...[-1, 1].flatMap((s) => STEPS.map(([y, z]) => board(0.035, y + 0.12, 0.05, material, s * (WIDTH / 2 - 0.02), (y + 0.12) / 2, z - 0.1))));
    STEPS.forEach(([y, z], i) => {
      const shelf = group(board(WIDTH, 0.02, 0.36, material, 0, 0, 0), board(WIDTH, 0.075, 0.018, material, 0, 0.03, 0.18));
      shelf.rotation.x = tilt; at(shelf, 0, y + 0.18 * Math.sin(tilt), z);
      shelf.add(...fill(i));
      g.add(shelf);
    });
    return at(g, x, 0, 0);
  }
  /** Side by side on a shelf, `every` metres from one middle to the next. */
  const row = (kinds, names, every) => names.map((name, i) => at(kinds[name](), (i - (names.length - 1) / 2) * every, 0.012, 0));
  const places = (make) => [0, 1, 2].map((i) => make((i - 1) * PLACE, i));
  const paint = (color, roughness = 0.5) => new THREE.MeshStandardMaterial({ color, roughness }), block = (w, h, d, material) => at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material), 0, h / 2, 0);
  const pick = (list) => list[Math.floor(random() * list.length)];
  /** Shelves of WIDTH x D metres at the `heights` between two sides, with a back; `fill(i)`: what stands on shelf i, from the lowest up. */
  function shelves(x, material, back, H, D, heights, fill) {
    const part = (w, h, d, m, px, y, z) => (m === pale || m === dark ? board(w, h, d, m, px, y, z) : at(block(w, h, d, m), px, y, z));
    const g = group(part(WIDTH, H, 0.012, back, 0, H / 2, -D / 2), ...[-1, 1].map((s) => part(0.024, H, D, material, s * (WIDTH / 2 - 0.012), H / 2, 0)), part(WIDTH, 0.024, D, material, 0, H - 0.012, 0));
    heights.forEach((y, i) => g.add(part(WIDTH - 0.048, 0.022, D, material, 0, y - 0.011, 0), at(group(...fill(i)), 0, y, 0)));
    return at(g, x, 0, 0);
  }
  /** Side by side in the middle of a shelf, `gap` metres apart, each as wide as it is; the last ones stay away if there is no room. `z`: how far forward. */
  function line(things, gap = 0.04, z = 0.02) {
    const spans = things.map((t) => { const b = new THREE.Box3().setFromObject(t, true); return [b.min.x, b.max.x]; }), wide = () => spans.reduce((n, [a, b]) => n + b - a + gap, -gap);
    while (wide() > WIDTH - 0.06) spans.pop();
    let u = -wide() / 2;
    return spans.map(([a, b], i) => { things[i].position.x = u - a; things[i].position.z = z; u += b - a + gap; return things[i]; });
  }
  const turned = (thing, y, x = 0) => { const g = group(thing); g.rotation.set(x, y, 0); const box = new THREE.Box3().setFromObject(g, true); thing.position.applyMatrix4(g.matrix); g.position.y = -box.min.y; return group(g); };
  /** A carton: bands of colour for the picture and the name. */
  function carton(w, h, d, material, band, picture = band) {
    const g = block(w, h, d, material), front = (bw, bh, y, m) => at(new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.001), m), 0, y - h / 2, d / 2 + 0.0005);
    g.add(front(w * 0.8, h * 0.4, h * 0.36, picture), front(w * 0.8, h * 0.12, h * 0.8, band)); return group(g);
  }

  return {
    fruit() {
      const crate = (options, ...what) => () => heap(() => thing(...what), 0.52, 0.31, options);
      const kinds = {
        apple: crate({}, 'food_apple_01', '', 0.85), avocado: crate({ lie: 1.4 }, 'food_avocado_01', '', 0.85), kiwi: crate({ lie: 1.4 }, 'food_kiwi_01', '', 0.9), lime: crate({ lie: 1.4 }, 'food_lime_01'),
        pear: crate({ lie: 1.2 }, 'food_pears_asian_01', '_a', 1.35), pomegranate: crate({}, 'food_pomegranate_01', '', 0.9), lemon: crate({ lie: 1.5 }, 'lemon'),
        potato: crate({ lie: 1.5 }, 'sweet_potato', '', [1.1, 1.3, 1.1]), onion: crate({ lie: 1 }, 'yellow_onion'),
        banana: () => heap(() => thing('bananas', '_bunch'), 0.5, 0.3, { lie: 0.25, turn: 0.5, layers: 1, gap: 0.8 }),
      };
      const rows = [[['potato', 'onion'], ['apple', 'lime'], ['banana', 'pomegranate']], [['onion', 'avocado'], ['lemon', 'pomegranate'], ['pear', 'kiwi']], [['apple', 'potato'], ['kiwi', 'lemon'], ['avocado', 'banana']]];
      return places((x, i) => steps(x, dark, 0.5, (step) => [board(0.018, 0.09, 0.36, dark, 0, 0.04, 0), ...row(kinds, rows[i][step], 0.57)]));
    },

    bread() {
      const loaf = () => thing('hamburger_buns', '_01', [2.5, 1.7, 1.15], '#d9ab78'), stick = () => thing('hamburger_buns', '_02', [4.4, 1.0, 0.62], '#e6bd88'), bun = () => thing('hamburger_buns', '_03', 0.85, '#ecc592');
      const basket = (goods) => { const b = thing('wicker_basket_01', '', [0.98, 0.8, 1.05]); goods.position.y = 0.045; return group(b, goods); };
      const china = new THREE.MeshStandardMaterial({ color: '#f2efe8', roughness: 0.25 });
      const cake = (model) => { const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.145, 0.012, 48), china), foot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.09, 32), china); const g = group(at(foot, 0, 0.045, 0), at(plate, 0, 0.095, 0), at(thing(model), 0, 0.1, 0)); g.rotation.x = -0.3; return g; }; // level on the tilted shelf
      const kinds = {
        croissant: () => basket(heap(() => thing('croissant', '', 0.85), 0.33, 0.25, { lie: 0.2, turn: 0.4 })), bun: () => basket(heap(bun, 0.33, 0.25, { lie: 0.2 })),
        loaf: () => basket(heap(loaf, 0.33, 0.25, { lie: 0.06, turn: 0.1 })),
        stick: () => heap(stick, 1.04, 0.32, { lie: 0.02, turn: 0.05, gap: 1.02, layers: 1 }), // a whole shelf
        carrot: () => cake('carrot_cake'), strawberry: () => cake('strawberry_chocolate_cake'),
      };
      const rows = [[['loaf', 'bun', 'loaf'], ['croissant', 'loaf', 'bun'], ['carrot', 'croissant', 'strawberry']], [['bun', 'loaf', 'croissant'], ['stick'], ['bun', 'carrot', 'loaf']], [['loaf', 'croissant', 'bun'], ['bun', 'croissant', 'loaf'], ['strawberry', 'loaf', 'carrot']]];
      return places((x, i) => steps(x, pale, 0.3, (step) => row(kinds, rows[i][step], 0.385)));
    },

    books() {
      const covers = ['#8f2a1e', '#b8923f', '#1f4a60', '#c9bfa6', '#38553a', '#161c2b', '#a85a26', '#5a1826', '#6f8f96', '#cfcabd', '#1d1d1f', '#101a1c', '#7a6a50', '#c8b48a'];
      const cloth = covers.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })), paper = new THREE.MeshStandardMaterial({ color: '#efe6d3', roughness: 0.9 });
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
        for (let i = 1; i <= 12; i++) { const b = thing('book_encyclopedia_set_01', `_book${String(i).padStart(2, '0')}`), w = b.userData.size.x; g.add(at(b, x + w / 2, 0, 0)); x += w + 0.001; }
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
            if (random() < 0.1 && u + 0.2 < end) { let h = top; for (let k = 0; k < 4; k++) { const t = between(0.02, 0.035), b = book(0.2, t, 0.15); b.rotation.z = Math.PI / 2; g.add(at(b, u + 0.2, h + t / 2, 0.03)); h += t; } u += 0.215; continue; }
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
      return places((x, i) => steps(x, i === 1 ? pale : dark, 0, (step) => { const pots = row(kinds, rows[i][step], (WIDTH - 0.38) / (rows[i][step].length - 1)); for (const p of pots) p.rotation.y = between(-3, 3); return pots; }));
    },

    toys() {
      const white = paint('#e9e4d8'), wall = [paint('#8fb3bd'), paint('#d9b45f'), paint('#a9bd8d')], colours = ['#b8342c', '#d8a02a', '#2f6d9a', '#3f8a55', '#d8693a', '#7a4a86', '#e6dcc6'].map((c) => paint(c));
      const blocks = () => { // a tower of building blocks
        const g = new THREE.Group(); let y = 0;
        for (const n of [3, 2, 1]) { for (let i = 0; i < n; i++) { const b = block(0.062, 0.062, 0.062, pick(colours)); b.position.set((i - (n - 1) / 2) * 0.07, y + 0.031, 0); b.rotation.y = between(-0.15, 0.15); g.add(b); } y += 0.062; }
        return g;
      };
      const games = () => { const g = new THREE.Group(); let y = 0; for (let i = 0; i < 4; i++) { const h = between(0.045, 0.065), c = pick(colours), b = carton(0.3, h, 0.24, c, pick(colours.filter((o) => o !== c))); b.rotation.y = between(-0.05, 0.05); g.add(at(b, 0, y, 0)); y += h; } return g; };
      const game = () => { const c = pick(colours); return carton(0.24, 0.27, 0.06, c, colours[6], pick(colours.filter((o) => o !== c))); };
      const rings = () => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.062 - i * 0.009, 0.017, 16, 40), colours[i]); t.rotation.x = Math.PI / 2; g.add(at(t, 0, 0.017 + i * 0.031, 0)); } g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.022, 24, 16), colours[0]), 0, 0.18, 0)); return g; };
      const beach = () => group(...[0, 1, 2, 3, 4, 5].map((k) => at(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 32, k * Math.PI / 3, Math.PI / 3), k % 2 ? colours[6] : colours[k]), 0, 0.12, 0)));
      const make = {
        ball: () => turned(beach(), 0.6, 0.5), oval: () => turned(thing('american_football', '', 0.8), 0.3), baseballs: () => group(...[-1, 1, 0].map((k) => at(thing('baseball_01'), k * 0.042, k ? 0 : 0.066, 0))),
        duck: () => turned(thing('rubber_duck_toy', '', 0.6), -0.5), ducks: () => group(...[0, 1, 2].map((k) => at(turned(thing('rubber_duck_toy', '', 0.38), -0.7), k * 0.12, 0, 0))), chess: () => thing('chess_set', '', 0.62),
        sungka: () => turned(thing('sungka_board', '', 0.6), Math.PI / 2), guitar: () => turned(thing('Ukulele_01', '', 0.7), 0, -0.12), ship: () => turned(thing('dutch_ship_medium', '', 0.0125), Math.PI / 2),
        elephant: () => turned(thing('carved_wooden_elephant', '', 1.3), 0.25), horse: () => turned(thing('horse_statue_01', '', 1), 0.3), darts: () => turned(thing('dartboard', '', 0.72), 0, -0.1), blocks, games, game, rings,
      };
      const rows = [[['games', 'ball', 'games'], ['blocks', 'ducks', 'rings'], ['game', 'chess', 'game'], ['elephant', 'ship', 'horse']],
        [['game', 'game', 'darts', 'game'], ['ship', 'duck', 'blocks'], ['rings', 'baseballs', 'oval', 'elephant'], ['games', 'guitar', 'games']],
        [['ball', 'games', 'oval'], ['game', 'rings', 'game', 'horse'], ['ducks', 'games', 'blocks'], ['guitar', 'game', 'ship']]];
      return places((x, p) => shelves(x, white, wall[p], 1.72, 0.34, [0.07, 0.48, 0.88, 1.27], (i) => line(rows[p][i].map((k) => make[k]()), 0.05)));
    },

    screens() {
      const white = paint('#d9dbdc'), grey = paint('#5b6166'), black = paint('#121315', 0.3), alloy = new THREE.MeshStandardMaterial({ color: '#b9bdc0', roughness: 0.35, metalness: 0.7 });
      /** A glowing picture, hills under a sky: nobody's photo and nobody's logo. */
      const lit = (hue) => {
        const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 288;
        const sky = g.createLinearGradient(0, 0, 0, 200); sky.addColorStop(0, `hsl(${hue} 60% 38%)`); sky.addColorStop(1, `hsl(${hue + 150} 65% 72%)`); g.fillStyle = sky; g.fillRect(0, 0, 512, 288);
        for (let k = 0; k < 4; k++) { const a = between(0, 6), b = between(0, 6); g.fillStyle = `hsl(${hue + 10 * k} 35% ${34 - 8 * k}%)`; g.beginPath(); g.moveTo(0, 288); for (let i = 0; i <= 512; i += 4) g.lineTo(i, 150 + 32 * k - 26 * Math.sin(i / 90 + a) - 11 * Math.sin(i / 31 + b)); g.lineTo(512, 288); g.fill(); }
        const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map });
      };
      const flat = (w, hue) => { const h = w * 0.58, g = group(at(block(w, h, 0.025, black), 0, 0.06 + h / 2, 0), at(new THREE.Mesh(new THREE.PlaneGeometry(w - 0.016, h - 0.02), lit(hue)), 0, 0.062 + h / 2, 0.0135), block(0.05, 0.08, 0.02, black), block(w * 0.4, 0.008, 0.15, black)); return g; };
      const phone = (hue) => { const g = group(at(block(0.075, 0.155, 0.009, black), 0, 0.078, 0), at(new THREE.Mesh(new THREE.PlaneGeometry(0.069, 0.147), lit(hue)), 0, 0.078, 0.005)); g.rotation.x = -0.25; return group(at(g, 0, 0.012, 0), block(0.06, 0.02, 0.07, alloy)); };
      const phones = () => group(...[0, 1, 2, 3].map((k) => at(phone(between(150, 260)), k * 0.115, 0, 0)));
      const speaker = () => group(block(0.15, 0.26, 0.14, black), ...[[0.085, 0.052], [0.19, 0.028]].map(([y, r]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.7, 0.008, 40), grey); m.rotation.x = Math.PI / 2; return at(m, 0, y, 0.071); }));
      const make = {
        big: () => flat(0.98, between(190, 215)), wide: () => flat(0.62, between(10, 40)), phones, speaker, boom: () => thing('boombox', '', 0.62), tube: () => turned(thing('television_02', '', 0.85), -0.15), portable: () => turned(thing('television_02', '', 0.75), 0.15),
        laptop: () => turned(thing('classic_laptop', '', 0.62), 0.25), camera: () => turned(thing('Camera_01', '', 0.9), -0.2), tape: () => thing('cassette_player'), walkman: () => turned(thing('portable_cassette_player'), 0, -0.1), console: () => thing('gaming_console', '', 1),
      };
      const rows = [[['speaker', 'tube', 'speaker'], ['camera', 'phones', 'camera'], ['big']], [['boom', 'console'], ['walkman', 'laptop', 'tape', 'walkman'], ['speaker', 'wide', 'speaker']], [['portable', 'boom'], ['phones', 'tape', 'camera'], ['big']]];
      return places((x, p) => shelves(x, white, grey, 1.72, 0.36, [0.1, 0.56, 1.0], (i) => line(rows[p][i].map((k) => make[k]()), 0.055)));
    },

    pharmacy() {
      const white = paint('#eef1ee'), back = paint('#c9ddd0'), ink = ['#1f6b46', '#2f6d9a', '#c9683a', '#7a4a86', '#b8342c', '#4b9aa3', '#d0a640'].map((c) => paint(c)), paper = ['#f4f4f0', '#e8eef2', '#f1e9dc'].map((c) => paint(c));
      const amber = new THREE.MeshPhysicalMaterial({ color: '#7a3d12', roughness: 0.12, clearcoat: 1 });
      const bottle = (r, h, glass, cap, label) => group(at(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [r * 0.94, 0], [r, 0.006], [r, h * 0.68], [r * 0.45, h * 0.8], [r * 0.45, h * 0.86], [0, h * 0.86]].map(([a, b]) => new THREE.Vector2(a, b)), 40), glass), 0, 0, 0),
        at(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.52, r * 0.52, h * 0.14, 32), cap), 0, h * 0.93, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(r + 0.0006, r + 0.0006, h * 0.36, 40, 1, true), label), 0, h * 0.36, 0));
      /** The same product several times over, as in a shop. */
      const many = (n, make, gap = 0.006) => { const w = new THREE.Box3().setFromObject(make(), true), step = w.max.x - w.min.x + gap; return group(...Array.from({ length: n }, (_, k) => at(make(), k * step, 0, between(-0.004, 0.004)))); };
      const box = (n, w, h) => { const c = pick(paper), a = pick(ink), b = pick(ink); return many(n, () => carton(w, h, 0.06, c, a, b)); };
      const pile = (n, w, h) => { const c = pick(paper), a = pick(ink); return many(n, () => group(...[0, 1, 2].map((k) => at(carton(w, h, 0.08, c, a), 0, k * (h + 0.001), 0)))); };
      const jars = (n, r, h) => { const brown = random() < 0.5, l = brown ? pick(paper) : pick(ink), cap = brown ? white : pick(ink); return many(n, () => bottle(r, h, brown ? amber : paper[0], cap, l), 0.012); };
      const make = [() => box(4, 0.075, 0.15), () => jars(4, 0.034, 0.17), () => pile(3, 0.13, 0.045), () => box(3, 0.11, 0.12), () => jars(5, 0.026, 0.13), () => box(5, 0.058, 0.19), () => jars(3, 0.042, 0.21), () => many(4, () => turned(thing('medical_tape', '', 1.3), 0, Math.PI / 2), 0.01)];
      return places((x, p) => shelves(x, white, back, 1.86, 0.28, [0.08, 0.39, 0.68, 0.97, 1.26, 1.55], (i) => line([0, 3, 5].map((k) => make[(k + i * 3 + p * 2) % 8]()), 0.045, 0.05)));
    },

    glasses() {
      const white = paint('#eceae4'), back = [paint('#f1f1ec'), paint('#e4ebea'), paint('#efe8db')];
      const ledge = new THREE.MeshPhysicalMaterial({ color: '#cfe3e0', roughness: 0.08, clearcoat: 1 });
      const lens = new THREE.MeshPhysicalMaterial({ color: '#b9cdd0', roughness: 0.05, transparent: true, opacity: 0.22 }), frames = ['#0c0d0e', '#0c0d0e', '#3a1a0c', '#7a3a12', '#7a1420', '#173a5e', '#1f4a38'].map((c) => paint(c, 0.25));
      /** Thick frames of acetate, round, oval or square: seen from the street where wire would vanish. */
      const thick = () => {
        const frame = pick(frames), square = pick([2, 2.6, 4.5]), a = between(0.0255, 0.028), b = a * between(0.76, 0.95), rim = new THREE.CatmullRomCurve3(Array.from({ length: 32 }, (_, i) => { const t = i / 16 * Math.PI, f = (v) => Math.sign(v) * Math.abs(v) ** (2 / square); return new THREE.Vector3(a * f(Math.cos(t)), b * f(Math.sin(t)), 0); }), true);
        const g = group(at(new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0033, 10, 20, Math.PI), frame), 0, b * 1.15, 0));
        for (const e of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.TubeGeometry(rim, 64, 0.0039, 10, true), frame), e * (a + 0.0105), b + 0.004, 0), at(new THREE.Mesh(new THREE.CircleGeometry(a, 24), lens), e * (a + 0.0105), b + 0.004, 0),
          at(new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.008, 0.13), frame), e * (2 * a + 0.013), b * 1.5, -0.066));
        return group(g);
      };
      const pair = () => { if (random() < 0.8) return thick(); const g = thing('round_spectacles', '', 0.95), frame = pick(frames); g.traverse((o) => { if (o.isMesh) o.material = o.material.name.endsWith('glass') ? lens : frame; }); return g; };
      return places((x, p) => {
        const g = group(at(block(WIDTH, 1.62, 0.03, back[p]), 0, 1.01, -0.1), at(block(WIDTH, 0.17, 0.3, white), 0, 0.085, 0), at(block(WIDTH, 0.04, 0.05, white), 0, 1.84, -0.09));
        for (let i = 0; i < 8; i++) {
          const y = 0.32 + i * 0.18; g.add(at(block(WIDTH - 0.06, 0.008, 0.17, ledge), 0, y - 0.004, 0));
          if (i === 3 && p !== 1) { const m = at(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.17, 0.004), new THREE.MeshStandardMaterial({ color: '#c9d6da', roughness: 0.15 })), (p - 1) * 0.36, y + 0.09, -0.05); g.add(m); } // a mirror to look at oneself in
          for (let k = 0; k < 6; k++) { const u = (k - 2.5) * 0.182; if (i === 3 && p !== 1 && Math.abs(u - (p - 1) * 0.36) < 0.2) continue; g.add(at(pair(), u, y, 0.02)); }
        }
        return at(g, x, 0, 0);
      });
    },
  };
}
