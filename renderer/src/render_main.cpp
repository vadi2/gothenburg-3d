// gbg-render: renders stills and films without a window.
#include "image.h"
#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <map>
#include <thread>
static double now() { return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count(); }

static Scene testScene() {
  Scene s; s.materials.resize(4); s.materials[1].color[1] = s.materials[1].color[2] = 0.2f; s.materials[1].rough = 0.3f;
  s.materials[2].metal = 1; s.materials[2].rough = 0.15f; s.materials[3].kind = M_WATER; s.materials[3].extra = 1; s.materials[3].color[0] = .03f; s.materials[3].color[1] = .05f; s.materials[3].color[2] = .05f;
  auto quad = [&](float x0, float z0, float x1, float z1, float y, uint16_t m) { uint32_t b = uint32_t(s.verts.size()); float c[4][2] = {{x0, z0}, {x1, z0}, {x1, z1}, {x0, z1}}; for (auto& q : c) s.verts.push_back({{q[0], y, q[1]}, packNormal(0, 1, 0), packUV(q[0], q[1]), 0xffb0b0b0}); for (uint32_t i : {0, 1, 2, 0, 2, 3}) s.index.push_back(b + i); s.triMat.push_back(m); s.triMat.push_back(m); };
  quad(-60, -200, 60, 60, 0, 0); s.meshes.push_back({0, 2});
  for (int k = 0; k < 3; k++) {
    uint32_t first = uint32_t(s.index.size()), b = uint32_t(s.verts.size()); const int U = 96, V = 48;
    for (int j = 0; j <= V; j++) for (int i = 0; i <= U; i++) { float p = i * 2 * M_PI / U, t = j * M_PI / V; float n[3] = {sinf(t) * cosf(p), cosf(t), sinf(t) * sinf(p)}; s.verts.push_back({{n[0], n[1], n[2]}, packNormal(n[0], n[1], n[2]), 0, 0xffe0e0e0}); }
    for (int j = 0; j < V; j++) for (int i = 0; i < U; i++) { uint32_t a = b + j * (U + 1) + i; for (uint32_t q : {a, a + 1, a + U + 1, a + 1, a + U + 2, a + U + 1}) s.index.push_back(q); s.triMat.push_back(k); s.triMat.push_back(k); }
    s.meshes.push_back({first, uint32_t(U * V * 2)});
  }
  s.instances.push_back({{1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0}, 0});
  srand(3); for (int i = 0; i < 2000; i++) { float r = 0.3f + 0.7f * rand() / RAND_MAX; s.instances.push_back({{r, 0, 0, (rand() % 1200) / 10.f - 60, 0, r, 0, r, 0, 0, r, -(rand() % 2000) / 10.f}, uint32_t(1 + i % 3), 0xffffffff, uint32_t(i)}); }
  return s;
}

int main(int argc, char** argv) {
  std::map<std::string, std::string> o; for (int i = 1; i < argc; i++) if (!strncmp(argv[i], "--", 2)) { bool v = i + 1 < argc && strncmp(argv[i + 1], "--", 2); o[argv[i] + 2] = v ? argv[i + 1] : "1"; if (v) i++; }
  auto num = [&](const char* k, float d) { return o.count(k) ? strtof(o[k].c_str(), nullptr) : d; };
  Gpu g; bool ok = false; g.init(nullptr, [&](bool r) { ok = r; }); if (!ok) return 1;
  printf("graphics: %s\n", g.name.c_str());
  Scene s; double t = now();
  if (o.count("scene")) { if (!s.load(o["scene"])) { fprintf(stderr, "cannot read %s\n", o["scene"].c_str()); return 1; } } else s = testScene();
  double tLoad = now() - t; t = now();
  Renderer r(g); int cores = std::max(1u, std::thread::hardware_concurrency());
  r.setScene(s, cores);
  printf("load %.2f s, build %.2f s: %zu triangles, %zu nodes, %zu instances\n", tLoad, now() - t, r.bvh.tris.size(), r.bvh.nodes.size(), r.bvh.instances.size());
  std::vector<TextureSet> sets; if (!s.layers.empty() && !loadTextureSets(o.count("textures") ? o["textures"] : "assets/textures", s.layers, sets)) return 1;
  r.setTextures(sets);
  Env e; if (o.count("env")) { if (!loadEnv(o["env"], e)) return 1; e.takeSun(r.look.sunCos); }
  else { e.w = 1024; e.h = 512; e.rgb.assign(size_t(e.w) * e.h * 3, 1); e.sunRad[0] = 60000; e.sunRad[1] = 45000; e.sunRad[2] = 30000; }
  r.setEnv(e);
  memcpy(r.look.sunDir, e.sunDir, 12); if (!o.count("env")) { r.look.sunDir[0] = 0.8f; r.look.sunDir[1] = 0.36f; r.look.sunDir[2] = -0.48f; }
  r.cam.at[2] = -20; r.cam.at[1] = 1;
  uint32_t w = 640, h = 268; if (o.count("size")) sscanf(o["size"].c_str(), "%ux%u", &w, &h);
  r.resize(w, h); uint32_t spp = uint32_t(num("spp", 4));
  t = now(); r.trace(0, 0, 8, 8, 1); g.wait(); printf("shader %.1f s\n", now() - t); t = now();
  const uint32_t tile = 128;
  for (uint32_t k = 0; k < spp; k++) { r.frame = k; for (uint32_t y = 0; y < h; y += tile) for (uint32_t x = 0; x < w; x += tile) { r.trace(x, y, std::min(tile, w - x), std::min(tile, h - y), 1); g.wait(); } }
  auto raw = g.read(r.film, uint64_t(w) * h * 48); const float* f = (const float*)raw.data(); double el = now() - t, rays = 0;
  std::vector<uint8_t> px(size_t(w) * h * 3); float ex = num("exposure", 0.3f);
  for (size_t i = 0; i < size_t(w) * h; i++) { rays += f[i * 12 + 11]; for (int k = 0; k < 3; k++) { float c = f[i * 12 + k] / f[i * 12 + 3] * ex; c = c * (2.51f * c + 0.03f) / (c * (2.43f * c + 0.59f) + 0.14f); px[i * 3 + k] = uint8_t(255 * powf(std::min(1.f, std::max(0.f, c)), 1 / 2.2f)); } }
  printf("%.1f s, %.2f M rays, %.2f M rays/s\n", el, rays / 1e6, rays / 1e6 / el);
  writePng(o.count("out") ? o["out"] : "out.png", w, h, px.data());
}
