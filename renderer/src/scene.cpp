#include "scene.h"
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <zlib.h>

uint32_t packNormal(float x, float y, float z) {
  float s = fabsf(x) + fabsf(y) + fabsf(z); if (s < 1e-20f) { y = 1; s = 1; }
  float u = x / s, v = z / s;
  if (y < 0) { float a = (1 - fabsf(v)) * (u < 0 ? -1.f : 1.f), b = (1 - fabsf(u)) * (v < 0 ? -1.f : 1.f); u = a; v = b; }
  auto q = [](float f) { return (uint32_t)(int32_t)lroundf(fminf(fmaxf(f, -1), 1) * 32767) & 0xffff; };
  return q(u) | q(v) << 16;
}
void unpackNormal(uint32_t n, float* o) {
  float u = (int16_t)(n & 0xffff) / 32767.f, v = (int16_t)(n >> 16) / 32767.f, y = 1 - fabsf(u) - fabsf(v);
  if (y < 0) { float a = (1 - fabsf(v)) * (u < 0 ? -1.f : 1.f), b = (1 - fabsf(u)) * (v < 0 ? -1.f : 1.f); u = a; v = b; }
  float l = sqrtf(u * u + y * y + v * v); o[0] = u / l; o[1] = y / l; o[2] = v / l;
}
uint16_t toHalf(float f) {
  uint32_t x; memcpy(&x, &f, 4);
  uint32_t s = x >> 16 & 0x8000; int e = int(x >> 23 & 255) - 112; uint32_t m = x & 0x7fffff;
  if (e <= 0) return s; if (e >= 31) return s | 0x7bff;
  return uint16_t(s | (uint32_t(e) << 10) + (m + 0x1000 >> 13));
}
uint32_t packUnitUV(float u, float v) { auto q = [](float f) { return uint32_t(fminf(fmaxf(f, 0), 1) * 65535 + .5f); }; return q(u) | q(v) << 16; }
uint32_t packUV(float u, float v) { return toHalf(u) | uint32_t(toHalf(v)) << 16; }

// ---- file: "GSC1", then chunks [id, raw bytes, packed bytes, data...]
static void put(FILE* f, uint32_t id, const void* data, size_t size) {
  uLongf n = compressBound(size); std::vector<uint8_t> z(n);
  compress2(z.data(), &n, (const Bytef*)data, size, 7);
  uint32_t h[3] = {id, (uint32_t)size, (uint32_t)n};
  fwrite(h, 4, 3, f); fwrite(z.data(), 1, n, f);
}
template <class T> static void putv(FILE* f, uint32_t id, const std::vector<T>& v) { put(f, id, v.data(), v.size() * sizeof(T)); }
static std::string join(const std::vector<std::string>& v) { std::string s; for (auto& x : v) s += x + "\n"; return s; }
static std::vector<std::string> split(const std::string& s) { std::vector<std::string> v; size_t a = 0, b; while ((b = s.find('\n', a)) != std::string::npos) { v.push_back(s.substr(a, b - a)); a = b + 1; } return v; }

// Bytes of one kind next to each other compress much better: byte 0 of every element, then byte 1, ...
static std::vector<uint8_t> planes(const uint8_t* d, size_t size, size_t stride, bool back) {
  std::vector<uint8_t> o(size); size_t n = size / stride;
  for (size_t s = 0; s < stride; s++) for (size_t i = 0; i < n; i++) if (back) o[i * stride + s] = d[s * n + i]; else o[s * n + i] = d[i * stride + s];
  return o;
}

bool Scene::save(const std::string& path) const {
  FILE* f = fopen(path.c_str(), "wb"); if (!f) return false;
  fwrite("GSC1", 1, 4, f);
  auto v = planes((const uint8_t*)verts.data(), verts.size() * sizeof(Vertex), sizeof(Vertex), false); putv(f, 1, v);
  std::vector<uint32_t> d(index.size()); uint32_t last = 0;
  for (size_t i = 0; i < index.size(); i++) { int32_t x = int32_t(index[i] - last); d[i] = uint32_t(x << 1) ^ uint32_t(x >> 31); last = index[i]; }
  auto ix = planes((const uint8_t*)d.data(), d.size() * 4, 4, false); putv(f, 2, ix);
  putv(f, 3, triMat); putv(f, 4, meshes);
  auto in = planes((const uint8_t*)instances.data(), instances.size() * sizeof(Instance), sizeof(Instance), false); putv(f, 5, in);
  putv(f, 6, materials); putv(f, 7, lights);
  std::string s = join(materialNames); put(f, 8, s.data(), s.size());
  s = join(layers); put(f, 9, s.data(), s.size());
  s.clear(); char b[512];
  for (auto& t : shots) { snprintf(b, sizeof b, "%s %g %g %g %g %g %g %g %g %g %g\n", t.name.c_str(), t.eye[0], t.eye[1], t.eye[2], t.at[0], t.at[1], t.at[2], t.focal, t.focus, t.stop, t.roll); s += b; }
  put(f, 10, s.data(), s.size());
  for (uint32_t k = 0; k < 2; k++) if (!atlas[k].empty()) putv(f, 11 + k, atlas[k]);
  if (!sparks.empty()) putv(f, 15, sparks);
  if (!actors.empty()) { putv(f, 13, actors); auto m = planes((const uint8_t*)morph.data(), morph.size() * sizeof(Moment), sizeof(Moment), false); putv(f, 14, m); }
  fclose(f); return true;
}

