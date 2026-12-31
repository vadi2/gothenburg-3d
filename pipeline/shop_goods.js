// What greengrocers, bakeries, bookshops, florists, toy shops, electronics shops, pharmacies, opticians, hardware, music, pet, furniture and shoe shops, laundries and gyms have in the window, for pipeline/shop_stands.mjs: three places of 1.3 m each, and the tables of restaurants and cafés, desks and receptions: two of 1.95 m,
// on stands and shelves made here. The goods are CC0 models from Poly Haven, scans of Google Research (SCANS), or made here too (books, cartons, screens, bottles, most glasses, paint tins, instruments, handbags, all for pets, most of what is on the tables). Every function returns the things to photograph; x = 0 is the middle.
export const MODELS = ['croissant', 'hamburger_buns', 'carrot_cake', 'strawberry_chocolate_cake', 'food_apple_01', 'food_avocado_01', 'food_kiwi_01', 'food_lime_01',
  'food_pears_asian_01', 'food_pomegranate_01', 'lemon', 'bananas', 'sweet_potato', 'yellow_onion', 'wicker_basket_01', 'book_encyclopedia_set_01',
  'potted_plant_01', 'potted_plant_02', 'potted_plant_04', 'anthurium_botany_01', 'calathea_orbifolia_01', 'flower_gazania', 'planter_pot_clay',
  'american_football', 'baseball_01', 'rubber_duck_toy', 'chess_set', 'Ukulele_01', 'dutch_ship_medium', 'carved_wooden_elephant', 'horse_statue_01', 'dartboard',
  'gaming_console', 'boombox', 'television_02', 'classic_laptop', 'Camera_01', 'cassette_player', 'portable_cassette_player', 'round_spectacles', 'medical_tape',
  'Drill_01', 'cross_pein_hammer', 'wooden_hammer_01', 'handsaw_wood', 'pipe_wrench', 'adjustable_wrench', 'combination_wrench', 'pliers', 'tongue_groove_pliers', 'metal_toolbox', 'watering_can_metal_01',
  'wooden_bucket_01', 'hatchet', 'garden_gnome', 'vintage_oil_lamp', 'hand_plane_no4', 'pastic_torch_6v', 'bolt_cutters_01',
  'dining_chair_02', 'painted_wooden_chair_01', 'round_wooden_table_01', 'brass_candleholders', 'desk_lamp_arm_01', 'steel_frame_shelves_01',
  'modern_arm_chair_01', 'modern_coffee_table_01', 'pachira_aquatica_01',
  'mid_century_lounge_chair', 'modern_ceiling_lamp_01', 'side_table_tall_01', 'ornate_mirror_01', 'ceramic_vase_01', 'ceramic_vase_02', 'ceramic_vase_04', 'throw_pillows_01'];
