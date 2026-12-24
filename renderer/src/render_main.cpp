// gbg-render: renders stills and films without a window.
#include "flight.h"
#include "image.h"
#include "live.h"
#include "options.h"
#include "sparks.h"
#ifdef HAVE_OIDN
#include <OpenImageDenoise/oidn.hpp>
#endif
#include <algorithm>
#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <map>
#include <sstream>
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

static void develop(Gpu& g, const std::vector<float>& light, uint32_t w, uint32_t h, Options& o) {
  Film film(g); FilmLook& l = film.look; applyFilm(o, l); l.exposure = o.count("exposure") ? o.num("exposure", 1) : meter(light.data(), size_t(w) * h) * powf(2, o.num("ev", 0));
  WGPUBuffer b = g.buffer("light", light.size() * 4, WGPUBufferUsage_Storage, light.data()); film.develop(b, w, h);
  auto px = g.read(film.picture, uint64_t(w) * h * 4); std::vector<uint8_t> rgb(size_t(w) * h * 3); for (size_t i = 0; i < size_t(w) * h; i++) for (size_t c = 0; c < 3; c++) rgb[i * 3 + c] = px[i * 4 + c];
  writePng(o.count("out") ? o["out"] : "out.png", int(w), int(h), rgb.data()); printf("exposure %.3f -> %s\n", l.exposure, o["out"].c_str());
}

/// Intel Open Image Denoise takes out the last noise, guided by colour and direction of the surfaces.
static void denoise([[maybe_unused]] std::vector<float>& col, [[maybe_unused]] std::vector<float>& alb, [[maybe_unused]] std::vector<float>& nrm, [[maybe_unused]] uint32_t w, [[maybe_unused]] uint32_t h) {
#ifdef HAVE_OIDN
  static oidn::DeviceRef dev; static oidn::BufferRef b[3]; static oidn::FilterRef pre[2], q; static uint32_t was[2] = {};
  if (!dev) { dev = oidn::newDevice(oidn::DeviceType::CPU); dev.commit(); }
  if (was[0] != w || was[1] != h) { was[0] = w; was[1] = h; for (auto& x : b) x = dev.newBuffer(col.size() * 4);
    const char* names[] = {"albedo", "normal"}; for (int k = 0; k < 2; k++) { pre[k] = dev.newFilter("RT"); pre[k].setImage(names[k], b[k + 1], oidn::Format::Float3, w, h); pre[k].setImage("output", b[k + 1], oidn::Format::Float3, w, h); pre[k].commit(); }
    q = dev.newFilter("RT"); q.setImage("color", b[0], oidn::Format::Float3, w, h); q.setImage("albedo", b[1], oidn::Format::Float3, w, h); q.setImage("normal", b[2], oidn::Format::Float3, w, h); q.setImage("output", b[0], oidn::Format::Float3, w, h); q.set("hdr", true); q.set("cleanAux", true); q.commit(); }
  b[0].write(0, col.size() * 4, col.data()); b[1].write(0, alb.size() * 4, alb.data()); b[2].write(0, nrm.size() * 4, nrm.data()); pre[0].execute(); pre[1].execute(); q.execute();
  const char* err; if (dev.getError(err) != oidn::Error::None) fprintf(stderr, "denoiser: %s\n", err); else b[0].read(0, col.size() * 4, col.data());
#endif
}

