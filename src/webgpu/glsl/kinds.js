// What kind of thing each surface is, for the traced light: how rough, how much metal, how much of a mirror (panes, water). Two ways in: a table by
// name for three.js' plain materials, which say nothing about it, and changes to the features' own shader texts, which paint their reflections by hand.
// Here reflections are traced, so the painted ones come out, or they would be counted twice.

/** Declared in every shader, set by the texts below and by the table, read in chunks.js (READ_OFF). Below 0: not set. */
export const GLOBALS = /* glsl */`
#ifndef G_KINDS
#define G_KINDS
uniform vec4 gSurface; // of the whole material, by its name: roughness, metal, mirror, 1 if set
float gMirror = 0.0;   // how much of the pixel is one
float gStraight = 0.08; // what the mirror throws back seen straight on: 0.08 a pane with its two faces, 0.04 one coat of paint, 0.02 water
float gRough = -1.0;
float gMetal = -1.0;
float gThin = 0.0;     // 1: a leaf, which the sun shines through; 2: a picture of a whole tree
float gBack = 0.0;     // and how much of the sun it throws back here, its own shade and what comes through its leaves included
vec3 gOwn = vec3(0.0); // light of its own, besides what the chunks find
#endif
`;

/** For Lambert and Phong: [in the name of the material or its object, roughness, metal, mirror]. The first that fits. Metal only below 0.45 rough: the
 *  light traces those; rougher metal gets no reflection from it yet and would be black. */
const NAMED = [
  [/^(potted-leaves|fern|reeds|sedge|park-flower|yard-(spray|wild|blossom|bloom))$|^garden-(greens|potatoes|beans|blooms|border|roses)|^grave-(afar|bed|flowers)$/, 0.9, 0, 2], // leaves and petals: 2 in the place of the mirror
  [/guard-rail|switchyard|cemetery-net|grey steel|flood-wall-steel|entrance-park-steel|beyond-rails-rails|buffer-stops/, 0.4, 0.6], // bare and galvanized steel
  [/\biron\b|black paint|bridge-bars|bridge-posts|platform-railing|vasa-(posts|brackets)|kampe|quay-bollards|quay-tubes|handrails|Landmark railings/, 0.45, 0], // painted iron
  [/-lamps|street-poles|catenary|furniture|tram-stop-sign/, 0.5, 0], // painted steel, signs, lamp heads
];
/** Photographed materials (core/material-table.js) that shine more than a wall does: [roughness, metal]. Sheet metal in the city is mostly painted. */
const PHOTOS = { 'sheet-metal': [0.45, 0], 'painted-metal': [0.5, 0], 'granite-slabs': [0.65, 0] };

/** [roughness, metal, mirror, set] for a material that object `o` wears. */
export function surfaceOf(o, material) {
  if (!material.isMeshLambertMaterial && !material.isMeshPhongMaterial) return [0, 0, 0, 0]; // Standard says it itself, the rest paint their own
  const photo = PHOTOS[/\|photo-(.+?)-(?:true|false)-/.exec(material.customProgramCacheKey?.() ?? '')?.[1]];
  if (photo) return [photo[0], photo[1], 0, 1];
  const name = material.name || o.name || o.parent?.name || '';
  if (material.transparent && /glass/i.test(name)) return [0.05, 0, 1, 1]; // clear glass; a house named for its glass is not
  const row = NAMED.find(([re]) => re.test(name));
  return row ? [row[1], row[2], row[3] ?? 0, 1] : [0, 0, 0, 0];
}

