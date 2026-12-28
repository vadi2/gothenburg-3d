// The air over the city and how light scatters in it. After S. Hillaire, "A Scalable and Production Ready Sky and Atmosphere
// Rendering Technique" (EGSR 2020): a table of what gets through, a table of light scattered more than once, and a small picture of the sky.
// Distances in km, from the middle of the earth.
@group(0) @binding(0) var<uniform> sky_u: SkyNumbers;
@group(0) @binding(1) var sky_sampler: sampler;

const RAYLEIGH = vec3f(5.802e-3, 13.558e-3, 33.1e-3); // per km, at sea level
const MIE_SCATTER = 3.996e-3;
const MIE_ALL = 4.40e-3;
const OZONE = vec3f(1.6e-3, 1.881e-3, 0.085e-3);     // takes red and green: the blue of dusk (red raised: with three colours dusk turns violet otherwise)
const ALBEDO = 0.15;

struct Air { scatterR: vec3f, scatterM: f32, gone: vec3f }
fn airAt(r: f32) -> Air {
  let h = max(0.0, r - sky_RG);
  let dr = exp(-h / 8.0);
  let dm = exp(-h / 1.2) * sky_u.haze;
  let o = max(0.0, 1.0 - abs(h - 25.0) / 15.0);
  return Air(RAYLEIGH * dr, MIE_SCATTER * dm, RAYLEIGH * dr + vec3f(MIE_ALL * dm) + OZONE * o);
}

/** Distance along a ray to the sphere of radius R, the far or the near crossing; -1 if it misses. */
fn toSphere(r: f32, mu: f32, R: f32, far_: bool) -> f32 {
  let d = r * r * (mu * mu - 1.0) + R * R;
  if (d < 0.0) { return -1.0; }
  return -r * mu + select(-sqrt(d), sqrt(d), far_);
}

fn phaseRayleigh(c: f32) -> f32 { return 3.0 / (16.0 * sky_PI) * (1.0 + c * c); }
fn phaseMie(c: f32, g: f32) -> f32 { // Cornette and Shanks
  let g2 = g * g;
  return 3.0 / (8.0 * sky_PI) * ((1.0 - g2) * (1.0 + c * c)) / ((2.0 + g2) * pow(max(1e-4, 1.0 + g2 - 2.0 * g * c), 1.5));
}
