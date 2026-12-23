// What the renderer draws: triangle meshes, instances of them, materials, lights and suggested cameras.
// A .gscn file is this, packed and compressed.
#pragma once
#include <cstdint>
#include <string>
#include <vector>

struct Vertex { float p[3]; uint32_t n; uint32_t uv; uint32_t color; };          // n: octahedral 2x16, uv: 2 halves, color: sRGB8 + alpha
struct Mesh { uint32_t firstIndex = 0, triCount = 0; };
struct Instance { float m[12]; uint32_t mesh = 0, tint = 0xffffffff, seed = 0, pad = 0; }; // rows of a 3x4 object-to-world matrix

// Keep in step with shaders/scene.wgsl.
enum MaterialKind : uint32_t { M_OPAQUE = 0, M_WINDOW = 1, M_WATER = 2, M_LEAF = 3, M_GLASS = 4, M_EMIT = 5, M_PAINT = 6 };
enum MaterialFlags : uint32_t { F_WET = 1, F_UV = 2, F_CUTOUT = 4, F_GROUND = 8, F_MIRRORLIKE = 16, F_TURN = 32 };
struct Material {
  float color[3] = {1, 1, 1}, rough = 0.8f;
  float emit[3] = {0, 0, 0}, metal = 0;
  int32_t layer = -1; float scale = 1;       // texture layer, metres per repeat
  float bump = 1, texMix = 0;                // 0: the photo varies the model's own colour, 1: it replaces it
  uint32_t kind = 0, flags = 0; float spec = 0.5f, extra = 0;
};
struct Light { float p[3], r; float color[3]; float cosCut; float dir[3]; float pad = 0; }; // sphere light, radiance; cosCut -1 = all round
struct Shot { std::string name; float eye[3], at[3]; float focal = 40, focus = 0, stop = 2.8f, roll = 0; };

struct Scene {
  std::vector<Vertex> verts;
  std::vector<uint32_t> index;
  std::vector<uint16_t> triMat;
  std::vector<Mesh> meshes;
  std::vector<Instance> instances;
  std::vector<Material> materials;
  std::vector<std::string> materialNames;
  std::vector<Light> lights;
  std::vector<Shot> shots;
  std::vector<std::string> layers;           // texture sets, by name, in layer order
  bool save(const std::string& path) const;
  bool load(const std::string& path);
  bool parse(const uint8_t* data, size_t size);
};

uint32_t packNormal(float x, float y, float z);
void unpackNormal(uint32_t n, float* out);
uint32_t packUV(float u, float v);
uint16_t toHalf(float f);