bool Scene::parse(const uint8_t* d, size_t size) {
  if (size < 4 || memcmp(d, "GSC1", 4)) return false;
  for (size_t at = 4; at + 12 <= size;) {
    uint32_t h[3]; memcpy(h, d + at, 12); at += 12;
    if (at + h[2] > size) return false;
    std::vector<uint8_t> raw(h[1] + 1); uLongf n = h[1];
    if (h[1] && uncompress(raw.data(), &n, d + at, h[2]) != Z_OK) return false;
    at += h[2]; raw.resize(h[1]);
    auto take = [&](auto& v) { using T = typename std::decay_t<decltype(v)>::value_type; v.resize(raw.size() / sizeof(T)); memcpy((void*)v.data(), raw.data(), v.size() * sizeof(T)); };
    std::string s(raw.begin(), raw.end());
    switch (h[0]) {
      case 1: raw = planes(raw.data(), raw.size(), sizeof(Vertex), true); take(verts); break;
      case 2: { raw = planes(raw.data(), raw.size(), 4, true); take(index); uint32_t last = 0; for (auto& i : index) { i = last + ((i >> 1) ^ (0u - (i & 1))); last = i; } break; }
      case 3: take(triMat); break; case 4: take(meshes); break;
      case 5: raw = planes(raw.data(), raw.size(), sizeof(Instance), true); take(instances); break;
      case 6: take(materials); break; case 7: take(lights); break;
      case 8: materialNames = split(s); break; case 9: layers = split(s); break;
      case 15: take(sparks); break;
      case 13: take(actors); break; case 14: raw = planes(raw.data(), raw.size(), sizeof(Moment), true); take(morph); break;
      case 11: take(atlas[0]); break; case 12: take(atlas[1]); break;
      case 10: for (auto& l : split(s)) { Shot t; char nm[64]; if (sscanf(l.c_str(), "%63s %f %f %f %f %f %f %f %f %f %f", nm, t.eye, t.eye + 1, t.eye + 2, t.at, t.at + 1, t.at + 2, &t.focal, &t.focus, &t.stop, &t.roll) >= 7) { t.name = nm; shots.push_back(t); } }
    }
  }
  return !verts.empty();
}

bool Scene::load(const std::string& path) {
  FILE* f = fopen(path.c_str(), "rb"); if (!f) return false;
  fseek(f, 0, SEEK_END); std::vector<uint8_t> d(ftell(f)); rewind(f);
  size_t n = fread(d.data(), 1, d.size(), f); fclose(f);
  return n == d.size() && parse(d.data(), n);
}

static void place(const Actor& a, float d, float* m) { // rows of a 3x4 matrix; rigid things lean with the ground
  float dx = sinf(a.turn), dz = cosf(a.turn); auto y = [&](float s) { float q = std::clamp(s / a.step + 2, 0.f, 62.99f); int i = int(q); return a.y[i] + (a.y[i + 1] - a.y[i]) * (q - float(i)); };
  float slope = a.phases ? 0 : (y(d + 1.4f) - y(d - 1.4f)) / 2.8f, h = a.phases ? y(d) : (y(d + 1.4f) + y(d - 1.4f)) / 2, k = 1 / sqrtf(1 + slope * slope), g = a.size;
  float r[12] = {dz * g, -dx * slope * k * g, dx * k * g, a.x + dx * d, 0, k * g, slope * k * g, h, -dx * g, -dz * slope * k * g, dz * k * g, a.z + dz * d}; memcpy(m, r, sizeof r);
}

void Scene::move(float t, const Scene& was) {
  for (const Actor& a : actors) {
    float m0[12], *m = instances[a.instance].m; place(a, 0, m0); place(a, a.speed * t, m);
    for (uint32_t i = a.firstLight; i < a.firstLight + a.lightCount; i++) { // rotation by m * m0^-1, both without scale
      const Light& w = was.lights[i]; Light& l = lights[i]; float p[3], q[3], e[3], f[3]; for (int k = 0; k < 3; k++) { p[k] = w.p[k] - m0[k * 4 + 3]; }
      for (int k = 0; k < 3; k++) { q[k] = m0[k] * p[0] + m0[4 + k] * p[1] + m0[8 + k] * p[2]; e[k] = m0[k] * w.dir[0] + m0[4 + k] * w.dir[1] + m0[8 + k] * w.dir[2]; }
      for (int k = 0; k < 3; k++) { l.p[k] = m[k * 4] * q[0] + m[k * 4 + 1] * q[1] + m[k * 4 + 2] * q[2] + m[k * 4 + 3]; f[k] = m[k * 4] * e[0] + m[k * 4 + 1] * e[1] + m[k * 4 + 2] * e[2]; l.dir[k] = f[k]; } }
    if (!a.phases) continue;
    float c = a.start + a.speed * t / a.metres; c = (c - floorf(c)) * float(a.phases); uint32_t i = std::min(uint32_t(c), a.phases - 1), j = (i + 1) % a.phases; float u = c - float(i);
    const Moment *A = &morph[a.firstMorph + size_t(i) * a.vertCount], *B = &morph[a.firstMorph + size_t(j) * a.vertCount];
    for (uint32_t v = 0; v < a.vertCount; v++) { Vertex& o = verts[a.firstVert + v]; float n[3], p[3]; unpackNormal(A[v].n, n); unpackNormal(B[v].n, p); for (int k = 0; k < 3; k++) { o.p[k] = A[v].p[k] + (B[v].p[k] - A[v].p[k]) * u; n[k] += (p[k] - n[k]) * u; }
      float q = 1 / std::max(1e-6f, sqrtf(n[0] * n[0] + n[1] * n[1] + n[2] * n[2])); o.n = packNormal(n[0] * q, n[1] * q, n[2] * q); }
  }
}
