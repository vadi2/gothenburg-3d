// gbg-test: checks the parts that a picture would not show to be wrong. Exit code 0 when all is well.
#include "film.h"
#include "renderer.h"
#include <cmath>
#include <cstdio>
#include <cstring>
#include <random>
static int bad = 0;
#define CHECK(ok, ...) do { bool q = (ok); printf(q ? "ok    " : "FAIL  "); printf(__VA_ARGS__); printf("\n"); bad += !q; } while (0)

static Scene soup(uint32_t seed) { // three clouds of random triangles, one of them long and thin, many turned and stretched copies
  Scene s; std::mt19937 r(seed); std::uniform_real_distribution<float> u(-1, 1); s.materials.resize(2); s.materials[1].kind = M_GLASS;
  for (int m = 0; m < 3; m++) { Mesh me{uint32_t(s.index.size()), 0}; int n = m == 2 ? 1 : 700; for (int t = 0; t < n; t++) { float c[3] = {u(r), u(r), u(r)}, k = m == 1 ? 1.5f : .12f; for (int v = 0; v < 3; v++) { s.index.push_back(uint32_t(s.verts.size())); s.verts.push_back({{c[0] + k * u(r), c[1] + (m == 1 ? .01f : k) * u(r), c[2] + k * u(r)}, packNormal(0, 1, 0), 0, 0xff808080}); } s.triMat.push_back(uint16_t(t % 9 == 0)); } me.triCount = uint32_t(n); s.meshes.push_back(me); }
  for (int i = 0; i < 60; i++) { Instance in{}; float a = 3 * u(r), sc = .4f + std::fabs(u(r)) * 2; float m[12] = {sc * cosf(a), 0, sc * sinf(a), 9 * u(r), .3f * u(r), sc * .7f, 0, 3 * u(r), -sc * sinf(a), 0, sc * cosf(a), 9 * u(r)}; memcpy(in.m, m, 48); in.mesh = uint32_t(i % 3); s.instances.push_back(in); }
  return s;
}
static float brute(const Scene& s, const Renderer::Ray& q, bool any) {
  float best = q.tmax;
  for (auto& in : s.instances) { const Mesh& m = s.meshes[in.mesh]; for (uint32_t t = 0; t < m.triCount; t++) {
    if (any && s.materials[s.triMat[m.firstIndex / 3 + t]].kind == M_GLASS) continue;
    double p[3][3]; for (int v = 0; v < 3; v++) { const float* a = s.verts[s.index[m.firstIndex + t * 3 + uint32_t(v)]].p; for (int k = 0; k < 3; k++) p[v][k] = double(in.m[k * 4]) * a[0] + double(in.m[k * 4 + 1]) * a[1] + double(in.m[k * 4 + 2]) * a[2] + in.m[k * 4 + 3]; }
    double e1[3], e2[3], o[3]; for (int k = 0; k < 3; k++) { e1[k] = p[1][k] - p[0][k]; e2[k] = p[2][k] - p[0][k]; o[k] = q.o[k] - p[0][k]; }
    auto cr = [](const double* a, const double* b, double* c) { c[0] = a[1] * b[2] - a[2] * b[1]; c[1] = a[2] * b[0] - a[0] * b[2]; c[2] = a[0] * b[1] - a[1] * b[0]; }; auto dt = [](const double* a, const double* b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
    double d[3] = {q.d[0], q.d[1], q.d[2]}, h[3], g[3]; cr(d, e2, h); double det = dt(e1, h); if (det == 0) continue; double u = dt(o, h) / det; cr(o, e1, g); double v = dt(d, g) / det, w = dt(e2, g) / det; if (u >= 0 && v >= 0 && u + v <= 1 && w > 0 && w < best) best = float(w);
  } }
  return best;
}

int main() {
  Gpu g; bool ok = false; g.init(nullptr, [&](bool r) { ok = r; }); if (!ok) { printf("no graphics device\n"); return 1; } printf("%s\n", g.name.c_str());
  for (uint32_t seed : {1u, 2u, 3u}) {
    Scene s = soup(seed); Renderer r(g); r.setScene(s, 2); r.setTextures({}); Env e; e.w = 64; e.h = 32; e.rgb.assign(64 * 32 * 3, 1); r.setEnv(e); r.resize(16, 16);
    std::mt19937 q(seed + 9); std::uniform_real_distribution<float> u(-1, 1); std::vector<Renderer::Ray> rays;
    for (int i = 0; i < 6000; i++) { Renderer::Ray a{{12 * u(q), 5 * u(q), 12 * u(q)}, i % 5 ? 1000.f : 6.f, {u(q), u(q) * .5f, u(q)}, i % 3 == 0 ? 1.f : 0.f}; if (i % 50 == 0) { a.d[0] = 0; a.d[1] = 0; } float l = std::sqrt(a.d[0] * a.d[0] + a.d[1] * a.d[1] + a.d[2] * a.d[2]); for (float& x : a.d) x /= l; rays.push_back(a); }
    auto out = g.read(r.probe(rays), rays.size() * sizeof(Renderer::Ray)); auto* h = reinterpret_cast<const Renderer::Ray*>(out.data()); int wrong = 0, hits = 0;
    for (size_t i = 0; i < rays.size(); i++) { bool any = rays[i].any > .5f; float t = brute(s, rays[i], any); bool hit = h[i].tmax > .5f; hits += hit; if (any ? hit != (t < rays[i].tmax) : std::fabs(h[i].o[0] - t) > 2e-3f + 1e-3f * t) wrong++; }
    CHECK(wrong <= 3, "rays agree with trying every triangle (seed %u): %d of %zu differ, %d hit something", seed, wrong, rays.size(), hits); // grazing an edge may differ by rounding
  }
  { // A white box under an even white sky must not gain or lose light: every pixel stays 1.
    Scene s; s.materials.resize(1); s.materials[0].rough = 1; s.materials[0].spec = 0; for (auto& p : {std::array<float, 3>{-50, -1, -50}, {50, -1, -50}, {50, -1, 50}, {-50, -1, 50}}) s.verts.push_back({{p[0], p[1], p[2]}, packNormal(0, 1, 0), 0, 0xffffffff}); s.index = {0, 2, 1, 0, 3, 2}; s.triMat = {0, 0}; s.meshes = {{0, 2}}; Instance i{}; i.m[0] = i.m[5] = i.m[10] = 1; s.instances = {i};
    Renderer r(g); r.setScene(s, 1); r.setTextures({}); Env e; e.w = 1024; e.h = 512; e.rgb.assign(1024 * 512 * 3, 1); r.setEnv(e); r.look.fog = 0; r.cam.eye[1] = 1; r.cam.at[1] = -.9f; r.cam.at[2] = -2; r.resize(32, 32); for (r.frame = 0; r.frame < 128; r.frame++) r.trace(0, 0, 32, 32, 1);
    auto raw = g.read(r.film, 32 * 32 * 64); auto* f = reinterpret_cast<const float*>(raw.data()); double m = 0; for (int k = 0; k < 1024; k++) m += f[k * 16 + 1] / f[k * 16 + 3] / 1024; CHECK(m > .74 && m < 1.0, "light from an even sky: %.3f of it comes back from a white floor (0.92 at most, less grime)", m);
    // The same spot by the light of one lamp 5 m above it, against what the sky gave it: radiance x radius^2 / distance^2.
    s.lights.push_back({{0, 4, -2}, .2f, {1000, 1000, 1000}, -1, {0, -1, 0}}); s.lights.push_back({{40, 4, -2}, .2f, {10, 10, 10}, -1, {0, -1, 0}}); r.cam.at[1] = -1; r.cam.focal = 600; double both[2] = {0, 0};
    for (int lamp = 0; lamp < 2; lamp++) { r.setScene(s, 1); r.look.lightScale = float(lamp); if (lamp) { std::fill(e.rgb.begin(), e.rgb.end(), 0.f); r.setEnv(e); } r.resize(32, 32); for (r.frame = 0; r.frame < 128; r.frame++) r.trace(0, 0, 32, 32, 1);
      auto px = g.read(r.film, 32 * 32 * 64); auto* q = reinterpret_cast<const float*>(px.data()); for (int k = 0; k < 1024; k++) both[lamp] += q[k * 16 + 1] / q[k * 16 + 3] / 1024; }
    CHECK(std::fabs(both[1] / both[0] - 1.6) < .06, "one lamp lights the floor as it should: %.3f (1.6 by hand)", both[1] / both[0]);
  }
  { // The film must keep black black and be brighter for more light.
    std::vector<float> l(64 * 32 * 4); for (size_t i = 0; i < 64 * 32; i++) { float v = float(i % 64) / 63; for (int k = 0; k < 3; k++) l[i * 4 + size_t(k)] = v * v * 4; l[i * 4 + 3] = 1; }
    Film f(g); f.look.grain = f.look.bloom = f.look.vignette = f.look.halation = f.look.streak = f.look.ghosts = 0; f.develop(g.buffer("l", l.size() * 4, WGPUBufferUsage_Storage, l.data()), 64, 32); auto p = g.read(f.picture, 64 * 32 * 4); int down = 0; for (size_t x = 5; x < 60; x++) down += p[(16 * 64 + x) * 4 + 1] + 1 < p[(16 * 64 + x - 1) * 4 + 1];
    CHECK(down == 0 && p[16 * 64 * 4] < 12, "film: more light is never darker (%d steps back), black is %d", down, p[16 * 64 * 4]);
  }
  { Scene s = soup(4), t; s.lights.push_back({}); s.materialNames = {"a", "b"}; bool w = s.save("/tmp/gbg-test.gscn"), rd = t.load("/tmp/gbg-test.gscn"); remove("/tmp/gbg-test.gscn"); CHECK(w && rd && s.index == t.index && s.verts.size() == t.verts.size() && !memcmp(s.verts.data(), t.verts.data(), s.verts.size() * sizeof(Vertex)) && s.instances.size() == t.instances.size() && t.lights.size() == 1, "a scene survives being saved and read again"); }
  printf(bad ? "%d checks failed\n" : "all checks passed\n", bad); return bad != 0;
}
