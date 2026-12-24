// What the renderer draws: triangle meshes, instances of them, materials, lights and suggested cameras.
// A .gscn file is this, packed and compressed.
#pragma once
#include <cmath>
#include <cstdint>
#include <string>
#include <vector>

struct Vertex { float p[3]; uint32_t n; uint32_t uv; uint32_t color; };          // n: octahedral 2x16, uv: 2 halves, color: sRGB8 + alpha
struct Mesh { uint32_t firstIndex = 0, triCount = 0; };
struct Instance { float m[12]; uint32_t mesh = 0, tint = 0xffffffff, seed = 0, pad = 0; }; // rows of a 3x4 object-to-world matrix

// Keep in step with shaders/scene.wgsl.
enum MaterialKind : uint32_t { M_OPAQUE = 0, M_WINDOW = 1, M_WATER = 2, M_LEAF = 3, M_GLASS = 4, M_EMIT = 5, M_PAINT = 6, M_SHOP = 7, M_SMOKE = 8 };
enum MaterialFlags : uint32_t { F_WET = 1, F_UV = 2, F_CUTOUT = 4, F_GROUND = 8, F_MIRRORLIKE = 16, F_TURN = 32, F_ATLAS = 64, F_TANGENT = 128, F_ROAD = 256, F_DYE = 512 };
struct Material {
  float color[3] = {1, 1, 1}, rough = 0.8f;
  float emit[3] = {0, 0, 0}, metal = 0;
  int32_t layer = -1; float scale = 1;       // texture layer, metres per repeat
  float bump = 1, texMix = 0;                // 0: the photo varies the model's own colour, 1: it replaces it
  uint32_t kind = 0, flags = 0; float spec = 0.5f, extra = 0; // extra, M_EMIT: radius of the light in `lights` it belongs to; -1: seen, but its light comes from the list alone; -2: and it is one of `sparks`
};
struct Light { float p[3], r; float color[3]; float cosCut; float dir[3]; float shows = 0; }; // shows: how much brighter than its light it looks, 0: nothing to see there; sphere light, radiance; cosCut -1 = all round
/// Something that moves in a film: a car, or somebody walking. It goes straight ahead from where its instance stands at time 0, over the heights in y.
struct Actor {
  uint32_t instance, phases;                 // phases 0: rigid; else the mesh is one of `morph`, blended from this many moments of a step cycle
  uint32_t firstVert, vertCount, firstMorph; // its own corners in `verts`, and phases * vertCount of `morph`
  uint32_t firstLight, lightCount;           // lamps that move along
  float speed, start, metres;                // m/s; where in the cycle it starts (0..1; for something rigid: how far it is turned from its way, radians) and how far a cycle carries
  float x, z, turn, size, step, y[64];       // y: height of the ground every `step` metres along its way
  float back, ahead, bend;                   // bend not 0: walks for ever, `ahead` metres, a half circle of this radius (to the left if positive), back until `back` metres behind the start, and round again
  float round() const { return 2 * (back + ahead) + 6.2831853f * std::fabs(bend); }
  void at(float d, float* xzTurn) const;     // where it is after d metres
  float gone(float t) const;                 // how many metres after t seconds: cars take their time round the ends of a loop
};
/// A lamp too small for rays to find reliably: seen directly it is drawn as a point (sparks.cpp), in mirrors it is a small ball of material extra -2.
struct Spark { float p[3], r; float color[3], pad = 0; };
struct Moment { float p[3]; uint32_t n; };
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
  std::vector<Actor> actors; std::vector<Moment> morph; std::vector<Spark> sparks;
  std::vector<uint8_t> atlas[3];             // PNG and JPEG files: shop signs, the rooms behind shop windows, and photographs of such rooms
  std::vector<std::string> layers;           // texture sets, by name, in layer order
  bool save(const std::string& path) const;
  bool load(const std::string& path);
  /// Puts all actors where they are at a time (s): instances, corners of walking people, headlights. Needs the scene as it was loaded in `was`.
  void move(float t, const Scene& was, bool corners = true); // without `corners`, walking people are left to src/crowd.cpp
  bool parse(const uint8_t* data, size_t size);
};

uint32_t packNormal(float x, float y, float z);
void unpackNormal(uint32_t n, float* out);
uint32_t packUV(float u, float v);
uint32_t packUnitUV(float u, float v);      // 0..1 in 16 bits each, for F_ATLAS and M_SHOP
uint16_t toHalf(float f);