// Scans of shoes and a hat from Google Research's Scanned Objects (CC BY 4.0), one shoe of each pair: our name, theirs, and how far to turn it to have its toe in front.
export const SCANS = { brogue: ['Great_Jones_Wingtip'], loafer: ['Mens_Gold_Cup_ASV_Dress_Casual_Venetian_in_Dark_Brown_Leather'], chukka: ['Colton_Wntr_Chukka_y4jO0I8JQFW'], pump: ['Chelsea_lo_fl_rdheel_zAQrnhlEfw8'],
  heel: ['Chelsea_BlkHeelPMP_DwxLtZNxLZZ'], strap: ['Hilary'], ankle: ['Rayna_BootieWP'], wedge: ['MARTIN_WEDGE_LACE_BOOT'], boot: ['W_Lou_z0dkC78niiZ', Math.PI / 2], canvas: ['Womens_Canvas_Bahama_in_White_4UyOhP6rYGO'], hat: ['DPC_Handmade_Hat_Brown'] };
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
  const paint = (color, roughness = 0.5, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness }), block = (w, h, d, material) => at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material), 0, h / 2, 0);
  const solid = (...size) => group(block(...size)); // placed by its foot, a block by its middle
  /** Upright, its middle at 0; `open`: without its ends, as for a label around a tin. */
  const cylinder = (r, h, segments, material, open = false) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, segments, 1, open), material);
  const lathe = (outline, segments, material) => new THREE.Mesh(new THREE.LatheGeometry(outline.map(([a, b]) => new THREE.Vector2(a, b)), segments), material);
  /** How high the boards of a shelf are, from its own points: the tops of its large level faces. */
  function levels(shelf) {
    const area = new Map(), [a, b, c] = [0, 1, 2].map(() => new THREE.Vector3());
    shelf.updateMatrixWorld(true);
    shelf.traverse((o) => {
      if (!o.isMesh) return;
      const { index, attributes: { position: p } } = o.geometry, at = (v, i) => v.fromBufferAttribute(p, index ? index.getX(i) : i).applyMatrix4(o.matrixWorld);
      for (let i = 0, n = index ? index.count : p.count; i < n; i += 3) {
        at(a, i); at(b, i + 1); at(c, i + 2);
        const up = b.clone().sub(a).cross(c.clone().sub(a)), size = up.length() / 2;
        if (up.y > 1.99 * size) { const y = a.y.toFixed(2); area.set(y, (area.get(y) ?? 0) + size); }
      }
    });
    return [...area].filter(([, size]) => size > 0.1).map(([y]) => +y).sort((p, q) => p - q);
  }
  const pick = (list) => list[Math.floor(random() * list.length)];
  /** What `draw(g)` paints on a canvas of w x h pixels, as a texture. */
  function drawn(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; return map;
  }
  /** Shelves of WIDTH x D metres at the `heights` between two sides, with a back; `fill(i)`: what stands on shelf i, from the lowest up. */
  function shelves(x, material, back, H, D, heights, fill) {
    const part = (w, h, d, m, px, y, z) => at(block(w, h, d, m), px, y, z);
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
  const turned = (thing, y, x = 0) => { const g = group(thing); g.rotation.set(x, y, 0); const box = new THREE.Box3().setFromObject(g, true); g.position.y = -box.min.y; return group(g); };
  /** A block with round edges of `r` metres, placed by its foot. */
  function slab(w, h, d, r, material) {
    const e = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3), a = w / 2 - e, b = h / 2 - e, c = Math.min(e, a, b) * 0.9, s = new THREE.Shape(); // the outline's own corners are round too
    [[a, -b, -1], [a, b, 0], [-a, b, 1], [-a, -b, 2]].forEach(([x, y, k]) => s.absarc(x - Math.sign(x) * c, y - Math.sign(y) * c, c, k * Math.PI / 2, (k + 1) * Math.PI / 2));
    return group(at(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d - 2 * e, bevelThickness: e, bevelSize: e, bevelSegments: 6, curveSegments: 6 }), material), 0, h / 2, e - d / 2));
  }
  const front = (thing) => thing.rotateX(Math.PI / 2); // what stood upright now points to the street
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
        guitar: () => turned(thing('Ukulele_01', '', 0.7), 0, -0.12), ship: () => turned(thing('dutch_ship_medium', '', 0.0125), Math.PI / 2),
        elephant: () => turned(thing('carved_wooden_elephant', '', 1.3), 0.25), horse: () => turned(thing('horse_statue_01', '', 1), 0.3), darts: () => turned(thing('dartboard', '', 0.72), 0, -0.1), blocks, games, game, rings,
      };
      const rows = [[['games', 'ball', 'games'], ['blocks', 'ducks', 'rings'], ['game', 'chess', 'game'], ['elephant', 'ship', 'horse']],
        [['game', 'game', 'darts', 'game'], ['ship', 'duck', 'blocks'], ['rings', 'baseballs', 'oval', 'elephant'], ['games', 'guitar', 'games']],
        [['ball', 'games', 'oval'], ['game', 'rings', 'game', 'horse'], ['ducks', 'games', 'blocks'], ['guitar', 'game', 'ship']]];
      return places((x, p) => shelves(x, white, wall[p], 1.72, 0.34, [0.07, 0.48, 0.88, 1.27], (i) => line(rows[p][i].map((k) => make[k]()), 0.05)));
    },

    screens() {
      const white = paint('#d9dbdc'), grey = paint('#5b6166'), black = paint('#121315', 0.3), alloy = paint('#b9bdc0', 0.35, 0.7);
      /** A glowing picture, hills under a sky: nobody's photo and nobody's logo. */
      const lit = (hue) => new THREE.MeshBasicMaterial({ map: drawn(512, 288, (g) => {
        const sky = g.createLinearGradient(0, 0, 0, 200); sky.addColorStop(0, `hsl(${hue} 60% 38%)`); sky.addColorStop(1, `hsl(${hue + 150} 65% 72%)`); g.fillStyle = sky; g.fillRect(0, 0, 512, 288);
        for (let k = 0; k < 4; k++) { const a = between(0, 6), b = between(0, 6); g.fillStyle = `hsl(${hue + 10 * k} 35% ${34 - 8 * k}%)`; g.beginPath(); g.moveTo(0, 288); for (let i = 0; i <= 512; i += 4) g.lineTo(i, 150 + 32 * k - 26 * Math.sin(i / 90 + a) - 11 * Math.sin(i / 31 + b)); g.lineTo(512, 288); g.fill(); }
      }) });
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
      const white = paint('#bcc4bf'), back = paint('#7f9f8b'), ink = ['#1f6b46', '#2f6d9a', '#c9683a', '#7a4a86', '#b8342c', '#4b9aa3', '#d0a640'].map((c) => paint(c)), paper = ['#dcdcd6', '#ccd6dc', '#dacfbc'].map((c) => paint(c));
      const amber = new THREE.MeshPhysicalMaterial({ color: '#7a3d12', roughness: 0.12, clearcoat: 1 });
      const bottle = (r, h, glass, cap, label) => group(lathe([[0, 0], [r * 0.94, 0], [r, 0.006], [r, h * 0.68], [r * 0.45, h * 0.8], [r * 0.45, h * 0.86], [0, h * 0.86]], 40, glass),
        at(cylinder(r * 0.52, h * 0.14, 32, cap), 0, h * 0.93, 0), at(cylinder(r + 0.0006, h * 0.36, 40, label, true), 0, h * 0.36, 0));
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
        return g;
      };
      const pair = () => { if (random() < 0.8) return thick(); const g = thing('round_spectacles', '', 0.95), frame = pick(frames); g.traverse((o) => { if (o.isMesh) o.material = o.material.name.endsWith('glass') ? lens : frame; }); return g; };
      return places((x, p) => {
        const g = group(at(block(WIDTH, 1.62, 0.03, back[p]), 0, 1.01, -0.1), at(block(WIDTH, 0.17, 0.3, white), 0, 0.085, 0), at(block(WIDTH, 0.04, 0.05, white), 0, 1.84, -0.09));
        for (let i = 0; i < 8; i++) {
          const y = 0.32 + i * 0.18, mirror = i === 3 && p !== 1; g.add(at(block(WIDTH - 0.06, 0.008, 0.17, ledge), 0, y - 0.004, 0));
          if (mirror) g.add(at(block(0.3, 0.17, 0.004, paint('#c9d6da', 0.15)), (p - 1) * 0.36, y + 0.09, -0.05)); // a mirror to look at oneself in
          for (let k = 0; k < 6; k++) { const u = (k - 2.5) * 0.182; if (mirror && Math.abs(u - (p - 1) * 0.36) < 0.2) continue; g.add(at(pair(), u, y, 0.02)); }
        }
        return at(g, x, 0, 0);
      });
    },

    tools() {
      const steel = paint('#9a9ea1', 0.4, 0.6), white = paint('#d8d5cc'), panel = [paint('#c9a878', 0.8), paint('#8a9599', 0.8), paint('#c9a878', 0.8)];
      const hues = ['#b8342c', '#d8a02a', '#2f6d9a', '#3f8a55', '#e6e0d2', '#d8693a', '#5b4a7a', '#4b9aa3'].map((c) => paint(c, 0.35));
      const tin = (size, hue) => group(at(cylinder(0.085 * size, 0.19 * size, 40, steel), 0, 0.095 * size, 0), at(cylinder(0.0858 * size, 0.13 * size, 40, white, true), 0, 0.09 * size, 0),
        at(cylinder(0.0866 * size, 0.06 * size, 40, hue, true), 0, 0.09 * size, 0), at(new THREE.Mesh(new THREE.TorusGeometry(0.083 * size, 0.004 * size, 10, 40), steel), 0, 0.19 * size, 0).rotateX(Math.PI / 2));
      const tins = (n, size) => () => { const g = new THREE.Group(); for (let k = 0; k < n; k++) g.add(at(tin(size, hues[(k + n) % 8]), k * 0.18 * size, 0, 0)); for (let k = 0; k < n - 1; k++) g.add(at(tin(size, hues[(k * 3 + 1) % 8]), (k + 0.5) * 0.18 * size, 0.197 * size, 0)); return g; };
      const make = {
        tins: tins(3, 1), more: tins(4, 0.8), few: tins(2, 1.1), drill: () => turned(thing('Drill_01', '', 1.1), 0.2), box: () => turned(thing('metal_toolbox', '', 0.9), 0.15), red: () => turned(thing('metal_toolbox', '', 0.9, '#e0604a'), -0.15), torch: () => turned(thing('pastic_torch_6v'), 0.6),
        can: () => turned(thing('watering_can_metal_01'), Math.PI / 2 - 0.2), bucket: () => thing('wooden_bucket_01', '_bucket_01', 0.75), gnome: () => turned(thing('garden_gnome', '', 0.62), 0.2), lamp: () => thing('vintage_oil_lamp', 'vintage_oil_lamp', 0.8), plane: () => turned(thing('hand_plane_no4', '', 0.95), 0.2),
      };
      /** Hung on the panel, its middle at x, y: the turns bring its flat side to the street and its head up. */
      const hung = (model, x, y, turn = [0, 0, 0], scale = 1.1) => { const t = thing(model, '', scale), g = group(t); t.position.y = -t.userData.size.y / 2; g.rotation.set(...turn); return at(g, x, y, -0.1); };
      const UP = [Math.PI / 2, 0, 0], SIDE = [0, Math.PI / 2, 0];
      const walls = [
        [['cross_pein_hammer', -0.46, 1.48], ['wooden_hammer_01', -0.3, 1.48], ['cross_pein_hammer', -0.14, 1.48], ['pipe_wrench', 0.06, 1.43], ['adjustable_wrench', 0.24, 1.5], ['adjustable_wrench', 0.37, 1.51, , 0.95], ['pliers', 0.49, 1.52, , 1.3], ['handsaw_wood', -0.16, 1.14, SIDE], ['pliers', 0.32, 1.14, , 1.4], ['tongue_groove_pliers', 0.47, 1.14, UP]],
        [['bolt_cutters_01', -0.44, 1.25, , 0.95], ['hatchet', -0.2, 1.46, SIDE], ['hatchet', 0.0, 1.46, SIDE], ['combination_wrench', 0.17, 1.46, UP, 1.1], ['combination_wrench', 0.27, 1.47, UP, 0.95], ['combination_wrench', 0.36, 1.48, UP, 0.8], ['combination_wrench', 0.44, 1.49, UP, 0.68], ['combination_wrench', 0.51, 1.5, UP, 0.56], ['handsaw_wood', 0.12, 1.12, SIDE]],
      ];
      const rows = [[['tins', 'few'], ['red', 'drill', 'torch']], [['box', 'more'], ['drill', 'torch', 'plane']], [['tins', 'bucket'], ['can', 'lamp', 'more'], ['more', 'gnome', 'few']]];
      return places((x, p) => {
        const g = shelves(x, p === 1 ? dark : pale, panel[p], 1.72, 0.34, [[0.08, 0.56], [0.08, 0.56], [0.08, 0.6, 1.14]][p], (i) => line(rows[p][i].map((k) => make[k]()), 0.05));
        for (const h of walls[p] ?? []) g.add(hung(...h));
        return g;
      });
    },

    music() {
      const black = new THREE.MeshPhysicalMaterial({ color: '#0d0d0f', roughness: 0.15, clearcoat: 1 }), chrome = paint('#c8ccd0', 0.25, 0.7), brass = paint('#d9aa4a', 0.3, 0.6);
      const white = paint('#e9e6de', 0.4), cloth = paint('#2a2b2e', 0.9), grille = paint('#6b655a', 0.9), neck = paint('#5a3520', 0.45), sheet = paint('#eae6da', 0.8);
      const rod = (a, b, r, m) => { const from = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(from), t = cylinder(r, d.length(), 16, m); t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); t.position.copy(from.addScaledVector(d, 0.5)); return t; };
      /** Flat, with a rounded edge, along a smooth outline; its back 6 mm behind z = 0. */
      const plate = (points, depth, m) => { const shape = new THREE.Shape(new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'catmullrom', 0.5).getPoints(120).map((v) => new THREE.Vector2(v.x, v.y))); return new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: depth - 0.012, bevelSize: 0.005, bevelThickness: 0.006, bevelSegments: 4, curveSegments: 60 }), m); };
      const both = (half) => [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
      /** Neck, head, pegs and strings, from the body at `y` upwards; `bridge`: where the strings end. */
      const strung = (y, z, bridge, m = neck) => { const g = group(at(solid(0.052, 0.42, 0.02, m), 0, y, z), at(solid(0.075, 0.15, 0.016, m), 0, y + 0.42, z - 0.004)); for (let i = 0; i < 6; i++) g.add(at(solid(0.0016, y + 0.46 - bridge, 0.0016, chrome), (i - 2.5) * 0.0085, bridge, z + 0.013), at(solid(0.02, 0.012, 0.012, chrome), (i % 2 ? 1 : -1) * 0.045, y + 0.45 + 0.04 * (i >> 1), z - 0.004)); return g; };
      const acoustic = (tint) => { const top = wood(tint); top.map = null; top.roughness = 0.3; return group(plate(both([[0, 0], [0.11, 0.012], [0.185, 0.09], [0.18, 0.18], [0.125, 0.28], [0.135, 0.37], [0.12, 0.44], [0, 0.475]]), 0.1, top), at(new THREE.Mesh(new THREE.CircleGeometry(0.047, 40), cloth), 0, 0.31, 0.0975), at(new THREE.Mesh(new THREE.RingGeometry(0.05, 0.058, 40), white), 0, 0.31, 0.0975), at(solid(0.13, 0.02, 0.01, neck), 0, 0.13, 0.1), strung(0.42, 0.1, 0.14)); };
      const electric = (color) => group(plate([[0, 0], [0.12, 0.015], [0.165, 0.09], [0.12, 0.19], [0.13, 0.27], [0.165, 0.37], [0.125, 0.385], [0.07, 0.31], [0, 0.3], [-0.07, 0.31], [-0.13, 0.41], [-0.17, 0.39], [-0.135, 0.27], [-0.125, 0.19], [-0.17, 0.09], [-0.12, 0.015]], 0.04, paint(color, 0.15)),
        at(plate([[0.03, 0.06], [0.1, 0.08], [0.075, 0.18], [0.085, 0.27], [0, 0.285], [-0.08, 0.28], [-0.06, 0.18], [-0.05, 0.1]], 0.014, white), 0, 0, 0.034), ...[0.12, 0.17, 0.22].map((y) => at(solid(0.075, 0.018, 0.012, black), 0, y, 0.05)), at(solid(0.075, 0.02, 0.012, chrome), 0, 0.07, 0.05), strung(0.27, 0.05, 0.08, paint('#c79a62', 0.4)));
      const amp = (w, h) => group(solid(w, h, 0.22, cloth), at(solid(w * 0.9, h * 0.68, 0.005, grille), 0, h * 0.06, 0.111), at(solid(w * 0.9, h * 0.1, 0.005, brass), 0, h * 0.82, 0.111), ...[0, 1, 2, 3, 4].map((k) => at(cylinder(0.008, 0.012, 20, black), (k - 2) * w * 0.15, h * 0.87, 0.12).rotateX(Math.PI / 2)));
      const hang = (guitar, x, y, z = -0.13) => { const g = group(guitar); g.scale.setScalar(0.94); return at(g, x, y, z); };
      const guitars = () => group(board(WIDTH, 1.98, 0.02, dark, 0, 0.99, -0.17), ...[-0.02, 0.98].map((y) => at(solid(WIDTH, 0.03, 0.03, black), 0, y + 0.92, -0.15)),
        hang(electric('#a3231d'), -0.4, 1.06), hang(acoustic('#d79a55'), 0, 1.0), hang(electric('#2c6e78'), 0.4, 1.06), hang(acoustic('#8d4a22'), -0.36, 0.05, -0.02), at(amp(0.42, 0.4), 0.02, 0, 0.02), at(amp(0.28, 0.27), 0.02, 0.4, 0.02), hang(electric('#e0c07a'), 0.41, 0.06, 0));
      const drums = () => {
        const shell = new THREE.MeshPhysicalMaterial({ color: '#8c1c22', roughness: 0.25, clearcoat: 1 });
        const drum = (r, h) => group(cylinder(r, h, 56, shell, true), ...[-1, 1].flatMap((s) => [at(cylinder(r * 0.985, 0.004, 56, white), 0, s * h * 0.5, 0), at(new THREE.Mesh(new THREE.TorusGeometry(r + 0.004, 0.008, 12, 56), chrome), 0, s * (h / 2 - 0.006), 0).rotateX(Math.PI / 2)]),
          ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => at(cylinder(0.006, h * 0.7, 8, chrome), (r + 0.01) * Math.sin(k * Math.PI / 4 + 0.2), 0, (r + 0.01) * Math.cos(k * Math.PI / 4 + 0.2))));
        const cymbal = (x, y, z, r, tilt) => { const c = lathe([[0, 0.022], [r * 0.18, 0.018], [r * 0.24, 0.008], [r, 0], [r, -0.002], [0, 0.004]], 64, brass); c.rotation.set(0.35, 0, tilt); return group(at(c, x, y, z), rod([x, 0.2, z], [x, y + 0.04, z], 0.008, chrome), ...[0, 2.1, 4.2].map((a) => rod([x, 0.2, z], [x + 0.13 * Math.sin(a), 0, z + 0.13 * Math.cos(a)], 0.006, chrome))); };
        const feet = (x, z, r, y) => [0.5, 2.6, 4.7].map((a) => at(cylinder(0.007, y, 16, chrome), x + r * Math.sin(a), y / 2, z + r * Math.cos(a)));
        return group(at(drum(0.25, 0.32), 0, 0.26, 0).rotateX(Math.PI / 2), at(drum(0.125, 0.17), -0.14, 0.66, -0.02).rotateX(0.35), at(drum(0.14, 0.19), 0.15, 0.66, -0.02).rotateX(0.35), at(drum(0.165, 0.3), 0.4, 0.33, 0.02), ...feet(0.4, 0.02, 0.17, 0.4), at(drum(0.155, 0.12), -0.4, 0.52, 0.02).rotateX(0.12), ...feet(-0.4, 0.02, 0.1, 0.46), cymbal(-0.38, 1.0, -0.12, 0.19, 0.1), cymbal(0.37, 1.12, -0.14, 0.21, -0.14));
      };
      const piano = () => {
        const g = group(solid(WIDTH, 1.16, 0.26, black), at(solid(WIDTH, 0.03, 0.31, black), 0, 1.16, 0), at(solid(WIDTH, 0.07, 0.46, black), 0, 0.6, 0.1), at(solid(0.92, 0.36, 0.01, black), 0, 0.14, 0.133), ...[-1, 1].flatMap((s) => [at(solid(0.045, 0.16, 0.46, black), s * (WIDTH / 2 - 0.0225), 0.6, 0.1), at(solid(0.045, 0.6, 0.05, black), s * (WIDTH / 2 - 0.03), 0, 0.29)]));
        const keys = 42, w = (WIDTH - 0.1) / keys;
        for (let k = 0; k < keys; k++) { const u = (k - (keys - 1) / 2) * w; g.add(at(solid(w - 0.0015, 0.02, 0.15, white), u, 0.67, 0.235)); if (![2, 6].includes(k % 7)) g.add(at(solid(w * 0.55, 0.03, 0.09, black), u + w / 2, 0.675, 0.205)); }
        for (const s of [-1, 1]) { // the music, open on its stand
          const map = drawn(210, 297, (d) => {
            d.fillStyle = '#efeade'; d.fillRect(0, 0, 210, 297); d.fillStyle = '#222';
            for (let l = 0; l < 7; l++) { for (let i = 0; i < 5; i++) d.fillRect(14, 28 + l * 37 + i * 5, 182, 1); for (let u = 24; u < 190; u += between(9, 20)) { const v = 28 + l * 37 + between(0, 20); d.beginPath(); d.ellipse(u, v, 3.6, 2.6, -0.3, 0, 7); d.fill(); d.fillRect(u + 3, v - 15, 1, 15); } }
          });
          const page = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.28), new THREE.MeshStandardMaterial({ map, roughness: 0.8 })); page.rotation.set(-0.2, s * -0.06, 0); g.add(at(page, s * 0.102, 0.9, 0.17));
        }
        const beat = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.055, 0.2, 4, 1), wood('#8d5a30')); beat.rotation.y = Math.PI / 4; g.add(at(beat, 0.42, 1.29, 0));
        g.add(at(turned(thing('Ukulele_01', '', 0.72), 0, -0.1), -0.36, 1.19, 0.03), ...[sheet, neck, white, paint('#3f8a55'), sheet].map((m, k) => at(solid(0.21, 0.012, 0.16, m), 0.08, 1.19 + k * 0.012, 0)));
        return g;
      };
      return places((x, i) => at([guitars, drums, piano][i](), x, 0, i === 2 ? -0.08 : 0));
    },

    pets() {
      const white = paint('#d9d6cd'), back = paint('#7fa0a3'), plush = paint('#b9a58a', 1), dim = paint('#4a4038', 1), steel = paint('#b9bdc0', 0.3, 0.6);
      const hues = ['#b8342c', '#d8892a', '#2f6d9a', '#3f8a55', '#7a4a86', '#4b9aa3'], colours = hues.map((c) => paint(c));
      const paw = (d, x, y, r) => { d.beginPath(); d.ellipse(x, y + r * 0.35, r * 0.62, r * 0.5, 0, 0, 7); for (const [a, b] of [[-0.75, -0.25], [-0.28, -0.68], [0.28, -0.68], [0.75, -0.25]]) { d.moveTo(x + a * r, y + b * r); d.ellipse(x + a * r, y + b * r, r * 0.22, r * 0.29, 0, 0, 7); } d.fill(); };
      const bag = (w, h, hue, second) => { // a sack of food: filled in the middle, flat along its seams
        const H = Math.round(200 * h / w), map = drawn(200, H, (d) => {
          d.fillStyle = hue; d.fillRect(0, 0, 200, H); d.fillStyle = second; d.beginPath(); d.ellipse(100, H * 0.62, 78, H * 0.2, 0, 0, 7); d.fill(); d.fillRect(30, H * 0.17, 140, H * 0.07); d.fillRect(55, H * 0.28, 90, H * 0.035); d.fillStyle = hue; paw(d, 100, H * 0.61, 44);
        });
        map.anisotropy = 8;
        const geo = new THREE.BoxGeometry(w, h, 0.012, 16, 20, 1), pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) { const u = pos.getX(i) / w * 2, v = pos.getY(i) / h * 2, full = (1 - Math.abs(u) ** 3) * (1 - Math.abs(v) ** 5); pos.setZ(i, pos.getZ(i) + Math.sign(pos.getZ(i)) * w * 0.17 * full); }
        geo.computeVertexNormals(); return at(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, roughness: 0.35 })), 0, h / 2, 0);
      };
      const bags = (n, w, h, k) => () => group(...Array.from({ length: n }, (_, i) => at(turned(bag(w, h, hues[k], i % 2 ? '#efe6d0' : '#f3ecd8'), between(-0.1, 0.1), -0.06), i * w * 1.02, 0, 0)));
      const tin = (hue) => group(at(cylinder(0.036, 0.075, 32, steel), 0, 0.0375, 0), at(cylinder(0.0364, 0.062, 32, hue, true), 0, 0.0375, 0), at(cylinder(0.0368, 0.02, 32, white, true), 0, 0.04, 0));
      const tins = () => { const h = pick(colours), g = new THREE.Group(); for (let l = 0; l < 3; l++) for (let k = 0; k < 4; k++) g.add(at(tin(h), k * 0.077, l * 0.076, 0)); return g; };
      const bowl = () => lathe([[0, 0.012], [0.07, 0.014], [0.088, 0.062], [0.095, 0.062], [0.115, 0], [0, 0]], 48, pick(colours));
      const bowls = () => group(...[0, 1, 2].map((k) => at(bowl(), 0, k * 0.056, 0)));
      const balls = () => group(...[[-0.066, 0.035, 0], [0.004, 0.035, 0.03], [0.07, 0.035, 0], [-0.03, 0.095, 0.01], [0.037, 0.095, 0.01]].map(([a, b, c], k) => at(new THREE.Mesh(new THREE.SphereGeometry(0.034, 28, 20), colours[k]), a, b, c)));
      const leads = () => Array.from({ length: 9 }, (_, k) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.0055, 10, 40), colours[k * 5 % 6]); m.scale.y = between(3.2, 3.9); return at(m, (k - 4) * 0.115, 1.68 - 0.045 * m.scale.y, -0.12); });
      const tank = () => { // an aquarium, lit from its lid
        const W = 1.06, H = 0.46, D = 0.3, map = drawn(256, 256, (d) => { const deep = d.createLinearGradient(0, 0, 0, 256); deep.addColorStop(0, '#7fc4cf'); deep.addColorStop(0.5, '#2f7f92'); deep.addColorStop(1, '#123f4e'); d.fillStyle = deep; d.fillRect(0, 0, 256, 256); });
        const water = new THREE.MeshBasicMaterial({ map }), black = paint('#141618'), glow = (color, share = 0.25) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, emissive: color, emissiveIntensity: share });
        const g = group(at(new THREE.Mesh(new THREE.PlaneGeometry(W, H), water), 0, H / 2, -D / 2), ...[-1, 1].map((s) => at(new THREE.Mesh(new THREE.PlaneGeometry(D, H), water), s * W / 2, H / 2, 0).rotateY(-s * Math.PI / 2)), at(solid(W + 0.02, 0.06, D + 0.02, black), 0, H, 0), at(solid(W + 0.02, 0.018, D + 0.02, black), 0, -0.018, 0), at(solid(W, 0.05, D, glow('#b39a6d', 0.1)), 0, 0, 0));
        for (const s of [-1, 1]) g.add(at(solid(0.008, H, 0.008, black), s * W / 2, 0, D / 2));
        for (let k = 0; k < 110; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(between(0.006, 0.014), 10, 8), glow(pick(['#c8b287', '#a98d5e', '#8b7a5c', '#d8cba8']), 0.08)); g.add(at(s, between(-0.51, 0.51), 0.05, between(-0.12, 0.14))); }
        for (const [x, r, z] of [[-0.3, 0.075, -0.03], [-0.19, 0.05, 0.03], [0.24, 0.085, -0.05], [0.35, 0.05, 0.02]]) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), glow('#5b5f5c', 0.1)); s.scale.set(1.2, 0.85, 0.8); s.rotation.set(between(0, 3), between(0, 3), 0); s.material.flatShading = true; g.add(at(s, x, 0.05 + r * 0.5, z)); }
        const leaf = (x, z, h, bend, color) => { const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, 0.04, z), new THREE.Vector3(x + bend * 0.2, 0.04 + h * 0.6, z), new THREE.Vector3(x + bend, 0.04 + h, z)), geo = new THREE.TubeGeometry(curve, 16, 0.011, 6), pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) { const t = Math.floor(i / 7) / 16, m = curve.getPoint(t), wide = Math.sin(Math.PI * (0.12 + 0.86 * t)); pos.setXYZ(i, m.x + (pos.getX(i) - m.x) * wide, pos.getY(i), m.z + (pos.getZ(i) - m.z) * 0.25); } geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, glow(color))); };
        for (const [x, n, h, color] of [[-0.43, 9, 0.34, '#4f9a3c'], [-0.07, 7, 0.2, '#7fb04a'], [0.08, 6, 0.3, '#3f8a45'], [0.45, 9, 0.32, '#5fa044'], [-0.22, 6, 0.24, '#a8483c']]) for (let k = 0; k < n; k++) leaf(x + between(-0.05, 0.05), between(-0.1, 0.02), h * between(0.7, 1.05), between(-0.06, 0.06), color);
        for (const [x, y, s, turn, color] of [[-0.27, 0.3, 1.1, 1, '#f08a2c'], [-0.13, 0.36, 0.9, 1, '#f08a2c'], [0.02, 0.24, 1.2, -1, '#f0a23c'], [0.2, 0.33, 0.8, -1, '#4fb0e0'], [0.27, 0.37, 0.8, -1, '#4fb0e0'], [0.32, 0.31, 0.8, -1, '#4fb0e0'], [-0.36, 0.2, 0.9, 1, '#e9e0c0'], [0.12, 0.15, 0.9, 1, '#e05a3c']]) {
          const m = glow(color, 0.45), body = new THREE.Mesh(new THREE.SphereGeometry(0.03, 24, 16), m), tail = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.034, 3), m), fin = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.024, 3), m); body.scale.set(1, 0.6, 0.32); tail.rotation.z = -Math.PI / 2; tail.scale.z = fin.scale.z = 0.15;
          const f = group(body, at(tail, -0.038, 0, 0), at(fin, -0.004, 0.022, 0), at(new THREE.Mesh(new THREE.SphereGeometry(0.0035, 10, 8), black), 0.02, 0.004, 0.0075)); f.scale.set(s * turn, s, s); m.side = THREE.DoubleSide; g.add(at(f, x, y, between(0.02, 0.1)));
        }
        return g;
      };
      const tree = () => { // for cats to climb and scratch
        const rope = (h) => { const map = drawn(8, 16, (d) => { d.fillStyle = '#c9a873'; d.fillRect(0, 0, 8, 16); d.fillStyle = '#8f713f'; d.fillRect(0, 0, 8, 5); }); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(1, h / 0.012); return new THREE.MeshStandardMaterial({ map, roughness: 1 }); };
        const post = (x, z, y, h) => at(cylinder(0.04, h, 28, rope(h)), x, y + h / 2, z), soft = (w, h, dp) => { const s = new THREE.Shape(), r = 0.05; s.moveTo(-w / 2 + r, -dp / 2); for (const [a, b, e] of [[1, -1, 0], [1, 1, 1], [-1, 1, 2], [-1, -1, 3]]) s.absarc(a * (w / 2 - r), b * (dp / 2 - r), r, (e - 1) * Math.PI / 2, e * Math.PI / 2); const geo = new THREE.ExtrudeGeometry(s, { depth: h - 0.02, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 4 }); geo.rotateX(-Math.PI / 2); geo.translate(0, 0.01, 0); return new THREE.Mesh(geo, plush); };
        const hole = new THREE.Mesh(new THREE.CircleGeometry(0.09, 40), dim), ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 12, 40), plush), string = solid(0.003, 0.16, 0.003, dim), rest = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 16, 44), plush); rest.rotation.x = Math.PI / 2;
        return group(soft(0.62, 0.04, 0.4), post(-0.2, 0, 0.04, 0.5), post(0.2, 0, 0.04, 0.32), at(soft(0.36, 0.32, 0.32), 0.14, 0.36, 0), at(hole, 0.14, 0.52, 0.175), at(ring, 0.14, 0.52, 0.17), at(soft(0.34, 0.035, 0.32), -0.18, 0.54, 0), post(-0.2, 0, 0.575, 0.75), post(0.16, 0, 0.68, 0.32), at(soft(0.3, 0.035, 0.28), 0.16, 1.0, 0), at(rest, -0.18, 1.37, 0), at(soft(0.27, 0.03, 0.27), -0.18, 1.32, 0), at(string, 0.24, 0.84, 0.12), at(new THREE.Mesh(new THREE.SphereGeometry(0.028, 24, 16), colours[0]), 0.24, 0.83, 0.12));
      };
      const bed = (hue) => { const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.055, 20, 56), paint(hue, 1)), pad = new THREE.Mesh(new THREE.SphereGeometry(0.17, 36, 20), paint('#e2d8c4', 1)); rim.rotation.x = Math.PI / 2; pad.scale.y = 0.28; return group(at(rim, 0, 0.055, 0), at(pad, 0, 0.05, 0)); };
      const make = { sacks: bags(3, 0.33, 0.5, 0), more: bags(3, 0.33, 0.5, 5), small: bags(4, 0.2, 0.3, 3), orange: bags(4, 0.2, 0.3, 1), pair: bags(2, 0.23, 0.33, 4), tins, bowls, balls };
      const rows = [[['sacks'], ['bowls', 'tins', 'pair'], ['balls', 'small']], [['more'], [], ['orange', 'balls']]];
      return places((x, p) => {
        if (p === 2) return group(at(tree(), x - 0.22, 0, -0.02), at(bed('#5f7f88'), x + 0.36, 0, 0.09), at(turned(bag(0.3, 0.46, hues[3], '#efe6d0'), -0.15, -0.08), x + 0.38, 0, -0.17));
        const g = shelves(x, white, back, 1.72, 0.36, p ? [0.08, 0.64, 1.28] : [0.08, 0.64, 1.02], (i) => (p && i === 1 ? [at(tank(), 0, 0.018, 0)] : line(rows[p][i].map((k) => make[k]()), 0.05)));
        if (!p) g.add(...leads());
        return g;
      });
    },

    /** Laid tables of restaurants and cafés, two places of 1.95 m: a square one with dark leather chairs, a round one with wooden chairs. */
    tables() {
      const china = paint('#ece8de', 0.25), linen = paint('#f1ece0', 0.95), steel = paint('#c9cbcd', 0.25, 1), clear = new THREE.MeshStandardMaterial({ color: '#dfe8ea', roughness: 0.05, transparent: true, opacity: 0.16, side: THREE.DoubleSide }), red = paint('#4a0f16', 0.15);
      const flame = new THREE.MeshBasicMaterial({ color: '#ffd9a0' }), glow = new THREE.MeshStandardMaterial({ color: '#7a3a1c', emissive: '#b5561f', emissiveIntensity: 0.5, roughness: 0.3 });
      const plate = (r) => lathe([[0, 0.006], [r * 0.62, 0.006], [r, 0.02], [r, 0.023], [r * 0.6, 0.01], [0, 0.01]], 56, china);
      const wine = (full) => group(lathe([[0, 0], [0.034, 0.002], [0.005, 0.008], [0.0035, 0.09], [0.022, 0.105], [0.037, 0.14], [0.036, 0.17], [0.029, 0.215]], 40, clear), ...(full ? [lathe([[0, 0.096], [0.021, 0.107], [0.0355, 0.14], [0, 0.14]], 40, red)] : []));
      const tumbler = () => lathe([[0, 0.003], [0.028, 0.003], [0.034, 0.1]], 36, clear);
      const napkin = () => group(solid(0.085, 0.012, 0.17, linen), at(solid(0.08, 0.008, 0.165, linen), 0.003, 0.012, 0));
      const cutlery = (s) => at(solid(0.018, 0.003, 0.2, steel), s, 0, 0);
      const light = () => group(lathe([[0, 0.002], [0.024, 0.002], [0.031, 0.025], [0.028, 0.055]], 36, glow), at(new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 10), flame), 0, 0.055, 0));
      const cup = () => group(lathe([[0, 0.004], [0.045, 0.006], [0.07, 0.016]], 44, china), lathe([[0.022, 0.012], [0.036, 0.035], [0.041, 0.068], [0.037, 0.068], [0.02, 0.02]], 40, china), at(new THREE.Mesh(new THREE.CircleGeometry(0.038, 32), paint('#4a2d1b', 0.3)).rotateX(-Math.PI / 2), 0, 0.06, 0), at(new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0045, 10, 24), china), 0.052, 0.042, 0));
      const posy = () => group(lathe([[0, 0], [0.028, 0.002], [0.034, 0.04], [0.014, 0.085], [0.018, 0.11]], 36, paint('#5f7f86', 0.3)), ...Array.from({ length: 9 }, (_, k) => { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(between(0.013, 0.02), 1), paint(k % 3 ? '#e9dfca' : '#4f6b3c', 0.9)); return at(f, between(-0.04, 0.04), between(0.13, 0.2), between(-0.03, 0.03)); }));
      const seat = (model, x, turn, tint) => { const c = thing(model, '', 1, tint); c.rotation.y = turn; return at(c, x, 0, 0); };
      /** The place of one guest on the side `s` (-1 or 1) of the square table. */
      const laid = (s) => { const g = group(plate(0.13), at(napkin(), 0, 0.012, 0), cutlery(-0.165), cutlery(0.165)); g.rotation.y = s * Math.PI / 2; return at(g, s * 0.25, 0, 0); };
      const square = () => {
        const top = 0.75, legs = [-1, 1].flatMap((a) => [-1, 1].map((b) => at(solid(0.045, top - 0.03, 0.045, dark), a * 0.35, 0, b * 0.3)));
        return group(board(0.8, 0.035, 0.7, dark, 0, top - 0.0175, 0), board(0.7, 0.07, 0.6, dark, 0, top - 0.07, 0), ...legs,
          at(group(laid(-1), laid(1), at(wine(true), -0.13, 0, -0.2), at(wine(false), 0.13, 0, 0.17), at(tumbler(), -0.2, 0, 0.2), at(tumbler(), 0.22, 0, -0.2), at(light(), 0.02, 0, 0.03), at(thing('brass_candleholders', 'brass_candleholder_01', 0.8), -0.02, 0, -0.14)), 0, top, 0),
          seat('dining_chair_02', -0.62, Math.PI / 2 - 0.12), seat('dining_chair_02', 0.62, -Math.PI / 2 - 0.2));
      };
      const round = () => {
        const table = thing('round_wooden_table_01', '', [0.54, 0.735, 0.54]), top = table.userData.size.y;
        return group(table, at(group(at(cup(), -0.2, 0, 0.06), at(cup(), 0.19, 0, 0.1), at(plate(0.09), 0.2, 0, -0.1), at(posy(), 0, 0, -0.06), at(light(), 0.02, 0, 0.16), at(tumbler(), -0.13, 0, -0.17)), 0, top, 0),
          seat('painted_wooden_chair_01', -0.62, Math.PI / 2 - 0.35, '#5a3a25'), seat('painted_wooden_chair_01', 0.62, -Math.PI / 2 + 0.3, '#5a3a25'));
      };
      return [square, round].map((make, i) => at(make(), (i - 0.5) * 1.95, 0, 0));
    },
    /** Offices, banks and print shops, two places of 1.95 m: a desk that goes up and down with two screens, and a shelf of binders with a plant beside it. */
    desks() {
      const white = paint('#dcdad4', 0.4), grey = paint('#8d9194', 0.4, 0.4), black = paint('#17181a', 0.45), cloth = paint('#3f4a52', 0.95), paper = paint('#efeee9', 0.9);
      /** A letter or a table of figures on a screen: lines too small to read. */
      const page = (table) => new THREE.MeshBasicMaterial({ map: drawn(512, 300, (g) => {
        g.fillStyle = '#e9ecee'; g.fillRect(0, 0, 512, 300); g.fillStyle = '#35566d'; g.fillRect(0, 0, 512, 22); g.fillStyle = '#d3d9dd'; g.fillRect(0, 22, 70, 278);
        if (table) for (let y = 40; y < 285; y += 14) for (let x = 84; x < 490; x += 52) { g.fillStyle = y === 40 ? '#5c7f97' : '#7d868c'; g.fillRect(x, y, between(16, 42), 5); }
        else { g.fillStyle = '#fff'; g.fillRect(150, 34, 280, 266); g.fillStyle = '#878e93'; for (let y = 56; y < 290; y += 11) if (y % 77) g.fillRect(172, y, between(150, 236), 4); }
      }) });
      const screen = (table, turn) => { const s = group(at(solid(0.22, 0.012, 0.17, black), 0, 0, 0), at(solid(0.045, 0.2, 0.02, black), 0, 0.01, -0.03), at(solid(0.56, 0.335, 0.022, black), 0, 0.12, 0), at(new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.315), page(table)), 0, 0.2875, 0.0125)); s.rotation.y = turn; return s; };
      const chair = () => {
        const W = 0.22, H = 0.25, R = 0.11, edge = new THREE.Shape().moveTo(R - W, -H).lineTo(W - R, -H).quadraticCurveTo(W, -H, W, R - H).lineTo(W * 0.9, H - R).quadraticCurveTo(W * 0.88, H, W * 0.88 - R, H).lineTo(R - W * 0.88, H).quadraticCurveTo(-W * 0.88, H, -W * 0.9, H - R).lineTo(-W, R - H).quadraticCurveTo(-W, -H, R - W, -H);
        const back = new THREE.Mesh(new THREE.ExtrudeGeometry(edge, { depth: 0.03, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 5, curveSegments: 16 }), cloth);
        const seat = lathe([[0, 0], [0.2, 0], [0.245, 0.03], [0.24, 0.07], [0, 0.085]], 48, cloth), wheels = Array.from({ length: 5 }, (_, k) => { const a = k * 1.2566, arm = solid(0.045, 0.03, 0.3, black); arm.rotation.y = a; at(arm, Math.sin(a) * 0.15, 0.065, Math.cos(a) * 0.15);
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.045, 24).rotateZ(Math.PI / 2), black); wheel.rotation.y = a + 0.6; return [arm, at(wheel, Math.sin(a) * 0.29, 0.03, Math.cos(a) * 0.29)]; }).flat();
        return group(...wheels, at(lathe([[0.028, 0], [0.028, 0.2], [0.018, 0.2], [0.018, 0.36]], 24, grey), 0, 0.08, 0), at(seat, 0, 0.42, 0), at(solid(0.05, 0.34, 0.02, black), 0, 0.42, 0.25), at(back, 0, 0.87, 0.2),
          ...[-1, 1].flatMap((s) => [at(solid(0.03, 0.2, 0.05, black), s * 0.27, 0.46, 0.02), at(solid(0.06, 0.025, 0.24, black), s * 0.27, 0.66, 0.02)]));
      };
      const desk = () => {
        const top = 0.74, pile = (n) => group(...Array.from({ length: n }, (_, k) => { const p = at(solid(0.21, 0.004, 0.297, paper), between(-0.006, 0.006), k * 0.005, 0); p.rotation.y = between(-0.08, 0.08); return p; })), seat = chair(), lamp = thing('desk_lamp_arm_01', '', 0.72);
        seat.rotation.y = 0.45; lamp.rotation.y = 0.5;
        return group(board(1.5, 0.028, 0.72, pale, 0, top - 0.014, 0), ...[-1, 1].flatMap((s) => [at(solid(0.08, top - 0.05, 0.05, white), s * 0.6, 0.02, 0), at(solid(0.07, 0.025, 0.66, white), s * 0.6, 0, 0)]), at(solid(1.2, 0.05, 0.03, white), 0, top - 0.09, 0),
          at(group(at(screen(true, 0.16), -0.3, 0, -0.12), at(screen(false, -0.16), 0.29, 0, -0.12), at(solid(0.42, 0.016, 0.13, black), -0.05, 0, 0.17), at(solid(0.06, 0.025, 0.1, black), 0.24, 0, 0.17), at(pile(7), -0.55, 0, 0.12),
            at(lathe([[0, 0], [0.036, 0], [0.04, 0.09], [0.036, 0.09], [0.033, 0.01]], 36, paint('#a8482f', 0.35)), 0.43, 0, 0.16), at(lamp, 0.62, 0, -0.12)), 0, top, 0), at(seat, 0.04, 0, 0.5));
      };
      const files = () => {
        const { x, y, z } = thing('steel_frame_shelves_01').userData.size, shelf = thing('steel_frame_shelves_01', '', [1 / x, 1.85 / y, 0.4 / z]), g = group(at(shelf, -0.3, 0, -0.1)), box = new THREE.Box3().setFromObject(shelf, true), size = box.getSize(new THREE.Vector3()), inks = ['#27405a', '#27405a', '#8c2f2b', '#1f2022', '#5f6b3e', '#c9c6bd'].map((c) => paint(c, 0.55));
        const BOARDS = levels(shelf);
        BOARDS.slice(0, -1).forEach((y, k) => {
          const ink = inks[(k * 2) % inks.length], end = size.x / 2 - 0.07;
          for (let x = -end + 0.04; x < end - 0.04; x += 0.079) {
            if (random() < 0.13) continue; // one is out
            const b = group(solid(0.074, 0.318, 0.285, random() < 0.75 ? ink : pick(inks)), at(solid(0.052, 0.12, 0.003, paper), 0, 0.15, 0.143), at(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.003, 20).rotateX(Math.PI / 2), grey), 0, 0.06, 0.144));
            g.add(at(b, -0.3 + x, y, between(-0.02, 0)));
          }
        });
        return group(g, at(thing('potted_plant_02', '', 1), 0.56, 0, 0.05));
      };
      return [desk, files].map((make, i) => at(make(), (i - 0.5) * 1.95, 0, 0));
    },
    /** Surgeries, dentists and wellness, two places of 1.95 m: the desk where one says who one is, and two armchairs with magazines and a plant. */
    waiting() {
      const white = paint('#e6e4de', 0.35), green = paint('#7d9a8c', 0.6), black = paint('#17181a', 0.45), steel = paint('#c2c5c7', 0.3, 0.8), paper = paint('#efeee9', 0.9);
      const orchid = () => group(lathe([[0, 0], [0.05, 0], [0.065, 0.11], [0.058, 0.11], [0.05, 0.09]], 40, white), ...[-1, 1].flatMap((s) => {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 12).scale(1, 0.14, 0.42), paint('#3f6236', 0.5)); leaf.rotation.z = s * 0.35;
        const stalk = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(s * 0.02, 0.44, 0), new THREE.Vector3(s * 0.17, 0.47, 0.03));
        return [at(leaf, s * 0.06, 0.13, 0.01), new THREE.Mesh(new THREE.TubeGeometry(stalk, 24, 0.0035, 8), paint('#55703c', 0.6)), ...[0.55, 0.68, 0.8, 0.9, 1].flatMap((k) => {
          const c = stalk.getPoint(k), petals = Array.from({ length: 5 }, (_, i) => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8).scale(1, 0.75, 0.2), paint('#efe6ea', 0.6)), a = i * 1.2566 + k; p.rotation.z = a; return at(p, c.x + Math.cos(a) * 0.017, c.y + Math.sin(a) * 0.017, c.z + 0.012); });
          return [...petals, at(new THREE.Mesh(new THREE.SphereGeometry(0.007, 10, 8), paint('#a8447a', 0.5)), c.x, c.y, c.z + 0.02)];
        })];
      }));
      const desk = () => {
        const W = 1.55, D = 0.62, top = 1.08, slats = Array.from({ length: 26 }, (_, k) => board(0.034, top - 0.16, 0.022, pale, (k - 12.5) * 0.0585, 0.08 + (top - 0.16) / 2, D / 2));
        const screen = group(at(solid(0.2, 0.012, 0.16, black), 0, 0, 0), at(solid(0.05, 0.2, 0.02, steel), 0, 0.01, 0.03), at(solid(0.54, 0.33, 0.025, black), 0, 0.09, 0)), soap = group(lathe([[0, 0], [0.032, 0], [0.032, 0.12], [0.012, 0.14], [0.012, 0.165]], 36, new THREE.MeshStandardMaterial({ color: '#cfe0e4', roughness: 0.1 })), at(solid(0.018, 0.012, 0.055, white), 0, 0.165, 0.015));
        screen.rotation.y = 0.25;
        return group(at(solid(W - 0.02, top - 0.1, D - 0.03, green), 0, 0.06, 0), at(solid(W - 0.12, 0.06, D - 0.12, black), 0, 0, 0), ...slats, at(solid(W + 0.06, 0.04, D + 0.06, white), 0, top - 0.04, 0),
          at(group(at(screen, -0.32, 0, -0.08), at(soap, 0.1, 0, 0.14), at(orchid(), 0.52, 0, -0.04), ...[0, 1, 2].map((k) => at(solid(0.1, 0.004 + k * 0.001, 0.21, paint(['#d9e4e0', '#e8d9c4', '#c9d6e2'][k], 0.7)), 0.24 + k * 0.004, k * 0.005, 0.12))), 0, top, 0));
      };
      const seats = () => {
        const chair = (x, turn) => { const c = thing('modern_arm_chair_01', '', 0.92); c.rotation.y = turn; return at(c, x, 0, -0.1); }, table = thing('modern_coffee_table_01', '', 0.7), top = table.userData.size.y;
        const issue = (color, turn, k) => { const m = group(solid(0.21, 0.006, 0.28, paint(color, 0.35)), at(solid(0.17, 0.0005, 0.05, paper), 0, 0.006, -0.09)); m.rotation.y = turn; return at(m, 0.01 * k, k * 0.007, 0); };
        const pot = lathe([[0, 0], [0.15, 0], [0.19, 0.34], [0.175, 0.34], [0.165, 0.29], [0, 0.29]], 48, white), plant = thing('pachira_aquatica_01', '_d', 1);
        return group(chair(-0.52, 0.2), chair(0.52, -0.2), at(group(table, at(group(issue('#4e7280', 0.2, 0), issue('#b8694a', -0.15, 1), issue('#d8c9a4', 0.45, 2)), 0, top, 0)), 0, 0, 0.3), at(group(pot, at(plant, 0, 0.27, 0)), 0, 0, -0.42));
      };
      return [desk, seats].map((make, i) => at(make(), (i - 0.5) * 1.95, 0, 0));
    },

    /** For shops with furniture, lamps and carpets: an armchair under a lamp, a sideboard with a mirror over it, and rugs, hung, rolled and folded. */
    interior() {
      const steel = paint('#2b2c2e', 0.4, 0.6), linen = paint('#e9dfc8', 0.9), cord = (x, from, to, z) => at(cylinder(0.003, to - from, 8, steel), x, (from + to) / 2, z);
      const WOOL = [['#9c4a34', '#e3d3b2', '#2f4250', '#c78d3c'], ['#d9cdb4', '#4d5f5a', '#a8563a', '#2d2f33'], ['#33475a', '#d8c6a0', '#8c3b32', '#7f9390'], ['#6d7a5c', '#e6dcc4', '#b9793a', '#3b3a35']];
      /** Woven in bands: plain ones, rows of diamonds and zigzags, all of it the same on both sides of the middle. */
      const weave = ([ground, ...hues], high = 1024) => new THREE.MeshStandardMaterial({ roughness: 1, map: drawn(512, high, (g) => {
        g.fillStyle = ground; g.fillRect(0, 0, 512, high);
        for (let y = 18, k = 0, h; y + (h = [14, 74, 10, 46][k % 4]) < high / 2; k++) {
          const hue = hues[k % 3], other = hues[(k + 1) % 3];
          for (const from of [y, high - y - h]) {
            g.fillStyle = hue;
            if (k % 4 === 1) for (let x = 0; x < 512; x += 64) for (const [size, fill] of [[1, hue], [0.55, other]]) { g.fillStyle = fill; g.beginPath(); g.moveTo(x + 32, from + h / 2 - size * h / 2); g.lineTo(x + 32 + size * 30, from + h / 2); g.lineTo(x + 32, from + h / 2 + size * h / 2); g.lineTo(x + 32 - size * 30, from + h / 2); g.fill(); }
            else if (k % 4 === 3) { g.strokeStyle = hue; g.lineWidth = 11; g.beginPath(); for (let x = -32; x <= 544; x += 32) g.lineTo(x, from + (x / 32 % 2 ? 8 : h - 8)); g.stroke(); }
            else g.fillRect(0, from, 512, h);
          }
          y += h + 16;
        }
        for (let y = 0; y < high; y += 4) { g.fillStyle = `rgba(20,12,6,${0.05 + 0.1 * random()})`; g.fillRect(0, y, 512, 2); } // the threads
      }) });
      const roll = (hues, r, high, x, z, lean) => {
        const wool = weave(hues), end = new THREE.MeshStandardMaterial({ roughness: 1, map: drawn(256, 256, (g) => { g.fillStyle = '#cbb994'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#6b4c38'; g.lineWidth = 5; g.beginPath(); for (let a = 0; a < 50; a += 0.1) g.lineTo(128 + a * 2.5 * Math.cos(a), 128 + a * 2.5 * Math.sin(a)); g.stroke(); }) });
        const g = group(at(new THREE.Mesh(new THREE.CylinderGeometry(r, r, high, 40), [wool, end, end]), 0, high / 2, 0), ...[0.25, 0.75].map((k) => at(cylinder(r + 0.003, 0.018, 40, linen, true), 0, high * k, 0)));
        g.rotation.set(-0.07, 0, lean); return at(g, x, 0, z);
      };
      const vase = (n, scale, tint) => thing(`ceramic_vase_0${n}`, '', scale, tint);
      const chair = () => {
        const seat = thing('mid_century_lounge_chair', '', 0.88), rug = cylinder(0.57, 0.012, 64, weave(WOOL[1], 512)), table = thing('side_table_tall_01', '', 0.72); seat.rotation.y = 0.35;
        return group(at(rug, 0, 0.006, 0), at(seat, -0.1, 0.012, 0), at(group(table, at(vase(2, 0.62, '#c9d3cb'), 0, table.userData.size.y, 0)), 0.42, 0.012, 0.22), at(thing('modern_ceiling_lamp_01'), 0.3, 1.45, -0.05));
      };
      const sideboard = () => {
        const W = 1.1, D = 0.4, top = 0.66, front = paint('#d3cab6', 0.6), doors = [-1, 0, 1].flatMap((k) => [board(0.345, 0.4, 0.016, front, k * 0.355, 0.41, D / 2), at(cylinder(0.011, 0.02, 20, steel), k * 0.355 + 0.13, 0.5, D / 2 + 0.015).rotateX(Math.PI / 2)]);
        const lamp = group(lathe([[0, 0], [0.07, 0], [0.085, 0.06], [0.05, 0.15], [0.018, 0.2], [0.014, 0.26]], 40, paint('#45625f', 0.25)), at(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.19, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#f1e3c4', roughness: 0.9, side: THREE.DoubleSide, emissive: '#ffcf8a', emissiveIntensity: 0.35 })), 0, 0.31, 0));
        const mirror = thing('ornate_mirror_01', '', 0.95), low = 1.24, tall = mirror.userData.size.y, arch = new THREE.Shape().moveTo(-0.2, 0.03).lineTo(0.2, 0.03).lineTo(0.2, 0.5).absellipse(0, 0.5, 0.2, 0.155, 0, Math.PI);
        const sees = new THREE.Mesh(new THREE.ShapeGeometry(arch, 40), new THREE.MeshBasicMaterial({ vertexColors: true })), { position: q } = sees.geometry.attributes; // the street, pale: there is none in the studio
        sees.geometry.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: q.count }, (_, i) => { const k = q.getY(i) / 0.66; return [0.2 + 0.3 * k, 0.21 + 0.33 * k, 0.21 + 0.37 * k]; }).flat(), 3));
        return group(board(W, 0.45, D - 0.02, dark, 0, 0.41, -0.01), board(W + 0.03, 0.024, D + 0.03, pale, 0, top - 0.012, 0), ...doors, ...[-1, 1].flatMap((s) => [-1, 1].map((e) => at(cylinder(0.014, 0.19, 16, steel), s * 0.5, 0.095, e * 0.15))),
          at(lamp, -0.36, top, 0), at(vase(1, 0.85, '#e6e1d6'), 0.12, top, -0.02), at(vase(4, 0.75, '#c08a5c'), 0.29, top, 0.04), at(vase(2, 0.55, '#8fa3a8'), 0.44, top, -0.02), at(group(mirror, at(sees, 0, 0, mirror.userData.size.z / 2 + 0.002)), 0, low, -0.15), cord(-0.12, low + tall * 0.9, 2.5, -0.17), cord(0.12, low + tall * 0.9, 2.5, -0.17));
      };
      const rugs = () => {
        const folded = (hues, k) => { const wool = weave(hues, 512); return group(...[0, 1].map((i) => at(new THREE.Mesh(new THREE.CapsuleGeometry(0.019, 0.27, 6, 16).rotateX(Math.PI / 2), wool), -0.24, 0.02 + k * 0.08 + i * 0.036, 0)), at(solid(0.48, 0.074, 0.31, wool), 0, k * 0.08, 0)); };
        const pillows = thing('throw_pillows_01', '', 0.52), rail = at(cylinder(0.014, 1.16, 16, steel), 0, 2.08, -0.36).rotateZ(Math.PI / 2);
        const hung = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 1.72, 60, 1), weave(WOOL[0], 1400)), p = hung.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, 0.02 + 0.012 * Math.sin(p.getX(i) * 19)); // it falls in soft folds
        hung.geometry.computeVertexNormals();
        return group(rail, ...[-1, 1].map((s) => at(cylinder(0.014, 2.08, 16, steel), s * 0.57, 1.04, -0.36)), at(hung, 0, 1.22, -0.34),
          roll(WOOL[2], 0.085, 1.28, -0.43, 0, -0.03), roll(WOOL[3], 0.075, 1.02, -0.26, 0.1, 0.03), roll(WOOL[1], 0.08, 0.84, -0.42, 0.24, -0.02), ...[2, 3, 1, 0].map((k, i) => at(folded(WOOL[k], i), 0.24, 0, 0.12)), at(pillows, 0.24, 0.32, 0.1));
      };
      return [chair, sideboard, rugs].map((make, i) => at(make(), (i - 1) * PLACE, 0, 0));
    },
    /** For shops with shoes and bags: ladies' shoes on steps, a rack of handbags over boots, and men's shoes under a shelf of hats. */
    footwear() {
      const brass = paint('#b08d4a', 0.3, 0.9), steel = paint('#3a3b3d', 0.4, 0.7);
      const hide = drawn(512, 512, (g) => { // pale, for the colour to show: worn a little lighter and darker, and full of fine creases
        g.fillStyle = '#d9d9d9'; g.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 90; i++) { const x = random() * 512, y = random() * 512, r = between(40, 110), f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, i % 2 ? 'rgba(255,255,255,.13)' : 'rgba(70,60,50,.13)'); f.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = f; g.fillRect(0, 0, 512, 512); }
        for (let i = 0; i < 9000; i++) { const x = random() * 512, y = random() * 512; g.strokeStyle = i % 2 ? 'rgba(40,34,28,.2)' : 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + between(-5, 5), y + between(-5, 5)); g.stroke(); }
      });
      const leather = (color, roughness = 0.5) => new THREE.MeshStandardMaterial({ color, roughness, map: hide, bumpMap: hide, bumpScale: 1.5 });
      const turn = (g, y) => { g.rotation.y = y; return g; };
      const pair = (name, y = 0.5, tint = '', gap = 0.1) => { // one scan and its mirror image: a left and a right one
        const right = thing(name, '', 1, tint), left = thing(name, '', [-1, 1, 1], tint);
        return turn(group(at(left, -gap / 2, 0, 0.02), at(right, gap / 2, 0, -0.02)), y);
      };
      const tube = (points, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 48, r, 10), m);
      /** The body of a bag, w by h by d metres: soft, `top` of its depth left at the top and `narrow` of its width, with piping along both faces. */
      const pouch = (w, h, d, top, narrow, m) => {
        const geo = new THREE.BoxGeometry(2, 1, 2, 28, 20, 8), p = geo.attributes.position;
        const shaped = (u, v, s) => [u * w / 2 * (1 - (1 - narrow) * v) * (1 - 0.03 * Math.sin(Math.PI * v)), v * h - 0.012 * v * (1 - u * u), s * d / 2 * (1 - (1 - top) * v * v) * (1 - 0.35 * u ** 6) * (1 + 0.12 * Math.sin(Math.PI * v) * (1 - u * u))];
        for (let i = 0; i < p.count; i++) p.setXYZ(i, ...shaped(p.getX(i), p.getY(i) + 0.5, p.getZ(i)));
        geo.computeVertexNormals();
        const edge = [...Array.from({ length: 9 }, (_, i) => [-1, 1 - i / 8]), ...Array.from({ length: 7 }, (_, i) => [-0.75 + i / 4, 0]), ...Array.from({ length: 9 }, (_, i) => [1, i / 8])];
        return group(new THREE.Mesh(geo, m), ...[-1, 1].map((s) => tube(edge.map(([u, v]) => shaped(u, v, s)), 0.0028, m)));
      };
      const arch = (wide, foot, high, z, m, r = 0.006) => tube([[-wide / 2, foot, z], [-wide / 2 * 0.96, foot + high * 0.45, z], [-wide / 4, foot + high * 0.93, z * 0.9], [0, foot + high, z * 0.85], [wide / 4, foot + high * 0.93, z * 0.9], [wide / 2 * 0.96, foot + high * 0.45, z], [wide / 2, foot, z]], r, m);
      const tote = (color) => { const m = leather(color), g = group(pouch(0.34, 0.26, 0.13, 0.45, 1.12, m), arch(0.15, 0.2, 0.2, 0.052, m), arch(0.15, 0.2, 0.18, -0.052, m)); for (const x of [-0.075, 0.075]) g.add(at(solid(0.022, 0.05, 0.006, m), x, 0.17, 0.056), at(cylinder(0.006, 0.004, 16, brass), x, 0.182, 0.061).rotateX(Math.PI / 2)); return g; };
      const satchel = (color) => { // a flap over the front, a clasp and a short handle
        const m = leather(color, 0.35), s = new THREE.Shape().moveTo(-0.128, 0).lineTo(0.128, 0).lineTo(0.128, -0.075).bezierCurveTo(0.128, -0.115, 0.1, -0.125, 0.06, -0.125).lineTo(-0.06, -0.125).bezierCurveTo(-0.1, -0.125, -0.128, -0.115, -0.128, -0.075);
        const flap = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 3, curveSegments: 16 }), m), { uv } = flap.geometry.attributes; flap.rotation.x = -0.05;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + 3 * uv.getX(i), 0.5 + 3 * uv.getY(i)); // it has metres
        return group(pouch(0.25, 0.185, 0.085, 0.8, 1, m), at(flap, 0, 0.192, 0.046), at(solid(0.256, 0.006, 0.084, m), 0, 0.186, 0.004), at(solid(0.034, 0.022, 0.006, brass), 0, 0.066, 0.056), arch(0.12, 0.188, 0.07, 0, m, 0.0055), ...[-1, 1].map((e) => at(new THREE.Mesh(new THREE.TorusGeometry(0.009, 0.002, 8, 24), brass), e * 0.06, 0.196, 0)));
      };
      const bucket = (color) => { const m = leather(color, 0.6), body = lathe([[0, 0], [0.085, 0], [0.092, 0.01], [0.108, 0.12], [0.098, 0.2], [0.086, 0.232], [0.094, 0.25], [0.088, 0.25], [0.08, 0.23], [0, 0.2]], 56, m); body.scale.z = 0.72; return group(body, at(new THREE.Mesh(new THREE.TorusGeometry(0.089, 0.0035, 8, 56).rotateX(Math.PI / 2).scale(1, 1, 0.72), brass), 0, 0.23, 0), arch(0.17, 0.22, 0.13, 0, m, 0.005)); };
      const ladies = () => steps(0, pale, 0.12, (i) => [
        [pair('wedge', 0.45), pair('canvas', -0.4, '', 0.095), pair('pump', 0.5), pair('ankle', -0.45)],
        [pair('pump', -0.45, '#8f8f8f'), pair('heel', 0.5), pair('strap', -0.4), pair('pump', 0.45, '#3f3f46')],
        [pair('boot', 0.4), pair('ankle', -0.4, '#b98a6a'), pair('heel', 0.4, '#c9b8a8'), pair('boot', -0.45, '#7a6a62')]][i].map((g, k) => at(g, (k - 1.5) * 0.285, 0.012, 0)));
      const rack = () => {
        const shelf = (y, ...what) => group(board(WIDTH - 0.04, 0.022, 0.34, pale, 0, y, 0), ...what.map((g, k) => at(g, (k - (what.length - 1) / 2) * (WIDTH - 0.1) / what.length, y + 0.011, 0)));
        return group(...[-1, 1].flatMap((e) => [-0.15, 0.15].map((z) => at(cylinder(0.011, 1.9, 16, steel), e * (WIDTH / 2 - 0.02), 0.95, z))), at(cylinder(0.011, WIDTH - 0.04, 16, steel), 0, 1.89, -0.15).rotateZ(Math.PI / 2),
          shelf(0.12, pair('boot', 0.5, '', 0.11), pair('wedge', -0.45, '', 0.115), pair('ankle', 0.45), pair('boot', -0.5, '#8a5a3a', 0.11)),
          shelf(0.55, turn(tote('#7d452b'), 0.2), turn(satchel('#1d2a3a'), -0.25), turn(tote('#a08a68'), -0.15)),
          shelf(1.04, turn(satchel('#6e2227'), 0.25), turn(bucket('#48523a'), 0), turn(satchel('#96612f'), -0.2), turn(bucket('#1f1d1e'), 0)),
          shelf(1.5, turn(tote('#20302e'), 0.15), turn(satchel('#b3a184'), 0.2), turn(tote('#8b4a36'), -0.2)));
      };
      const gentlemen = () => group(steps(0, dark, 0.12, (i) => [
        [pair('brogue', 0.45, '', 0.12), pair('loafer', -0.4, '', 0.115), pair('chukka', 0.45, '', 0.13)],
        [pair('loafer', 0.45, '#5a4a44', 0.115), pair('brogue', -0.45, '#c08a5a', 0.12), pair('loafer', 0.4, '#c9a27a', 0.115)],
        [pair('chukka', -0.4, '#8a7a70', 0.13), pair('brogue', 0.4, '#4c4a4e', 0.12), pair('chukka', -0.45, '', 0.13)]][i].map((g, k) => at(g, (k - 1) * 0.375, 0.012, 0))),
        ...[[-0.34, 1.42, '#ffffff'], [0, 1.62, '#6f6a66'], [0.34, 1.42, '#a9793f']].map(([x, high, tint], k) => at(group(cylinder(0.075, 0.012, 32, steel), at(cylinder(0.008, high, 16, steel), 0, high / 2, 0), at(new THREE.Mesh(new THREE.SphereGeometry(0.075, 32, 16), pale), 0, high, 0), at(turn(thing('hat', '', 0.92, tint), 0.4 * (k - 1)), 0, high - 0.03, 0)), x, 0, -0.36)));
      return [ladies, rack, gentlemen].map((make, i) => at(make(), (i - 1) * PLACE, 0, 0));
    },
    /** Dry cleaners, tailors and launderettes: a washing machine under a dryer, pressed shirts on a rail, and a sewing machine under a shelf of thread. */
    laundry() {
      const white = paint('#e4e5e3', 0.3), steel = paint('#b9bdc0', 0.25, 0.9), black = paint('#1b1d1f', 0.35), glass = paint('#20282d', 0.08, 0.3), INKS = ['#f0efea', '#b9cbdc', '#e9dccb', '#f2f2ef', '#3d4d63', '#cfd8d2'];
      const ring = (r, thick, m) => new THREE.Mesh(new THREE.TorusGeometry(r, thick, 16, 64), m);
      const folded = (n, w = 0.27, d = 0.3) => group(...Array.from({ length: n }, (_, k) => at(slab(w - between(0, 0.012), 0.042, d, 0.018, paint(INKS[(k * 5 + n) % INKS.length], 0.95)), between(-0.004, 0.004), k * 0.045, 0)));
      const machine = (shows) => group(at(slab(0.6, 0.85, 0.6, 0.012, white), 0, 0, 0), at(solid(0.56, 0.1, 0.004, black), 0, 0.735, 0.301), at(front(cylinder(0.028, 0.03, 40, steel)), 0.02, 0.785, 0.315), at(solid(0.12, 0.04, 0.002, new THREE.MeshBasicMaterial({ color: '#5fb6a8' })), 0.16, 0.765, 0.304),
        ...[0.225, 0.25].map((x) => at(front(cylinder(0.007, 0.006, 20, steel)), x, 0.785, 0.306)), at(solid(0.17, 0.07, 0.006, white), -0.19, 0.75, 0.304), at(ring(0.185, 0.026, steel), 0, 0.4, 0.302), at(ring(0.155, 0.012, black), 0, 0.4, 0.312),
        at(front(cylinder(0.155, 0.004, 64, glass)), 0, 0.4, 0.3), ...shows.map(([x, y, r, color]) => at(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16).scale(1.3, 0.75, 0.1), paint(color, 0.95)), x, 0.4 + y, 0.302)), at(solid(0.03, 0.11, 0.03, steel), 0.205, 0.345, 0.315), at(solid(0.56, 0.05, 0.002, steel), 0, 0.02, 0.302));
      const washing = () => {
        const basket = thing('wicker_basket_01'), size = basket.userData.size, k = 0.42 / size.x, bottle = (x, color, high) => at(group(lathe([[0, 0], [0.045, 0], [0.048, 0.02], [0.048, high * 0.7], [0.02, high * 0.88], [0.02, high]], 40, paint(color, 0.35)), at(cylinder(0.024, 0.035, 32, white), 0, high, 0), at(cylinder(0.0485, high * 0.35, 40, white, true), 0, high * 0.4, 0)), x, 0, 0);
        return group(at(machine([[-0.04, -0.07, 0.07, '#d9dfe4'], [0.05, -0.05, 0.06, '#8fa8bd'], [0.01, -0.02, 0.05, '#f0efea']]), -0.27, 0, 0), at(machine([[0, -0.08, 0.07, '#e9dccb'], [-0.06, -0.06, 0.05, '#c98f86']]), -0.27, 0.87, 0),
          ...[0.5, 1.05].map((y) => board(0.5, 0.024, 0.42, pale, 0.32, y, 0)), ...[-1, 1].flatMap((s) => [-1, 1].map((e) => at(cylinder(0.011, 1.07, 16, steel), 0.32 + s * 0.235, 0.535, e * 0.19))),
          at(thing('wicker_basket_01', '', k), 0.32, 0, 0), at(folded(3), 0.32, size.y * k * 0.62, 0), at(folded(7), 0.2, 0.512, 0.02).rotateY(0.05), at(folded(5, 0.2), 0.45, 0.512, 0.02), at(group(bottle(-0.14, '#3f6f86', 0.27), bottle(0, '#c7603c', 0.24), bottle(0.13, '#6f8a52', 0.27)), 0.32, 1.062, 0));
      };
      /** A pressed shirt on a hanger, its hook at 0 and all of it below: the front of the cloth bulges and falls in soft folds. */
      const shirt = (color, tie = '') => {
        const m = paint(color, 0.9), edge = paint(new THREE.Color(color).multiplyScalar(0.82), 0.9); m.side = THREE.DoubleSide;
        const geo = new THREE.BoxGeometry(2, 1, 2, 48, 48, 6), p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const u = p.getX(i), v = 0.5 - p.getY(i), s = p.getZ(i), slope = 0.075 * Math.abs(u) ** 1.3 * (1 - v), half = 0.225 - 0.02 * Math.sin(Math.PI * Math.min(1, v * 1.3)) + 0.008 * v; // v: from the shoulders down
          p.setXYZ(i, u * half, -0.115 - v * 0.72 - slope - 0.02 * v * (1 - u * u), s * (0.02 + 0.04 * Math.sin(Math.PI * Math.min(1, 0.12 + v))) * Math.sqrt(Math.max(0.05, 1 - u ** 4)) + (s > 0 ? 0.006 * v * Math.sin(u * 13 + 1) : 0));
        }
        geo.computeVertexNormals();
        const sleeve = (e) => { const path = new THREE.CatmullRomCurve3([[0.19, -0.19, 0], [0.245, -0.27, 0], [0.27, -0.48, 0.01], [0.272, -0.72, 0.02]].map(([x, y, z]) => new THREE.Vector3(e * x, y, z))), t = new THREE.TubeGeometry(path, 40, 0.056, 20), q = t.attributes.position;
          for (let i = 0; i < q.count; i++) { const c = path.getPoint(Math.floor(i / 21) / 40), k = 1 - 0.3 * Math.floor(i / 21) / 40; q.setXYZ(i, c.x + (q.getX(i) - c.x) * k, q.getY(i), c.z + (q.getZ(i) - c.z) * 0.6 * k); }
          t.computeVertexNormals(); return group(new THREE.Mesh(t, m), at(solid(0.084, 0.06, 0.05, m), e * 0.272, -0.775, 0.02)); };
        const flap = (e) => { const c = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape().moveTo(0, 0).lineTo(e * 0.062, 0.05).lineTo(e * 0.075, 0.008).lineTo(e * 0.042, -0.055), { depth: 0.004, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 }), m); return at(c, 0, -0.142, 0.036); };
        const hook = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0025, 8, 32, Math.PI * 1.25), steel);
        return group(at(hook, 0, -0.022, 0).rotateZ(-0.4), at(cylinder(0.0025, 0.07, 8, steel), 0, -0.075, 0), new THREE.Mesh(geo, m), sleeve(1), sleeve(-1), flap(1), flap(-1), at(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.066, 0.045, 32, 1, true), m), 0, -0.108, 0),
          at(solid(0.03, 0.6, 0.004, m), 0, -0.8, 0.063), ...[0.24, 0.34, 0.44, 0.54, 0.64, 0.74].map((y) => at(front(cylinder(0.0055, 0.004, 16, edge)), 0, -y, 0.069)),
          ...(tie ? [at(new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape().moveTo(-0.018, 0).lineTo(0.018, 0).lineTo(0.012, -0.035).lineTo(0.036, -0.45).lineTo(0, -0.49).lineTo(-0.036, -0.45).lineTo(-0.012, -0.035), { depth: 0.006, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 }), paint(tie, 0.6)), 0, -0.15, 0.072)] : []));
      };
      const pressed = () => {
        const HIGH = 1.9, tube = (h) => cylinder(0.014, h, 20, steel);
        return group(at(tube(1.16).rotateZ(Math.PI / 2), 0, HIGH, 0), ...[-1, 1].flatMap((s) => [at(tube(HIGH - 0.05), s * 0.57, HIGH / 2 + 0.025, 0), at(solid(0.03, 0.03, 0.5, steel), s * 0.57, 0.03, 0)]), board(1.12, 0.022, 0.4, pale, 0, 0.24, 0),
          ...[['#f0efea', '#5b2f36'], ['#b9cbdc'], ['#f2f2ef'], ['#3d4d63', '#b48a4c'], ['#e9dccb']].map(([color, tie], i) => { const s = shirt(color, tie); s.rotation.y = 0.75; return at(s, (i - 2) * 0.185 - 0.02, HIGH + 0.012, 0); }),
          at(folded(4), -0.35, 0.251, 0), at(folded(6), 0, 0.251, 0), at(folded(3), 0.35, 0.251, 0));
      };
      const sewing = () => {
        const top = 0.76, cream = paint('#dfe0da', 0.3), spool = (color) => group(cylinder(0.02, 0.05, 24, paint(color, 0.8)), ...[-0.029, 0.029].map((y) => at(cylinder(0.023, 0.006, 24, white), 0, y, 0))), HUES = ['#8e2f33', '#c46a35', '#d9b14c', '#6d8450', '#2f5d58', '#34567c', '#5a4470', '#b4677f', '#efece4', '#8a8378', '#4a3528', '#17181a'];
        const sews = group(at(slab(0.42, 0.07, 0.19, 0.02, cream), 0, 0, 0), at(slab(0.1, 0.25, 0.13, 0.03, cream), 0.15, 0.06, 0), at(slab(0.4, 0.1, 0.12, 0.035, cream), 0.0, 0.215, 0), at(slab(0.085, 0.13, 0.11, 0.025, cream), -0.155, 0.15, 0), at(cylinder(0.004, 0.09, 10, steel), -0.155, 0.115, 0.01), at(solid(0.03, 0.006, 0.04, steel), -0.155, 0.074, 0.01),
          at(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.025, 40).rotateZ(Math.PI / 2), black), 0.215, 0.24, 0), at(front(cylinder(0.022, 0.012, 32, black)), 0.15, 0.17, 0.069), at(front(cylinder(0.014, 0.012, 32, black)), 0.05, 0.265, 0.064), at(spool('#34567c'), 0.06, 0.345, 0));
        const cloth = new THREE.PlaneGeometry(0.46, 0.5, 40, 40), p = cloth.attributes.position; // on the table under the needle, and over its front edge
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = 0.25 - p.getY(i), over = Math.max(0, v - 0.24); p.setXYZ(i, x * (1 + 0.15 * over), 0.092 - 0.06 * Math.min(1, Math.max(0, v / 0.24 - 0.35) / 0.65) ** 2 - over + 0.004 * Math.sin(x * 40), 0.02 + Math.min(v, 0.24) + (over ? 0.012 * Math.sin(x * 32) * Math.min(1, over * 8) : 0) + 0.012); }
        cloth.computeVertexNormals(); const linen = paint('#34567c', 0.95); linen.side = THREE.DoubleSide;
        const lamp = thing('desk_lamp_arm_01', '', 0.62); lamp.rotation.y = 2.6;
        const reels = (y, n, off) => [board(1.0, 0.018, 0.09, pale, 0, y, -0.2), ...Array.from({ length: n }, (_, i) => at(spool(HUES[(i + off) % 12]), (i - (n - 1) / 2) * 0.066, y + 0.041, -0.19))];
        return group(board(1.14, 0.03, 0.56, pale, 0, top - 0.015, 0), ...[-1, 1].flatMap((s) => [-1, 1].map((e) => at(solid(0.04, top - 0.03, 0.04, black), s * 0.53, 0, e * 0.24))), at(solid(1.04, 0.05, 0.03, black), 0, top - 0.09, -0.24),
          at(group(sews, at(new THREE.Mesh(cloth, linen), -0.13, 0, 0.0)), 0.0, top, -0.02), at(folded(4, 0.24, 0.26), -0.42, top, 0), at(lamp, 0.42, top, -0.12), board(1.06, 0.74, 0.016, dark, 0, 1.6, -0.255), ...reels(1.34, 14, 0), ...reels(1.54, 14, 5), ...reels(1.74, 14, 9), ...[-1, 1].map((s) => at(solid(0.03, 1.97, 0.03, black), s * 0.53, 0, -0.27)));
      };
      return [washing, pressed, sewing].map((make, i) => at(make(), (i - 1) * PLACE, 0, 0));
    },
    /** Gyms: a rack of dumbbells, an exercise bike, and discs, kettlebells and a ball. */
    weights() {
      const black = paint('#1a1b1d', 0.6), rubber = paint('#26282b', 0.8), steel = paint('#c3c7ca', 0.25, 0.9), frame = paint('#3b4046', 0.4, 0.5), accent = paint('#c8612f', 0.45), SPOTS = ['#c8612f', '#d9b14c', '#3f7a8c', '#7d8f4e'];
      const rod = (from, to, r, m) => { const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), c = cylinder(r, a.distanceTo(b), 24, m); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); c.position.copy(a.add(b).multiplyScalar(0.5)); return c; };
      const rounded = (r, d, m, off = 0.014) => front(lathe([[0, -d / 2], [r - off, -d / 2], [r - off * 0.3, -d / 2 + off * 0.3], [r, off - d / 2], [r, d / 2 - off], [r - off * 0.3, d / 2 - off * 0.3], [r - off, d / 2], [0, d / 2]], 64, m));
      const bell = (r, color) => group(...[-1, 1].map((s) => at(rounded(r, 0.075, rubber), 0, 0, s * 0.105)), front(cylinder(0.016, 0.16, 24, steel)), at(front(cylinder(r * 0.5, 0.004, 40, steel)), 0, 0, 0.143), at(front(cylinder(r * 0.36, 0.006, 40, paint(color, 0.5))), 0, 0, 0.143));
      const rack = () => group(...[-1, 1].flatMap((s) => [rod([s * 0.54, 0.03, 0.3], [s * 0.54, 1.2, -0.24], 0.024, frame), at(solid(0.06, 0.05, 0.66, frame), s * 0.54, 0, 0)]), ...[[0.24, 0.2, 0.088, 5, 0], [0.62, 0.03, 0.076, 6, 1], [1.0, -0.15, 0.062, 7, 2]].flatMap(([y, z, r, n, hue]) => [
        ...[-0.105, 0.105].map((e) => at(solid(1.08, 0.02, 0.09, frame), 0, y, z + e)), at(solid(1.08, 0.055, 0.012, accent), 0, y - 0.02, z + 0.155), ...Array.from({ length: n }, (_, i) => at(bell(r, SPOTS[hue]), (i - (n - 1) / 2) * 1.02 / n, y + 0.02 + r, z))]),
        ...[[-0.3, '#3f7a8c'], [0, '#7d8f4e'], [0.3, '#8c5a7a']].map(([x, color]) => at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.28, 40).rotateZ(Math.PI / 2), paint(color, 0.85)), x, 1.27, -0.24)), at(solid(1.08, 0.02, 0.16, frame), 0, 1.19, -0.24));
      const cycle = () => {
        const wheel = group(rounded(0.235, 0.03, steel, 0.008), at(rounded(0.19, 0.034, black, 0.006), 0, 0, 0), at(rounded(0.05, 0.06, steel), 0, 0, 0)), crank = [-0.03, 0.4, 0.07], post = (x, high, lean) => rod([x, 0.42, 0], [x + lean, high, 0], 0.024, frame);
        const pedal = (e, x, y) => [rod([crank[0], crank[1], e * 0.075], [crank[0] + x, crank[1] + y, e * 0.085], 0.011, steel), at(solid(0.1, 0.022, 0.07, black), crank[0] + x, crank[1] + y - 0.011, e * 0.13)];
        const saddle = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape().moveTo(-0.14, 0.075).quadraticCurveTo(-0.15, 0, -0.14, -0.075).quadraticCurveTo(-0.04, -0.07, 0.02, -0.025).quadraticCurveTo(0.12, -0.028, 0.13, 0).quadraticCurveTo(0.12, 0.028, 0.02, 0.025).quadraticCurveTo(-0.04, 0.07, -0.14, 0.075), { depth: 0.03, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 4, curveSegments: 16 }).rotateX(-Math.PI / 2), black);
        const g = group(at(wheel, 0.36, 0.33, 0), ...[-0.42, 0.52].map((x) => at(solid(0.07, 0.05, 0.5, frame), x, 0.02, 0)), ...[-0.42, 0.52].flatMap((x) => [-0.24, 0.24].map((z) => at(cylinder(0.03, 0.02, 24, black), x, 0.01, z))),
          rod([-0.42, 0.07, 0], [0.02, 0.4, 0], 0.03, accent), rod([0.02, 0.4, 0], [0.3, 0.64, 0], 0.032, accent), rod([-0.42, 0.07, 0], [0.52, 0.07, 0], 0.024, frame), ...[-1, 1].map((e) => rod([0.27, 0.62, e * 0.045], [0.52, 0.07, e * 0.045], 0.02, accent)), rod([-0.02, 0.4, 0], [-0.17, 0.74, 0], 0.03, accent),
          post(-0.03, 0.96, -0.24), post(0.2, 1.08, 0.13), at(saddle, -0.27, 0.965, 0), at(rounded(0.095, 0.02, black, 0.006), crank[0], crank[1], 0.05), ...pedal(1, 0.12, -0.12), ...pedal(-1, -0.12, 0.12), at(slab(0.3, 0.15, 0.07, 0.03, black), 0.17, 0.33, 0.0),
          rod([0.33, 1.08, -0.2], [0.33, 1.08, 0.2], 0.014, black), ...[-1, 1].flatMap((e) => [rod([0.33, 1.08, e * 0.2], [0.5, 1.12, e * 0.18], 0.016, black), rod([0.33, 1.08, e * 0.09], [0.52, 1.14, e * 0.06], 0.014, black)]));
        const screen = group(at(slab(0.2, 0.14, 0.02, 0.012, black), 0, 0, 0), at(solid(0.17, 0.1, 0.002, new THREE.MeshBasicMaterial({ color: '#7fb3ad' })), 0, 0.02, 0.011)); screen.rotation.y = -0.6; g.add(at(screen, 0.42, 1.14, 0));
        g.rotation.y = -0.38; return group(at(solid(1.16, 0.012, 0.75, rubber), 0, 0, 0), at(g, -0.04, 0.012, 0));
      };
      const discs = () => {
        const disc = (r, color) => group(rounded(r, 0.05, paint(color, 0.6), 0.01), at(new THREE.Mesh(new THREE.TorusGeometry(r * 0.72, 0.006, 10, 72), rubber), 0, 0, 0.025), at(rounded(r * 0.32, 0.056, steel, 0.004), 0, 0, 0), at(front(cylinder(0.026, 0.06, 32, black)), 0, 0, 0)), peg = (x, y, ...list) => [at(front(cylinder(0.024, 0.34, 32, steel)), x, y, -0.02), ...list.map(([r, color], i) => at(disc(r, color), x, y, -0.13 + i * 0.056))];
        const kettle = (r, color) => { const loop = new THREE.CatmullRomCurve3([[-r * 0.62, r * 1.55, 0], [-r * 0.78, r * 2.25, 0], [-r * 0.45, r * 2.75, 0], [r * 0.45, r * 2.75, 0], [r * 0.78, r * 2.25, 0], [r * 0.62, r * 1.55, 0]].map((q) => new THREE.Vector3(...q))); return group(at(new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), rubber), 0, r * 0.94, 0), at(cylinder(r * 0.62, 0.012, 40, rubber), 0, 0.006, 0), new THREE.Mesh(new THREE.TubeGeometry(loop, 60, r * 0.17, 16), steel), ...[-1, 1].map((s) => at(front(cylinder(r * 0.5, 0.01, 40, paint(color, 0.55))), 0, r * 0.98, s * r * 0.94))); };
        return group(...[-0.36, 0.36].flatMap((x) => [at(solid(0.07, 1.62, 0.07, frame), x, 0, -0.24), at(solid(0.07, 0.05, 0.5, frame), x, 0, -0.05)]), ...[0.72, 1.36].map((y) => at(solid(0.79, 0.07, 0.06, frame), 0, y - 0.035, -0.24)), board(1.1, 0.03, 0.36, dark, 0, 0.3, 0.02),
          ...peg(-0.24, 1.36, [0.225, '#23405c'], [0.2, '#8c2f2b']), ...peg(0.24, 1.36, [0.225, '#23405c'], [0.17, '#c79a3a']), ...peg(-0.24, 0.8, [0.225, '#2c2e31'], [0.225, '#8c2f2b']), ...peg(0.24, 0.8, [0.225, '#c79a3a'], [0.17, '#3f6a4c']),
          ...[[-0.4, 0.085, '#c8612f'], [-0.14, 0.078, '#d9b14c'], [0.11, 0.07, '#3f7a8c'], [0.34, 0.062, '#7d8f4e']].map(([x, r, color]) => at(kettle(r, color), x, 0.0, 0.33)), ...[[-0.36, 0.1, '#3f7a8c'], [-0.1, 0.1, '#33363a'], [0.16, 0.1, '#c8612f'], [0.4, 0.09, '#7d8f4e']].map(([x, r, color]) => at(new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), paint(color, 0.85)), x, 0.315 + r, 0.02)));
      };
      return [rack, cycle, discs].map((make, i) => at(make(), (i - 1) * PLACE, 0, 0));
    },
    /** Hotels, two places of 1.95 m: the desk with a board of keys behind it, and a brass trolley of suitcases beside an armchair. */
    reception() {
      const brass = paint('#c09a52', 0.25, 0.95), black = paint('#1a1a1c', 0.4), stone = paint('#e3ded3', 0.25), paper = paint('#efeee9', 0.9), felt = paint('#5c2a2e', 0.95), rail = (points, r = 0.013) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.3), 120, r, 16), brass);
      const lamp = (high) => group(lathe([[0, 0], [0.07, 0], [0.072, 0.014], [0.02, 0.03], [0.012, 0.06], [0.022, high * 0.45], [0.01, high * 0.6], [0.01, high]], 48, brass), at(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.14, 0.17, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#f1e3c4', roughness: 0.9, side: THREE.DoubleSide, emissive: '#ffcf8a', emissiveIntensity: 0.4 })), 0, high, 0));
      const desk = () => {
        const W = 1.62, D = 0.6, top = 1.08, panels = [-1, 0, 1].flatMap((k) => [at(solid(0.46, 0.66, 0.012, dark), k * 0.51, 0.24, D / 2 - 0.005), at(solid(0.36, 0.56, 0.012, felt), k * 0.51, 0.29, D / 2 + 0.003)]);
        const key = () => { const g = group(at(new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0025, 8, 24), brass), 0, -0.014, 0), at(solid(0.005, 0.035, 0.003, brass), 0, -0.06, 0), at(lathe([[0, 0], [0.012, 0.004], [0.016, 0.03], [0.008, 0.055], [0, 0.056]], 24, felt), 0.012, -0.085, 0.006)); g.rotation.z = between(-0.08, 0.08); return g; };
        const COLS = 8, ROWS = 4, holes = [], X = (i) => (i - (COLS - 1) / 2) * 0.165, Y = (j) => 1.38 + j * 0.165; // pigeonholes for keys and post
        for (let i = 0; i <= COLS; i++) holes.push(board(0.012, ROWS * 0.165, 0.15, pale, X(i) - 0.0825, 1.38 + ROWS * 0.0825, -0.62));
        for (let j = 0; j <= ROWS; j++) holes.push(board(COLS * 0.165, 0.012, 0.15, pale, 0, Y(j), -0.62));
        for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) { if (random() < 0.7) holes.push(at(key(), X(i) - 0.035, Y(j) + 0.142, -0.54)); if (random() < 0.4) { const post = solid(0.07, 0.11, 0.003, paper); post.rotation.z = 0.2; holes.push(at(post, X(i) + 0.03, Y(j) + 0.008, -0.6)); } }
        const bell = group(cylinder(0.05, 0.014, 40, black), at(lathe([[0.046, 0], [0.043, 0.02], [0.028, 0.037], [0, 0.042]], 48, brass), 0, 0.01, 0), at(cylinder(0.006, 0.014, 16, brass), 0, 0.058, 0));
        const book = group(at(solid(0.42, 0.012, 0.29, felt), 0, 0, 0), ...[-1, 1].map((s) => { const p = solid(0.2, 0.014, 0.27, paper); p.rotation.z = -s * 0.04; return at(p, s * 0.1, 0.014, 0); })), screen = group(at(solid(0.2, 0.012, 0.15, black), 0, 0, 0), at(solid(0.04, 0.16, 0.02, black), 0, 0.01, 0), at(slab(0.5, 0.31, 0.02, 0.008, black), 0, 0.08, 0)); book.rotation.x = 0.2; screen.rotation.y = 0.25;
        return group(at(solid(W - 0.04, top - 0.14, D - 0.02, pale), 0, 0.1, 0), at(solid(W - 0.08, 0.1, D - 0.08, black), 0, 0, 0), ...panels, at(slab(W + 0.06, 0.045, D + 0.08, 0.012, stone), 0, top - 0.045, 0), at(solid(W - 0.02, 0.018, 0.014, brass), 0, top - 0.09, D / 2), at(solid(W - 0.02, 0.03, 0.014, brass), 0, 0.1, D / 2),
          at(group(at(lamp(0.27), -0.66, 0, 0), at(book, -0.2, 0.03, 0.08), at(bell, 0.14, 0, 0.16), at(screen, 0.52, 0, -0.06), at(solid(0.12, 0.05, 0.05, black), 0.3, 0, 0.18)), 0, top, 0), board(1.44, 2.1, 0.02, dark, 0, 1.05, -0.7), ...holes);
      };
      const luggage = () => {
        const bag = (w, h, d, color, turn, handle) => { const m = paint(color, 0.45), shade = paint(new THREE.Color(color).multiplyScalar(0.6), 0.5), grip = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 12, 32, Math.PI), black);
          const g = group(at(slab(w, h, d, 0.035, m), 0, 0.03, 0), ...Array.from({ length: 7 }, (_, i) => at(slab(0.006, h - 0.1, 0.004, 0.001, shade), (i - 3) * (w - 0.1) / 7, 0.08, d / 2)), ...(handle ? [at(grip, 0, h + 0.03, 0)] : []), ...[-1, 1].map((s) => at(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 24).rotateZ(Math.PI / 2), black), s * (w / 2 - 0.06), 0.025, d / 2 - 0.05))); g.rotation.y = turn; return g; };
        const old = group(at(slab(0.56, 0.36, 0.17, 0.025, paint('#8a5a34', 0.55)), 0, 0, 0), ...[-0.17, 0.17].map((x) => at(slab(0.035, 0.364, 0.176, 0.004, paint('#4c2f1c', 0.5)), x, -0.002, 0)), ...[-0.17, 0.17].map((x) => at(solid(0.03, 0.03, 0.006, brass), x, 0.23, 0.09)), at(new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.009, 12, 32, Math.PI), paint('#4c2f1c', 0.5)), 0, 0.36, 0));
        const H = 1.72, w = 0.47, arch = (z) => rail([[-w, 0.24, z], [-w, 1.3, z], [-w * 0.86, 1.56, z * 0.9], [-w * 0.45, H - 0.02, z * 0.5], [0, H, 0], [w * 0.45, H - 0.02, z * 0.5], [w * 0.86, 1.56, z * 0.9], [w, 1.3, z], [w, 0.24, z]]);
        const cart = group(arch(0.24), arch(-0.24), at(slab(1.02, 0.05, 0.56, 0.02, brass), 0, 0.19, 0), at(solid(0.94, 0.006, 0.5, felt), 0, 0.24, 0), ...[-0.4, 0.4].flatMap((x) => [-0.2, 0.2].flatMap((z) => [at(front(cylinder(0.075, 0.03, 40, black)), x, 0.075, z), at(front(cylinder(0.03, 0.034, 32, brass)), x, 0.075, z), at(cylinder(0.014, 0.1, 16, brass), x, 0.15, z)])), at(cylinder(0.011, 0.72, 16, brass).rotateZ(Math.PI / 2), 0, 1.6, 0),
          at(bag(0.36, 0.62, 0.25, '#2f5560', 0.08, true), -0.27, 0.246, -0.02), at(bag(0.34, 0.48, 0.22, '#a8482f', -0.06, false), 0.2, 0.246, 0.04), at(old, 0.2, 0.757, 0.03).rotateY(-0.1));
        const chair = thing('modern_arm_chair_01', '', 0.92), pot = lathe([[0, 0], [0.15, 0], [0.19, 0.34], [0.175, 0.34], [0.165, 0.29], [0, 0.29]], 48, stone), plant = thing('pachira_aquatica_01', '_d', 1); chair.rotation.y = -0.3;
        return group(at(cart, -0.44, 0, 0), at(chair, 0.5, 0, 0.05), at(group(pot, at(plant, 0, 0.27, 0)), 0.4, 0, -0.5));
      };
      return [desk, luggage].map((make, i) => at(make(), (i - 0.5) * 1.95, 0, 0));
    },
  };
}