// Each: a mark that tells the shader, and changes [find, replace, may be missing]; [from, to, replace, 'span'] replaces all from one to the other.
export const PATCHES = [
  // People, prams, lamps, signs and cars dissolve before the lens: another grain in every picture (chunks.js, gTurn).
  ...['vLens < 1.0 && ', 'vGlow.w > 0.005 && ', 'vGone > 0.005 && ', 'uLensBand && '].map((when) => [`${when}fract(`, [[`${when}fract(`, `${when}fract(gTurn() + `]]]),
  ['vScan.y > 0.005 && grain < vScan.y', [['vScan.y > 0.005 && grain < vScan.y', 'vScan.y > 0.005 && fract(grain + gTurn()) < vScan.y']]],
  // Blades of grass (features/terrain-grass.js, terrain-tall-grass.js) face up for the light, whichever way they stand.
  ['diffuseColor.rgb = vGrass;', [['diffuseColor.rgb = vGrass;', 'diffuseColor.rgb = vGrass; gThin = 1.0;']]],
  ['vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;', [['vec3 nonPerturbedNormal = normal;', 'vec3 nonPerturbedNormal = normal; gThin = 1.0;']]],
  // Leaves (features/trees.js): the sun comes through them, worked out by the light. The pictures of trees far off know which way their leaves face.
  ['* through * SUN_COLOR', [['#ifdef SUN_COLOR\n      float ', '#endif', 'gThin = step(0.5, vLeaf.w);', 'span']]],
  ['vec4 cardSun = ', [['#ifdef SUN_COLOR\n    vec3 to = SUN_DIRECTION', '#endif', `gThin = 2.0; vec3 sun_ = SUN_DIRECTION * mat3(viewMatrix); gBack = max(0.0, cardSun.a * 2.0 - 0.4 + dot((cardSun.rgb - 0.5) * 3.2, vec3(vTurn.x * sun_.x + vTurn.y * sun_.z, sun_.y, vTurn.x * sun_.z - vTurn.y * sun_.x)));
  { vec3 w_ = (cardSun.rgb - 0.5) * 3.2; normal = normalize(mat3(viewMatrix) * (vec3(vTurn.x * w_.x - vTurn.y * w_.z, w_.y + 0.2, vTurn.y * w_.x + vTurn.x * w_.z) + 1e-4)); }`, 'span']]],
  // The leaves of trees near by are painted darker the further inside the crown they are, down to a fifth. Here that shade is traced: only a little of the paint stays (vertex shader of the close-up model; in the near one `color` is the hue).
  ['if (aUv.x >= 0.0 && dot(aOut, toEye)', [['if (abs(iKind.x - 0.4) < 0.05) vColor.rgb', 'vColor.rgb *= mix(1.0, (0.7 + 0.3 * color.r) / max(color.r, 0.1), max(vLeaf.w, 0.0));\nif (abs(iKind.x - 0.4) < 0.05) vColor.rgb']]],
  // A card of leaves seen at a flat angle draws its leaves out into streaks. The game drops it when it is nearly edge-on; here it thins out before, leaf by leaf.
  ['if (covered(leaf.a) < 0.5) discard;', [['normalize(vViewPosition))) < 0.2) discard;', 'normalize(vViewPosition))) < 0.2 + 0.35 * piece(vLeaf.xyz)) discard;']]],
  // Houses: buildings/facade-shader.js. A pane is dark inside, lit at night, and mirrors by itself; frames and walls do not.
  ['vec3 fMirror(vec3 back', [
    // (the painting stays, uncalled: a return inside it would leave code that WGSL warns about)
    ['vec3 fMirror(vec3 back, vec3 nrm, vec2 at, float seed, float far, float px1, float bend) {', 'vec3 fMirror(vec3 back, vec3 nrm, vec2 at, float seed, float far, float px1, float bend) { return vec3(0.0); }\nvec3 fPainted(vec3 back, vec3 nrm, vec2 at, float seed, float far, float px1, float bend) {'],
    // windows in the roof
    ['vec3 glass = vec3(0.05, 0.06, 0.07) + vec3(0.42, 0.5, 0.58) * fres;', 'vec3 glass = vec3(0.05, 0.06, 0.07);\ngMirror = max(gMirror, pane); if (pane > 0.5) gRough = 0.05;'],
    ['vec3 c = base * (1.0 + n * 0.12 + sheet * 0.035 * grain + (streak - 0.5) * mix(0.08, 0.24, fWorn(seed)));', 'vec3 c = base * (1.0 + n * 0.12 + sheet * 0.035 * grain + (streak - 0.5) * mix(0.08, 0.24, fWorn(seed)));\ngRough = 0.45; // sheet metal, painted or patina'],
    ['float sheen = 0.035 + 0.35 * pow(1.0 - clamp(dot(viewDir, nrm), 0.0, 1.0), 4.0);', 'float sheen = 0.0;'],
    // glass roofs
    ['return mix(mix(vec3(0.06, 0.09, 0.1), base, 0.3 + 0.5 * fres + tone * 0.12), vec3(0.5, 0.52, 0.52), bars);', 'gMirror = 1.0 - bars; gRough = mix(0.05, 0.5, bars);\nreturn mix(mix(vec3(0.06, 0.09, 0.1), base, 0.3 + tone * 0.12), vec3(0.5, 0.52, 0.52), bars);'],
    // dormers
    ['vec3 glass = mix(vec3(0.07, 0.08, 0.09), vec3(0.4, 0.38, 0.34), 0.5 * step(0.6, r)) + vec3(0.35, 0.42, 0.5) * fres;', 'vec3 glass = mix(vec3(0.07, 0.08, 0.09), vec3(0.4, 0.38, 0.34), 0.5 * step(0.6, r));\ngMirror = pane; if (pane > 0.5) gRough = 0.05;'],
    // cellar windows
    ['vec3 inside = mix(pane * (1.0 - mirror), sash, wood);', 'vec3 inside = mix(pane, sash, wood);\ngMirror = max(gMirror, clear * (frosted ? 0.4 : 1.0 - 0.5 * dust)); if (clear > 0.5) gRough = frosted ? 0.4 : 0.05;'],
    // glazed halls at street level
    ['inside = mix(foyer * 0.7, vec3(0.3, 0.37, 0.44), clamp(0.12 + 0.6 * fres, 0.0, 0.8));', 'inside = foyer * 0.5;'],
    ['bars = max(bars, 1.0 - fCov(fBox(q, half_ - 0.05), px1)) * (1.0 - far);', 'bars = max(bars, 1.0 - fCov(fBox(q, half_ - 0.05), px1)) * (1.0 - far);\ngMirror = (1.0 - bars) * (1.0 - side) * open; if (gMirror > 0.5) gRough = 0.05;'],
    // doors: their panes, then brass and varnish
    ['mirror = 0.13 + 0.87 * pow(1.0 - clamp(dot(viewDir, nrm), 0.0, 1.0), 5.0), bulbs = 0.0;', 'mirror = 0.0, bulbs = 0.0;\ngMirror = clear; if (clear > 0.5) gRough = 0.05;'],
    ['float gloss = leaf.shine + (1.0 - leaf.shine) * 0.6 * pow(1.0 - clamp(dot(viewDir, n), 0.0, 1.0), 5.0);', 'float gloss = 0.0;\nif (solid > 0.5 && leaf.shine > 0.05) { gRough = mix(0.5, 0.22, leaf.shine); gMetal = smoothstep(0.25, 0.45, leaf.shine); }'],
    // the windows of the storeys
    ['float mirror = (style == 5 ? 0.3 : 0.13) + (style == 5 ? 0.7 : 0.87) * pow(1.0 - clamp(dot(viewDir, nrm), 0.0, 1.0), 5.0);', 'float mirror = 0.0;'],
    ['fGlow = mirrored * mirror * clear;', `fGlow = vec3(0.0);
gMirror = clear; if (clear > 0.5) gRough = 0.03;
fRound += (viewMatrix[1].xyz * tilt + right * (fract(id * 17.0) - 0.5)) * 0.025 * clear; // no two panes hang quite alike`],
    ['if (kind == 11) photo = fSheet(', 'if (kind == 11) gRough = 0.45;\nif (kind == 11) photo = fSheet('],
  ]],
  // Gateways (core/passage-look.js): the bowls of their lamps glow; what they throw on walls and ceiling is worked out by the light (stand-in.js).
  ['LAMP * (lit * burn * 2.6)', [
    ['reflectedLight.indirectDiffuse += LAMP * burn * 2.2 + vec3(0.5, 0.42, 0.3) * burn;', 'gOwn = (LAMP * 2.2 + vec3(0.5, 0.42, 0.3)) * burn;'],
    ['else reflectedLight.indirectDiffuse += diffuseColor.rgb * LAMP * (lit * burn * 2.6);', ''],
  ]],
  // The light of the nearest street lamp, painted onto people, bikes and prams (people-body.js, people/scanned.js, people/pram.js, cyclists/bike-model.js): the lamps here light them, with shadows.
  ...['diffuseColor.rgb * vLamp * uNight;', 'diffuseColor.rgb * vGlow.rgb;'].map((lamp) => [`totalEmissiveRadiance += ${lamp}`, [[`totalEmissiveRadiance += ${lamp}`, '']]]),
  ['(vLamp * uNight + (kit ?', [['(vLamp * uNight + (kit ?', '((kit ?']]],
  // The same onto the brick walls of landmarks (core/landmark-kit.js); their floodlights stay.
  ['if (k == 1 && vPane > 3.5) return uFlood', [['if (k == 1 && vPane > 3.5) return uFlood * c * vec3(0.9, 0.66, 0.4) * 0.3 * (0.22 + 0.78 * exp(-max(vSpot.y, 0.0) / 11.0)) * vWall;', 'if (k == 1 && vPane > 3.5) return vec3(0.0);']]],
  // The same onto cars, with the lamps and lit windows they mirror (cars/street-at-night.js): both are traced. (The painting stays, uncalled, as above.)
  ['vec3 streetAtNight(', [['vec3 streetAtNight(vec3 at, vec3 n, vec3 away, out vec3 light, out vec3 broad) {', 'vec3 streetAtNight(vec3 at, vec3 n, vec3 away, out vec3 light, out vec3 broad) { light = broad = vec3(0.0); return vec3(0.0); }\nvec3 streetPainted(vec3 at, vec3 n, vec3 away, out vec3 light, out vec3 broad) {']]],
  // Nordstan's indoor streets (features/nordstan-inside.js): the light of their many lamps is part of the colours, so they give it off themselves.
  ['vec3 inside(vec3 base)', [['diffuseColor.rgb = inside(vColor.rgb);', 'diffuseColor.rgb = inside(vColor.rgb); gOwn = diffuseColor.rgb * 2.2;']]],
  // The same for road and railway tunnels (core/tunnel-look.js), whose lamps burn day and night.
  ['float fallOff(float x)', [
    ['int kind = int(vSkin.w + 0.5);', 'gOwn = diffuseColor.rgb * 2.2;\nint kind = int(vSkin.w + 0.5);'],
    ['diffuseColor.rgb *= mix(vec3(1.0), tone, photoOn);', 'diffuseColor.rgb *= mix(vec3(1.0), tone, photoOn); gOwn = diffuseColor.rgb * 2.2;'],
  ]],
  // Landmarks: core/landmark-kit.js
  ['float paneMirror(', [
    // What its finishes are (granite, copper, steel), which three's Lambert never asks. Before the panes below, which have the last word.
    ['outgoingLight = wetLook(outgoingLight, normal, normalize(vViewPosition), (normal * mat3(viewMatrix)).y);', `outgoingLight = wetLook(outgoingLight, normal, normalize(vViewPosition), (normal * mat3(viewMatrix)).y);
{
  int k_ = int(vKind + 0.5); vec3 c_ = diffuseColor.rgb; vec2 f_ = surfaceFinish(c_);
  if (gRough < 0.0 && (k_ == 5 || k_ == 7 || k_ == 10 || k_ == 16 || k_ == 20)) { gRough = f_.x; gMetal = f_.x < 0.45 ? f_.y : 0.0; }
  if (k_ == 9) { gMirror = 1.0; gRough = 0.05; }
}`, true],
    ['return mix(mix(c * (0.55 + 0.45 * uNight), mirror, share), sky * 0.8 + c * (0.2 + 1.4 * uNight), 0.5 * foam);', 'gStraight = 0.02; gMirror = 1.0 - foam; gRough = 0.05;\nreturn mix(c * (0.55 + 0.45 * uNight), sky * 0.8 + c * (0.2 + 1.4 * uNight), 0.5 * foam);'],
    ['return c * mix(1.0, mix(0.86, mix(0.62, 0.45, film), level), uRain) + uRain * level * pow(uHorizon, vec3(2.2)) * (0.03 + glance * mix(0.1, 0.42, film));', 'if (level * uRain * film > 0.0) gRough = mix(0.6, 0.12, level * film);\nreturn c * mix(1.0, mix(0.86, mix(0.62, 0.45, film), level), uRain);'],
  ]],
  // Their panes and polished steel: PANES in Standard, COATED_PANES in Cinematic
  ['outgoingLight * mix(0.42, 1.0, uNight)', [
    ['outgoingLight = mix(outgoingLight * mix(0.42, 1.0, uNight), mix(mirror, uHaze * street.rgb, street.a), paneMirror(V, normal));', 'outgoingLight *= mix(0.42, 1.0, uNight);\ngMirror = 1.0; gRough = 0.03;'],
    ['outgoingLight = mix(outgoingLight * mix(0.7, 1.0, uNight), mix(mirror, uHaze * street.rgb, 0.35 * street.a), mix(0.6, 0.25, uNight));', 'gRough = 0.38; gMetal = 0.8; // stainless steel, its hammering is in the normal'],
    ['outgoingLight += airMirrored(R * mat3(viewMatrix), uHaze) * sheen;', ''], // sheet roofs: their finish above mirrors the sky already
  ]],
  ['day /= 1.0 + uNight * 5.0 * day.g;', [
    ['outgoingLight = totalEmissiveRadiance + mix(day, uHaze * street.rgb * paneMirror(V, normal), street.a) + uHaze * 0.012 * (1.0 - uNight);', 'if (vKind > 13.5) { outgoingLight *= mix(0.42, 1.0, uNight); gMirror = 1.0; gRough = 0.03; }'],
  ]],
  // The wet bowl of a fountain: landmarks/fountain-bowl.js
  ['float bowlOut', [
    ['outgoingLight += airMirrored(R * mat3(viewMatrix), uHaze) * sheen;', 'gMirror = wet; gStraight = 0.02; gRough = mix(0.6, 0.08, wet);'],
  ]],
  // Shop windows: the room behind (features/shops.js), lit by its own lamps.
  ['vec3 shopRoom()', [
    ['return mix(c, street, mirror);', 'gOwn = c; gMirror = 1.0; gRough = 0.03;\nreturn c * 0.35;'],
  ]],
  // Shop fronts: gloss paint and brushed metal
  ['vec3 shopSurface(', [
    ['totalEmissiveRadiance += shopSky * (vKind > 3.85 ? diffuseColor.rgb * (0.4 + 1.2 * slant * slant) : vec3(0.22 * slant * slant * slant * slant));', 'gRough = vKind > 3.85 ? 0.34 : 0.45; if (vKind > 3.85) gMetal = 0.8;'],
  ]],
  // features/landmarks-river.js
  ['mirror * mix(vec3(1.0), diffuseColor.rgb, metal), f)', [
    ['outgoingLight = mix(outgoingLight, mirror * mix(vec3(1.0), diffuseColor.rgb, metal), f);', 'gRough = rough; gMetal = rough < 0.45 ? metal : 0.0; gMirror = pane ? 1.0 : 0.0;'],
  ]],
  // features/bridges.js
  ['outgoingLight += horizon * horizon * (0.7 - rough)', [
    ['outgoingLight += horizon * horizon * (0.7 - rough) * (0.05 + 0.75 * slant * slant * slant * slant);', 'gRough = rough; gMetal = rough < 0.45 ? metal : 0.0;'],
  ]],
  // Cars and buses (features/traffic.js): panes and paint under a clear coat, chrome and lamp bowls bare.
  ['bool isPane = vCabin.y > 0.5;', [
    ['if (chrome > 0.0) { fresnel = 0.62 * chrome; outgoingLight *= 1.0 - chrome; }', 'if (chrome > 0.0) fresnel = 0.62 * chrome;'],
    ['outgoingLight *= 1.0 - 0.6 * flakes;', ''],
    ['outgoingLight += shine;', ''],
    // (by the lamps and not where the shine was: that stands in a block which is compiled away in a program without three's lights)
    ['outgoingLight += vLamp * glow;', `outgoingLight += vLamp * glow;
if (vCabin.y > 0.5) { gMirror = 1.0; gRough = 0.03; }
else if (chrome > 0.0) { gRough = 0.2; gMetal = chrome; }
else if (bowl > 0.0) { gRough = 0.15; gMetal = bowl; }
else if (alloy > 0.0) { gRough = 0.35; gMetal = alloy; }
else if (vGloss * (1.0 - film) > 0.5) { gStraight = 0.04; gMirror = min(vGloss * (1.0 - film), 1.0); gRough = 0.08; }
else if (vGloss > 0.0) gRough = 0.5;`],
  ]],
  // traffic/parked-far.js
  ['diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.34, 0.39), 0.2);', [
    ['diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.34, 0.39), 0.2);', 'gRough = 0.3; // paint and panes, too far off to tell apart'],
  ]],
  // features/trams.js
  ['vec4 streetMirror(', [
    ['outgoingLight += mirror * (vGlow < 0.005 ? (0.05 + 0.32 * fresnel) * (1.0 - dirt) : 0.2 + 0.55 * fresnel);', 'if (vGlow < 0.005) { gStraight = 0.04; gMirror = 1.0 - dirt; gRough = mix(0.1, 0.7, dirt); } else { gMirror = 1.0; gRough = 0.03; }', true],
  ]],
  // What stands in for the city beyond the reach of the game's fog (features/sky-ridges.js, sky-far-city.js): there only, as there, but the air in front of it is ours.
  // The ground has the colours of its map, as the light wants them.
  ['uniform sampler2D land;', [
    ['uniform sampler2D land;', 'uniform sampler2D land;\nuniform float fogFar;'],
    ['#ifndef USE_FOG', '#endif', `if ( length( vViewPosition_ ) < fogFar ) discard;
vec3 land_ = texture2D( land, vPlace ).rgb; outgoingLight = pow( land_, vec3( 2.2 ) );
float water_ = 1.0 - smoothstep( 0.03, 0.08, distance( land_, vec3( 0.318, 0.388, 0.416 ) ) ); // WATER there: as the river itself is far off, below
if ( water_ > 0.0 ) { outgoingLight *= 1.0 - 0.6 * water_; gStraight = 0.02; gMirror = water_; gRough = mix( 0.9, 0.25, water_ ); }`, 'span'],
  ]],
  ['varying vec4 vWall;\nuniform float lamps;', [
    ['varying vec4 vWall;', 'varying vec4 vWall;\nuniform float fogFar;'],
    ['#ifndef USE_FOG', '#endif', 'if ( length( vViewPosition_ ) < fogFar ) discard;', 'span'],
  ]],
  // features/outskirts.js: the far houses' windows
  ['float inBar(float t', [
    ['diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.045, 0.055, 0.065), pane * 0.85);', 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.045, 0.055, 0.065), pane * 0.85);\ngMirror = pane * (1.0 - dim); if (gMirror > 0.5) gRough = 0.05;'],
  ]],
  // Water (features/water.js): the waves are in the normal, the body in the colour. Out goes the painted sky, banks and lamps.
  ['uMouths[', [
    ['vec3 eye = toEye / far;', 'if (isOrthographic) gl_FragColor.rgb = vec3(0.05, 0.05, 0.1);', `// Far off a pixel holds many waves: rougher there, more in wind and rain
gStraight = 0.02; gMirror = 1.0; gRough = clamp(0.03 + smoothstep(30.0, 600.0, far) * (0.08 + 0.2 * wind) * (1.0 - 0.7 * still) + 0.08 * uRain, 0.03, 0.35);
if (isOrthographic) plain_ = vec3(0.05, 0.05, 0.1); // the ground seen from above: no grass grows on blue`, 'span'],
  ]],
  // Dry streets (features/street-surfaces.js): the roughness their photos and stones have, also in Lambert; the trams' rails are polished steel.
  ['varying vec2 vStreet; uniform sampler2D pattern, bumps, noise;', [
    ['reflectedLight.indirectDiffuse *= nook;', 'reflectedLight.indirectDiffuse *= nook; gRough = rough;'],
    ['rough = mix(0.95, 0.4, smoothstep(0.12, 0.35, vColor.g));', 'rough = mix(0.95, 0.4, smoothstep(0.12, 0.35, vColor.g));\ngMetal = 0.8 * smoothstep(0.12, 0.35, vColor.g);', true],
  ]],
  // Wet streets (features/sky-wet.js): a film makes the ground smoother, a puddle is a mirror. The darkening stays.
  ['wetShine = paved', [
    ['outgoingLight += mirrored * wetShine;', `if (film > 0.0) {
  float shore_ = paved * level * smoothstep(0.5, 0.74, n), wet_ = mix(mix(0.9, mix(0.36, 0.24, film), smoothstep(0.0, 0.3, film)), 0.03, shore_); // a puddle runs out into the wet street, it has no edge like a sheet of metal. Under water all of it is smooth enough for an image of its own (light/finish.wgsl), or a rim of sky would shine round each puddle
  gRough = gRough < 0.0 ? wet_ : min(gRough, wet_);
  if (shore_ > gMirror) { gMirror = shore_; gStraight = 0.02; } normal = N; // level water, with the rings of the drops
}`],
  ]],
];

