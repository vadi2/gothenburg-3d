// gbg-render: renders stills and films without a window.
#include "film.h"
#include "image.h"
#ifdef HAVE_OIDN
#include <OpenImageDenoise/oidn.hpp>
#endif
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
  srand(3); for (int i = 0; i < 2000; i++) { float r = 0.3f + 0.7f * rand() / float(RAND_MAX); s.instances.push_back({{r, 0, 0, (rand() % 1200) / 10.f - 60, 0, r, 0, r, 0, 0, r, -(rand() % 2000) / 10.f}, uint32_t(1 + i % 3), 0xffffffff, uint32_t(i)}); }
  return s;
}

using Options = std::map<std::string, std::string>;
static void develop(Gpu& g, const std::vector<float>& light, uint32_t w, uint32_t h, Options& o) {
  auto num = [&](const char* k, float d) { return o.count(k) ? strtof(o[k].c_str(), nullptr) : d; };
  Film film(g); FilmLook& l = film.look; l.exposure = o.count("exposure") ? num("exposure", 1) : meter(light.data(), size_t(w) * h) * powf(2, num("ev", 0));
  l.bloom = num("bloom", l.bloom); l.streak = num("streak", l.streak); l.ghosts = num("ghosts", l.ghosts); l.halation = num("halation", l.halation); l.fringe = num("fringe", l.fringe); l.soft = num("soft", l.soft); l.grain = num("grain", l.grain); l.vignette = num("vignette", l.vignette); l.contrast = num("contrast", l.contrast); l.saturation = num("saturation", l.saturation); l.warmth = num("warmth", l.warmth); l.seed = num("seed", 1);
  WGPUBuffer b = g.buffer("light", light.size() * 4, WGPUBufferUsage_Storage, light.data()); film.develop(b, w, h);
  auto px = g.read(film.picture, uint64_t(w) * h * 4); std::vector<uint8_t> rgb(size_t(w) * h * 3); for (size_t i = 0; i < size_t(w) * h; i++) for (size_t c = 0; c < 3; c++) rgb[i * 3 + c] = px[i * 4 + c];
  writePng(o.count("out") ? o["out"] : "out.png", int(w), int(h), rgb.data()); printf("exposure %.3f -> %s\n", l.exposure, o["out"].c_str());
}

