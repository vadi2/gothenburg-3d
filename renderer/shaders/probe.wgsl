// Shoots single rays for the program itself: tests, autofocus, keeping the camera out of walls.
#include scene.wgsl
#include trace.wgsl
struct Ray { o: vec3f, tmax: f32, d: vec3f, any_: f32 };
@group(1) @binding(0) var<storage, read_write> rays: array<Ray>;   // in: a ray, any_ 0: the nearest hit, 1: some hit that blocks light, 2: the nearest of those; out: distance (tmax if free), u, v, hit, instance, actor (0: it stands still)
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= arrayLength(&rays)) { return; }
  let r = rays[id.x]; through = r.any_ > 1.5; let h = trace(r.o, r.d, r.tmax, r.any_ > 0.5 && !through);
  var actor = 0.0; if (h.tri != 0xffffffffu) { actor = f32(instances[h.inst].actor); }
  rays[id.x] = Ray(vec3f(h.t, h.u, h.v), select(0.0, 1.0, h.tri != 0xffffffffu), vec3f(f32(h.inst), actor, 0.0), 0.0);
}