const told = new Set();
/** Where `find` is in `text`: [from, to], or null. However the lines are indented: the build takes that out of some shader texts and leaves it in others. */
function placeOf(text, find, from = 0) {
  if (!find.includes('\n')) { const at = text.indexOf(find, from); return at < 0 ? null : [at, at + find.length]; }
  const lines = find.split(/\n[ \t]*/).map((line) => line.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), found = new RegExp(lines.join('[ \\t]*\\n[ \\t]*'), 'g');
  found.lastIndex = from;
  const m = found.exec(text);
  return m && [m.index, m.index + m[0].length];
}
/** The shader `text`, vertex or fragment, with the above done to it. The same text always gives the same: three's cache keys stay good. */
export function patched(text) {
  for (const [mark, changes] of PATCHES) {
    if (!text.includes(mark)) continue;
    for (const [find, second, third, how] of changes) {
      const span = how === 'span', begin = placeOf(text, find), end = begin && span ? placeOf(text, second, begin[0]) : begin;
      if (end) text = text.slice(0, begin[0]) + (span ? third : second) + text.slice(end[1]);
      else if (third !== true && !told.has(find)) { told.add(find); console.warn(`webgpu/glsl/kinds.js: a feature's shader has changed, not found: ${find}`); }
    }
  }
  return text;
}
