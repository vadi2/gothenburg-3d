// Windows, doors, brick, wood panel and roof tiles, drawn in the fragment shader.
// Two extra vertex attributes drive it:
//   aWall = (u metres along the wall, v metres above the pavement, wall length, eaves height); a negative length
//           marks an outside corner where the wall starts, a negative height one where it ends
//           on roofs: (metres along the eaves, metres up the slope, length and height of a row of roof windows or 0, 0)
//   aFac  = (style + 16 * floors without windows, counted from the ground, random seed 0..255, number of floors + 128 for windows close together, or on MODERN for flats + 64 for no moulding under the eaves, flags)
import { BARE, BAY_BIAS, CELLAR, ENTRANCES, DORMER, STEPS, DRESSED, FRESH, TIGHT, TIGHT_BAY, CASEMENT_BAY, SOBER, HOME, WORN, WORN_BY, SHOP_PANE } from './styles.js';
import { ACROSS, BASICS } from './houses-across.js';

const BOARD = (2.4 / 21).toFixed(5); // m, a board in the photo 'wood-panel'
export const FACADE_PARS = /* glsl */ `
varying vec4 vWall; flat varying vec4 vFac;
uniform float uNight;
#ifdef SKY_IN_GLASS
uniform samplerCube uSky;
uniform sampler2D uAcross;
#endif
vec2 fToSun = vec2(0.0); // along the wall towards the sun, per metre out; 0 in the distance or when the wall turns away
vec2 fInto = vec2(0.0);  // along the wall per metre inwards on the line of sight; 0 in the distance
float fRelief = 1.0;     // sunlight on the relief of the wall itself: joints in shade, ribs lit from one side
vec3 fRound = vec3(0.0); // turns the normal where an outside corner is rounded
float fGlint = 0.0;      // the sun mirrored in a pane
vec3 fGlow = vec3(0.0); // lamplight from inside, set by facade()
vec2 fTilt = vec2(0.0);  // the relief of a photographed wall: how it leans along the wall and up
float fNook = 1.0;      // and how much of the sky reaches into it
vec2 fCut = vec2(0.0);   // the same for the shape of the wall itself: joints cut into render
float fDressed = 0.0;   // 1 on what a mason or plasterer has dressed: surrounds, the reveals in them, hoods, string courses, cornices
float fSun = 1.0;       // how much of the wall's sunlight gets here: 0 in the shade of a lintel, over 1 on a jamb that faces the sun

${BASICS}// The ragged edge of render that has come off, -0.18 to 0.18.
float fRagged(vec2 q) { return 0.2 * fNoise(q * vec2(2.3, 3.1)) + 0.1 * fNoise(q * 8.7) + 0.06 * fNoise(q * 27.0) - 0.18; }
// Signed distance to a box and its anti-aliased coverage, where px is the size of a pixel in metres.
float fBox(vec2 p, vec2 h) { vec2 d = abs(p) - h; return max(d.x, d.y); }
// A thin line, d from its middle and w half its width: thinner than a pixel, it covers only its share of it.
float fHair(float d, float w, float px) { return fCov(abs(d) - w, px) * min(1.0, 2.0 * w / px); }
// Roof windows in a row along the slope: vWall.z is the length of the row, which starts at u = 0, and vWall.w its height
// up the slope (both 0 on roofs without). A lead flashing, a dark frame and a pane that mirrors the sky.
vec3 fRoofLights(vec3 c, float u, float v, float L, float at, float seed, vec2 px, vec3 nrm, vec3 viewDir) {
  if (L < 1.0) return c;
  float n = max(1.0, floor(L / (2.4 + 1.6 * fract(seed * 7.3)))), w = L / n, i = floor(u / w);
  if (i < 0.0 || i >= n || abs(v - at) > 1.0) return c;
  float r = fHash(vec2(i, seed * 91.0));
  if (r < 0.22) return c; // a gap in the row
  vec2 q = vec2(u - (i + 0.5) * w, v - at);
  float p1 = max(px.x, px.y);
  float lead = fCov(fBox(q, vec2(0.52, 0.74)), p1), frame = fCov(fBox(q, vec2(0.43, 0.64)), p1), pane = fCov(fBox(q, vec2(0.34, 0.54)), p1);
  float fres = 0.12 + 0.88 * pow(1.0 - clamp(dot(viewDir, nrm), 0.0, 1.0), 4.0);
  vec3 glass = vec3(0.05, 0.06, 0.07) + vec3(0.42, 0.5, 0.58) * fres;
  float lit = step(0.72, fract(r * 13.7)) * uNight;
  fTilt *= 1.0 - lead; fNook = mix(fNook, 1.0, lead); fSun = mix(fSun, 1.0, lead);
  fGlow = mix(fGlow, vec3(1.0, 0.66, 0.34) * 0.55 * lit, lead) * mix(1.0, pane, lead);
  c = mix(c, vec3(0.27, 0.28, 0.29), lead);
  c = mix(c, vec3(0.1, 0.1, 0.105), frame);
  return mix(c, glass, pane);
}
// Thin dark line every \`step\` metres, fading out before it can shimmer.
float fLine(float x, float stepM, float w, float px) {
  if (px > 0.6 * stepM) return 0.0;
  float d = abs(fract(x / stepM + 0.5) - 0.5) * stepM;
  return fCov(d - w * 0.5, px) * (1.0 - smoothstep(0.2, 0.6, px / stepM));
}
vec3 fBricks(vec3 c, vec2 p, vec2 size, float joint, vec2 px) {
  if (px.y > 0.7 * size.y && px.x > 0.6 * size.x) return c;
  float row = floor(p.y / size.y);
  float x = p.x + mod(row, 2.0) * size.x * 0.5;
  float fade = 1.0 - smoothstep(0.25, 0.7, px.y / size.y);
  float m = max(fLine(x, size.x, joint, px.x), fLine(p.y, size.y, joint, px.y));
  float tone = fHash(vec2(floor(x / size.x), row)) - 0.5;
  if (fToSun != vec2(0.0) && px.y < 0.03) {
    // Joints lie deeper than the face: the brick on the sunny side shades them.
    vec2 q = vec2(x, p.y) + fToSun * joint * 0.6;
    float open = max(fLine(q.x, size.x, joint, px.x), fLine(q.y, size.y, joint, px.y));
    fRelief = 1.0 - 0.75 * m * (1.0 - open) * (1.0 - smoothstep(0.01, 0.03, px.y));
  }
  bool stone = size.y > 0.3;
  // No two bricks left the kiln alike: from burnt, towards plum (red clay) or brown (yellow clay), to pale and sandy.
  vec3 face = c * (1.0 + tone * 0.22 * fade), bed = c * 0.72 + 0.05;
  if (!stone) {
    float fired = tone + 0.5;
    vec3 burnt = c.r > c.g * 1.7 ? vec3(0.66, 0.68, 0.84) : vec3(0.74, 0.68, 0.6);
    face = c * mix(vec3(1.0), fired < 0.5 ? mix(burnt, vec3(1.0), smoothstep(0.0, 0.42, fired)) : mix(vec3(1.0), vec3(1.2, 1.27, 1.26), smoothstep(0.55, 1.0, fired)), fade);
  }
  float sharp = stone ? 0.0 : 1.0 - smoothstep(0.08, 0.25, px.y / size.y);   // only where a brick covers several pixels
  if (!stone) face *= 1.0 - sharp * 0.2 * step(0.93, fract(tone * 37.0));       // a few almost black
  bed = mix(bed, c * 0.55 + 0.11, sharp);
  if (fInto != vec2(0.0) && px.y < 0.03) {
    float close = 1.0 - smoothstep(0.01, 0.03, px.y);
    // Looking into a joint, its bed is hidden behind the edge of the brick on the near side.
    vec2 q = vec2(x, p.y) + clamp(fInto, -2.0, 2.0) * joint * 0.7;
    float bedSeen = max(fLine(q.x, size.x, joint, px.x), fLine(q.y, size.y, joint, px.y));
    bed = mix(bed, c * 0.45, close * (1.0 - bedSeen));
    if (stone) {
      // Hewn blocks: chamfered edges and a rough face. The sky lights what turns up, the sun what turns towards it.
      vec2 d = (fract(vec2(x, p.y) / size) - 0.5) * size, rim = smoothstep(0.5 * size - joint * 0.5 - 0.045, 0.5 * size - joint * 0.5, abs(d)) * sign(d);
      vec2 way = fToSun == vec2(0.0) ? vec2(0.0, 1.0) : normalize(fToSun);
      float hewn = fNoise(p * 13.0 + tone * 90.0) - fNoise(p * 13.0 + tone * 90.0 + way * 0.45);
      hewn *= 1.0 - smoothstep(0.012, 0.026, px.y);
      if (px.y < 0.01) hewn += 0.6 * (1.0 - smoothstep(0.003, 0.01, px.y)) * (fNoise(p * 37.0) - fNoise(p * 37.0 + way * 0.5));
      face *= 1.0 + close * (0.2 * rim.y + 0.22 * hewn);
      if (fToSun != vec2(0.0)) fRelief *= mix(1.0, clamp(1.0 + 0.55 * dot(rim, clamp(fToSun, -1.5, 1.5)) + 0.6 * hewn, 0.2, 1.7), close);
    } else face *= 1.0 + close * 0.16 * (fNoise(p * vec2(30.0, 60.0)) - 0.5);
  }
  return mix(face, bed, m * (stone ? 0.8 : 0.6 + 0.1 * sharp));
}

// Render with joints cut into it to look like stone: blocks with rounded edges, cut metres deep, or long bands where size.x is 0.
// Gives the height of the face at p (0 on the block, -cut at the bottom of a joint); way: the nearest joint, and which side of it.
float fCourse(vec2 p, vec2 size, float wide, float cut, out vec2 way) {
  float row = floor(p.y / size.y);
  vec2 d = vec2(1e3, (fract(p.y / size.y) - 0.5) * size.y);
  if (size.x > 0.0) d.x = (fract(p.x / size.x + 0.5 * mod(row, 2.0)) - 0.5) * size.x;
  vec2 to = vec2(size.x > 0.0 ? 0.5 * size.x - abs(d.x) : 1e3, 0.5 * size.y - abs(d.y)); // to the middle of the joints
  if (p.y < 0.5 * size.y) to.y = 1e3;                                                        // the lowest course stands straight on the plinth
  float near = min(to.x, to.y), k = clamp(1.0 - near / wide, 0.0, 1.0);
  way = to.x < to.y ? vec2(sign(d.x), 0.0) : vec2(0.0, sign(d.y));
  return -cut * k * k * (3.0 - 2.0 * k);
}

// Wear is the exception: 1 on the houses that show it, about one in ten (isWorn in styles.js), 0 on the others. Every run, stain and
// flake here asks this, and nothing draws lots of its own. What the others keep is the grain of their material and soft clouds.
float fWorn(float seed) { return step(${WORN.toFixed(4)}, fract(seed * ${WORN_BY.toFixed(1)})); }
// Dressed stone on half of the houses, painted render on the others: their grain, and on a worn house what a hundred winters have done to them.
// q: metres along the wall and up. Leans the normal as well, so call it last.
bool fSawn(float seed) { return fract(seed * 67.3) < 0.5; }
vec3 fDress(vec3 c, vec2 q, float seed, vec2 dx, vec2 dy, float px1, float on) {
  on *= photoOn * (1.0 - smoothstep(0.02, 0.07, px1));
  if (on <= 0.0) return c;
  bool sawn = fSawn(seed);
  Photo grain;
  if (sawn) {
    // Over and over the inside of one slab of the photo, 0.6 by 0.9 m, so that none of its joints shows. In granite nobody sees the seam.
    const vec2 slab = vec2(0.54, 0.84);
    grain = photoFixed(7, 0.03 + fract(q / slab + seed * 71.0) * slab, dx, dy);
  } else grain = photoFixed(3, q * 1.5 + seed * 71.0, dx * 1.5, dy * 1.5);
  // Soot in long runs and clouds, worn off here and there down to the pale stone, and small knocks.
  float cloud = fNoise(q * vec2(1.7, 1.4) + seed * 31.0), runs = fNoise(vec2(q.x * 7.0 + 1.3 * cloud, q.y * 0.9) + seed * 45.0), spots = fNoise(q * vec2(9.0, 7.0) + seed * 13.0);
  float dirt = smoothstep(0.35, 0.8, 0.27 * runs + 0.5 * cloud + 0.23 * spots);
  // A mason leaves the stone smooth, a plasterer the render: the grain is a hint. Weather has roughened it where a house is worn.
  float worn = fWorn(seed);
  vec3 tint = sawn ? mix(vec3(1.0), grain.tint, mix(0.25, 0.75, worn)) : mix(mix(vec3(1.0), grain.tint, 0.6), grain.tint * grain.tint, worn);
  c *= mix(vec3(1.0), tint * mix(vec3(1.06), sawn ? vec3(0.58, 0.55, 0.49) : vec3(0.68, 0.65, 0.6), dirt * mix(0.22, 1.0, worn)), on);
  fTilt += grain.tilt * mix(sawn ? 0.2 : 0.4, sawn ? 0.8 : 1.7, worn) * on;
  fNook *= mix(1.0, grain.occlusion, on * mix(0.4, 1.0, worn));
  return c;
}
// Something that sticks out \`d\` metres from the wall between the heights lo and hi: seen from below it shows its
// underside, from above its top, and it throws a shadow on the wall beneath it. \`near\` fades that out with distance.
void fMould(inout vec3 c, float v, float lo, float hi, float d, vec3 paint, float px, float near) {
  float lift = clamp(fInto.y, -3.0, 3.0) * d * near;
  float drop = fToSun.y > 0.0 ? clamp(fToSun.y * d, 0.02, 0.7) : 0.14;
  float shade = fCov(v - lo, px) * fCov(lo - drop - v, px);
  c *= 1.0 - (fToSun.y > 0.0 ? 0.12 : 0.32) * shade;
  if (fToSun.y > 0.0) fSun *= 1.0 - 0.85 * shade;
  float front = fCov(max(lo + lift - v, v - hi - lift), px);
  float under = lift > 0.0 ? fCov(max(lo - v, v - lo - lift), px) : 0.0, top = lift < 0.0 ? fCov(max(hi + lift - v, v - hi), px) : 0.0;
  c = mix(c, paint, front);
  c = mix(c, paint * 0.5, under);
  c = mix(c, paint * 1.2, top);
  fSun = mix(mix(mix(fSun, 1.0, front), 0.0, under), clamp(fToSun.y, 0.6, 1.8), top);
  float dressed = max(front, max(under, top));
  fDressed = max(fDressed, dressed);
  fRelief = mix(fRelief, 1.0, dressed);
  fTilt *= 1.0 - 0.9 * dressed; fNook = mix(fNook, 1.0, dressed);   // however rough the wall behind it
}

// A photographed room behind the pane of a dwelling, called as fRoom() below: the photo counts as taken from the middle of the pane, and one
// looks at the spot of the walls that the line of sight meets: so everything one can see is in the picture. Four rooms, some the other way round, each with its own light.
vec3 fPhotoRoom(vec2 p, vec2 into, vec4 box, float id, float px) {
  #ifdef SKY_IN_GLASS
  vec2 far = vec2(into.x < 0.0 ? -box.x : box.x, into.y < 0.0 ? box.y : box.z);
  vec2 t = (far - p) / (into + (step(0.0, into) * 2.0 - 1.0) * 1e-4);
  float z = max(min(min(t.x, t.y), box.w), 0.0), which = floor(fract(id * 43.0) * 3.999);
  vec3 h = vec3(p + into * z, z) - vec3(0.0, mix(box.y, box.z, 0.55), 0.0);
  if (fract(id * 17.0) < 0.5) h.x = -h.x;
  float reach = max(length(h), 0.1);
  vec2 at = vec2(atan(h.x, h.z) / 3.3161 + 0.5, h.y / reach * 0.5 + 0.5);
  // Straight up and down the picture is drawn out sideways: softer there.
  float lod = clamp(log2(px * (1.0 + z) * 200.0 / sqrt(reach * max(length(h.xz), 0.1))), 0.0, 5.0), edge = (1.5 + 0.5 * exp2(lod)) / 384.0;
  at = clamp(at, edge, 1.0 - edge);
  vec3 c = textureLod(uAcross, (at + vec2(mod(which, 2.0), floor(which * 0.5))) * vec2(0.5, 384.0 / 1584.0), lod).rgb;
  return c * mix(vec3(1.05, 1.0, 0.9), vec3(0.94, 1.0, 1.1), fract(id * 71.0));
  #else
  return vec3(0.35);
  #endif
}

// A room drawn in code, for offices and stairwells: walls, floor and ceiling of a box, lit by a pendant lamp or, in offices, by strips.
// \`p\` on the pane, \`into\` the line of sight per metre inwards, \`box\` half width, floor, ceiling, depth. Adds lamps to \`lamp\`.
vec3 fRoom(vec2 p, vec2 into, vec4 box, float id, bool office, float px, out float lamp) {
  vec2 far = vec2(into.x < 0.0 ? -box.x : box.x, into.y < 0.0 ? box.y : box.z);
  vec2 t = (far - p) / (into + (step(0.0, into) * 2.0 - 1.0) * 1e-4);
  float z = min(min(t.x, t.y), box.w), up = 0.0;
  vec3 h = vec3(p + into * z, z), c;
  float tone = fract(id * 17.0), kind = fract(id * 43.0);
  vec3 paint = office ? vec3(0.62, 0.62, 0.6) : tone < 0.3 ? vec3(0.66, 0.6, 0.48) : tone < 0.5 ? vec3(0.42, 0.52, 0.46) : tone < 0.7 ? vec3(0.4, 0.48, 0.56) : tone < 0.85 ? vec3(0.6, 0.36, 0.28) : vec3(0.7, 0.68, 0.62);
  px *= 1.0 + z;
  if (z == t.y) c = into.y < 0.0 ? (office ? vec3(0.2, 0.21, 0.23) : vec3(0.3, 0.19, 0.11)) : vec3(0.72, 0.71, 0.68);
  else {
    c = paint * (z < box.w ? 0.8 : 1.0);
    // Against the walls: a picture and a sofa; in offices cupboards.
    float along = z < box.w ? z - box.w * 0.5 : h.x, y = h.y - box.y;
    if (office) c = mix(c, vec3(0.3, 0.29, 0.27), fCov(y - 1.2, px));
    else {
      float frame = fBox(vec2(along + 0.2, y - 1.65), vec2(0.42, 0.3));
      c = mix(c, vec3(0.12), fCov(frame, px));
      c = mix(c, mix(vec3(0.75, 0.7, 0.55), vec3(0.2, 0.35, 0.5), tone), fCov(frame + 0.05, px));
      c = mix(c, vec3(0.2, 0.16, 0.15) + 0.25 * paint, fCov(fBox(vec2(along, y - 0.4), vec2(1.0, 0.42)), px));
    }
  }
  lamp = 0.0;
  if (office) {
    if (z == t.y && into.y > 0.0) lamp = fCov(abs(fract(z / 1.8) - 0.5) * 1.8 - 0.14, px) * 1.6;
    // Desks with screens, two metres in.
    vec2 d = p + into * 1.9; d.y -= box.y;
    float cell = fract(d.x / 1.7 + id) * 1.7 - 0.85;
    if (z > 1.9) { c = mix(c, vec3(0.1), max(fCov(abs(d.y - 0.74) - 0.03, px), fCov(fBox(vec2(cell, d.y - 1.0), vec2(0.27, 0.17)), px))); }
    return c * (0.95 - 0.06 * z);
  }
  // Pendant: how close does the line of sight pass, and how far is the wall it lights?
  vec3 bulb = vec3((kind - 0.5) * 0.9, box.z - 0.55, box.w * 0.5);
  vec3 dir = normalize(vec3(into, 1.0)), o = bulb - vec3(p, 0.0);
  float miss = length(o - dir * dot(o, dir));
  if (dot(o, dir) < length(vec3(into, 1.0)) * z) lamp = fCov(miss - 0.17, px) * 1.8 + 0.12 / (1.0 + 60.0 * miss * miss);
  vec3 away = h - bulb;
  return c * 1.5 / (1.0 + 0.45 * dot(away, away));
}

${ACROSS}
// What a pane mirrors along \`back\`: the sky, or the houses across the street with the road and parked cars before them.
vec3 fMirror(vec3 back, vec3 nrm, vec2 at, float seed, float far, float px1, float bend) {
  #ifdef SKY_IN_GLASS
    vec3 to = transformDirectionByInverseViewMatrix(back, viewMatrix);
    to.y = max(to.y, 0.12);
    vec3 mirrored = textureLod(uSky, to, 0.7 + 2.0 * far).rgb;
    float grey = dot(mirrored, vec3(0.3, 0.59, 0.11));
    mirrored = mix(mirrored, vec3(grey), 0.3);      // window glass greys a deep blue sky
    vec3 wUp = viewMatrix[1].xyz;
    vec2 hit = at + vec2(dot(back, cross(wUp, nrm)), dot(back, wUp)) * 17.0 / max(dot(back, nrm), 0.06);
    // Old panes are not flat (bend, in metres): what they mirror is a little out of true.
    if (bend > 0.0) hit += (vec2(fNoise(at * 2.6 + seed * 17.0), fNoise(at.yx * 2.2 + seed * 31.0)) - 0.5) * bend * (1.0 - far);
    vec4 house = fAcross(hit, seed, px1 * 2.0 + 0.02);
    if (far < 1.0 && hit.y < 2.2) house.rgb = fStreet(house.rgb, at, hit, max(at.y, 0.1), seed, px1 * 2.0);
    return mix(mirrored, house.rgb * grey * 2.3, house.a);
  #else
    return vec3(0.1, 0.13, 0.16);
  #endif
}

// What stands on the window sill of a home: pot plants or vases, photographed, or a small lamp. s is measured from the middle of the sill.
// Returns the colour and how much of the pixel it covers; bulb is the lampshade alone.
vec4 fSill(vec2 s, float wide, float id, float px, out float bulb) {
  float kind = fract(id * 53.0), other = fract(id * 97.0);
  bulb = 0.0;
  if (kind > 0.72) return vec4(0.0);
  s.x -= (other - 0.5) * wide * 0.7;
  if (kind > 0.5) {
    float shade = max(abs(s.x) - 0.12 + (s.y - 0.3) * 0.22, abs(s.y - 0.37) - 0.075);
    bulb = fCov(shade, px);
    float foot = min(fBox(s - vec2(0.0, 0.15), vec2(0.012, 0.15)), fBox(s - vec2(0.0, 0.015), vec2(0.06, 0.015)));
    // Round, with the daylight from one side: a shade of cloth on a turned foot of brass.
    float across = clamp(s.x / (bulb > 0.0 ? 0.12 - (s.y - 0.3) * 0.22 : s.y > 0.03 ? 0.012 : 0.06), -1.0, 1.0), round_ = sqrt(1.0 - across * across);
    vec3 cloth = (other < 0.5 ? vec3(0.62, 0.57, 0.46) : vec3(0.36, 0.13, 0.1)) * (0.45 + 0.6 * max(0.0, round_ * 0.9 - across * 0.4)) * (1.0 - 0.3 * fCov(0.066 - abs(s.y - 0.37), px));
    vec3 brass = vec3(0.3, 0.2, 0.09) * (0.35 + 0.8 * round_) + vec3(0.6, 0.5, 0.3) * (1.0 - smoothstep(0.0, 0.25, abs(across + 0.35)));
    return vec4(mix(brass, cloth, bulb), max(bulb, fCov(foot, px)));
  }
  #ifdef SKY_IN_GLASS
    // Photographed, 0.4 m wide and 0.6 high: one thing or two side by side.
    float pair = step(0.2, kind) * step(0.4, wide), nth = s.x < 0.0 ? 0.0 : pair;
    if (pair > 0.5) s.x = abs(s.x) - 0.21;
    float which = floor(fract(other * 7.0 + nth * 0.37) * 5.999), lod = clamp(log2(px * 640.0), 0.0, 4.0), edge = 0.5 * exp2(lod) / 256.0;
    vec2 at = vec2(fract(other * 31.0) < 0.5 ? s.x : -s.x, s.y) / vec2(0.4, 0.6) + vec2(0.5, 0.0);
    if (at.x < 0.0 || at.x > 1.0 || at.y < 0.0 || at.y > 0.98) return vec4(0.0);
    vec4 c = textureLod(uAcross, vec2((which + clamp(at.x, edge, 1.0 - edge)) / 6.0, (768.0 + max(at.y, edge) * 384.0) / 1584.0), lod);
    return vec4(c.rgb, smoothstep(0.25, 0.75, c.a));
  #else
    return vec4(0.0);
  #endif
}

// How far p is outside an opening with a flat or a round head.
float fHole(vec2 p, vec2 half_, bool arched) {
  p.y -= half_.y - half_.x;
  return arched && p.y > 0.0 ? length(p) - half_.x : fBox(p + vec2(0.0, half_.y - half_.x), half_);
}

// How far p, from the middle of the upper edge of a window frame, is outside the hood over it: a shelf on two brackets,
// and a low gable on top of that.
float fHood(vec2 p, float w, bool gable) {
  float d = fBox(p - vec2(0.0, 0.07), vec2(w, 0.055));
  d = min(d, fBox(vec2(abs(p.x) - w + 0.13, p.y + 0.07), vec2(0.055, 0.1)));
  if (gable) d = min(d, max(abs(abs(p.x) * 0.42 + p.y - 0.5) - 0.05, 0.1 - p.y));
  return d;
}

// The paint on the casements: seldom white. Wine red, red-brown, dark brown, green or grey; white on a dark wall.
vec3 fSash(int style, vec3 wall, float seed, vec3 white) {
  float r = fract(seed * 61.7), some = style == 3 ? 0.55 : 0.3;
  if (r < some || dot(wall, vec3(0.3, 0.6, 0.1)) < 0.17) return white;
  r = (r - some) / (1.0 - some);
  return r < 0.28 ? vec3(0.2, 0.06, 0.045) : r < 0.52 ? vec3(0.24, 0.105, 0.07) : r < 0.68 ? vec3(0.13, 0.08, 0.055) : r < 0.84 ? vec3(0.075, 0.15, 0.105) : vec3(0.3, 0.3, 0.29);
}

// Half the width and height of a street door.
// Painted sheet from the photo, cut from the metre between two of its seams: x 0..1 across the sheet, y in metres, id picks the piece, worn how much shows.
// Scratches and dull patches, with little of the photo's own blue and rust.
Photo fSheet(vec2 at, float id, float worn, vec2 dx, vec2 dy) {
  Photo s = photoFixed(11, vec2(0.84 + 1.02 * at.x, at.y + 7.3 * id), dx, dy);
  s.tint = mix(vec3(1.0), mix(vec3(dot(s.tint, vec3(0.333))), s.tint, 0.2), worn);
  return s;
}

// The leaf of a garage or a hall: sections half a metre high that fold up under the ceiling. q: from the middle, and up from its foot.
vec3 fLeaf(vec2 q, float wide, vec3 paint, float id, float worn, bool lights, vec2 dx, vec2 dy, vec2 px, float px1) {
  float nth = floor(q.y * 2.0), s = fract(q.y * 2.0) * 0.5, close = 1.0 - smoothstep(0.01, 0.04, px1);
  vec3 c = paint * (0.97 + 0.06 * fHash(vec2(nth, id * 31.0)));
  if (photoOn > 0.0 && px1 < 0.4) {
    float x = q.x + 40.0 + 0.37 * nth;
    Photo sheet = fSheet(vec2(abs(mod(x, 2.0) - 1.0), q.y), fHash(vec2(nth, id * 17.0)), 0.75, dx, dy);
    c *= mix(vec3(1.0), sheet.tint, photoOn);
  }
  c *= 1.0 - 0.55 * fLine(q.y, 0.5, 0.016, px.y);                                      // between two sections
  c *= 1.0 + close * (0.16 * fCov(abs(s - 0.022) - 0.008, px.y) - 0.13 * fCov(abs(s - 0.25) - 0.007, px.y) + 0.1 * fCov(abs(s - 0.236) - 0.007, px.y)); // the lip under it that catches the light, and a rib pressed into the sheet
  if (lights && nth > 2.5 && nth < 3.5) { // a row of small panes at eye level
    float n = max(1.0, floor(wide / 0.45)), w = 2.0 * wide / n;
    float d = fBox(vec2((fract((q.x + wide) / w) - 0.5) * w, s - 0.25), vec2(w * 0.5 - 0.1, 0.14));
    c = mix(mix(c, vec3(0.03), fCov(d - 0.025, px1)), vec3(0.10, 0.12, 0.14) + 0.08 * (s - 0.25), fCov(d, px1));
  }
  // Rubber along the edges, and splashes from the road: a trace, plain to see on a worn house.
  float splash = (1.0 - smoothstep(0.05, 0.75, q.y)) * (0.35 + 0.65 * fNoise(vec2(q.x * 5.0 + id * 40.0, q.y * 2.0)));
  c = mix(c, vec3(0.17, 0.145, 0.115), mix(0.1, 0.45, worn) * splash);
  return c * (1.0 - 0.6 * fCov(min(wide - abs(q.x), q.y) - 0.025, px1));
}

vec2 fDoorSize(int style) {
  return style == 6 ? vec2(1.6, 1.5) : style == 2 ? vec2(0.78, 1.45) : style == 3 ? vec2(0.72, 1.12) : style == 7 ? vec2(0.9, 1.5) : vec2(0.52, 1.15);
}

// What the light needs to know about a door, beside its colour.
struct Door {
  float pane;   // 1 on glass
  vec2 lean;    // how the surface leans along the wall and up
  float shade;  // sunlight kept off by the mouldings
  float shine;  // how much it mirrors, seen straight on
};

// A field in a leaf, p from its middle and h half its size: a moulding around it, then a sunk edge that slopes back up to a level middle.
// \`near\` holds the nearest field so far: the distance to its sides and to its ends, and how far up from its middle.
void fField(vec2 p, vec2 h, bool glass, float px, vec2 toSun, inout vec3 near, inout Door o) {
  vec2 d = abs(p) - h;
  float f = max(d.x, d.y);
  if (f < max(near.x, near.y)) near = vec3(d, p.y);
  if (f > 0.03 + 0.5 * px) return;
  vec2 way = d.x > d.y ? vec2(sign(p.x), 0.0) : vec2(0.0, sign(p.y));
  o.lean += way * (0.8 * fHair(f - 0.007, 0.007, px) - 1.1 * fHair(f + 0.007, 0.007, px));
  float sunk = fCov(f + 0.014, px);
  if (glass) o.pane = max(o.pane, sunk);
  else o.lean += way * 0.4 * fHair(f + 0.055, 0.022, px);
  // The moulding stands 1.6 cm over the sunk edge: its shadow falls there.
  o.shade = max(o.shade, sunk * (1.0 - fCov(fBox(p + toSun * 0.016, h - 0.014), px + 0.004)));
}

// A door seen from the street, q from its middle: panelled wood, planks, or mostly glass on post-war houses.
vec3 fDoor(vec2 q, vec2 half_, int style, float seed, float px, vec2 toSun, out Door o) {
  o = Door(0.0, vec2(0.0), 0.0, 0.035);
  float kind = fract(seed * 13.7), tint = fract(seed * 5.3), foot = q.y + half_.y;
  bool pair = style == 2 || style == 7, glazed = style == 3, small = style == 1 || style == 4;
  // The casing: 5 cm all round, and the leaf shut against it.
  float edge = min(half_.x - abs(q.x), half_.y - q.y) - 0.05, wide = half_.x - 0.05, high = 2.0 * half_.y - 0.05;
  float above = style == 2 ? 0.5 : style == 1 ? 0.36 : 0.0, top = high - above, w = pair ? wide * 0.5 : wide;
  float split = glazed ? 0.22 : 0.0;           // a narrow pane stands beside a glazed door
  float turn = pair && q.x < 0.0 ? -1.0 : 1.0; // the left leaf of a pair is the right one mirrored, with its sun and lean
  vec2 l = pair ? vec2(abs(q.x) - w, foot) : vec2(q.x, foot), sun = vec2(toSun.x * turn, toSun.y);
  if (glazed) { w -= split; l.x += split; }
  vec3 wood = tint < 0.3 ? vec3(0.2, 0.095, 0.04) : tint < 0.5 ? vec3(0.05, 0.12, 0.085) : tint < 0.65 ? vec3(0.17, 0.045, 0.03)
    : tint < 0.8 ? vec3(0.1, 0.15, 0.19) : glazed ? vec3(0.27, 0.15, 0.065) : style == 4 ? vec3(0.5, 0.49, 0.44) : vec3(0.1, 0.05, 0.028);
  bool oiled = tint < 0.3 || (tint >= 0.8 && style != 4);  // varnish that shows the grain; the others are painted
  // Fields: rows of them up the leaf, the topmost mostly a pane; tall panes on a glazed door; one small pane between planks.
  vec3 near = vec3(9.0);
  float m = glazed ? 0.075 : pair ? 0.12 : 0.11, r = w - m;
  bool planks = small && kind > 0.72;
  if (glazed) {
    fField(l - vec2(0.0, top * 0.5 + 0.06), vec2(r, top * 0.5 - 0.15), true, px, sun, near, o);
    fField(vec2(q.x - wide + split, foot - top * 0.5 - 0.06), vec2(split - 0.05, top * 0.5 - 0.15), true, px, sun, near, o);
  } else if (planks) {                                     // with a small pane at eye level
    fField(l - vec2(0.0, min(1.62, top - 0.32)), vec2(0.17, 0.2), true, px, sun, near, o);
  } else {
    bool solid = style == 7 || (style == 4 && kind < 0.2);
    // Start and end of the lowest row (xy) and of the middle one (zw; z = 2: none), in parts of the leaf. The top row fills what is left.
    vec4 cut = kind < 0.4 ? vec4(0.07, 0.27, 0.315, 0.52) : kind < 0.58 ? vec4(0.07, 0.4, 2.0, 0.4) : vec4(0.07, 0.19, 0.235, 0.54);
    float end = 1.0 - m / top;
    if (pair) cut.x = 0.1;                                  // clear of the kick plate
    bool twin = small && kind >= 0.4, flip = twin && l.x < 0.0; // two narrow fields side by side, the left one mirrored
    vec2 k = twin ? vec2(abs(l.x) - 0.5 * r - 0.022, l.y) : l, kSun = flip ? vec2(-sun.x, sun.y) : sun;
    float rk = twin ? 0.5 * r - 0.022 : r;
    fField(k - vec2(0.0, top * 0.5 * (cut.x + cut.y)), vec2(rk, top * 0.5 * (cut.y - cut.x)), false, px, kSun, near, o);
    if (cut.z < 1.0) fField(k - vec2(0.0, top * 0.5 * (cut.z + cut.w)), vec2(rk, top * 0.5 * (cut.w - cut.z)), false, px, kSun, near, o);
    if (flip) o.lean.x = -o.lean.x;
    fField(l - vec2(0.0, top * 0.5 * (cut.w + 0.045 + end)), vec2(r, top * 0.5 * (end - cut.w - 0.045)), !solid, px, sun, near, o);
  }
  if (above > 0.0) fField(vec2(q.x * turn, foot - top - above * 0.5), vec2(wide - 0.05, above * 0.5 - 0.055), true, px, sun, near, o);
  o.lean.x *= turn;
  float f = max(near.x, near.y), fine = 1.0 - smoothstep(0.004, 0.016, px);

  // Uprights run the whole height, rails lie between them, and each piece of wood has its own tone.
  bool lying = near.y > 0.0 && near.x < 0.0 && !planks;
  vec2 g = lying ? l.yx : l;
  float piece = lying ? 3.0 : planks ? floor((l.x + w) / 0.115) : f < -0.014 ? 11.0 + floor((l.y - near.z) * 5.0) : step(0.0, l.x);
  float own = fHash(vec2(piece + 5.0, seed * 60.0 + (foot < top ? turn : 0.0)));
  vec3 c = wood;
  if (fine > 0.0) {
    float wave = fNoise(vec2(g.x * 9.0, g.y * 1.1) + own * 40.0);
    float grain = fNoise(vec2(g.x * 34.0 + wave * 7.0, g.y * 0.9 + own * 50.0)) - 0.5, hair = fNoise(vec2(g.x * 210.0, g.y * 5.0 + own * 30.0)) - 0.5;
    c *= 1.0 + fine * (oiled ? 0.75 * grain + 0.3 * hair + 0.3 * (own - 0.5) : 0.07 * hair + 0.05 * (own - 0.5));
    if (oiled) c = mix(c, c * vec3(1.15, 0.95, 0.75), fine * wave);
    o.lean += (lying ? vec2(0.0, 1.0) : vec2(1.0, 0.0)) * hair * fine * 0.05;
  }
  float seam = lying || planks ? 0.0 : fHair(near.x, 0.0012, px) * step(0.0, near.y);
  if (planks && f > 0.014) {
    float s = mod(l.x + w, 0.115) - 0.0575, side = abs(s) - 0.0575;
    seam = fHair(side, 0.004, px);
    o.lean.x += sign(s) * 0.8 * fHair(side + 0.009, 0.005, px);
  }
  c *= 1.0 - 0.55 * seam;
  // Dirt and shade in the corner of each moulding.
  c *= 1.0 - 0.5 * fHair(f + 0.017, 0.005, px) - 0.25 * fHair(f - 0.016, 0.003, px);
  if (above > 0.0 && foot > top) o.pane *= 1.0 - fHair(q.x, 0.016, px); // the bar in the middle of the fanlight

  // Dark gaps between the leaves, under the fanlight and along the casing, where the light catches the edges.
  bool joint = pair && foot < top;
  float gap = joint ? abs(q.x) : glazed ? abs(l.x - w) : 1.0, under_ = above > 0.0 ? abs(foot - top) : 1.0;
  float slit = min(min(gap, under_), min(abs(edge), foot + 0.002));
  if (joint) { // a strip covers it
    float t = abs(q.x + 0.022);
    c *= 1.0 - 0.3 * fHair(t - 0.022, 0.0015, px);
    o.lean.x += 0.5 * sign(q.x + 0.022) * fHair(t - 0.018, 0.004, px);
  }
  c *= 1.0 - 0.8 * fHair(slit, 0.003, px);
  o.lean += (half_.x - abs(q.x) < half_.y - q.y ? vec2(-sign(q.x), 0.0) : vec2(0.0, -1.0)) * 0.8 * fHair(edge + 0.008, 0.006, px);
  if (edge < 0.0) { o.pane = 0.0; o.shade = 0.0; }
  // The door stands deep in the wall: less sky towards the head and the jambs.
  c *= 1.0 - 0.38 * exp(min(0.0, q.y - half_.y) * 7.0) - 0.25 * exp(min(0.0, abs(q.x) - half_.x) * 16.0);
  // Shoes, brooms and splashes: a dull, scratched foot, with a plate over it on doors that many people use.
  float worn = fNoise(vec2(q.x * 19.0, foot * 7.0) + seed * 30.0);
  c = mix(c, vec3(0.15, 0.13, 0.105), mix(0.14, 0.5, fWorn(seed)) * (1.0 - smoothstep(0.0, 0.16 + 0.34 * worn, foot)));
  o.shine *= 0.4 + 0.6 * smoothstep(0.1, 0.5, foot);
  float metal = 0.0;
  vec3 brass = tint < 0.5 ? vec3(0.33, 0.215, 0.085) : vec3(0.33, 0.33, 0.32);
  if (glazed || (pair && kind > 0.5)) metal = fCov(max(abs(foot - 0.13) - 0.085, abs(l.x) - w + 0.02), px) * (0.75 + 0.25 * worn);
  o.lean *= 1.0 - metal; o.shade *= 1.0 - metal;
  // The handle: a bar to pull on glazed doors, else a lever on its plate and a keyhole below it. On a pair one leaf opens.
  vec2 at = vec2(pair ? q.x - 0.06 : l.x + w - (glazed ? 0.085 : 0.065), foot - 1.03);
  float held, thin = min(1.0, 0.03 / px); // narrower than a pixel, it covers only its share of it
  if (glazed) {
    held = thin * fCov(fBox(at - vec2(0.0, 0.05), vec2(0.014, 0.3)), px);
    o.lean = mix(o.lean, vec2(clamp(at.x / 0.014, -1.0, 1.0), 0.0), held);
    c *= 1.0 - 0.45 * thin * fCov(fBox(at - vec2(0.012, 0.03), vec2(0.018, 0.3)), px + 0.012) * (1.0 - held);
  } else {
    float plate = thin * fCov(fBox(at + vec2(0.0, 0.03), vec2(0.021, 0.115)), px);
    vec2 a = at - vec2(0.05, 0.02);
    float past = max(abs(a.x) - 0.05, 0.0);  // beyond the ends of the lever
    float lever = thin * max(fCov(length(vec2(past, a.y)) - 0.0105, px), fCov(length(at - vec2(0.0, 0.02)) - 0.016, px));
    c *= 1.0 - 0.5 * thin * fCov(length(vec2(past, a.y + 0.02)) - 0.012, px + 0.012);
    held = max(plate, lever);
    brass *= 1.0 - 0.85 * fCov(length(at + vec2(0.0, 0.08)) - 0.006, px) * plate - 0.45 * plate * (1.0 - lever) * fHair(a.y + 0.014, 0.007, px) * step(-0.02, at.x);
    o.lean *= 1.0 - plate;
    o.lean = mix(o.lean, vec2(0.0, clamp(a.y / 0.0105, -1.0, 1.0)), lever);
  }
  metal = max(metal, held);
  c = mix(c, brass, metal);
  o.shine = mix(o.shine, 0.42, metal);
  o.pane *= 1.0 - held;
  return c;
}

// Whatever a district adds to its houses in one colour: towers, bays, ledges, balconies, columns, gables, unless it is brick. These pieces do not know their place on
// the wall (all their corners have the same one), so it comes from the world: painted render, with the clouds that every wall has and the dirt of a worn one.
vec3 fPainted(vec3 c, vec3 nrm, float seed) {
  vec3 near = (vec4(-vViewPosition, 0.0) * viewMatrix).xyz, n = (vec4(nrm, 0.0) * viewMatrix).xyz; // from the camera: fine enough to see how it changes per pixel
  // Along the axis that the piece follows most, east or north. Along the piece itself, the place would run away where its normal turns.
  bool level = abs(n.y) > 0.7, east = abs(n.z) * 1.03 > abs(n.x);
  mat3x2 lay = level ? mat3x2(1.0, 0.0, 0.0, 0.0, 0.0, 1.0) : east ? mat3x2(sign(n.z), 0.0, 0.0, 1.0, 0.0, 0.0) : mat3x2(0.0, 0.0, 0.0, 1.0, -sign(n.x), 0.0);
  vec2 q = lay * (near + cameraPosition), dx = lay * dFdx(near), dy = lay * dFdy(near);
  float px1 = max(max(abs(dx.x) + abs(dy.x), abs(dx.y) + abs(dy.y)), 1e-4);
  c *= mix(0.8, 1.0, smoothstep(0.0, 3.5, vWall.y + 6.35 - vColor.a * 12.75)); // darker towards the pavement, by the height it was given: as at the end of facade()
  // What is nearly black, iron or dark glass, is smooth, and what is blue or green is mostly painted sheet.
  float pale = smoothstep(0.02, 0.12, dot(c, vec3(0.3, 0.6, 0.1))) * (1.0 - 0.7 * smoothstep(0.1, 0.4, 1.0 - c.r / max(max(c.g, c.b), 0.001)));
  float cloud = fNoise(q * 0.45 + seed * 90.0), close = pale * (1.0 - smoothstep(0.1, 0.4, px1));
  c *= 0.95 + 0.1 * cloud;
  if (close <= 0.0) return c;
  float runs = fNoise(vec2(q.x * 4.3 + 3.0 * cloud, q.y * 0.5) + seed * 45.0), spots = fNoise(q * vec2(7.0, 5.0) + seed * 13.0);
  c *= 1.0 - mix(0.03, 0.11, fWorn(seed)) * close * smoothstep(0.35, 0.8, 0.25 * runs + 0.5 * cloud + 0.25 * spots);
  if (photoOn <= 0.0) return c;
  Photo coat = photoFixed(2, q + seed * 37.0, dx, dy);
  float on = photoOn * close, grain = on * (1.0 - smoothstep(0.0025, 0.007, px1));
  c *= mix(vec3(1.0), coat.tint, on);
  fTilt = coat.tilt * on;
  if (grain > 0.0) { // at an arm's length: a second, smaller print
    Photo fine = photoFixed(3, q.yx * 4.3, dx.yx * 4.3, dy.yx * 4.3);
    c *= mix(1.0, dot(fine.tint, vec3(0.333)), 0.6 * grain); fTilt += 0.5 * fine.tilt.yx * grain;
  }
  fNook = mix(1.0, coat.occlusion, on);
  return c;
}

vec3 facade(vec3 base, vec3 viewDir, vec3 nrm) {
  int look = int(vFac.x + 0.5), style = look & 15, blank = look >> 4; // blank: floors a gateway keeps clear of windows
  bool fresh = style == ${FRESH};                // flats of after 2000: post-war ones with other windows
  if (fresh) style = 3;
  float seed = vFac.y / 255.0;
  float u = vWall.x, v = vWall.y;
  // Constant over a wall, but interpolation leaves rounding noise that would flicker in the hashes below.
  float L = floor(vWall.z * 50.0 + 0.5) * 0.02, H = floor(vWall.w * 50.0 + 0.5) * 0.02;
  vec2 dx = dFdx(vWall.xy), dy = dFdy(vWall.xy), px = max(abs(dx) + abs(dy), 1e-4);
  float px1 = max(px.x, px.y);

  if (style == 0 && vFac.z > ${DRESSED - 0.5}) {
    // ---- the frame of a gateway. v is measured from the foot of its lintel, d across the frame from the opening; flags: 0 and 1
    // the posts left and right of it, 2 the lintel, + 4 where it is painted board or new, and clean. It has the profile of the windows' surrounds, and joints where it is of stone.
    float d = vWall.z, fine = 1.0 - smoothstep(0.012, 0.03, px1), part = mod(vFac.w, 4.0);
    bool clean = vFac.w > 3.5;
    float bend = smoothstep(vWall.w - 0.02, vWall.w, d) - (1.0 - smoothstep(0.0, 0.02, d)) + 0.8 * (smoothstep(0.07, 0.09, d) - smoothstep(0.09, 0.11, d));
    vec3 up = viewMatrix[1].xyz, c = base * (0.95 + 0.1 * fNoise(vec2(u, v) * 0.7 + seed * 90.0));
    if (abs(dot(up, nrm)) < 0.9) fRound = (part > 1.5 ? up : cross(up, nrm) * (part > 0.5 ? 1.0 : -1.0)) * bend * 0.75 * fine;
    c *= 1.0 - 0.18 * fine * fHair(d - 0.09, 0.008, px1);
    if (!clean && fSawn(seed)) c *= 1.0 - 0.45 * (1.0 - smoothstep(0.02, 0.06, px1)) * (part > 1.5 ? fLine(u, 0.9, 0.006, px.x) : fLine(v, 0.74, 0.006, px.y));
    c *= mix(0.8, 1.0, smoothstep(0.0, 1.6, v + 3.2)); // splashed from the pavement
    if (!clean) c = fDress(c, vec2(u, v), seed, dx, dy, px1, 1.0);
    return c;
  }
  if (style == 0 && vFac.z > ${STEPS - 0.5}) {
    // ---- steps at a street door: sawn granite. L is the way to the front edge, H to the inner corner, where dirt stays.
    float close = 1.0 - smoothstep(0.02, 0.08, px1);
    vec3 c = base * (0.85 + 0.3 * fNoise(vec2(u, v) * 2.3));
    float off = vWall.z, inner = vWall.w - off;
    c *= 1.0 + close * (0.22 * (1.0 - smoothstep(0.012, 0.03, off)) - 0.4 * (1.0 - smoothstep(0.0, 0.07, inner)));
    if (photoOn > 0.0) {
      Photo stone = photoFixed(7, vec2(v, u), dx.yx, dy.yx);
      c *= mix(vec3(1.0), stone.tint, photoOn);
      fTilt = stone.tilt.yx * photoOn; fNook = mix(1.0, stone.occlusion, photoOn);
    }
    return c;
  }

  // ---- roofs
  if (style >= 10) {
    float n = fNoise(vec2(u, v) * 0.35) - 0.5;
    if (style <= 11) {
      // Close by, the sun picks out seams and tiles: how far the way to the sun moves along and up the slope per metre out.
      float close = 1.0 - smoothstep(0.05, 0.16, px1), grain = 1.0 - smoothstep(0.2, 0.7, px1);
      vec2 s = vec2(0.0);
      #ifdef SUN_DIRECTION
        vec3 along = cross(viewMatrix[1].xyz, nrm);
        float out_ = dot(SUN_DIRECTION, nrm);
        if (close > 0.0 && out_ > 0.02 && dot(along, along) > 0.01) s.x = clamp(dot(SUN_DIRECTION, normalize(along)) / out_, -2.0, 2.0) * close;
      #endif
      if (style == 10) {
        float tile = fHash(floor(vec2(u / 0.24, v / 0.36)) + seed * 60.0) - 0.5;
        float moss = smoothstep(0.52, 0.8, fNoise(vec2(u, v) * 0.8 + seed * 45.0)) * (1.0 - smoothstep(0.5, 6.0, v));
        // Only on a worn roof. Grey tiles get none: the aerial photo shows little on them, and a colour read off that photo already includes it.
        float most = max(base.r, max(base.g, base.b));
        moss *= fWorn(seed) * smoothstep(0.15, 0.5, (most - min(base.r, min(base.g, base.b))) / max(most, 0.001));
        float shade = fLine(v, 0.36, 0.07, px.y) * 0.35 + fLine(u, 0.24, 0.05, px.x) * 0.22;
        vec3 drawn = vec3((1.0 + tile * 0.24 * grain) * (1.0 - shade));
        float round_ = 0.4 * clamp(s.x, -1.2, 1.2) * sin(u * 26.18);
        if (photoOn > 0.0) {
          Photo tiles = photoPick(8, vec2(u + seed * 37.0, v), dx, dy);
          // The eaves and joints darken a drawn roof by 9 % on average. Lichen is grey, so most of its colour goes.
          drawn = mix(drawn, 0.91 * mix(vec3(dot(tiles.tint, vec3(0.3, 0.6, 0.1))), tiles.tint, 0.5), photoOn);
          round_ *= 1.0 - photoOn;
          if (abs(dot(viewMatrix[1].xyz, nrm)) < 0.999) fTilt = tiles.tilt * photoOn;
          fNook = mix(1.0, tiles.occlusion, photoOn);
        }
        fSun *= 1.0 + round_;
        return fRoofLights(mix(base * (1.0 + n * 0.2), vec3(1.0, 1.08, 0.5) * min(0.12, 1.1 * dot(base, vec3(0.3, 0.6, 0.1))), moss * 0.33) /* on dark tiles it is dark too */ * drawn, u, v, L, H, seed, px, nrm, viewDir);
      }
      // Sheet metal: strips between standing seams, which are what one sees. The flat folds across them, at another height in
      // each strip, hardly show, and all sheets have the same paint: with a shade each they look like a laid floor.
      float strip = floor(u / 0.6), own = fHash(vec2(strip, seed * 20.0)), lap = v + own * 2.2;
      float sheet = fHash(vec2(strip, floor(lap / 2.2)) + seed * 60.0) - 0.5;
      // Rain draws its streaks down a slope. On a flat top it stands, and leaves wide soft patches.
      bool lying = abs(dot(viewMatrix[1].xyz, nrm)) >= 0.999;
      float streak = fNoise(!lying ? vec2(u * 1.5 + seed * 40.0, v * 0.2) : vec2(u, v) * 0.22 + seed * 40.0);
      vec3 c = base * (1.0 + n * 0.12 + sheet * 0.035 * grain + (streak - 0.5) * mix(0.08, 0.24, fWorn(seed)));
      if (base.g > base.r * 1.12 && base.g > base.b && base.g > 0.16) c = mix(c, vec3(0.17, 0.15, 0.11), (lying ? 0.14 : 0.45) * mix(0.3, 1.0, fWorn(seed)) * smoothstep(lying ? 0.4 : 0.6, 0.85, streak)); // copper not yet green. Verdigris is pale: dark green sheet is painted
      float seam = fLine(u, 0.6, 0.05, px.x);
      if (close > 0.0) {
        float across = fract(u / 0.6 + 0.5) - 0.5; // from the nearest seam, in strips
        if (photoOn > 0.0) c *= mix(vec3(1.0), fSheet(vec2(across + 0.5, v), fract(own * 13.0), 0.3, dx, dy).tint, photoOn * close);
        // Thin sheet is never quite flat: it buckles between its seams, and is folded up at them.
        float buckle = (streak - 0.5) * sin(v * 2.6 + own * 40.0);
        if (!lying) fTilt = close * vec2(0.2 * buckle + 0.5 * sign(across) * seam, 0.12 * buckle);
      }
      fSun *= (1.0 + 0.45 * seam * abs(s.x)) * (1.0 - 0.65 * close * step(0.05, abs(s.x)) * fLine(u + s.x * 0.05, 0.6, 0.04, px.x) * (1.0 - seam));
      #ifdef SKY_IN_GLASS // the paint shines a little: without the sky in it, dark sheet is a black hole
        float sheen = 0.035 + 0.35 * pow(1.0 - clamp(dot(viewDir, nrm), 0.0, 1.0), 4.0);
        vec3 above = textureLod(uSky, transformDirectionByInverseViewMatrix(reflect(-viewDir, nrm), viewMatrix), 4.0).rgb;
        fGlow = mix(above, vec3(dot(above, vec3(0.3, 0.59, 0.11))), 0.55) * sheen * (0.7 + 0.6 * streak);
      #endif
      return fRoofLights(c * (1.0 - seam * mix(0.36, 0.2, close)) * (1.0 - 0.1 * close * fLine(lap, 2.2, 0.025, px.y)), u, v, L, H, seed, px, nrm, viewDir);
    }
    if (style == 13) {
      // Glass roof: steel bars, sky in the panes, and lamplight from below once it is dark.
      float bars = max(fLine(u, 1.2, 0.09, px.x), fLine(v, 1.5, 0.07, px.y));
      float fres = pow(1.0 - clamp(abs(dot(viewDir, nrm)), 0.0, 1.0), 2.0);
      float tone = (fHash(vec2(floor(u / 1.2), floor(v / 1.5)) + seed * 30.0) - 0.5) * (1.0 - smoothstep(0.4, 1.5, px1));
      fGlow = vec3(1.0, 0.62, 0.28) * uNight * 0.2 * (1.0 + tone * 0.9) * (1.0 - 0.85 * bars);
      return mix(mix(vec3(0.06, 0.09, 0.1), base, 0.3 + 0.5 * fres + tone * 0.12), vec3(0.5, 0.52, 0.52), bars);
    }
    if (style == 14) {
      // Seats in rows, with stairs between the blocks (floors = 1).
      float seatTone = (fHash(vec2(floor(u / 0.5), floor(v / 0.85))) - 0.5) * (1.0 - smoothstep(0.2, 0.8, px1));
      float stair = vFac.z < 0.5 ? 0.0 : fCov(abs(fract(u / 13.0) - 0.5) * 13.0 - 0.7, px.x);
      vec3 seats = base * (1.0 + 0.35 * seatTone) * (1.0 - 0.45 * fLine(v, 0.85, 0.3, px.y));
      return mix(seats, vec3(0.42, 0.41, 0.39), stair);
    }
    if (style == 15) {
      // Front of a dormer, ${DORMER[0]} by ${DORMER[1]} m: sheet around a white casement with a post and a bar.
      vec2 q = vec2(u - ${(DORMER[0] / 2).toFixed(2)}, v - ${(DORMER[1] / 2).toFixed(2)});
      float frame = fCov(fBox(q, vec2(0.46, 0.6)), px1);
      vec2 half_ = vec2(0.17, 0.52), k = vec2(abs(q.x) - 0.21, q.y);
      float pane = fCov(fBox(k, half_), px1) * (1.0 - fCov(abs(q.y - 0.18) - 0.025, px1));
      float fres = 0.1 + 0.9 * pow(1.0 - clamp(dot(viewDir, nrm), 0.0, 1.0), 4.0), r = fHash(vec2(floor(H * 50.0), seed * 77.0));
      vec3 glass = mix(vec3(0.07, 0.08, 0.09), vec3(0.4, 0.38, 0.34), 0.5 * step(0.6, r)) + vec3(0.35, 0.42, 0.5) * fres;
      fGlow = vec3(1.0, 0.66, 0.34) * 0.6 * uNight * pane * step(0.62, fract(r * 7.7));
      return mix(mix(base, vec3(0.8, 0.79, 0.75), frame), glass, pane);
    }
    if (vFac.z > 2.5) return base * (0.93 + n * 0.14 + 0.14 * fNoise(vec2(u, v) * 0.11 + seed * 50.0)); // a deck for cars: asphalt without joints
    if (vFac.z > 1.5) {
      // Planted with sedum: mats laid edge to edge, yellow-green where it is moist and rusty red where it is dry, in soft patches.
      vec2 q = vec2(u, v) + seed * 70.0;
      float fine = 1.0 - smoothstep(0.1, 0.5, px1), mats = 1.0 - smoothstep(0.4, 1.4, px1);
      float dry = 0.55 * fNoise(q * 0.13) + 0.3 * fNoise(q * 0.55 + 9.0) + 0.15 * fract(seed * 17.0) + (fHash(floor(q / vec2(1.0, 2.0))) - 0.5) * 0.16 * mats + (fNoise(q * 3.1) - 0.5) * 0.3 * mats;
      vec3 plants = mix(vec3(0.17, 0.19, 0.045), vec3(0.25, 0.115, 0.055), smoothstep(0.36, 0.68, dry));
      return mix(plants, base, 0.42) * (0.95 + n * 0.2 + (fNoise(q * 9.0) - 0.5) * 0.75 * fine);
    }
    // Roofing felt: metre-wide strips, a repaired patch here and there, paler where puddles have dried.
    float strip = fHash(vec2(floor(u), floor(v / 7.0) + seed * 40.0)) - 0.5;
    float close = 1.0 - smoothstep(0.4, 1.5, px1);
    float pool = smoothstep(0.56, 0.7, fNoise(vec2(u, v) * 0.11 + seed * 50.0));
    return base * (1.0 + n * 0.14 + strip * 0.12 * close + pool * 0.16) * (1.0 - fLine(u, 1.0, 0.05, px.x) * 0.22);
  }

  int flags = int(vFac.w + 0.5);
  float doorBay = float((flags >> 2) & 63) - 1.0;
  bool brick = (flags & 1) != 0, raised = (flags & 2) != 0;
  bool stained = style == 4 && brick; // boards in brown wood tar or stain: nothing white on them but the windows, no paint to flake
  if (stained) brick = false;
  // One window of several panes in a home: they share a room and its lamp. Its seed is not that of a house.
  float luck = seed;
  bool home = style == 5 && doorBay > ${HOME - 1.5};
  if (home) { seed = 0.784; doorBay = -1.0; }
  float worn = fWorn(seed);
  if (style == 0 && doorBay > ${HOME - 1.5}) fGlow += vec3(1.0, 0.72, 0.42) * uNight * (luck > 0.99 ? vec3(min(1.3, base.g * 4.0)) : base * 0.24);
  if (style == 0 && !brick && vFac.z < 1.5 && max(px.x, px.y) < 1.5e-4) return fPainted(base, nrm, seed); // drawn with one point for a place, see there
  bool tight = vFac.z > ${TIGHT - 0.5};
  float storeys = vFac.z - (tight ? ${TIGHT}.0 : 0.0);
  bool lived = tight && style == 5;            // flats behind the panes of an office house
  if (lived) tight = false;
  bool sober = storeys > ${SOBER - 0.5};
  float floors = max(storeys - (sober ? ${SOBER}.0 : 0.0), 1.0);
  bool piece = raised && style == 3 && blank == 15 && floors < 1.5; // a closed piece of wall, as districts/wall-art.js lays them: the cornice and the pipe are the house's
  bool marble = piece && doorBay > -0.5;       // a piece of wall has no door: the bits say what it is faced with
  vec2 p = vec2(u, v), dressedAt = p, dressedPx = vec2(1.0);

  // The wall's own axes: right, up, out. \`into\` is how far the line of sight moves along the wall for each metre it goes
  // in; \`toSun\` how far the way to the sun does for each metre out. Both only matter close by.
  float near = 1.0 - smoothstep(0.08, 0.2, px1);
  vec3 up = vec3(0.0), right = vec3(0.0);
  vec2 into = vec2(0.0), toSun = vec2(0.0);
  bool sunny = false;
  if (near > 0.0) {
    up = viewMatrix[1].xyz; right = cross(up, nrm);
    into = -vec2(dot(viewDir, right), dot(viewDir, up)) / max(dot(viewDir, nrm), 0.08);
    fInto = into * near;
    #ifdef SUN_DIRECTION
      vec3 sun = SUN_DIRECTION;
      float out_ = dot(sun, nrm);
      sunny = out_ > 0.02;
      if (sunny) toSun = clamp(vec2(dot(sun, right), dot(sun, up)) / out_, -6.0, 6.0);
      fToSun = toSun * near;
    #endif
  }

  // ---- wall material
  vec3 c = base * (0.95 + 0.1 * fNoise(p * 0.45 + seed * 90.0));
  vec3 trim = mix(base, vec3(0.82, 0.8, 0.74), 0.6);
  float g0 = H / floors;                       // height of the ground floor
  if (style == 2 && floors > 2.5) g0 = min(4.0, H / floors * 1.25);
  float fh = floors > 1.5 ? (H - g0) / (floors - 1.0) : H;

  // Photographed, once the photos are there: until then, and for joints between panels and blocks, it is drawn.
  bool rustic = style == 2 && floors > 2.5 && v < g0;
  // Under a town house: render with joints drawn in it to look like stone, or hewn granite. The city museum's conservation programme singles out
  // the few houses with a whole ground floor of real stone: one in eight here. In this range because seeds 40 and 79, of looks made by hand, have it.
  bool hewn = rustic && abs(fract(seed * 53.0) - 0.365) < 0.065;
  // Landshovdingehus: the "stone" storey under two wooden ones is brick, yellow or red, blocks of stone, or plaster in a colour of its own.
  // Districts choose with the seed: under 41 (of 255) yellow brick, under 153 red, under 190 stone, above that plaster.
  int lower = style != 1 || brick || v > g0 ? 0 : seed < 0.16 ? 1 : seed < 0.6 ? 2 : seed < 0.745 ? 3 : 4;
  int kind = marble ? -1 : hewn ? 5 : rustic ? 3 : brick ? (base.g > 0.58 * base.r ? 1 : 0) : lower == 1 ? 1 : lower == 2 ? 0 : lower == 3 ? 5 : lower == 4 ? (fract(seed * 7.7) < 0.6 ? 2 : 3) : style == 2 ? 2 : style == 3 || style == 7 ? 3
    : style == 4 || style == 1 || style == 0 ? 4 : style == 5 ? 6 : style == 6 ? 11 : -1;
  // Brick with arches of dark and light stones in turn over the windows, tied together by a dark band around the house.
  bool banded = style == 2 && brick && floors > 2.5 && fract(seed * 23.1) >= 0.35;
  bool whole = kind == 0 || kind == 1 || kind == 4 || kind == 5; // the photo has the bricks or boards in it
  vec3 paint = c;
  if (rustic) paint = hewn ? vec3(0.37, 0.35, 0.32) * (0.85 + 0.3 * fract(seed * 17.0)) : mix(c, vec3(0.45, 0.42, 0.37), brick ? 0.8 : 0.45);
  if (lower == 1) paint = vec3(0.4, 0.345, 0.26) * (0.85 + seed * 1.5);
  else if (lower == 2) paint = vec3(0.36, 0.15, 0.09) * (0.85 + seed * 0.5);
  else if (lower == 3) paint = vec3(0.42, 0.4, 0.36);
  else if (lower == 4) {
    // Off-white, cream, yellow-white, grey, or the boards' own colour a little deeper.
    float own = fract(seed * 13.7);
    paint = (own < 0.3 ? vec3(0.6, 0.56, 0.46) : own < 0.5 ? vec3(0.62, 0.5, 0.33) : own < 0.7 ? vec3(0.52, 0.45, 0.27) : own < 0.85 ? vec3(0.38, 0.36, 0.31) : base * 0.72)
      * (0.95 + 0.1 * fNoise(p * 0.45 + seed * 90.0));
  }
  if (!whole || photoOn < 1.0) {
    if (brick && !rustic) c = fBricks(c, p, vec2(0.27, 0.085), 0.014, px);
    else if (style == 1 && v > g0) c *= 1.0 - 0.3 * fLine(u, 0.2, 0.035, px.x);          // vertical wood panel
    else if (style == 4 || style == 0) c *= 1.0 - 0.32 * fLine(u, 0.22, 0.035, px.x);
    else if (style == 6) c *= 1.0 - 0.22 * fLine(u, 0.3, 0.1, px.x);                      // corrugated sheet
    else if (style == 5) c *= 1.0 - 0.3 * max(fLine(v, fh, 0.05, px.y), seed < 0.75 ? 0.0 : fLine(u, 1.35, 0.03, px.x));

    if (lower > 0) {
      c = lower < 3 ? fBricks(paint, p, vec2(0.27, 0.085), 0.014, px) : lower == 3 ? fBricks(paint, p, vec2(0.95, 0.45), 0.03, px) : paint;
    } else if (rustic) {
      if (hewn) c = fBricks(paint, p, vec2(1.3, 0.5), 0.05, px);
      else {
        // Blocks on some houses, bands all the way round on others. Seen from afar the joints fade to their mean.
        vec2 size = fract(seed * 97.0) < 0.5 ? vec2(0.0, 0.38) : vec2(1.12, 0.45), way;
        float wide = 0.045, cut = 0.035, crisp = 1.0 - smoothstep(0.03, 0.09, px.y);
        vec2 at = vec2(u, v - 0.42);                 // whole blocks from the plinth up
        c = paint * (1.0 - 0.06 * (1.0 - crisp));
        if (crisp > 0.0) {
          float low = fCourse(at, size, wide, cut, way), k = -low / cut;
          fCut = way * crisp * (1.0 - smoothstep(0.012, 0.045, px1)) * 6.0 * k * (1.0 - k) * 0.95;   // steepest half-way down
          c *= 1.0 - crisp * k * k * (0.34 + 0.12 * fNoise(p * vec2(3.0, 9.0) + seed * 21.0));       // less sky down there, and dirt
          if (sunny && k > 0.0) {
            // Does the edge towards the sun stand in its way?
            vec2 other, step_ = toSun * (cut * k);
            float over = fCourse(at + 0.5 * step_, size, wide, cut, other) - (low + 0.5 * cut * k), above = fCourse(at + step_ * 0.9, size, wide, cut, other) - (low + 0.9 * cut * k);
            fRelief *= 1.0 - 0.9 * crisp * smoothstep(0.0, 0.006, max(over, above));
          }
        }
      }
    }
  }
  float shown = photoOn;                       // the photo itself is laid on further down, together with the plinth's
  if (whole) { c = mix(c, paint, photoOn); fRelief = mix(fRelief, 1.0, photoOn); }
  if (style == 2 && brick && !rustic && !banded && floors > 2.5 && fract(seed * 61.0) < 0.55) {
    // Without arches: three dark courses at the foot and the head of every row of windows.
    float w = mod(v - g0, fh);
    c = mix(c, base.g > 0.58 * base.r ? vec3(0.25, 0.09, 0.05) : c * vec3(0.5, 0.47, 0.52), 0.85 * max(fCov(abs(w - fh * 0.2) - 0.1275, px.y), fCov(abs(w - fh * 0.86) - 0.1275, px.y)));
  }
  if (marble) {
    // Sawn slabs, no two cut from the same place: clouds, and veins that end at the joints. White veins in dark marble, darker ones in pale.
    vec2 size = vec2(1.05, 0.8), cell = floor(p / size);
    float own = fHash(cell + seed * 90.0), dark = 1.0 - smoothstep(0.08, 0.2, base.g), close = 1.0 - smoothstep(0.02, 0.09, px1);
    c *= 1.0 + 0.2 * (own - 0.5) * (1.0 - smoothstep(0.25, 0.7, px1));
    if (close > 0.0) {
      vec2 q = p + own * 57.0;
      q = vec2(q.x + 0.6 * q.y, 0.8 * q.y - 0.5 * q.x); // they run aslant
      float cloud = fNoise(q * vec2(1.9, 3.1)), way = fNoise(q * vec2(6.0, 11.0)), frayed = fNoise(q * vec2(23.0, 31.0));
      float vein = abs(fNoise(q * vec2(0.7, 3.4) + 0.5 * way + 0.12 * frayed) - 0.5), thin = abs(fNoise(q * vec2(2.1, 7.3) + 0.6 * cloud + 0.15 * frayed) - 0.5);
      float veins = max(1.0 - smoothstep(0.0, 0.03 + 1.5 * px1, vein), 0.6 * (1.0 - smoothstep(0.0, 0.035 + 2.0 * px1, thin))) * smoothstep(0.25, 0.75, way);
      c *= 1.0 + close * 0.3 * (cloud - 0.5);
      c = mix(c, mix(c * vec3(0.72, 0.62, 0.62), vec3(0.42, 0.45, 0.43), dark), close * veins * mix(0.32, 0.7, dark));
    }
    c *= 1.0 - 0.45 * max(fLine(u, size.x, 0.012, px.x), fLine(v, size.y, 0.012, px.y));
  }
  if (kind == 0) c = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 0.78); // old red brick is browner than the clay it is made of

  // Battens throw a thin shadow, corrugated sheet is bright on one flank and dark on the other.
  if (sunny && px.x < 0.06 && (kind != 4 || photoOn < 1.0)) {
    float crisp = 1.0 - smoothstep(0.02, 0.06, px.x);
    if (style == 4 || style == 0 || (style == 1 && v > g0)) {
      float gap = style == 1 ? 0.2 : 0.22;
      fRelief = 1.0 - 0.6 * crisp * fLine(u + toSun.x * 0.022, gap, 0.035, px.x) * (1.0 - fLine(u, gap, 0.035, px.x));
    } else if (style == 6 && !brick) fRelief = 1.0 + 0.4 * crisp * sin(u * 20.944) * clamp(toSun.x, -1.2, 1.2);
  }
  if (near > 0.0 && style == 5) {
    // Facade panels: open joints, no two quite the same shade; on a worn house rain streaks from the edges down.
    vec2 size = vec2(seed < 0.45 ? 3.2 : 2.7, fh), cell = floor(vec2(u, v) / size);
    float run = fNoise(vec2(u * 5.0 + seed * 40.0, v * 0.12 + cell.y)), low = 1.0 - fract(v / fh);
    float joint = max(fLine(u, size.x, 0.02, px.x), fLine(v, fh, 0.02, px.y));
    float tone = (fHash(cell + seed * 90.0) - 0.5) * 0.09 - 0.16 * worn * smoothstep(0.45, 0.8, run) * (1.0 - 0.7 * low) + (fNoise(p * 1.7) - 0.5) * 0.06;
    if (px1 < 0.03 && photoOn < 1.0) tone += (fNoise(p * 45.0) - 0.5) * 0.06 * (1.0 - smoothstep(0.008, 0.03, px1));
    c *= (1.0 + near * tone) * (1.0 - 0.5 * near * joint);
  }

  // ---- soft clouds on every wall. On a worn house soot and washed-out streaks run down plaster, damp climbs from the ground, repairs never quite match
  if (near > 0.0 && style != 5 && style != 0) {
    float streak = fNoise(vec2(u * 3.1 + seed * 40.0, v * 0.2)), blotch = fNoise(p * 1.3 + seed * 33.0);
    float wear = (streak - 0.5) * mix(0.02, 0.17, worn) + (blotch - 0.5) * mix(0.07, 0.12, worn);
    if (lower == 4 || ((!brick || rustic) && (style == 2 || style == 3))) {
      wear += 0.07 * worn * smoothstep(0.7, 0.72, fNoise(p * vec2(0.42, 0.33) + seed * 70.0) + 0.04 * blotch);
      if (px1 < 0.03 && photoOn < 1.0) wear += (fNoise(p * 38.0) - 0.5) * 0.09 * (1.0 - smoothstep(0.008, 0.03, px1));
    }
    wear -= mix(0.05, 0.2, worn) * (1.0 - smoothstep(0.3, 0.75 + 0.7 * streak, v));
    if ((brick && !rustic) || lower == 1 || lower == 2) {
      // Batches from different kilns, a few bricks across, and a day's work at a time. Seen when single bricks no longer are.
      float batch = 0.6 * fNoise(p * vec2(0.9, 1.7) + seed * 61.0) + 0.4 * fNoise(p * vec2(3.1, 7.3) + seed * 17.0) - 0.5;
      c *= 1.0 + near * batch * vec3(0.0, 0.16, 0.22); // some towards orange, some towards plum
      wear += batch * 0.2 + (fHash(vec2(floor(v / 1.36 + 0.3 * streak), seed * 77.0)) - 0.5) * 0.07;
    }
    if (fresh || marble) wear *= 0.35;         // ten years old, not seventy, or too smooth for soot to hold on to
    c *= 1.0 + near * wear;

    // Years without a painter. Not on houses set back or raised above others.
    float age = raised || fresh || stained ? 0.0 : worn * (0.7 + 0.3 * fract(seed * 47.3));
    if (age > 0.0) {
      // Where the gutter leaks, brown water has run down the wall: a few places on each house, each a bunch of narrow runs that
      // start under the eaves, sway a little and end where they dried. Boards are painted more often than plaster and show less of it.
      float fall = H - 0.3 - v, spot = fall < 9.0 ? smoothstep(0.68 - 0.18 * age, 0.84 - 0.18 * age, fNoise(vec2(u * 0.55 + seed * 51.0, 3.0))) : 0.0;
      if (spot > 0.0) {
        float at = u + 0.05 * fNoise(vec2(u * 3.0, v * 0.9)) + seed * 23.0, run = smoothstep(0.3, 0.75, fNoise(vec2(at * (style == 4 ? 11.0 : 5.5), v * 0.12)));
        float reach = 0.8 + 6.2 * spot * (0.25 + 0.75 * run) * (0.35 + fNoise(vec2(at * 2.3, 7.0)));
        float wet = (0.25 + 0.75 * run) * (1.0 + 0.5 * (fNoise(vec2(at * 31.0, v * 0.5)) - 0.5) * (1.0 - smoothstep(0.01, 0.05, px1)));
        c *= mix(vec3(1.0), vec3(0.42, 0.34, 0.26), near * spot * wet * (0.45 + 0.4 * age) * (style == 4 ? 0.4 : 1.0) * (1.0 - smoothstep(0.1, 1.0, fall / reach)));
      }
      if ((style == 4 || (style == 1 && v > g0)) && age > 0.5 && photoOn < 1.0) {
        // Paint comes off boards in long flakes, whole patches at a time, and leaves grey wood. Until the photo of it is there.
        float patchy = blotch * 0.6 + 0.4 * fNoise(p * 0.55 + seed * 19.0), flake = fNoise(vec2(u * 27.0, v * 3.1) + seed * 47.0);
        float board = fHash(vec2(floor(u / (style == 1 ? 0.2 : 0.22)), seed * 31.0)); // each board holds its paint in its own way
        float bare = smoothstep(0.0, 0.02 + 3.0 * px1, patchy * 0.6 + flake * 0.34 + 0.1 * board + 0.2 * age - 0.08 * smoothstep(0.5, 4.0, v) - (style == 4 ? 0.79 : 0.77));
        c = mix(c, vec3(0.3, 0.28, 0.255) * (0.75 + 0.5 * flake), near * bare * (1.0 - photoOn));
      }
    }
  }

  // ---- garage doors side by side (floors = 2) or the one door of a shed (3)
  float drive = 0.0;                           // cars go in here, so no plinth
  if (style == 0 && floors > 1.5 && v > -0.1) {
    bool cars = floors < 2.5;
    float n = cars ? max(1.0, floor(L / 2.8)) : 1.0, w = L / n, top = min(2.05, H - 0.12);
    float d = fBox(vec2((fract(u / w) - 0.5) * w, v - top * 0.5), vec2(min(cars ? 1.2 : 0.45, w * 0.44), top * 0.5));
    float own = fHash(vec2(floor(u / w), seed * 50.0));
    vec3 leaf = cars ? (own < 0.6 ? vec3(0.62, 0.61, 0.57) : own < 0.8 ? vec3(0.3, 0.32, 0.33) : vec3(0.22, 0.11, 0.06)) : base * 0.45;
    if (cars && d < 0.1) leaf = fLeaf(vec2((fract(u / w) - 0.5) * w, max(v, 0.0)), min(1.2, w * 0.44), leaf, own, worn, own > 0.45 && own < 0.6, dx, dy, px, px1);
    else leaf *= 1.0 - 0.3 * fLine(u, 0.15, 0.02, px.x);
    drive = cars ? fCov(d, px1) * step(0.0, v) : 0.0;
    c = mix(mix(c, trim, fCov(d - 0.07, px1)), leaf, fCov(d, px1));
    shown *= 1.0 - fCov(d - 0.07, px1);
  }

  // ---- plinth, and the storey a slope lays bare below the street door
  bool casements = tight && style == 3 && seed > 0.999; // CASEMENTS in styles.js
  float bay = casements ? ${CASEMENT_BAY} : tight ? ${TIGHT_BAY} : style == 1 ? 2.5 : style == 2 ? 2.6 : style == 3 ? 3.3 : style == 4 ? 2.9 : style == 5 ? (seed < 0.45 ? 1.6 : seed < 0.75 ? 2.7 : 1.35) : style == 6 ? 5.0 : 4.2;
  float bays = floor(L / bay + ${BAY_BIAS});
  float bw = L / max(bays, 1.0), soil = 6.35 - vColor.a * 12.75; // metres from the door's floor down to the ground, at the corners in steps of 5 cm: compare it with something in between, or a wall right on a step flickers
  float below = abs(soil) < 0.02 ? 0.0 : soil; // slopes are read from soil: this value jumps, and the pixel it jumps in would be a cliff
  float shallow = 0.0, storey = 0.0;           // the ground at the uphill edge of this bay
  float lift = 0.0;                            // how far it stands above the door's floor there
  bool under = false, plinth = false;
  float dressed_ = 0.0;                        // the cut stone round a cellar window
  if (v < 0.0 ? below > 0.0 : below < bw * 0.5 && v < 9.0 && style >= 1 && style <= 5) {
    float slope = abs(dFdx(u)) > abs(dFdy(u)) ? dFdx(soil) / dFdx(u) : dFdy(soil) / dFdy(u);
    shallow = soil + slope * ((floor(u / bw) + 0.5) * bw - u) - abs(slope) * bw * 0.5;
    storey = floor(-v / 3.1);
    if (v >= 0.0 && floor(u / bw) != doorBay && bays > 0.5) lift = max(0.0, -shallow - 0.1);
    under = v < 0.0 && style >= 1 && style <= 5 && blank == 0 && shallow > storey * 3.1 + ${BARE};
  }
  // Long post-war blocks have a row of entrances: from here on doorBay is the nearest one with at most a few steps up to it.
  int doorKind = style == 3 && !raised && !tight && floors < 2.5 && L < 14.0 ? 4 : style; // a villa or row house in render has a panelled door of its own, not the glazed one of a stairwell; lowDoor() of ground-doors.js draws those of blocks as raised pieces
  bool stairs = style == 3 && !tight && doorBay >= 0.0 && L > 14.0 && floors > 2.5;
  if (stairs) {
    float next = doorBay + floor((floor(u / bw) - doorBay) / ${ENTRANCES}.0 + 0.5) * ${ENTRANCES}.0;
    float tilt = abs(dFdx(u)) > abs(dFdy(u)) ? dFdx(soil) / dFdx(u) : dFdy(soil) / dFdy(u);
    float rise = soil + tilt * ((next + 0.5) * bw - u);
    if (next > 0.5 && next < bays - 1.5 && rise > -0.13 && rise < 0.66) { doorBay = next; if (floor(u / bw) == next) lift = 0.0; }
  }
  if (!raised && (style != 5 || v < 0.0) && v - lift < 0.42 + 0.5 * px.y) {
    float v0 = v; v -= lift;                   // uphill the plinth climbs in steps, one for each bay
    // Dressed granite that sticks out a little: from a bike its top edge shows as a pale line.
    float ledge = 0.42 + clamp(fInto.y, -3.0, 0.0) * 0.07, wall = fRelief;
    // What a house stands on goes with what it is built of: rough blocks or grey render under wood, render under post-war plaster,
    // cast concrete under halls; sawn slabs only in town, under new flats, and where the wall above is rough blocks itself.
    float own = fract(seed * 97.3);
    int foot = fresh || hewn || lower == 3 ? 7 : style == 5 || style == 6 ? 6 : style == 2 ? (own < 0.55 ? 5 : 7) : style == 3 || style == 7 ? (own < 0.85 ? 3 : 7) : own < (floors < 1.5 ? 0.2 : 0.6) ? 5 : 3;
    vec3 granite = (foot == 3 ? vec3(0.235, 0.224, 0.202) * (0.75 + 0.6 * fract(seed * 29.0)) : vec3(0.27, 0.26, 0.24) * (0.9 + 0.2 * fract(seed * 29.0)));
    fRelief = 1.0;
    vec3 stone = v < 0.42 && photoOn < 1.0 && !fresh && (foot == 5 || foot == 7) ? fBricks(granite, vec2(u, v - 0.42), vec2(foot == 5 ? 0.75 : 1.15, v < 0.0 ? 0.42 : 0.84), 0.02, px) : granite;
    if (photoOn > 0.0) { stone = mix(stone, granite, photoOn); fRelief = mix(fRelief, 1.0, photoOn); }
    if (near > 0.0) stone *= 1.0 + near * (0.3 * (fNoise(vec2(u * 2.3, v * 0.7) + seed * 60.0) - 0.5) - 0.22 * (1.0 - smoothstep(0.0, 0.28, abs(v0 + below))));
    float top = fresh ? 0.0 : near * fCov(max(ledge - v, v - 0.42), px.y);
    stone = mix(stone, granite * (foot == 3 ? 1.25 : 1.55), top);
    float block = mix(fRelief, clamp(fToSun.y, 0.6, 1.6), top);
    fRelief = wall;
    // The threshold cuts through the plinth.
    float sillCut = doorBay < 0.0 || bays < 0.5 ? 0.0 : fCov(abs(u - (doorBay + 0.5) * bw) - min(fDoorSize(doorKind).x, bw * 0.46), px.x) * step(0.0, v);
    sillCut = max(sillCut, drive);
    float base_ = fCov(fresh ? v0 + below - 0.5 : v - 0.42, px.y) * (1.0 - sillCut); // new flats: half a metre above the street, and the wall goes down to it
    c = mix(c, stone, base_);
    if (base_ > 0.5) { kind = foot; plinth = true; shown = photoOn; p.y = v - 0.42; }
    fRelief = mix(fRelief, block, base_); fSun = mix(fSun, 1.0, base_ * near);
    v = v0;
    if (style >= 1 && style <= 4 && bays > 0.5 && v < 0.0 && v > -1.2 && blank == 0 && !under && !fresh && shallow > ${CELLAR}) {
      // Too low for a storey: cellar windows, deep in the stone.
      vec2 q = vec2((fract(u / bw) - 0.5) * bw, v + 0.75), h = vec2(0.42, 0.24);
      float cd = fBox(q, h), seen = 1.0 - smoothstep(0.35, 1.0, px1), hole = fCov(cd, px1) * seen, rim = fCov(cd - 0.09, px1) * seen;
      // Its surround is one dressed stone, paler than the wall and a finger proud of it, with a rounded edge.
      c = mix(c, granite * 1.45 * (1.0 - 0.35 * near * smoothstep(0.075, 0.09, cd)), rim);
      if (sunny) fSun *= 1.0 - 0.7 * near * fCov(fBox(q + toSun * 0.03, h + 0.09), px1 + 0.01) * (1.0 - rim);
      c *= 1.0 - 0.3 * near * (1.0 - rim) * exp(-max(cd - 0.09, 0.0) * 30.0);
      if (hole > 0.0) {
        float id = fHash(vec2(floor(u / bw) + seed * 53.0, seed * 17.0)), own = fract(seed * 61.0), depth = 0.2 * near;
        vec2 g = q + into * depth, t = (h * sign(into) - q) / (into + sign(into) * 1e-4), onSide = t.x < t.y ? vec2(-sign(into.x), 0.0) : vec2(0.0, -sign(into.y));
        float side = near > 0.0 ? fCov(-fBox(g, h), px1) : 0.0, deep = clamp(min(t.x, t.y), 0.0, depth);
        // Two casements that nobody has cleaned for years, or one sheet of frosted glass.
        vec2 leaf = vec2(abs(g.x) - 0.21, g.y);
        float wood = max(1.0 - fCov(fBox(leaf, vec2(0.21, 0.24) - 0.045), px1), fCov(abs(g.x) - 0.03, px.x));
        bool frosted = id > 0.72;
        float dust = near > 0.0 ? clamp(0.25 + 0.7 * fNoise(g * 9.0 + id * 50.0) - 1.5 * (g.y + 0.1), 0.05, 1.0) : 0.3;
        vec3 pane = frosted ? vec3(0.2, 0.215, 0.21) * (0.85 + 0.3 * dust) : mix(vec3(0.012, 0.013, 0.014), vec3(0.16, 0.145, 0.12), 0.4 * dust);
        vec3 sash = fSash(style, base, seed, trim) * (0.75 - 0.2 * dust);
        float clear = (1.0 - wood) * (1.0 - side) * hole, mirror = (frosted ? 0.05 : 0.13 * (1.0 - 0.6 * dust)) + 0.8 * pow(1.0 - clamp(dot(viewDir, nrm), 0.0, 1.0), 5.0);
        vec3 inside = mix(pane * (1.0 - mirror), sash, wood);
        fGlow = fMirror(reflect(-viewDir, nrm), nrm, vec2(u, v), seed, 1.0 - near, px1, 0.3) * mirror * clear;
        float on = step(fHash(vec2(id * 57.0, seed * 31.0)), 0.14 * uNight); // the laundry
        fGlow += vec3(1.0, 0.62, 0.3) * on * (frosted ? 0.2 : 0.26 * (1.0 - 0.6 * dust)) * (0.25 + 2.6 * (g.y + 0.24) * exp(-3.0 * abs(g.x - 0.3 * (id * 90.0 - floor(id * 90.0) - 0.5)))) * clear;
        inside *= 1.0 - 0.5 * smoothstep(0.04, 0.24, g.y) * near; // under the lintel
        // The stone that goes in to it; at the bottom lies what the wind has left there.
        vec3 reveal = granite * (onSide.y > 0.5 ? 1.15 : onSide.y < -0.5 ? 0.4 : 0.75) * (1.0 - 0.45 * deep / 0.2);
        inside = mix(inside, reveal, side);
        if (near > 0.0) {
          float cut = fCov(fBox(g + toSun * depth, h), px1 + 0.02), cutSide = fCov(fBox(q + (into + toSun) * deep, h + 0.01), px1 + 0.02);
          float sun = sunny ? mix(mix(cut, 0.4 * cut, 1.0 - wood), clamp(dot(onSide, toSun), 0.0, 2.0) * cutSide, side) : 1.0;
          fSun = mix(fSun, sun, hole * near);
        }
        if (own < 0.6 && px1 < 0.1) { // round iron bars, let into the stone
          vec2 b = q + into * 0.06 * near;
          float at = (fract(b.x / 0.14) - 0.5) * 0.14, iron = max(fCov(abs(at) - 0.009, px.x), fCov(abs(b.y) - 0.007, px.y) * 0.9) * fCov(fBox(b, h), px1) * (1.0 - smoothstep(0.04, 0.1, px1));
          float rust = near > 0.0 ? fNoise(b * vec2(31.0, 13.0) + id * 9.0) : 0.5;
          inside = mix(inside, mix(vec3(0.03), vec3(0.11, 0.05, 0.025), smoothstep(0.5, 0.8, rust)) * (1.3 - 60.0 * abs(at)), iron);
          fGlow *= 1.0 - iron; fSun = mix(fSun, 0.8, iron * near);
        }
        c = mix(c, inside, hole);
        shown *= 1.0 - hole * (1.0 - side); // the reveal is the same stone
      }
      dressed_ = rim;
    }
  }

  if (kind >= 0 && shown > 0.0 && px1 < 0.4) {
    Photo photo;
    float speck = 0.5;                         // the light and dark of that second print
    if (kind == 11) photo = fSheet(vec2(fract(u / 1.02), v), fHash(vec2(floor(u / 1.02), seed * 63.0)), 0.3 + 0.35 * fract(seed * 31.0), dx, dy); // sheets side by side, each a piece of its own
    else photo = photoPick(kind, p + vec2(seed * 37.0, 0.0), dx, dy); // no two houses start at the same brick
    // The yellow bricks in the picture came from one batch; those of the 1890s did not. Their joints stay nearly as they are.
    vec3 tint = kind == 1 ? photo.tint * mix(vec3(1.0), max(photo.tint, vec3(0.88)), 0.8) : photo.tint;
    if (kind == 0) {
      // Red clay came out of the kiln in every shade from pink to nearly black, in some houses more than in others.
      float mixed = 0.35 + 0.65 * fract(seed * 29.0);
      tint *= mix(vec3(1.0), min(tint * 1.08, vec3(1.15)), mixed) * (1.0 + 0.06 * mixed);
    }
    c *= mix(vec3(1.0), tint, shown);
    fTilt = photo.tilt * shown * (hewn && kind == 5 ? 0.55 : 1.0);
    fNook = mix(1.0, photo.occlusion, shown);
    // An arm's length away a photo of two metres runs out of detail. Render, stone and brick get their grain from a second, smaller print.
    float grain = kind == 4 || kind == 11 ? 0.0 : shown * (1.0 - smoothstep(0.0025, 0.007, px1));
    if (grain > 0.0) {
      Photo fine = photoFixed(kind == 5 || kind == 7 ? 7 : 3, p.yx * 4.3 + seed * 11.0, dx.yx * 4.3, dy.yx * 4.3);
      float shade = dot(fine.tint, vec3(0.333));
      speck += (shade - 1.0) * grain;
      c *= mix(1.0, shade, 0.55 * grain);
      fTilt += fine.tilt.yx * 0.6 * grain;
    }
    // Render lets go just above the plinth, where the damp sits: first the coat of paint and lime down to a grey undercoat,
    // then that too, down to the bricks. On worn houses, in ragged patches wider than they are high.
    float neglect = raised || brick || hewn || (style != 2 && lower != 4) ? 0.0 : worn * (0.7 + 0.3 * fract(seed * 47.3));
    if (neglect > 0.0 && !plinth && v < 2.4 && px1 < 0.12) {
      vec2 q = p + seed * 83.0;
      float loose = 0.62 * fNoise(q * vec2(0.5, 0.8)) + 0.45 * neglect - 0.2 * (v - 0.42) - 0.665;
      if (loose > -0.18) {
        float edge = fRagged(q);
        loose += edge;
        float soft = 0.006 + 0.4 * px1, coat = smoothstep(-soft, soft, loose), gone = smoothstep(-soft, soft, loose - 0.07);
        if (coat > 0.0) {
          Photo bare = photoFixed(10, q, dx, dy);
          vec3 under = vec3(0.31, 0.28, 0.24) * photo.tint * (0.7 + 0.4 * fNoise(q * 3.7) + 0.2 * fNoise(q * 61.0));
          // Each coat is a finger thick and shades what lies just below its edge: is there less off a little higher up?
          float below = clamp((edge - fRagged(q + vec2(0.0, 0.018))) * 45.0, 0.0, 1.0) * (1.0 - smoothstep(0.02, 0.05, px1));
          float lip = 1.0 - 0.6 * below * (1.0 - smoothstep(0.015, 0.035, loose)), deep = 1.0 - (0.15 + 0.5 * below) * (1.0 - smoothstep(0.08, 0.11, loose));
          c = mix(c, mix(under * lip, vec3(0.25, 0.15, 0.105) * bare.tint * deep, gone), coat * shown);
          fTilt = mix(fTilt, bare.tilt * shown, gone); fNook = mix(fNook, mix(1.0, bare.occlusion, shown), gone);
        }
      }
    }
    // A rendered plinth takes the most of all. On every house its paint is a little uneven. On a worn one damp climbs out of the pavement
    // and leaves a pale edge of salt, soil is splashed on its foot, moss grows in some places, and on some the render has come off, down to
    // the stones, or to cast concrete under post-war ones.
    if (plinth && kind == 3 && px1 < 0.2) {
      float up = max(0.0, v + below), seen = shown * (1.0 - dressed_) * (1.0 - smoothstep(0.1, 0.2, px1)), foul = 0.6 * seen * smoothstep(-0.3, -0.05, v + below); // the ground may lie lower than the wall knows
      vec2 q = vec2(u, v) + seed * 83.0; // not p, which jumps where the plinth climbs a step
      float big = fNoise(q * vec2(0.7, 1.1)), small = fNoise(q * vec2(3.7, 5.3)), grit = clamp(speck, 0.0, 1.0);
      c *= 1.0 + seen * mix(0.35, 1.0, worn) * (0.3 * (big - 0.5) + 0.2 * (small - 0.5) + 0.35 * (grit - 0.5));
      fTilt *= 1.0 + 0.9 * seen;
      if (worn > 0.0) {
        float loose = 0.62 * fNoise(q * vec2(0.55, 1.2) + 7.0) + 0.36 + 0.24 * fract(seed * 71.3) + 0.12 * exp(-4.0 * up) - 0.05 * min(up, 4.0) - 0.99, gone = 0.0;
        float edge = fRagged(q);
        if (loose > -0.18) {
          float soft = 0.005 + 0.4 * px1;
          loose += edge;
          float coat = smoothstep(-soft, soft, loose);
          if (coat > 0.0) {
            gone = smoothstep(-soft, soft, loose - 0.09) * seen;
            float shade = clamp((edge - fRagged(q + vec2(0.0, 0.018))) * 45.0, 0.0, 1.0) * (1.0 - smoothstep(0.02, 0.05, px1));
            vec3 cement = vec3(0.3, 0.285, 0.255) * photo.tint * (0.75 + 0.4 * small) * (1.0 - 0.5 * shade * (1.0 - smoothstep(0.015, 0.035, loose)));
            Photo stones = photoFixed(style == 3 ? 6 : 5, q, dx, dy);
            vec3 rubble = vec3(0.25, 0.235, 0.21) * stones.tint * (1.0 - (0.2 + 0.4 * shade) * (1.0 - smoothstep(0.1, 0.14, loose)));
            c = mix(c, mix(cement, rubble, gone), coat * seen);
            fTilt = mix(fTilt, stones.tilt * shown, gone); fNook = mix(fNook, mix(1.0, stones.occlusion, shown), gone);
          }
        }
        float dry = up - 0.05 - 0.36 * big - 0.7 * edge; // metres above where the damp ends
        c *= 1.0 - 0.3 * seen * (1.0 - smoothstep(-0.06, 0.02, dry));
        c = mix(c, vec3(0.42, 0.41, 0.385), seen * (1.0 - gone) * 0.5 * smoothstep(0.42, 0.7, 0.55 * small + 0.45 * grit) * smoothstep(-0.03, 0.02, dry) * (1.0 - smoothstep(0.02, 0.16, dry)));
        c = mix(c, vec3(0.085, 0.1, 0.035), foul * step(0.45, fract(seed * 19.7)) * smoothstep(0.5, 0.68, big + 0.25 * (small - 0.5)) * exp(-7.0 * up));
        c = mix(c, vec3(0.13, 0.115, 0.09), foul * (1.0 - smoothstep(0.0, 0.07 + 0.12 * small, up)));
      }
    }
    // Old paint comes off the boards in flakes, down to grey wood: on worn houses, in whole patches, board by
    // board and most near the ground. The photo says in which order: the more orange its wood, the sooner it is bare.
    float age = stained ? 0.0 : worn * (0.5 + 0.5 * fract(seed * 47.3));
    if (kind == 4 && age > 0.0 && px1 < 0.12) {
      float nth = floor((p.x + seed * 37.0) / ${BOARD}), board = fHash(vec2(nth, seed * 71.0)), patchy = fNoise(p * vec2(0.6, 0.45) + seed * 57.0);
      float foot = 1.0 - smoothstep(0.0, 1.6, v - (style == 1 ? g0 : 0.42) + 0.5 * board);
      float from = 1.75 - age * (1.1 * smoothstep(0.45, 0.8, patchy) + 0.75 * foot + 0.6 * board * board);
      if (from < 1.15) { // beyond that next to nothing is bare, so spare the photo
        // Every board shows a piece of its own, so no flake runs on across a joint.
        vec2 piece = vec2(p.y + board * 53.0, -p.x + fract(board * 7.3));
        Photo old = photoFixed(9, piece, vec2(dx.y, -dx.x), vec2(dy.y, -dy.x));
        float orange = old.tint.r - 0.5 * (old.tint.g + old.tint.b), close = 1.0 - smoothstep(0.005, 0.02, px1);
        float bare = mix(0.3 * exp(-2.0 * from), smoothstep(from - 0.1, from + 0.25, orange), close) * shown * (1.0 - smoothstep(0.06, 0.12, px1));
        c = mix(c, mix(vec3(0.21, 0.19, 0.165), c, 0.3) * (0.6 + 0.3 * old.tint.r), 0.9 * bare);
        fTilt = mix(fTilt, vec2(-old.tilt.y, old.tilt.x) * shown, close * (1.0 - smoothstep(0.8, 1.15, from)));
      }
    }
  }

  // ---- windows
  bool oldHall = style == 6 && brick && seed > 0.999; // a hall of about 1900: pairs of arched windows, red doors. Only a look sets this seed.
  float opening = 0.0;
  bool ground = v < g0 && !under;
  bool walled = blank > 0 && (ground ? 0 : 1 + int(floor((v - g0) / fh))) < blank;
  if (style != 0 && bays > 0.5 && (v > -0.1 || under) && v < H && !(raised && L < 1.5) && !walled) {
    float cu = u / bw;
    float bi = floor(cu);
    float fl = under ? -1.0 - storey : ground ? 0.0 : 1.0 + floor((v - g0) / fh);
    float y = under ? v + 3.1 * (storey + 1.0) : ground ? v : mod(v - g0, fh);
    float cellH = under ? 3.1 : ground ? g0 : fh;
    float x = (fract(cu) - 0.5) * bw;
    vec2 half_ = vec2(0.55, 0.8);
    float mid = min(1.75, cellH * 0.56);
    if (style == 1) { half_ = vec2(0.52, 0.75); }
    else if (style == 2) { half_ = vec2(0.56, 0.95); if (ground && floors > 2.5) { half_ = vec2(0.85, 1.1); mid = 1.9; } }
    else if (fresh) {
      // Whole columns of windows down to the floor between columns of wide ones.
      if (fHash(vec2(bi, seed * 91.0)) < 0.4) { half_ = vec2(0.62, 1.08); mid = 1.24; } else { half_ = vec2(1.05, 0.78); mid = 1.62; }
    } else if (style == 3) half_ = casements ? vec2(0.55, 0.75) : tight ? vec2(0.52, 0.78) : vec2(0.8, 0.65);
    else if (style == 4) half_ = vec2(0.5, 0.62);
    else if (style == 5) half_ = seed < 0.45 ? vec2(bw * 0.46, cellH * (abs(seed * 255.0 - 61.0) < 0.5 ? 0.21 : 0.31)) : seed < 0.75 ? vec2(bw * 0.3, cellH * 0.3) : vec2(bw * 0.46, cellH * 0.42); // 61: low ribbons under high ceilings (LOW_RIBBON in districts/masthuggskajen.js)
    else if (oldHall) { half_ = vec2(0.66, 1.2); mid = cellH * 0.53; if (bi != doorBay) x -= x < 0.0 ? -1.15 : 1.15; }
    else if (style == 6) { half_ = vec2(1.7, 0.45); mid = cellH * 0.72; }
    else if (style == 7) { half_ = vec2(0.75, min(cellH * 0.34, 3.6)); mid = cellH * 0.54; }
    if (style == 5 && brick && seed < 0.45) half_ = vec2(bw * 0.36, cellH * 0.29); // piers of brick between upright windows
    half_ = min(half_, vec2(bw * 0.46, cellH * 0.42));
    float id = fHash(vec2(bi + seed * 71.0, fl * 7.0 + seed * 13.0 + floor(L * 3.0)));
    if (home) id = fHash(vec2(luck * 83.0, 5.0));

    // Over the entrance of a post-war block the windows sit on the landings, half a storey off the others.
    bool landing = stairs && bi == doorBay && blank == 0 && v > g0 - 0.42;
    if (landing) {
      float k = floor((v - g0 - 0.3) / fh + 0.5);
      ground = false; fl = 40.0 + k; cellH = fh; mid = 1.4; y = v - g0 - 0.3 - k * fh + mid;
      half_ = vec2(0.5); id = (7.7 + floor(id * 11.0)) / 43.0;   // no curtains
      if (k > floors - 1.5) { half_ = vec2(0.01); mid = -50.0; }
    }

    bool door = ground && bi == doorBay;
    if (door) { half_ = min(fDoorSize(doorKind), vec2(bw * 0.46, cellH * 0.45)); mid = half_.y + 0.1; }

    // An office has a glazed entrance with a lit foyer behind it, one wide bay or three narrow ones across.
    float reach = seed >= 0.45 && seed < 0.75 ? 0.0 : 1.0;
    bool portal = style == 5 && ground && doorBay >= 0.0 && abs(bi - doorBay) <= reach;
    if (portal) {
      door = true;
      x = u - (doorBay + 0.5) * bw;
      half_ = vec2(bw * (reach + 0.5) - 0.05, min(1.3, cellH * 0.46)); mid = half_.y + 0.03;
    }

    if (!door && !landing && style >= 1 && style <= 4 && fl > floors - 1.5) {
      // The top row stays clear of the cornice.
      float sillY = mid - half_.y, head = max(min(mid + half_.y, cellH - (style == 2 ? 0.95 : 0.5)), sillY + 0.7);
      half_.y = (head - sillY) * 0.5; mid = sillY + half_.y;
    }

    if (lift > 0.0 && !door) {
      // The street climbs past this window: its sill moves up, or it is walled up.
      float head = mid + half_.y, sillY = max(mid - half_.y, lift + 0.4 - (v - y));
      half_.y = (head - sillY) * 0.5; mid = head - half_.y;
      if (half_.y < 0.28) { half_ = vec2(0.01); mid = -50.0; } // out of sight
    }

    vec2 q = vec2(x, y - mid);
    bool arched = half_.y > half_.x && (style == 7 || (oldHall && !door) || (style == 2 && ground && floors > 2.5 && !door && seed > 0.5)
      || (lower == 2 && ground && !door && abs(seed * 255.0 - 116.0) < 0.5)); // round tops in the brick under the boards, for the one look with this seed (ROUND in extrude.js)
    float d = fHole(q, half_, arched);
    float frameW = banded && !ground ? 0.015 : style == 5 ? (brick ? 0.07 : 0.04) : style == 4 || style == 1 ? 0.13 : style == 2 ? 0.16 : fresh ? 0.03 : casements ? 0.055 : 0.07;
    float far = smoothstep(0.35, 1.3, px1), bandNear = 1.0 - smoothstep(0.15, 0.5, px1);
    float area = 4.0 * half_.x * half_.y / (bw * cellH);
    float open = mix(fCov(d, px1), portal ? 0.8 : door ? 0.0 : area, far);
    float frame = mix(fCov(d - frameW, px1), portal ? 0.8 : area * 1.15, far);

    // The pane sits back in the wall: follow the line of sight to it, or to the side of the opening it meets first.
    float depth = (style == 1 || style == 4 ? 0.13 : style == 2 ? 0.24 : style == 3 ? 0.17 : style == 7 ? 0.5 : style == 5 ? 0.12 : 0.2) + (portal ? 0.7 : door ? 0.12 : 0.0);
    vec2 face = q;
    float side = 0.0, deep = depth;                // side: 1 on the reveal around the pane
    vec2 onSide = vec2(0.0);
    if (near > 0.0 && d < px1) {
      depth *= near;
      q = face + into * depth;
      side = fCov(-fHole(q, half_, arched), px1);
      vec2 t = (half_ * sign(into) - face) / (into + sign(into) * 1e-4);
      deep = clamp(min(t.x, t.y), 0.0, depth);
      onSide = t.x < t.y ? vec2(-sign(into.x), 0.0) : vec2(0.0, -sign(into.y));
      // Sunlight: does the way out to the sun pass through the opening?
      float cut = fCov(fHole(q + toSun * depth, half_, arched), px1 + 0.02);
      float lit = mix(1.0, sunny ? cut : 1.0, near);
      float cutSide = fCov(fBox(face + (into + toSun) * deep, half_ + 0.01), px1 + 0.02);
      float litSide = sunny ? clamp(dot(onSide, toSun), 0.0, 2.5) * cutSide : 0.0;
      fSun = mix(1.0, mix(lit, mix(1.0, litSide, near), side), open);
    } else if (sunny) {
      // Outside the opening: the frame and the sill stand proud of the wall and throw a thin shadow on it.
      vec2 s = face + toSun * 0.05;
      float proud = style == 5 || style == 6 ? 0.0 : fCov(fHole(s, half_ + frameW, arched), px1 + 0.01) * (1.0 - fCov(d - frameW, px1));
      // The sill's shadow starts at the sill itself, however low or steep the sun.
      vec2 k = face + vec2(0.0, half_.y + frameW + 0.03);
      k += toSun * clamp(-k.y / max(toSun.y, 0.01), 0.0, 0.1);
      if (style >= 1 && style <= 4 && !door) proud = max(proud, fCov(fBox(k, vec2(half_.x + frameW + 0.04, 0.03)), px1 + 0.01));
      fSun = 1.0 - 0.85 * proud * near;
    }

    vec3 frameC = style == 1 || style == 4 ? vec3(0.8, 0.78, 0.72) : (style == 5 && !brick) || style == 6 ? vec3(0.12) : trim;
    if (fresh) frameC = seed < 0.2 ? vec3(0.62, 0.63, 0.62) : vec3(0.05, 0.053, 0.058);
    if (oldHall) frameC = vec3(0.018, 0.055, 0.038); // bottle green
    vec3 white = frameC;
    if (casements) frameC = vec3(0.03, 0.033, 0.04);
    // On most wooden houses the boards around a window have the colour of the wall. Red houses have white ones.
    if ((style == 1 || style == 4) && fract(seed * 19.9) < 0.65 && base.r < base.g * 2.0) frameC = min(paint * 1.1 + 0.012, vec3(0.85));
    if (banded && !ground && !door && bandNear > 0.0) {
      float a = face.y - half_.y - 0.015, reach = half_.x + 0.05 + a * 0.4, t = face.x / reach;
      float arch = fCov(max(abs(face.x) - reach, abs(a - 0.19) - 0.19), px1) * bandNear, course = fCov(abs(a - 0.06) - 0.1, px.y) * bandNear;
      vec3 dark = base.g > 0.5 * base.r ? vec3(0.42, 0.27, 0.25) : vec3(0.5, 0.5, 0.56);
      float turn = mix(step(0.5, fract(t * 3.5 + 0.25)), 0.5, smoothstep(0.05, 0.15, px1));
      c *= mix(vec3(1.0), dark, course * (1.0 - arch));
      c *= mix(vec3(1.0), mix(dark, vec3(1.35, 1.4, 1.35), turn), arch);
    }
    vec3 inside = vec3(0.0);
    float glass = 0.0;
    if (open <= 0.0) {
      // plain wall: nothing of the opening shows
    } else if (portal) {
      // The foyer is a box behind the glass: floor, ceiling with a strip of light, and a panelled back wall with lifts.
      float bottom = -half_.y - q.y, top = half_.y + 0.25 - q.y;
      float tz = min(5.0, into.y < 0.0 ? bottom / min(into.y, -1e-3) : top / max(into.y, 1e-3));
      vec2 hit = q + into * tz;
      float lift = fCov(fBox(vec2(abs(hit.x - 0.4) - 1.3, hit.y + half_.y - 1.05), vec2(0.5, 1.05)), px1 * 3.0);
      vec3 foyer = tz > 4.99 ? mix(vec3(0.3, 0.2, 0.12) * (1.0 - 0.25 * fLine(hit.x, 0.6, 0.03, px1 * 3.0)), vec3(0.36, 0.38, 0.4), lift)
        : into.y < 0.0 ? vec3(0.2, 0.19, 0.18) : mix(vec3(0.42), vec3(1.0, 0.95, 0.85), step(abs(fract(tz * 0.55) - 0.5), 0.12));
      foyer *= 1.0 - 0.09 * tz;
      foyer = mix(foyer, vec3(0.24, 0.2, 0.16), far);
      float fres = pow(1.0 - clamp(abs(dot(viewDir, nrm)), 0.0, 1.0), 3.0);
      float yF = q.y + half_.y;                    // height above the floor
      float bars = max(fCov(abs(abs(q.x) - 0.95) - 0.035, px1), fCov(abs(yF - 2.15) - 0.035, px1));
      bars = max(bars, yF < 2.15 ? fCov(abs(q.x) - 0.03, px1) : 0.0);
      bars = max(bars, 1.0 - fCov(fBox(q, half_ - 0.05), px1)) * (1.0 - far);
      float pull = fCov(fBox(vec2(abs(q.x) - 0.12, yF - 1.1), vec2(0.018, 0.35)), px1) * (1.0 - far);
      inside = mix(foyer * 0.7, vec3(0.3, 0.37, 0.44), clamp(0.12 + 0.6 * fres, 0.0, 0.8));
      inside = mix(mix(inside, vec3(0.05), bars), vec3(0.5), pull);
      fSun *= 1.0 - 0.6 * (1.0 - bars) * (1.0 - side) * open * near;
      fGlow = foyer * vec3(1.0, 0.86, 0.66) * (0.1 + 0.8 * uNight) * (1.0 - bars) * (1.0 - 0.5 * fres) * open * (1.0 - side);
    } else if (door) {
      if (style == 6 && oldHall) inside = vec3(0.1, 0.022, 0.018) * (1.0 - 0.45 * max(fLine(q.x, half_.x, 0.03, px.x), fLine(q.y, 0.75, 0.04, px.y)));
      else if (style == 6) {
        float own = fract(seed * 13.7);
        vec3 paint = own < 0.35 ? vec3(0.33, 0.34, 0.34) : own < 0.6 ? vec3(0.6, 0.6, 0.57) : own < 0.8 ? vec3(0.06, 0.125, 0.22) : vec3(0.2, 0.22, 0.23);
        inside = fLeaf(vec2(q.x, q.y + half_.y), half_.x, paint, own, worn, fract(seed * 7.9) < 0.6, dx, dy, px, px1);
      }
      else {
        Door leaf;
        inside = fDoor(q, half_, doorKind, seed, px1, toSun, leaf);
        float pane = leaf.pane, clear = pane * open * (1.0 - side), mirror = 0.13 + 0.87 * pow(1.0 - clamp(dot(viewDir, nrm), 0.0, 1.0), 5.0), bulbs = 0.0;
        // Behind the panes a stairwell, lit all evening: pale walls and a lamp in the ceiling.
        vec3 stair = vec3(0.4);
        if (near > 0.0 && pane > 0.0) stair = mix(stair, fRoom(q, into, vec4(half_.x + 0.5, -mid, 2.7 - mid, 4.0), (floor(seed * 19.0) + 0.7) / 43.0, false, px1, bulbs), near);
        inside = mix(inside, stair * 0.16, pane) * (1.0 - mirror * clear);
        float solid = near * open * (1.0 - side) * (1.0 - pane); // wood and metal, close by
        vec3 lean = right * leaf.lean.x + up * leaf.lean.y;
        fSun *= (1.0 - 0.6 * clear * near) * (1.0 - 0.9 * leaf.shade * solid);
        fRound += lean * solid;
        fGlow = (fMirror(reflect(-viewDir, nrm), nrm, vec2(u, v), seed, far, px1, style <= 2 || style == 4 ? 0.3 : 0.0) * mirror + vec3(1.0, 0.72, 0.42) * (stair * 1.1 + bulbs) * uNight * 0.6 * (1.0 - mirror)) * clear;
        // Varnish, gloss paint and brass mirror the street too, blurred, each edge of a moulding its own piece of it.
        // Metal (shine 0.42) colours what it mirrors, varnish and paint do not.
        if (solid > 0.0) {
          vec3 n = normalize(nrm + lean * near);
          float gloss = leaf.shine + (1.0 - leaf.shine) * 0.6 * pow(1.0 - clamp(dot(viewDir, n), 0.0, 1.0), 5.0);
          fGlow += fMirror(reflect(-viewDir, n), nrm, vec2(u, v), seed, 1.0, 0.25, 0.0) * gloss * solid * mix(vec3(1.0), inside * 2.6, smoothstep(0.05, 0.4, leaf.shine));
        }
      }
    } else {
      // Glass: dark room, curtains in some, sky reflection that grows at grazing angles.
      float fres = pow(1.0 - clamp(abs(dot(viewDir, nrm)), 0.0, 1.0), 3.0);
      float curtain = id > 0.45 ? smoothstep(0.55, 0.62, abs(q.x) / half_.x) * 0.55 : id < 0.12 ? step(0.1, q.y) * 0.5 : 0.0;
      if (style == 5 || style == 6 || style == 7) curtain = 0.0;
      bool shop = style == 5 && abs(seed * 255.0 - ${SHOP_PANE}.0) < 0.5 && max(L, H) < 3.1;
      // Offices let blinds down, some a little, a few all the way.
      float pull = fract(id * 31.0 + (home || lived ? bi * 0.37 : seed * 7.0)), blind = 0.0;
      if (style == 5) {
        blind = seed > 0.999 || shop || pull < (home || lived ? 0.7 : 0.55) ? 0.0 : pull < 0.9 ? (pull - 0.5) * 1.6 : 0.97;
        curtain = 0.8 * mix(fCov((1.0 - blind) * 2.0 * half_.y - half_.y - q.y, px1), blind, far);
      }
      float grad = clamp(0.5 + q.y / half_.y * 0.5, 0.0, 1.0);
      vec3 cloth = vec3(0.5, 0.47, 0.41) * (near > 0.0 && curtain > 0.0 ? 0.85 + 0.3 * fNoise(vec2(q.x * 22.0, id * 9.0)) : 1.0);
      if (style == 5) cloth = vec3(0.5, 0.5, 0.48) * (1.0 - 0.3 * near * fLine(q.y, 0.05, 0.015, px.y));
      vec3 indoors = vec3(0.35);
      // A room of a flat is about three metres wide: one, two or three of these bays, with one lamp for all.
      float wide = seed < 0.45 ? 2.0 : seed < 0.75 ? 1.0 : 3.0, first = floor((bi + 0.5) / wide) * wide, roomId = lived ? fHash(vec2(first + seed * 71.0, fl * 7.0 + floor(L * 3.0))) : id;
      float bulbs = 0.0;
      // By day a room is almost lost behind the reflection: Standard furnishes it only close up, or once lamps are lit.
      float day = uNight > ROOMS_FROM ? 1.0 : 1.0 - smoothstep(0.003, 0.006, px1);
      bool seen = near > 0.0 && day > 0.0;
      // The panes of a home are drawn narrower than their bays: across, the room is as wide as they are in the wall.
      if (seen && home) indoors = fPhotoRoom(vec2((u - L * 0.5) * 0.444, q.y), into, vec4(L * 0.222 + 1.2, -half_.y - 0.85, half_.y + 0.35, 4.2), id, px1);
      else if (seen && lived) indoors = fPhotoRoom(vec2(q.x + (bi - first - 0.5 * (wide - 1.0)) * bw, q.y), into, vec4(wide * bw * 0.5, -mid, cellH - mid - 0.2, 4.2), roomId, px1);
      else if (seen && (style == 5 || landing)) indoors = fRoom(q, into, vec4(style == 5 ? 6.0 : half_.x + 0.8, landing ? -mid - 1.2 : -mid, cellH - mid - 0.2, style == 5 ? 6.0 : 3.4), id, style == 5, px1, bulbs);
      else if (seen && style != 6 && style != 7) indoors = fPhotoRoom(q, into, vec4(half_.x + 1.2, -mid, cellH - mid - 0.2, 4.2), id, px1);
      if (seen && day < 1.0) indoors = mix(vec3(0.35), indoors, day);
      vec3 room = mix(mix(vec3(0.025, 0.032, 0.04), vec3(0.07, 0.06, 0.045), id), indoors * 0.11, near);
      // Daylight reaches the curtains, not much more.
      inside = mix(room, cloth, curtain);
      vec4 sillThing = vec4(0.0);
      float bulb = 0.0, onBoard = 0.0;
      if (near > 0.0 && style >= 1 && style <= 4 && !landing && px1 < 0.05) {
        // The board inside, that they stand on: seen from above, with daylight on it.
        float board = (0.055 - half_.y - q.y) / min(into.y, -1e-3);
        onBoard = step(into.y, 0.0) * step(board, 0.24) * (1.0 - smoothstep(0.02, 0.05, px1));
        inside = mix(inside, vec3(0.34, 0.33, 0.31) * (1.0 - 2.2 * board), onBoard);
        sillThing = fSill(q + into * 0.08 + vec2(0.0, half_.y - 0.055), half_.x, id, px1, bulb);
        sillThing.a *= 1.0 - smoothstep(0.02, 0.05, px1); bulb *= sillThing.a;
        inside = mix(inside, sillThing.rgb * 0.75, sillThing.a);
      }
      // What the pane mirrors. Old panes never hang quite true, so each casement has its own bit of sky or of the
      // houses across the street, which hide more of the sky from a low window than from a high one.
      float tilt = near > 0.0 ? fHash(vec2(id * 91.0, floor(q.x / max(half_.x, 0.1) + 1.0))) - 0.5 : id - 0.5;
      vec3 lean = normalize(nrm + viewMatrix[1].xyz * tilt * 0.035);
      vec3 back = reflect(-viewDir, lean);
      float mirror = (style == 5 ? 0.3 : 0.13) + (style == 5 ? 0.7 : 0.87) * pow(1.0 - clamp(dot(viewDir, nrm), 0.0, 1.0), 5.0);
      vec3 mirrored = fMirror(back, nrm, vec2(u, v), seed, far, px1, style <= 2 || style == 4 ? 0.3 : 0.0);
      glass = 1.0 - curtain;
      // Glazing bars, then the shadow of the lintel in the reveal.
      float bars = 0.0;
      if (style == 1 || style == 2 || style == 4) bars = max(fCov(abs(q.x) - 0.035, px.x), fCov(abs(q.y - half_.y * 0.35) - 0.03, px.y));
      else if (style == 3) bars = fCov(abs(q.x - half_.x * 0.3) - 0.035, px.x);
      else if (oldHall) bars = max(fLine(q.x + 0.22, 0.44, 0.035, px.x), fLine(q.y, 0.48, 0.035, px.y));
      else if (style == 7) bars = max(fLine(q.x, 0.45, 0.04, px.x), fLine(q.y, 0.6, 0.04, px.y));
      if (style != 5) {
        vec2 rail = abs(q) - half_ + 0.055;
        // Bars are flat in front and puttied in at a slant: one side turns to the light, the other away.
        if (bars > 0.0 && near > 0.0 && px1 < 0.02 && style != 7) {
          bool lying = style != 3 && abs(q.y - half_.y * 0.35) < 0.03;
          float off = lying ? (q.y - half_.y * 0.35) / 0.03 : (style == 3 ? q.x - half_.x * 0.3 : q.x) / 0.035;
          fRound += (lying ? up : right) * sign(off) * smoothstep(0.45, 0.6, abs(off)) * 0.4 * bars * open * (1.0 - side) * (1.0 - smoothstep(0.008, 0.02, px1));
        }
        bars = max(bars, near * (1.0 - fCov(max(rail.x, rail.y), px1)));   // the casement itself
      }
      if (bars > 0.0 && far < 1.0) inside = mix(inside, (style >= 1 && style <= 4 && !fresh && !casements ? fSash(style, base, seed, white) : white) * 0.9, bars * (1.0 - far));
      // Glass mirrors and lets light through; unlike paint it hardly brightens where the sun falls on it.
      fSun *= 1.0 - 0.6 * glass * (1.0 - bars) * (1.0 - side) * open * near;
      inside *= 1.0 - 0.45 * smoothstep(half_.y - 0.22, half_.y - 0.05, q.y) * (1.0 - far) * (1.0 - 0.6 * near);
      // Reflections are light of their own: shade on the wall does not dim them.
      float clear = (1.0 - bars * (1.0 - far)) * (1.0 - side) * open;
      inside *= 1.0 - mirror * clear;
      fGlow = mirrored * mirror * clear;
      #ifdef SUN_DIRECTION
        float facing = max(dot(back, SUN_DIRECTION), 0.0);
        if (facing > 0.985) fGlint = clear * mirror * mix(60.0 * smoothstep(0.9988, 0.9997, facing) + 4.0 * pow(facing, 400.0), 8.0 * pow(facing, 400.0), far);
      #endif
      if (uNight > 0.0 && style != 7) {
        // Homes glow warm behind their curtains, a few offices stay on in cooler light. Each window has its own
        // hour; from far away, where windows are smaller than a pixel, use the average so nothing flickers.
        float share = shop ? 1.0 : home || lived ? 0.42 : style == 5 ? 0.22 : style == 6 ? 0.1 : ground && style == 2 ? 0.3 : landing ? 0.8 : 0.42;
        float own = fHash(vec2(id * 57.0 + bi, seed * 31.0 + fl * 3.0));
        if (home) own = fHash(vec2(luck * 57.0, 3.0));
        if (lived) own = fHash(vec2(roomId * 57.0, seed * 31.0 + fl * 3.0));
        float on = mix(step(own, share * uNight), share * uNight, far);
        float warm = fract(own * 91.0 + roomId);
        bool office = style >= 5 && !home && !lived;
        vec3 lamp = shop ? vec3(1.0, 0.72, 0.43) : office ? vec3(0.6, 0.56, 0.44) : mix(vec3(1.0, 0.5, 0.17), vec3(1.0, 0.72, 0.4), warm);
        float shape = mix((1.0 - 0.8 * bars) * (0.65 + 0.45 * grad) * (1.0 - 0.45 * curtain), 0.8, far);
        if (office) shape = mix(0.3 + 0.35 * grad * grad + 0.5 * fCov(abs(q.y - half_.y * 0.78) - 0.05, px.y), 0.5, far); // ceiling lights
        if (oldHall) { shape *= 0.6 * (1.0 - 0.9 * bars * (1.0 - far)); lamp = vec3(0.75, 0.55, 0.3); }
        vec3 lit = vec3(shape);
        // The photographed rooms are warm already: less colour in the lamp once they can be seen.
        if ((style < 5 && !landing) || home || lived) lamp = mix(lamp, vec3(0.92, 0.7, 0.47), 0.75 * near);
        if (near > 0.0 && style != 6) lit = mix(lit, mix(indoors * 1.5 + bulbs, cloth * 1.1, curtain) * (1.0 - bars), near);
        lit = mix(lit, vec3(0.42) * (1.0 - bars), onBoard);
        lit = mix(lit, sillThing.rgb * 0.6 * (1.0 - bars), sillThing.a); // against the lit room
        lit = mix(lit, vec3(1.5), bulb * (1.0 - bars));
        fGlow += lamp * lit * on * (0.45 + 0.5 * fract(warm * 7.0)) * open * (1.0 - side) * (1.0 - mirror);
      }
    }
    // The reveal: plaster or painted board, darker the deeper it goes; the sill at the bottom catches the light.
    vec3 reveal = (style == 1 || style == 4 || style == 5 || style == 6 ? frameC : brick || fresh ? c : mix(base, trim, 0.4)) * (1.0 - 0.4 * deep / max(depth, 0.01));
    reveal *= onSide.y > 0.5 ? 0.95 : onSide.y < -0.5 ? 0.5 : 0.72;
    inside = mix(inside, reveal, side);
    // A sheet-metal sill, its shadow, and on a worn house the rain streaks under it.
    float sill = fCov(fBox(face + vec2(0.0, half_.y + frameW + 0.08), vec2(half_.x + frameW, 0.07)), px1) * (1.0 - far);
    float under_ = -face.y - half_.y - frameW, past = abs(face.x) - half_.x - frameW * 0.5;
    if (!door && style != 5 && near > 0.0 && under_ > 0.0 && under_ < 1.9 && past < 0.2) {
      // Rain runs off the two ends of a sill, and over its edge where it sags: each run as wide, long and dark as it likes. Some
      // windows have hardly any. Nothing here may end in a straight edge.
      float x = face.x + 0.02 * fNoise(vec2(face.y * 5.0, id * 31.0)), side_ = step(0.0, x), dirty = smoothstep(0.1, 1.0, fract(id * 7.3 + seed * 3.1));
      float grown = fHash(vec2(id * 91.0, side_ + 3.0)), end = 1.0 - smoothstep(0.0, 0.035 + 0.07 * grown, abs(past - 0.01));
      float mid = smoothstep(0.5, 0.85, fNoise(vec2(x * 11.0, id * 60.0))) * (1.0 - smoothstep(-0.12, 0.0, past));
      float reach = 0.25 + 1.25 * fNoise(vec2(x * 7.0, id * 23.0)) * (0.4 + grown), wash = 0.7 + 0.6 * fNoise(vec2(x * 38.0, face.y * 1.3 + id * 9.0));
      float run = max(end * (0.45 + 0.55 * grown), mid * 0.6) * wash * (1.0 - smoothstep(0.0, reach, under_));
      c *= mix(vec3(1.0), vec3(0.5, 0.46, 0.4), worn * near * run * (0.25 + 0.75 * dirty) * (brick ? 1.0 : 0.85));
      // And the sill keeps the sky off the wall just below it.
      if (style >= 1 && style <= 4) c *= 1.0 - 0.34 * near * exp(-under_ * 14.0) * (1.0 - smoothstep(0.0, 0.07, past));
    }
    c *= 1.0 - 0.35 * sill * (door || (style >= 1 && style <= 4) ? 0.0 : 1.0);
    // Under a door lies a stone threshold instead of the frame.
    if (door && !portal && face.y < -half_.y) frameC = vec3(0.3, 0.29, 0.27);
    if (near > 0.0 && frame > 0.0 && open < 1.0 && px1 < 0.03 && style >= 1 && style <= 4 && !portal) {
      // Boards or dressed stone, not a drawn outline: rounded edges, joints under the head, grain, and dirt where rain leaves it.
      float fine = 1.0 - smoothstep(0.012, 0.03, px1);
      vec2 over = abs(face) - half_;
      bool lying = over.y > 0.0 && (over.y > over.x || !(style == 2));
      vec2 along = lying ? face.yx : face.xy;
      float grain = fNoise(vec2(along.x * 70.0, along.y * 3.0) + id * 37.0) - 0.5, spots = fNoise(vec2(face.x * 17.0, face.y * 2.3) + id * 53.0);
      float low = 1.0 - smoothstep(0.0, 0.5, face.y + half_.y + frameW);
      frameC *= 1.0 + fine * (0.13 * grain + 0.16 * (id - 0.6) - mix(0.2, 1.0, worn) * (0.16 * low * spots + 0.07 * smoothstep(0.4, 0.9, spots)));
      frameC = mix(frameC, frameC * vec3(0.86, 0.82, 0.74), fine * mix(0.2, 1.0, worn) * smoothstep(0.3, 0.9, spots) * (0.25 + 0.4 * low));
      if (style != 2) frameC *= 1.0 - 0.45 * fine * fCov(abs(over.y) - 0.002, px1) * step(0.0, over.x);
      float bend = smoothstep(frameW - 0.016, frameW, d) - (1.0 - smoothstep(0.0, 0.014, d));
      if (style == 2) bend += 0.8 * (smoothstep(0.045, 0.06, d) - smoothstep(0.06, 0.075, d));   // a moulding cut into the stone
      vec2 way = arched && face.y > 0.0 ? normalize(face) : over.x > over.y ? vec2(sign(face.x), 0.0) : vec2(0.0, sign(face.y));
      fRound += (right * way.x + up * way.y) * bend * 0.75 * fine * frame * (1.0 - open);
    }
    if ((style == 2 || style == 3 || style == 7) && !fresh && !oldHall && !portal) {
      if (near > 0.0 && fSawn(seed)) frameC *= 1.0 - 0.45 * (1.0 - smoothstep(0.012, 0.03, px1)) * fHair(abs(face.y) - half_.y, 0.003, px1) * step(half_.x, abs(face.x)); // the head lies on the jambs
      fDressed = mix(frame, brick && !rustic ? 0.0 : side, open); // the wall itself goes round the corner in brick
      if (side * open > 0.5) { // round the corner, into the wall: seen from ahead a pixel is deeper there than it is wide
        bool jamb = abs(onSide.x) > 0.5;
        float steep = 1.0 / max(abs(jamb ? into.x : into.y), 0.05);
        dressedAt = jamb ? vec2(deep, v) : vec2(u, deep);
        dressedPx = jamb ? vec2(steep, 1.0) : vec2(1.0, steep);
      }
    }
    c = mix(c, frameC, frame);
    c = mix(c, inside, open);
    opening = max(open, frame);
    if (!door && style >= 1 && style <= 4 && near > 0.0) {
      float ledge = fCov(fBox(face + vec2(0.0, half_.y + frameW * 0.5 + 0.02), vec2(half_.x + frameW + 0.03, 0.035)), px1) * near;
      c = mix(c, vec3(0.33, 0.34, 0.34), ledge * 0.85); fSun = mix(fSun, 1.25, ledge);
      fDressed *= 1.0 - ledge;
    }
  }

  // ---- horizontal mouldings and plinth
  float bandFade = 1.0 - smoothstep(0.3, 1.2, px.y);
  if (bandFade > 0.0 && style >= 1 && style <= 4) {
    vec3 was = c;
    float sunWas = fSun, reliefWas = fRelief;
    if (style == 1 || (style == 2 && floors > 2.5)) fMould(c, v, g0 - 0.11, g0 + 0.11, 0.09, trim, px.y, near);
    float cw = style == 2 ? 0.56 : 0.26;
    vec3 paint = stained ? base * 0.85 : style == 4 || style == 1 ? vec3(0.78, 0.76, 0.7) : trim;
    if (v > H - 1.6 && !fresh && !piece && !sober) { // no cornice on houses drawn as new ones
      // Its upper edge lies under the roof, but on a gable the wall goes on above: a board there, no broad band.
      fMould(c, v, H - cw, H + (style == 2 ? 0.5 : 0.05), style == 2 ? 0.16 : 0.05, paint, px.y, near);
      if (style == 2) fMould(c, v, H - cw * 0.45, H + 0.5, 0.07, paint, px.y, near);
    }
    c = mix(was, c, bandFade); fSun = mix(sunWas, fSun, bandFade); fRelief = mix(reliefWas, fRelief, bandFade);
  }
  if (style == 4) {
    // White corner boards.
    c = mix(c, stained ? c * 0.85 : vec3(0.8, 0.78, 0.72), fCov(min(u, L - u) - 0.14, px.x) * step(0.42, v) * (1.0 - smoothstep(0.2, 0.8, px.x)));
  }
  // ---- stone houses: hoods and pediments over the windows, keystones in the arches, dressed corners
  if (style == 2 && floors > 2.5 && bays > 0.5 && blank == 0 && !raised && px1 < 0.3 && v > 0.42 && v < H - 0.6) {
    float fade = 1.0 - smoothstep(0.1, 0.3, px1), kind = fract(seed * 23.1), x = (fract(u / bw) - 0.5) * bw;
    float mid = min(1.75, fh * 0.56), head = mid + min(0.95, fh * 0.42) + 0.16, w = min(0.84, bw * 0.47);
    vec2 sunAt = (sunny ? clamp(toSun, -2.5, 2.5) : vec2(0.0, 1.0)) * 0.13;   // where a shadow here would come from
    float d = 9.0, dSun = 9.0, field = 0.0;
    float up = v - g0 - head;                  // above the frames of the first floor
    if (kind < 0.8 && L > 4.0 && !banded) {
      float k = max(0.0, floor((up + 0.6) / fh)), y = up - k * fh;
      bool gable = k < 0.5 && kind < 0.4 && floors > 3.5;
      bool shut = lift > 0.0 && g0 + k * fh + head - 0.16 - lift < 0.96; // the ground is so high that the window below is walled up, as above
      if (!shut && up > -1.0 && k < floors - 2.5 && (k < 0.5 || kind < 0.55)) {
        d = fHood(vec2(x, y), w, gable); dSun = fHood(vec2(x, y) + sunAt, w, gable);
        if (gable) field = fCov(max(abs(x) * 0.42 + y - 0.46, 0.1 - y), px1);
      }
    }
    if (seed > 0.5 && v < g0 && floor(u / bw) != doorBay && lift < 0.85) {
      vec2 q = vec2(x, v - min(1.9, g0 * 0.56) - min(1.1, g0 * 0.42) - 0.08);
      d = max(abs(q.x) - 0.12 - q.y * 0.18, abs(q.y) - 0.2); q += sunAt * 0.5;
      dSun = max(abs(q.x) - 0.12 - q.y * 0.18, abs(q.y) - 0.2);
    }
    float edge = min(u, L - u), block = 0.0;
    if (v > g0 + 0.11 && fract(seed * 41.0) < 0.6 && L > 6.0 && edge < 0.6) {
      float row = floor(v / 0.46), reach = mod(row, 2.0) < 0.5 ? 0.5 : 0.32;
      vec2 q = vec2(edge, (fract(v / 0.46) - 0.5) * 0.46);
      d = max(q.x - reach, abs(q.y) - 0.215); block = 1.0;
      float s = u < L * 0.5 ? sunAt.x : -sunAt.x;
      dSun = max(q.x + s * 0.4 - reach, abs(q.y + sunAt.y * 0.25) - 0.215);
    }
    float on = fCov(d, px1) * fade, dark = fCov(dSun, px1 + 0.02) * (1.0 - fCov(d, px1)) * fade * (1.0 - opening);
    if (sunny) fSun *= 1.0 - 0.8 * dark; else c *= 1.0 - 0.3 * dark;
    c = mix(c, c * 0.82, field * fade * (1.0 - on));
    // Edges that turn towards the sun, or the sky, are brighter.
    float top = clamp((dSun - d) * 10.0, -1.0, 1.0);
    vec3 dressed = mix(trim, base, block * 0.35) * (0.93 + 0.12 * (on > 0.0 ? fNoise(p * 2.3 + seed * 20.0) : 0.0) + 0.1 * top);
    c = mix(c, dressed, on);
    fDressed = max(fDressed, on);
    fSun = mix(fSun, 1.0, on); fRelief = mix(fRelief, 1.0, on);
    fTilt *= 1.0 - 0.9 * on; fNook = mix(fNook, 1.0, on); fRound *= 1.0 - on;
  }
  // ---- a globe lamp beside the street door, and its light on the wall
  if (style >= 1 && style <= 4 && doorBay >= 0.0 && bays > 0.5 && blank == 0 && px1 < 0.6 && v < 4.5) {
    vec2 size = min(fDoorSize(doorKind), vec2(bw * 0.46, g0 * 0.45));
    float out_ = size.x + (style == 2 ? 0.36 : doorKind == 3 ? 0.27 : 0.33);
    vec2 at = vec2(u - (doorBay + 0.5) * bw - out_, v - min(2.1, size.y * 2.0 - 0.15));
    if (out_ + 0.1 < bw * 0.5 || style == 4) {
      float r = length(at), fade = 1.0 - smoothstep(0.2, 0.6, px1), globe = fCov(r - 0.085, px1) * fade;
      c = mix(c, vec3(0.05), fCov(fBox(at - vec2(0.0, 0.11), vec2(0.045, 0.035)), px1) * fade);
      c = mix(c, vec3(0.62, 0.6, 0.55) * (0.75 + 0.25 * smoothstep(-0.08, 0.08, at.y)), globe);
      float pool = max(0.0, 1.0 - r / 2.4);
      // Below it the entry phone of a house with many flats: a steel plate with a grille, and a lens over the buttons.
      if ((style == 2 || style == 3) && floors > 2.5 && px1 < 0.05) {
        vec2 k = vec2(at.x, v - 1.42);
        float shown = 1.0 - smoothstep(0.03, 0.05, px1), plate = fCov(fBox(k, vec2(0.055, 0.125)), px1) * shown;
        c *= 1.0 - 0.45 * shown * fCov(fBox(k + vec2(0.0, 0.012), vec2(0.06, 0.13)), px1 + 0.012) * (1.0 - plate);
        vec2 key = vec2(abs(abs(k.x) - 0.014) - 0.007, abs(fract((k.y + 0.095) / 0.027) - 0.5) * 0.027 - 0.008);
        float keys = fCov(max(key.x, key.y), px1) * step(abs(k.y + 0.041), 0.054) * step(abs(k.x), 0.03);
        float holes = fCov(max(abs(fract(k.y / 0.009) - 0.5) * 0.009 - 0.0016, fBox(k - vec2(0.0, 0.07), vec2(0.028, 0.022))), px1), lens = fCov(length(k - vec2(0.0, 0.031)) - 0.007, px1);
        c = mix(c, mix(vec3(0.36, 0.36, 0.35), vec3(0.02), max(max(holes, lens), 0.75 * keys)) * (1.0 - 0.3 * fCov(abs(fBox(k, vec2(0.05, 0.12))) - 0.001, px1)), plate);
        fTilt *= 1.0 - plate; fCut *= 1.0 - plate; fRound *= 1.0 - plate; fNook = mix(fNook, 1.0, plate); fRelief = mix(fRelief, 1.0, plate);
      }
      fGlow = mix(fGlow + c * vec3(1.0, 0.62, 0.3) * uNight * pool * pool * pool * 1.7 * fade, vec3(1.0, 0.72, 0.4) * 1.2, globe * uNight);
    }
  }
  // ---- rainwater pipe down one corner, in sheet metal, with a bracket every other metre
  if (style >= 1 && style <= 4 && !piece && u < 0.8 && L > 9.0 && near > 0.0 && v > 0.15 - below && v < H - 0.1) {
    float a = (u - 0.24) / 0.055, r0 = 0.055;
    float body = fCov(abs(u - 0.24) - r0, px.x) * near;
    // On a worn house dust and damp have darkened the wall beside it, and splashes its foot. Where a joint leaks, a stain runs down from it and fades.
    float under_ = (1.0 - fract(v / 2.0)) * 2.0, leaks = worn * step(fHash(vec2(ceil(v / 2.0), seed * 90.0)), 0.16) * step(ceil(v / 2.0) * 2.0, H);
    float run = leaks * smoothstep(0.0, 0.12, under_) * (1.0 - smoothstep(0.3, 1.9, under_)) * (0.6 + 0.4 * fNoise(vec2(u * 22.0, v * 0.9 + seed * 50.0)));
    float damp = 0.28 * fNoise(vec2(u * 9.0, v * 0.35 + seed * 30.0)) * (1.0 - smoothstep(0.08, 0.42, abs(u - 0.27)));
    c *= 1.0 - near * mix(0.15, 1.0, worn) * (damp + 0.4 * run * (1.0 - smoothstep(0.04, 0.13 + 0.08 * under_, abs(u - 0.26))) + 0.2 * (1.0 - smoothstep(0.2, 1.1, length(vec2(u - 0.3, v + below)))));
    float shade = fCov(abs(u + toSun.x * 0.1 - 0.24) - r0, px.x + 0.01) * near * (1.0 - body);
    if (sunny) fSun *= 1.0 - 0.85 * shade; else c *= 1.0 - 0.2 * shade;
    vec3 tin = mix(vec3(0.3, 0.31, 0.31), base * 0.85, step(0.5, fract(seed * 17.0))) * (1.0 - 0.35 * fLine(v, 2.0, 0.05, px.y));
    float bend = clamp(a, -1.0, 1.0);
    c = mix(c, tin * (0.72 + 0.4 * sqrt(max(0.0, 1.0 - bend * bend))), body);
    fDressed *= 1.0 - body;
    if (sunny) fSun = mix(fSun, clamp(bend * toSun.x + sqrt(max(0.0, 1.0 - bend * bend)), 0.0, 2.0), body);
  }
  // ---- no corner is razor-sharp: render is rounded by a few centimetres, boards and bricks by one, and knocks take off more
  if (near > 0.0 && flags > 255) {
    float toFirst = (flags & 256) != 0 ? u : 1e3, toLast = (flags & 512) != 0 ? L - u : 1e3, edge = min(toFirst, toLast);
    if (edge < 0.3) {
      float knock = fNoise(vec2(v * 5.0, seed * 80.0 + step(toLast, toFirst) * 7.0));
      float radius = (brick || style == 1 || style == 4 || style == 5 ? 0.014 : 0.032) * (0.6 + 0.8 * knock) + 0.03 * smoothstep(0.78, 0.95, knock);
      float wide = max(radius, px.x), bend = clamp(1.0 - edge / wide, 0.0, 1.0) * near * (radius / wide);
      fRound += right * (toFirst < toLast ? -bend : bend);
      c *= 1.0 + 0.1 * bend - 0.1 * near * knock * (1.0 - smoothstep(0.0, 0.3, edge)) * (1.0 - bend);
    }
  }
  fSun *= mix(fRelief, 1.0, opening);
  if (kind == 3 && rustic && !plinth) fTilt += fCut;
  fTilt *= 1.0 - opening; fNook = mix(fNook, 1.0, opening);
  if (style != 1 && style != 4) c = fDress(c, dressedAt, seed, dx * dressedPx, dy * dressedPx, px1, fDressed); // those have boards there
  // Grime and bounce-light falloff towards the pavement.
  return c * mix(0.8, 1.0, smoothstep(0.0, 3.5, v + below));
}
`;