int main(int argc, char** argv) {
  Options o; for (int i = 1; i < argc; i++) if (!strncmp(argv[i], "--", 2)) { bool v = i + 1 < argc && strncmp(argv[i + 1], "--", 2); o[argv[i] + 2] = v ? argv[i + 1] : "1"; if (v) i++; }
  auto num = [&](const char* k, float d) { return o.count(k) ? strtof(o[k].c_str(), nullptr) : d; };
  Gpu g; bool ok = false; g.init(nullptr, [&](bool r) { ok = r; }); if (!ok) return 1;
  printf("graphics: %s\n", g.name.c_str());
  if (o.count("redo")) { // the lens and film again, on light kept with --keep
    FILE* q = fopen(o["redo"].c_str(), "rb"); uint32_t d[2]; if (!q || fread(d, 4, 2, q) != 2) { fprintf(stderr, "cannot read %s\n", o["redo"].c_str()); return 1; }
    std::vector<float> light(size_t(d[0]) * d[1] * 4); if (fread(light.data(), 4, light.size(), q) != light.size()) return 1; fclose(q); develop(g, light, d[0], d[1], o); return 0; }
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
  if (o.count("eye")) sscanf(o["eye"].c_str(), "%f,%f,%f", r.cam.eye, r.cam.eye + 1, r.cam.eye + 2);
  if (o.count("at")) sscanf(o["at"].c_str(), "%f,%f,%f", r.cam.at, r.cam.at + 1, r.cam.at + 2);
  r.cam.focal = num("focal", 40); r.cam.stop = num("stop", 2.8f); r.cam.focus = num("focus", 0); r.time = num("time", 3);
  Look& k = r.look; k.wet = num("wet", 0); k.night = num("night", 0); k.lightScale = num("lights", 1); k.fog = num("fog", 0.00025f); k.fogHeight = num("fogheight", 0.012f); k.envScale = num("envscale", 1);
  { // Turn the sky: the sun comes from compass bearing --sun (degrees, 0 = north), as high as in the photo.
    float az = atan2f(k.sunDir[0], -k.sunDir[2]); k.envTurn = o.count("sun") ? az - num("sun", 0) * float(M_PI) / 180 : 0;
    float c = cosf(k.envTurn), q = sinf(k.envTurn), x = k.sunDir[0], z = k.sunDir[2]; k.sunDir[0] = x * c + z * q; k.sunDir[2] = -x * q + z * c; for (float& v : k.sunRad) v *= k.envScale;
    printf("sun: %.1f deg high, bearing %.0f, irradiance %.2f\n", asinf(k.sunDir[1]) * 180 / M_PI, atan2f(k.sunDir[0], -k.sunDir[2]) * 180 / M_PI, k.sunRad[1] * 2 * M_PI * (1 - k.sunCos)); }
  uint32_t w = 640, h = 268; if (o.count("size")) sscanf(o["size"].c_str(), "%ux%u", &w, &h);
  r.resize(w, h); uint32_t spp = uint32_t(num("spp", 4));
  t = now(); r.trace(0, 0, 8, 8, 1); g.wait(); printf("shader %.1f s\n", now() - t); t = now();
  const uint32_t tile = 128;
  for (uint32_t k = 0; k < spp; k++) { r.frame = k; for (uint32_t y = 0; y < h; y += tile) for (uint32_t x = 0; x < w; x += tile) { r.trace(x, y, std::min(tile, w - x), std::min(tile, h - y), 1); g.wait(); } }
  auto raw = g.read(r.film, uint64_t(w) * h * 48); const float* f = (const float*)raw.data(); double el = now() - t, rays = 0;
  size_t n = size_t(w) * h; std::vector<float> col(n * 3), alb(n * 3), nrm(n * 3), light(n * 4, 1.f);
  for (size_t i = 0; i < n; i++) { rays += f[i * 12 + 11]; float q = 1 / std::max(1.f, f[i * 12 + 3]); for (int c = 0; c < 3; c++) { col[i * 3 + size_t(c)] = f[i * 12 + size_t(c)] * q; alb[i * 3 + size_t(c)] = f[i * 12 + 4 + size_t(c)] * q; nrm[i * 3 + size_t(c)] = f[i * 12 + 8 + size_t(c)] * q; } }
  printf("%.1f s, %.2f M rays, %.2f M rays/s\n", el, rays / 1e6, rays / 1e6 / el);
#ifdef HAVE_OIDN
  if (!o.count("raw")) { // Intel Open Image Denoise takes out the last noise, guided by colour and direction of the surfaces
    t = now(); oidn::DeviceRef dev = oidn::newDevice(oidn::DeviceType::CPU); dev.commit();
    auto buf = [&](std::vector<float>& v) { oidn::BufferRef b = dev.newBuffer(v.size() * 4); b.write(0, v.size() * 4, v.data()); return b; };
    oidn::BufferRef bc = buf(col), ba = buf(alb), bn = buf(nrm);
    auto pre = [&](const char* what, oidn::BufferRef& b) { oidn::FilterRef q = dev.newFilter("RT"); q.setImage(what, b, oidn::Format::Float3, w, h); q.setImage("output", b, oidn::Format::Float3, w, h); q.commit(); q.execute(); };
    pre("albedo", ba); pre("normal", bn);
    oidn::FilterRef q = dev.newFilter("RT"); q.setImage("color", bc, oidn::Format::Float3, w, h); q.setImage("albedo", ba, oidn::Format::Float3, w, h); q.setImage("normal", bn, oidn::Format::Float3, w, h); q.setImage("output", bc, oidn::Format::Float3, w, h); q.set("hdr", true); q.set("cleanAux", true); q.commit(); q.execute();
    const char* err; if (dev.getError(err) != oidn::Error::None) fprintf(stderr, "denoiser: %s\n", err); else bc.read(0, col.size() * 4, col.data()); printf("denoise %.1f s\n", now() - t);
  }
#endif
  for (size_t i = 0; i < n; i++) for (size_t c = 0; c < 3; c++) light[i * 4 + c] = col[i * 3 + c];
  if (o.count("keep")) { FILE* q = fopen(o["keep"].c_str(), "wb"); uint32_t d[2] = {w, h}; fwrite(d, 4, 2, q); fwrite(light.data(), 16, n, q); fclose(q); }
  develop(g, light, w, h, o); return 0;
}
