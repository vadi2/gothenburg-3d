#include "sparks.h"
#include <algorithm>
#include <cmath>
#include <cstring>

void addSparks(Renderer& r, const std::vector<Spark>& sparks, std::vector<float>* rgb, float weight, std::vector<float>* shows, float keep) {
  std::vector<float> was; if (shows) { shows->resize(sparks.size(), -1.f); was = *shows; std::fill(shows->begin(), shows->end(), -1.f); } // out of the picture: forgotten
  const Globals u = r.globals(); const float W = float(r.w), H = float(r.h); struct Seen { size_t i; float x, y, z, d; }; std::vector<Seen> seen; std::vector<Renderer::Ray> rays;
  auto bend = [&](float x, float y, float* b) { float r2 = x * x + .18f * y * y; b[0] = x * (1 + u.lens[2] * r2); b[1] = y * (1 + u.lens[2] * .45f * r2); };
  for (size_t i = 0; i < sparks.size(); i++) {
    float v[3], x = 0, y = 0, z = 0, d = 0; for (int k = 0; k < 3; k++) { v[k] = sparks[i].p[k] - u.eye[k]; x += v[k] * u.right[k]; y += v[k] * u.up[k]; z += v[k] * u.fwd[k]; d += v[k] * v[k]; }
    if (z < .3f) continue; d = sqrtf(d); const float tx = x / (z * u.tanX), ty = y / (z * u.tanY); if (std::fabs(tx) > 1.3f || std::fabs(ty) > 1.3f) continue;
    float sx = tx, sy = ty, b[2]; for (int k = 0; k < 4; k++) { bend(sx, sy, b); if (std::fabs(b[0]) > 1e-6f) sx *= tx / b[0]; if (std::fabs(b[1]) > 1e-6f) sy *= ty / b[1]; } // undo the lens
    if (std::fabs(sx) > 1.05f || std::fabs(sy) > 1.05f) continue; seen.push_back({i, (sx * .5f + .5f) * W - .5f, (.5f - sy * .5f) * H - .5f, z, d});
    // To just before the ball that stands for it in mirrors.
    Renderer::Ray q{}; for (int k = 0; k < 3; k++) { q.o[k] = u.eye[k]; q.d[k] = v[k] / d; } q.tmax = d - .06f; q.any = 2; /* the nearest thing that is not clear glass, to know whether it moves */ rays.push_back(q);
  }
  if (rays.empty()) return; WGPUBuffer buf = r.probe(rays); auto raw = r.g.read(buf, rays.size() * sizeof(Renderer::Ray)); wgpuBufferRelease(buf); std::vector<Renderer::Ray> hit(rays.size()); memcpy((void*)hit.data(), raw.data(), rays.size() * sizeof(Renderer::Ray));
  const float px = 2 * u.tanX / W, py = 2 * u.tanY / H;
  for (size_t k = 0; k < seen.size(); k++) {
    const Seen& s = seen[k]; float open = hit[k].tmax > .5f ? 0.f : 1.f; // the answer: tmax says whether something was hit (see probe.wgsl)
    // The memory is for twigs. Somebody passing hides a light at once, and it is as before when they have gone.
    if (shows && hit[k].d[1] > .5f) { (*shows)[s.i] = was[s.i]; continue; }
    if (shows) { if (was[s.i] >= 0) open += (was[s.i] - open) * keep; (*shows)[s.i] = open; }
    if (open < .004f || !rgb) continue; const Spark& l = sparks[s.i];
    const float flux = float(M_PI) * l.r * l.r / (s.d * s.d) / (px * py) * u.lightScale * weight * open * expf(-u.fog[0] * s.d), blur = std::fabs(1 / s.z - 1 / u.focus), rx = u.lens[0] * blur / px, ry = u.lens[1] * blur / py, soft = .8f, /* any sharper and a light flickers as it moves over the pixels */ ax = std::max(rx, .01f), ay = std::max(ry, .01f);
    const int x0 = std::max(0, int(floorf(s.x - rx - 2.6f))), x1 = std::min(int(r.w) - 1, int(ceilf(s.x + rx + 2.6f))), y0 = std::max(0, int(floorf(s.y - ry - 2.6f))), y1 = std::min(int(r.h) - 1, int(ceilf(s.y + ry + 2.6f)));
    // A disc blurred by the grain of the picture: how far outside the oval a pixel lies decides.
    auto w = [&](int x, int y) { const float dx = float(x) - s.x, dy = float(y) - s.y, q = sqrtf(dx * dx / (ax * ax) + dy * dy / (ay * ay)), out = q <= 1 ? 0 : sqrtf(dx * dx + dy * dy) * (1 - 1 / q); return expf(-out * out / (2 * soft * soft)); };
    float sum = 0; for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) sum += w(x, y); if (sum <= 0) continue; const float f = flux / std::max(sum, .5f);
    for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) { const float q = w(x, y) * f; float* o = &(*rgb)[(size_t(y) * r.w + size_t(x)) * 3]; for (int c = 0; c < 3; c++) o[c] += l.color[c] * q; }
  }
}

std::vector<Spark> beacons(const Globals& u, const std::vector<Light>& lights, uint32_t w) {
  std::vector<Spark> o; const float px = 2 * u.tanX / float(w);
  for (const Light& l : lights) {
    if (l.shows <= 0) continue; Spark s{}; o.push_back(s); /* every lamp keeps its place in the list, also a dark one: the shader remembers them by number */ float v[3], z = 0, d = 0, c = 0; for (int k = 0; k < 3; k++) { v[k] = u.eye[k] - l.p[k]; z -= v[k] * u.fwd[k]; d += v[k] * v[k]; } d = sqrtf(d); if (z < .3f) continue;
    const float blur = u.lens[0] * std::fabs(1 / z - 1 / u.focus) / px; float q = std::clamp((l.r / (z * px) / (1 + blur) - 1) / 2, 0.f, 1.f), k = l.shows * (1 - q * q * (3 - 2 * q)); if (k <= 0) continue; // rays find it well enough
    if (l.cosCut > .5f) { for (int i = 0; i < 3; i++) c += v[i] / d * l.dir[i]; if (c <= 0) continue; k *= std::min(1.f, c * 1.5f); } // a headlight, from its side
    const float near = l.r + .08f; for (int i = 0; i < 3; i++) { s.p[i] = l.p[i] + v[i] / d * near; s.color[i] = l.color[i] * k; } s.r = l.r; o.back() = s;
  }
  return o;
}