/// A film: a camera path (see flight.h) over a scene whose actors move. Every ray has its own moment within the time the shutter is open,
/// so what moves blurs as on film. Each picture leans on the one before it where both show the same thing, which keeps the denoiser from flickering.
static bool shoot(Gpu& g, Renderer& r, Scene& s, Options& o, int cores) {
  Flight fl; if (!fl.load(o["flight"])) { fprintf(stderr, "cannot read %s\n", o["flight"].c_str()); return false; }
  const float fps = o.num("fps", 24), shutter = o.num("shutter", 0.5f), lean = o.num("lean", 0.6f); const uint32_t spp = uint32_t(o.num("spp", 8)), tile = uint32_t(o.num("tile", 128));
  int from = int(o.num("from", 0)), to = int(o.num("to", floorf(fl.length() * fps))); uint32_t w = 960, h = 402; if (o.count("size")) sscanf(o["size"].c_str(), "%ux%u", &w, &h); const size_t n = size_t(w) * h;
  const Scene was = s; Env e; Film film(g); std::string sky; WGPUBuffer light = g.buffer("light", n * 16, WGPUBufferUsage_Storage, nullptr); r.resize(w, h);
  std::vector<float> col(n * 3), alb(n * 3), nrm(n * 3), px(n * 4, 1.f), points(n * 3), old, dist(n), oldDist; Globals before{}; float exposure = o.num("exposure", fl.at(0).num("exposure", 0));
  auto at = [&](float t) { Options q = fl.at(std::max(0.f, t)); for (auto& [k, v] : o) if (k != "t") q[k] = v; return q; };
  // The picture before `from` is made as well, so that films made in pieces join without a jump.
  // The exposure comes from the very first picture of the shot, also for a piece from its middle: else the brightness would jump between pieces.
  std::vector<int> list; if (exposure <= 0 && from > 2) list.push_back(0); for (int f = std::max(0, from - 2); f <= to; f++) list.push_back(f);
  // The lights in the trees remember some five pictures; a piece from the middle of a shot has to know the ones before it.
  std::vector<float> shows; const float keep = expf(-1 / (o.num("remember", 5) * float(spp)));
  auto recall = [&](int first, int last) { for (int f = std::max(0, first); f < last; f++) for (uint32_t i = 0; i < 2; i++) { const float ti = float(f) / fps + (float(i) + .5f) / 2 * shutter / fps; Options qi = at(ti); applyCamera(qi, r.cam); r.time = 3 + ti; if (!s.actors.empty()) { s.move(ti, was); r.refresh(s, cores); } addSparks(r, s.sparks, nullptr, 0, &shows, powf(keep, float(spp) / 2)); } };
  for (int f : list) {
    const float t = float(f) / fps; double t0 = now(); Options q = at(t); const bool warm = f < from, gauge = warm && f == 0 && exposure <= 0 && from > 2;
    if (sky != q.str("env")) { sky = q.str("env"); e = Env{}; if (!loadEnv(sky, e, q.str("tint"))) return false; e.takeSun(r.look.sunCos); r.setEnv(e); }
    if (f == std::max(0, from - 2)) { shows.clear(); recall(f - 20, f); }
    r.salt = uint32_t(f) * spp; r.bounces = uint32_t(q.num("bounces", 4)); r.clampAt = q.num("clamp", 20); Globals mid{};
    for (uint32_t i = 0; i < spp; i++) { const float ti = t + (float(i) + .5f) / float(spp) * shutter / fps; Options qi = at(ti); applyCamera(qi, r.cam); applyLook(qi, e, r.look); r.time = 3 + ti; r.frame = i;
      if (!s.actors.empty()) { s.move(ti, was); r.refresh(s, cores); if (i == 0) r.relight(s); }
      if (i == spp / 2) mid = r.globals();
      if (!i) points.assign(n * 3, 0.f); addSparks(r, s.sparks, &points, 1 / float(spp), &shows, keep);
      for (uint32_t y = 0; y < h; y += tile) for (uint32_t x = 0; x < w; x += tile) { r.trace(x, y, std::min(tile, w - x), std::min(tile, h - y), 1); g.wait(); } }
    auto raw = g.read(r.film, uint64_t(n) * 64); const float* p = (const float*)raw.data(); const float k = 1 / float(spp);
    for (size_t i = 0; i < n; i++) { for (size_t c = 0; c < 3; c++) { col[i * 3 + c] = p[i * 16 + c] * k; alb[i * 3 + c] = p[i * 16 + 4 + c] * k; nrm[i * 3 + c] = p[i * 16 + 8 + c] * k; } dist[i] = p[i * 16 + 7]; }
    denoise(col, alb, nrm, w, h);
    if (!old.empty()) { std::vector<float> now_ = col; auto V = [](const float* a, const float* b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }; auto bend = [](float x, float y, float d, float* b) { float r2 = x * x + .18f * y * y; b[0] = x * (1 + d * r2); b[1] = y * (1 + d * .45f * r2); };
      for (uint32_t y = 0; y < h; y++) for (uint32_t x = 0; x < w; x++) { const size_t i = size_t(y) * w + x; float b[2], ray[3], v[3], len = 0; bend((float(x) + .5f) / float(w) * 2 - 1, 1 - (float(y) + .5f) / float(h) * 2, mid.lens[2], b);
        for (int c = 0; c < 3; c++) { ray[c] = mid.fwd[c] + mid.right[c] * b[0] * mid.tanX + mid.up[c] * b[1] * mid.tanY; len += ray[c] * ray[c]; } len = 1 / sqrtf(len); const float d = std::min(dist[i], 4000.f); for (int c = 0; c < 3; c++) v[c] = mid.eye[c] + ray[c] * len * d - before.eye[c];
        const float z = V(v, before.fwd); if (z <= .01f) continue; const float tx = V(v, before.right) / (z * before.tanX), ty = V(v, before.up) / (z * before.tanY); float sx = tx, sy = ty; for (int c = 0; c < 4; c++) { bend(sx, sy, before.lens[2], b); sx = std::fabs(b[0]) < 1e-6f ? tx : tx * sx / b[0]; sy = std::fabs(b[1]) < 1e-6f ? ty : ty * sy / b[1]; }
        const float fx = (sx * .5f + .5f) * float(w) - .5f, fy = (.5f - sy * .5f) * float(h) - .5f; if (fx < 0 || fy < 0 || fx >= float(w - 1) || fy >= float(h - 1)) continue; const size_t j = size_t(fy) * w + size_t(fx); const float u = fx - floorf(fx), vv = fy - floorf(fy);
        const float away = sqrtf(V(v, v)); if (std::fabs(std::min(oldDist[j], 4000.f) - away) > .08f * away + .2f) continue;
        auto curve = [](float t, float* k) { k[0] = t * (-.5f + t * (1 - .5f * t)); k[1] = 1 + t * t * (-2.5f + 1.5f * t); k[2] = t * (.5f + t * (2 - 1.5f * t)); k[3] = t * t * (-.5f + .5f * t); }; float wx[4], wy[4]; curve(u, wx); curve(vv, wy); // Catmull-Rom: anything softer blurs more with every picture
        for (size_t c = 0; c < 3; c++) { float lo = 1e30f, hi = 0; for (int yy = std::max(0, int(y) - 1); yy <= std::min(int(h) - 1, int(y) + 1); yy++) for (int xx = std::max(0, int(x) - 1); xx <= std::min(int(w) - 1, int(x) + 1); xx++) { float q1 = now_[(size_t(yy) * w + size_t(xx)) * 3 + c]; lo = std::min(lo, q1); hi = std::max(hi, q1); }
          float o1 = 0; for (int yy = 0; yy < 4; yy++) for (int xx = 0; xx < 4; xx++) o1 += old[(size_t(std::clamp(int(fy) + yy - 1, 0, int(h) - 1)) * w + size_t(std::clamp(int(fx) + xx - 1, 0, int(w) - 1))) * 3 + c] * wx[xx] * wy[yy]; col[i * 3 + c] = now_[i * 3 + c] * (1 - lean) + std::clamp(o1, lo * .92f, hi * 1.08f) * lean; } } }
    old = col; oldDist = dist; before = mid; if (warm && !gauge) continue;
    for (size_t i = 0; i < n; i++) for (size_t c = 0; c < 3; c++) px[i * 4 + c] = col[i * 3 + c] + points[i * 3 + c];
    applyFilm(q, film.look); if (exposure <= 0) { exposure = meter(px.data(), n) * powf(2, q.num("ev", 0)); printf("exposure %.3f, kept for the whole film\n", exposure); }
    if (gauge) { old.clear(); continue; } film.look.exposure = exposure; film.look.seed = float(f % 997);
    g.write(light, px.data(), n * 16); film.develop(light, w, h); auto out = g.read(film.picture, uint64_t(n) * 4); std::vector<uint8_t> rgb(n * 3); for (size_t i = 0; i < n; i++) for (size_t c = 0; c < 3; c++) rgb[i * 3 + c] = out[i * 4 + c];
    char name[32]; snprintf(name, sizeof name, "/%05d.png", f); writePng(o.str("out", ".") + name, int(w), int(h), rgb.data()); printf("picture %d of %d, %.1f s\n", f, to, now() - t0);
  }
  return true;
}

