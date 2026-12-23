#include "image.h"
#include <cstdio>
#include <cstring>
#include <filesystem>
#define STB_IMAGE_IMPLEMENTATION
#define STB_IMAGE_WRITE_IMPLEMENTATION
#include <stb/stb_image.h>
#include <stb/stb_image_write.h>
bool loadEnv(const std::string& path, Env& o, const std::string& tint) {
  int c; float* d = stbi_loadf(path.c_str(), &o.w, &o.h, &c, 3); if (!d) return false;
  o.rgb.assign(d, d + size_t(o.w) * o.h * 3); stbi_image_free(d);
  if (float t[3]; sscanf(tint.c_str(), "%f,%f,%f", t, t + 1, t + 2) == 3) for (size_t i = 0; i < o.rgb.size(); i++) o.rgb[i] *= t[i % 3];
  return true;
}
static bool rgba(const std::string& path, int& size, std::vector<uint8_t>& px) {
  int w, h, c; uint8_t* d = stbi_load(path.c_str(), &w, &h, &c, 4); if (!d) return false;
  px.assign(d, d + size_t(w) * h * 4); size = w; stbi_image_free(d); return w == h;
}
// Colour and detail are two JPEGs each, because JPEG has no fourth channel: <name>_c.jpg + _h.jpg, <name>_n.jpg + _r.jpg.
bool loadTextureSets(const std::string& dir, const std::vector<std::string>& names, std::vector<TextureSet>& out) {
  for (auto& n : names) {
    TextureSet t; t.name = n; int s2; std::vector<uint8_t> a, b;
    if (!rgba(dir + "/" + n + "_c.jpg", t.size, t.color) || !rgba(dir + "/" + n + "_h.jpg", s2, a) || !rgba(dir + "/" + n + "_n.jpg", s2, t.detail)) { fprintf(stderr, "no texture set %s in %s\n", n.c_str(), dir.c_str()); return false; }
    // _h: red = height or opacity, green = roughness, blue = occlusion
    for (size_t i = 0; i < a.size(); i += 4) { t.color[i + 3] = a[i]; t.detail[i + 2] = a[i + 1]; t.detail[i + 3] = a[i + 2]; }
    out.push_back(std::move(t));
  }
  return true;
}
bool decodeAtlas(const std::vector<uint8_t>& png, Drawing& o) {
  if (png.empty()) return false; int c; uint8_t* d = stbi_load_from_memory(png.data(), int(png.size()), &o.w, &o.h, &c, 4); if (!d) return false;
  o.px.assign(d, d + size_t(o.w) * o.h * 4); stbi_image_free(d);
  for (size_t i = 0; i < o.px.size(); i += 4) if (o.px[i + 3] < 255) for (size_t k = 0; k < 3; k++) o.px[i + k] = uint8_t(o.px[i + k] * o.px[i + 3] / 255); // premultiplied: no halo round what stands in a window
  return true;
}
void addRooms(const std::vector<uint8_t>& jpeg, Drawing& o) {
  Drawing p; if (o.px.empty() || !decodeAtlas(jpeg, p)) return;
  const int H = p.h * o.w / p.w; const size_t was = o.px.size(); o.px.resize(was + size_t(o.w) * H * 4);
  for (int y = 0; y < H; y++) for (int x = 0; x < o.w; x++) memcpy(&o.px[was + (size_t(y) * o.w + x) * 4], &p.px[(size_t(y * p.h / H) * p.w + x * p.w / o.w) * 4], 4);
  o.h += H;
}
bool writePng(const std::string& path, int w, int h, const uint8_t* rgb) {
  std::error_code e; if (auto dir = std::filesystem::path(path).parent_path(); !dir.empty()) std::filesystem::create_directories(dir, e);
  if (stbi_write_png(path.c_str(), w, h, 3, rgb, w * 3)) return true;
  fprintf(stderr, "could not write %s\n", path.c_str()); return false;
}
