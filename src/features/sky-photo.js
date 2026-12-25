// Photographed skies in place of the drawn one, for the picture as well as for what glass, water and lacquer reflect.
//
// Each picture is the upper half of a panorama from Poly Haven (CC0), toned to finished screen colours, with its sun in
// the middle: 4096 x 1024 in Cinematic (public/cinematic/sky), 2048 x 512 in Standard (public/sky, about 0.2 MB in all).
// The dome turns it to where the sun of the game stands. Neighbours in the list below fade into each other as the
// sun moves. Near the horizon the picture melts into the haze colour, so distant houses still fade into it.
// Only the pictures for the time and weather of the moment are fetched, behind the loading screen. Until then, and at
// night, the sky is the drawn one.
import * as THREE from 'three';

// from..to: sun heights (degrees) at which only this picture is seen; between two of them they mix.
// sun: how high the sun stands in the picture itself.
const SKIES = [
  { name: 'dusk', from: -3, to: -2, sun: 2.1 },
  { name: 'low', from: 2, to: 14, sun: 4.6 },
  { name: 'evening', from: 21, to: 27, sun: 12.9 },
  { name: 'day', from: 36, to: 90, sun: 47.9 },
];
const RAIN = { name: 'rain' };
const DARK = -8; // from here down the last picture is gone and the stars are out
const FADE = 1.5; // seconds for a picture that has just arrived
const BLUE_HOUR = new THREE.Vector3(0.72, 0.95, 1.18); // the picture of dusk is violet; after sunset the sky is a deep, even blue

const share = (s, i, e) => {
  if (e < s.from) { const below = i ? SKIES[i - 1].to : DARK; return THREE.MathUtils.clamp((e - below) / (s.from - below), 0, 1); }
  if (e > s.to) { const above = SKIES[i + 1].from; return THREE.MathUtils.clamp((above - e) / (above - s.to), 0, 1); }
  return 1;
};

export const photoUniforms = () => ({
  photoA: { value: null }, photoB: { value: null },
  photoMix: { value: new THREE.Vector2() },         // how much of each
  photoBend: { value: new THREE.Vector2(1, 1) },    // moves the sun in the picture up or down to where it stands
  photoGain: { value: new THREE.Vector3(1, 1, 1) }, // away from the glow: the blue after sunset; in rain brightness and, by night, the city's light
  photoWarm: { value: 0 },                          // evening colour towards a low sun, which these pictures have too little of
});

export function addPhotoSky(ctx, refresh) {
  const { sky, renderer } = ctx, u = sky.uniforms;
  const blank = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
  blank.needsUpdate = true;
  u.photoA.value = u.photoB.value = blank;
  const folder = ctx.quality === 'cinematic' ? 'cinematic/sky' : 'sky';

  const fetchSky = (s) => {
    if (s.asked) return;
    s.asked = true;
    ctx.later(`sky-${s.name}`, async ({ texture }) => {
      const t = await texture(`${folder}/${s.name}.webp`, { anisotropy: 1 });
      t.wrapS = THREE.RepeatWrapping;
      t.generateMipmaps = false; // always magnified, and the join behind the sun would show with them
      t.minFilter = THREE.LinearFilter;
      renderer.initTexture(t);
      s.shown = 0; s.map = t;
    }, { standard: true, first: true });
  };

  let now = [];
  const tint = new THREE.Vector3();
  sky.onChange(() => {
    const e = Math.asin(sky.sunDir.y) * 180 / Math.PI;
    now = sky.rain ? [{ s: RAIN, part: 1 }] : SKIES.map((s, i) => ({ s, part: share(s, i, e) })).filter((n) => n.part > 0);
    for (const n of now) {
      fetchSky(n.s);
      const wanted = Math.log(n.s.sun / 90) / Math.log(Math.max(e, 0.5) / 90);
      n.bend = n.s.sun ? THREE.MathUtils.clamp(wanted, 0.8, 1.2) : 1; // more would pull the clouds out of shape
    }
    const gain = u.photoGain.value.setScalar(1);
    if (sky.rain) {
      // The grey deck is as light as the rest of the rainy sky, down to a dark night.
      const h = u.horizon.value, z = u.zenith.value;
      const mean = (h.x + h.y + h.z + z.x + z.y + z.z) / 6;
      gain.lerp(tint.addVectors(h, z).divideScalar(2 * mean), sky.night).multiplyScalar(THREE.MathUtils.clamp(mean / 0.62, 0, 1.05));
      u.photoWarm.value = 0;
    } else {
      gain.lerp(BLUE_HOUR, 1 - THREE.MathUtils.smoothstep(e, -2.5, 1));
      u.photoWarm.value = 1 - THREE.MathUtils.smoothstep(e, 1, 12);
    }
    place();
  });

  function place() {
    const slots = [u.photoA, u.photoB];
    for (let i = 0; i < 2; i++) {
      const n = now[i], ready = n?.s.map;
      slots[i].value = ready ? n.s.map : blank;
      u.photoMix.value.setComponent(i, ready ? n.part * n.s.shown : 0);
      u.photoBend.value.setComponent(i, n?.bend ?? 1);
    }
    ctx.stats.photoSky = now.filter((n) => n.s.map).map((n) => n.s.name).join('+');
  }

  ctx.onUpdate((dt) => {
    let moving = false, done = false;
    for (const { s } of now) if (s.map && s.shown < 1) { s.shown = Math.min(1, s.shown + dt / FADE); moving = true; done ||= s.shown === 1; }
    if (moving) place();
    if (done) refresh(); // now the reflections may be drawn again
  });
}

export const PHOTO_GLSL = /* glsl */`
  uniform sampler2D photoA, photoB;
  uniform vec2 photoMix, photoBend;
  uniform vec3 photoGain;
  uniform float photoWarm;
  // The photographed sky in direction d, over the drawn one. seen: how much of the drawn sky is gone.
  vec3 photoSky(vec3 col, vec3 d, out float seen) {
    seen = 0.0;
    float all = photoMix.x + photoMix.y;
    if (all <= 0.0 || d.y <= 0.0) return col;
    vec2 s = normalize(sunDir.xz + 1e-5);
    float turn = atan(s.x * d.z - s.y * d.x, dot(s, d.xz)) * 0.15915494 + 0.5;
    float up = asin(min(d.y, 1.0)) * 0.63661977;
    vec3 photo = photoMix.x * texture2D(photoA, vec2(turn, pow(up, photoBend.x))).rgb;
    if (photoMix.y > 0.0) photo += photoMix.y * texture2D(photoB, vec2(turn, pow(up, photoBend.y))).rgb;
    photo /= all;
    float near = 0.5 + 0.5 * dot(s, normalize(d.xz + 1e-5));
    float warm = photoWarm * near * near * near * exp(-3.0 * d.y); // round the place where the sun is, or went down
    photo *= mix(photoGain, glow / max(glow.r, 0.01), warm);
    seen = all * smoothstep(0.0, 0.11, d.y);
    return mix(col, photo, seen);
  }`;