/// --keep <file>: the light before lens and film.
static bool keep(Options& o, const std::vector<float>& light, uint32_t w, uint32_t h) {
  if (!o.count("keep")) return true; FILE* q = fopen(o["keep"].c_str(), "wb"); if (!q) { fprintf(stderr, "cannot write %s\n", o["keep"].c_str()); return false; }
  uint32_t d[2] = {w, h}; fwrite(d, 4, 2, q); fwrite(light.data(), 16, size_t(w) * h, q); fclose(q); return true;
}

/// One still: light, denoiser, lens and film.
static bool still(Gpu& g, Renderer& r, Scene& s, Options& o, std::string& sky, Env& e) {
  if (sky != o.str("env") || sky.empty()) { sky = o.str("env"); e = Env{}; if (!sky.empty()) { if (!loadEnv(sky, e, o.str("tint"))) return false; e.takeSun(r.look.sunCos); } else { e.w = 1024; e.h = 512; e.rgb.assign(size_t(e.w) * e.h * 3, 1); e.sunRad[0] = 60000; e.sunRad[1] = 45000; e.sunRad[2] = 30000; e.sunDir[0] = .8f; e.sunDir[1] = .36f; e.sunDir[2] = -.48f; } r.setEnv(e); }
  applyCamera(o, r.cam); applyLook(o, e, r.look); r.time = o.num("time", 3); r.bounces = uint32_t(o.num("bounces", 5)); r.clampAt = o.num("clamp", 40);
  { const Look& k = r.look; printf("%s: sun %.1f deg high, bearing %.0f, irradiance %.2f\n", o.str("name", "still").c_str(), asinf(k.sunDir[1]) * 180 / M_PI, atan2f(k.sunDir[0], -k.sunDir[2]) * 180 / M_PI, k.sunRad[1] * 2 * M_PI * (1 - k.sunCos)); }
  uint32_t w = 640, h = 268; if (o.count("size")) sscanf(o["size"].c_str(), "%ux%u", &w, &h);
  r.resize(w, h); uint32_t spp = uint32_t(o.num("spp", 4)); double t = now(); const uint32_t tile = uint32_t(o.num("tile", 128)); // small, or a slow graphics card seems to hang
  if (!o.count("live")) for (uint32_t i = 0; i < spp; i++) { r.frame = i; for (uint32_t y = 0; y < h; y += tile) for (uint32_t x = 0; x < w; x += tile) { r.trace(x, y, std::min(tile, w - x), std::min(tile, h - y), 1); g.wait(); } }
  if (o.count("live")) { // what the live mode makes of --live frames of one ray per pixel while the camera moves 0.3 m sideways per frame
    Live live(r); { uint32_t a = 0, b = 0; if (sscanf(o.str("show", "").c_str(), "%ux%u", &a, &b) == 2) live.show(a, b); } live.setSparks(s.sparks, uint32_t(s.lights.size())); int n = int(o.num("live", 8)); float step = o.num("step", 0.3f); Globals u = r.globals(); for (int i = 0; i < n; i++) { for (int c = 0; c < 3; c++) { r.cam.eye[c] += u.right[c] * step * (i ? 1.f : 0.f); r.cam.at[c] += u.right[c] * step * (i ? 1.f : 0.f); } r.time += 0.04f; r.walk(s, r.time); live.beacons(beacons(r.globals(), s.lights, w)); live.frame(true); g.wait();
      if (n - i <= int(o.num("every", 0))) { auto raw = g.read(live.light, uint64_t(live.width()) * live.height() * 16); std::vector<float> l(raw.size() / 4); memcpy(l.data(), raw.data(), raw.size()); Options q = o; char name[24]; snprintf(name, sizeof name, "-%03d.png", i); q["out"] = o.str("out", "out.png") + name; develop(g, l, live.width(), live.height(), q); } }
    w = live.width(); h = live.height(); auto raw = g.read(live.light, uint64_t(w) * h * 16); std::vector<float> light(size_t(w) * h * 4); memcpy(light.data(), raw.data(), raw.size()); if (!keep(o, light, w, h)) return false; printf("%d live frames in %.1f s\n", n, now() - t); develop(g, light, w, h, o); return true; }
  auto raw = g.read(r.film, uint64_t(w) * h * 64); const float* f = (const float*)raw.data(); double el = now() - t, rays = 0;
  size_t n = size_t(w) * h; std::vector<float> col(n * 3), alb(n * 3), nrm(n * 3), light(n * 4, 1.f);
  for (size_t i = 0; i < n; i++) { rays += f[i * 16 + 11]; float q = 1 / std::max(1.f, f[i * 16 + 3]); for (int c = 0; c < 3; c++) { col[i * 3 + size_t(c)] = f[i * 16 + size_t(c)] * q; alb[i * 3 + size_t(c)] = f[i * 16 + 4 + size_t(c)] * q; nrm[i * 3 + size_t(c)] = f[i * 16 + 8 + size_t(c)] * q; } }
  printf("%.1f s, %.2f M rays, %.2f M rays/s\n", el, rays / 1e6, rays / 1e6 / el);
  if (!o.count("raw")) { t = now(); denoise(col, alb, nrm, w, h); printf("denoise %.1f s\n", now() - t); }
  addSparks(r, s.sparks, &col, 1);
  for (size_t i = 0; i < n; i++) for (size_t c = 0; c < 3; c++) light[i * 4 + c] = col[i * 3 + c];
  if (!keep(o, light, w, h)) return false;
  develop(g, light, w, h, o); return true;
}

int main(int argc, char** argv) {
  Options o = commandLine(argc, argv);
  setvbuf(stdout, nullptr, _IOLBF, 0);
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
  r.setTextures(sets); { Drawing a, b; decodeAtlas(s.atlas[0], a); decodeAtlas(s.atlas[1], b); addRooms(s.atlas[2], b); r.setAtlas(a, b); }
  if (o.count("flight")) return shoot(g, r, s, o, cores) ? 0 : 1;
  std::string sky; Env e;
  for (Options& shot : readShots(o)) if (!still(g, r, s, shot, sky, e)) return 1;
}
