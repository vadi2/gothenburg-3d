// gbg-test: checks the parts that a picture would not show to be wrong. Exit code 0 when all is well.
#include "../tools/facade.h"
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
    for (int i = 0; i < 6000; i++) { Renderer::Ray a{{12 * u(q), 5 * u(q), 12 * u(q)}, i % 5 ? 1000.f : 6.f, {u(q), u(q) * .5f, u(q)}, float(i % 3)}; if (i % 50 == 0) { a.d[0] = 0; a.d[1] = 0; } float l = std::sqrt(a.d[0] * a.d[0] + a.d[1] * a.d[1] + a.d[2] * a.d[2]); for (float& x : a.d) x /= l; rays.push_back(a); }
    auto out = g.read(r.probe(rays), rays.size() * sizeof(Renderer::Ray)); auto* h = reinterpret_cast<const Renderer::Ray*>(out.data()); int wrong = 0, hits = 0;
    for (size_t i = 0; i < rays.size(); i++) { const bool any = rays[i].any == 1; float t = brute(s, rays[i], rays[i].any > .5f); bool hit = h[i].tmax > .5f; hits += hit; if (any ? hit != (t < rays[i].tmax) : std::fabs(h[i].o[0] - t) > 2e-3f + 1e-3f * t) wrong++; }
    CHECK(wrong <= 3, "rays agree with trying every triangle (seed %u): %d of %zu differ, %d hit something", seed, wrong, rays.size(), hits); // grazing an edge may differ by rounding
  }
  { // Walking people are bent by the graphics card and by the processor: rays must find the same, also after many steps.
    Scene s = soup(5); std::mt19937 q(77); std::uniform_real_distribution<float> u(-1, 1); const uint32_t PH = 4;
    for (int w = 0; w < 3; w++) { const Mesh m{uint32_t(s.index.size()), 900}; Actor a{}; a.firstVert = uint32_t(s.verts.size()); a.vertCount = 2700; a.firstMorph = uint32_t(s.morph.size()); a.phases = PH; a.instance = uint32_t(s.instances.size()); std::vector<float> c(2700 * 3), k(2700 * 3); for (size_t i = 0; i < c.size(); i++) { c[i] = i / 3 % 3 ? c[i - 3] + .15f * u(q) : u(q); k[i] = i / 3 % 3 ? k[i - 3] : u(q); }
      for (uint32_t p = 0; p < PH; p++) for (size_t v = 0; v < 2700; v++) { Moment o{{}, packNormal(u(q), u(q), u(q))}; for (size_t x = 0; x < 3; x++) o.p[x] = std::round((c[v * 3 + x] + .8f * sinf(float(p) * 1.57f + k[v * 3 + x])) * 8192) / 8192; s.morph.push_back(o); }
      for (uint32_t v = 0; v < 2700; v++) { s.index.push_back(a.firstVert + v); s.verts.push_back({{0, 0, 0}, 0, 0, 0xff808080}); } for (int t = 0; t < 900; t++) s.triMat.push_back(0);
      a.x = 5 * u(q); a.z = 5 * u(q); a.turn = 3 * u(q); a.size = 1; a.speed = 1.3f; a.metres = 1.5f; a.start = .3f; a.ahead = 4; a.back = 2; a.bend = w % 2 ? .7f : -.5f; for (float& y : a.y) y = .3f * u(q); Instance in{}; in.mesh = uint32_t(s.meshes.size()); s.meshes.push_back(m); s.instances.push_back(in); s.actors.push_back(a); }
    Scene l; const bool saved = s.save("/tmp/gbg-test2.gscn") && l.load("/tmp/gbg-test2.gscn"); remove("/tmp/gbg-test2.gscn"); CHECK(saved && l.morph.size() == s.morph.size() && std::equal(l.morph.begin(), l.morph.end(), s.morph.begin(), [](const Moment& a, const Moment& b) { return a.p[0] == b.p[0] && a.p[1] == b.p[1] && a.p[2] == b.p[2] && a.n == b.n; }), "the moments of a step survive being saved and read again");
    Renderer r(g); r.setScene(l, 2); r.setTextures({}); { Env e; e.w = 64; e.h = 32; e.rgb.assign(64 * 32 * 3, 1); r.setEnv(e); r.resize(16, 16); } r.bvh.forget(); Scene live = l;
    for (float t : {0.f, .37f, 2.9f, 6.2f, 31.f}) { r.walk(live, t); l.move(t, l); std::vector<Renderer::Ray> rays; for (int i = 0; i < 3000; i++) { const float* m = l.instances[l.actors[size_t(i % 3)].instance].m; Renderer::Ray a{{12 * u(q), 5 * u(q), 12 * u(q)}, 1000, {}, 0}; float len = 0; for (int x = 0; x < 3; x++) { a.d[x] = m[x * 4 + 3] + 1.5f * u(q) - a.o[x]; len += a.d[x] * a.d[x]; } for (float& x : a.d) x /= std::sqrt(len); rays.push_back(a); }
      auto out = g.read(r.probe(rays), rays.size() * sizeof(Renderer::Ray)); auto* h = reinterpret_cast<const Renderer::Ray*>(out.data()); int wrong = 0, on = 0; for (size_t i = 0; i < rays.size(); i++) { float d = brute(l, rays[i], false); on += d < 999; if (std::fabs(h[i].o[0] - d) > 2e-3f + 1e-3f * d) wrong++; } CHECK(wrong <= 3, "people walking, after %.1f s: %d of %zu rays differ, %d hit something", t, wrong, rays.size(), on); }
  }
  { // Cars go round for ever: smoothly, slower in the turns, with their lamps, and those light the street as if they had always stood there.
    Scene s; s.materials.resize(1); s.materials[0].rough = 1; for (auto& p : {std::array<float, 3>{-90, 0, -90}, {90, 0, -90}, {90, 0, 90}, {-90, 0, 90}, {-.5f, 1, 0}, {.5f, 1, 0}, {0, 1, 1}}) s.verts.push_back({{p[0], p[1], p[2]}, packNormal(0, 1, 0), 0, 0xffffffff});
    s.index = {0, 2, 1, 0, 3, 2, 4, 5, 6}; s.triMat = {0, 0, 0}; s.meshes = {{0, 2}, {6, 1}}; Instance in{}; in.m[0] = in.m[5] = in.m[10] = 1; s.instances = {in, in}; s.instances[1].mesh = 1;
    std::mt19937 q(8); std::uniform_real_distribution<float> u(-1, 1); for (int i = 0; i < 60; i++) s.lights.push_back({{70 * u(q), 5, 70 * u(q)}, .15f, {300, 205, 118}, .15f, {0, -1, 0}});
    Actor a{}; a.instance = 1; a.x = -5.4f; a.z = 10; a.size = 1; a.speed = 7; a.metres = 1; a.back = 50; a.ahead = 30; a.bend = 5.4f; a.firstLight = 60; a.lightCount = 2; s.actors = {a}; for (float x : {-.6f, .6f}) s.lights.push_back({{a.x + x, .7f, a.z + 2}, .07f, {5600, 5100, 4350}, .8f, {0, -.045f, .999f}});
    const float lap = a.round() / a.speed; Scene l = s; float slow = 1e9f, fast = 0, off = 0, was[2] = {}, first[2] = {};
    for (int i = 0; i <= 3000; i++) { l.move(lap * float(i) / 1000, s); const float *m = l.instances[1].m, *p = l.lights[60].p, x = p[0] - m[3], z = p[2] - m[11]; off = std::max(off, std::fabs(x * m[2] + z * m[10] - 2) + std::fabs(x * m[0] + z * m[8] + .6f));
      if (i) { const float v = std::hypot(m[3] - was[0], m[11] - was[1]) / (lap / 1000); slow = std::min(slow, v); fast = std::max(fast, v); } else { first[0] = m[3]; first[1] = m[11]; } was[0] = m[3]; was[1] = m[11]; }
    CHECK(slow > 2.6f && slow < 3.2f && fast < 10.6f && off < .01f && std::hypot(was[0] - first[0], was[1] - first[1]) < .02f, "a car goes round at %.1f to %.1f m/s, back where it was after 3 rounds, lamps in place to %.1f mm", slow, fast, off * 1000);
    Renderer r(g); r.setScene(s, 1); r.setTextures({}); { Env e; e.w = 64; e.h = 32; e.rgb.assign(64 * 32 * 3, 0.f); r.setEnv(e); } r.look.lightScale = 1; r.look.fog = 0; r.resize(64, 32); Scene live = s; float worst = 0, bright = 0;
    for (float t : {.5f, 4.f, 9.f, 17.f, 100.f}) { r.walk(live, t); const float* m = live.instances[1].m; r.cam.eye[0] = m[3] + 9 * m[2]; r.cam.eye[1] = 25; r.cam.eye[2] = m[11] + 9 * m[10]; r.cam.at[0] = r.cam.eye[0]; r.cam.at[1] = 0; r.cam.at[2] = r.cam.eye[2] - .5f; r.cam.focal = 25; double sum[2] = {};
      for (int way = 0; way < 2; way++) { if (way) r.relight(live); r.resize(64, 32); for (r.frame = 0; r.frame < 64; r.frame++) r.trace(0, 0, 64, 32, 1); auto raw = g.read(r.film, 64 * 32 * 64); auto* f = reinterpret_cast<const float*>(raw.data()); for (int k = 0; k < 2048; k++) sum[way] += f[k * 16 + 1] / f[k * 16 + 3]; }
      worst = std::max(worst, float(std::fabs(sum[0] / sum[1] - 1))); bright = std::max(bright, float(sum[1] / 2048)); }
    CHECK(worst < .02f && bright > .01f, "headlights that drive light the street like lamps sorted in afresh: %.2f %% apart at most, light %.3f", worst * 100, bright);
  }
  for (float side : {1.f, -1.f}) { // A far row of windows is one strip: rays must meet glass where there is a window, and the wall between.
    Scene s; Mats M(s); Geo w; WallTris wt; wt.style = STONE; wt.floors = 5; wt.L = 61; wt.H = 18; wt.seed = 90; wt.color = {.5f, .5f, .5f};
    for (auto& c : {std::array<float, 2>{0, 0}, {61, 0}, {61, 18}, {0, 0}, {61, 18}, {0, 18}}) { wt.p.push_back({c[0] * side, c[1], 0}); wt.n.push_back({0, 0, 1}); wt.u.push_back(c[0]); wt.v.push_back(c[1]); }
    wall(w, M, wt); s.verts = w.verts; s.index = w.index; s.triMat = w.mat; s.meshes = {{0, uint32_t(w.tris())}}; Instance in{}; in.m[0] = in.m[5] = in.m[10] = 1; s.instances = {in};
    Renderer r(g); r.setScene(s, 2); r.setTextures({}); { Env e; e.w = 64; e.h = 32; e.rgb.assign(64 * 32 * 3, 1); r.setEnv(e); r.resize(16, 16); } const auto open = openings(wt); std::mt19937 q(4); std::uniform_real_distribution<float> u(0, 1);
    std::vector<Renderer::Ray> rays; for (int i = 0; i < 4000; i++) rays.push_back({{side * (.1f + 60.8f * u(q)), .1f + 17.8f * u(q), 10}, 100, {0, 0, -1}, 0}); auto out = g.read(r.probe(rays), rays.size() * sizeof(Renderer::Ray)); auto* h = reinterpret_cast<const Renderer::Ray*>(out.data());
    int wrong = 0, on = 0; for (size_t i = 0; i < rays.size(); i++) { const float x = rays[i].o[0] * side, y = rays[i].o[1]; float want = 10; bool edge = false; for (auto& o : open) { if (x > o.x0 && x < o.x1 && y > o.y0 && y < o.y1) want = o.kind ? 9.96f : 9.97f; edge |= std::min(std::fabs(x - o.x0), std::fabs(x - o.x1)) < .03f; } if (edge) continue; on += want < 10; wrong += std::fabs(h[i].o[0] - want) > 1e-3f; }
    CHECK(!wrong && on > 500 && w.tris() < open.size(), "%zu windows as rows, %zu triangles%s: %d of %zu rays differ, %d on glass", open.size(), w.tris(), side < 0 ? ", mirrored" : "", wrong, rays.size(), on);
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
    // A headlight 400 m away is a very small ball: rounding must not make it brighter (nor endless) than it is.
    s.lights[0] = {{0, 399, -2}, .07f, {5.224e7f, 5.224e7f, 5.224e7f}, -1, {0, -1, 0}}; s.lights.pop_back(); r.setScene(s, 1); r.resize(32, 32); for (r.frame = 0; r.frame < 128; r.frame++) r.trace(0, 0, 32, 32, 1);
    double far = 0; { auto px = g.read(r.film, 32 * 32 * 64); auto* q = reinterpret_cast<const float*>(px.data()); for (int k = 0; k < 1024; k++) far += q[k * 16 + 1] / q[k * 16 + 3] / 1024; } CHECK(std::fabs(far / both[0] - 1.6) < .06, "so does a small one 400 m away: %.3f (1.6 by hand)", far / both[0]);
  }
  { // The film must keep black black and be brighter for more light.
    std::vector<float> l(64 * 32 * 4); for (size_t i = 0; i < 64 * 32; i++) { float v = float(i % 64) / 63; for (int k = 0; k < 3; k++) l[i * 4 + size_t(k)] = v * v * 4; l[i * 4 + 3] = 1; }
    Film f(g); f.look.grain = f.look.bloom = f.look.vignette = f.look.halation = f.look.streak = f.look.ghosts = 0; f.develop(g.buffer("l", l.size() * 4, WGPUBufferUsage_Storage, l.data()), 64, 32); auto p = g.read(f.picture, 64 * 32 * 4); int down = 0; for (size_t x = 5; x < 60; x++) down += p[(16 * 64 + x) * 4 + 1] + 1 < p[(16 * 64 + x - 1) * 4 + 1];
    CHECK(down == 0 && p[16 * 64 * 4] < 12, "film: more light is never darker (%d steps back), black is %d", down, p[16 * 64 * 4]);
  }
  { Scene s = soup(4), t; s.lights.push_back({}); s.materialNames = {"a", "b"}; bool w = s.save("/tmp/gbg-test.gscn"), rd = t.load("/tmp/gbg-test.gscn"); remove("/tmp/gbg-test.gscn"); CHECK(w && rd && s.index == t.index && s.verts.size() == t.verts.size() && !memcmp(s.verts.data(), t.verts.data(), s.verts.size() * sizeof(Vertex)) && s.instances.size() == t.instances.size() && t.lights.size() == 1, "a scene survives being saved and read again"); }
  printf(bad ? "%d checks failed\n" : "all checks passed\n", bad); return bad != 0;
}
