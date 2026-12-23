// Thin helpers over webgpu.h, the same for wgpu-native (Linux) and Emscripten's emdawnwebgpu (browser).
#pragma once
#include <webgpu/webgpu.h>
#include <cstdint>
#include <functional>
#include <map>
#include <string>
#include <vector>

struct Gpu {
  WGPUInstance instance = nullptr;
  WGPUAdapter adapter = nullptr;
  WGPUDevice device = nullptr;
  WGPUQueue queue = nullptr;
  WGPULimits limits{};
  std::string name;          // graphics card, as the driver calls it
  bool timestamps = false, lost = false;
  std::string lastError;

  // Calls ready(ok) when the device is there: before returning on Linux, later in the browser.
  void init(WGPUSurface (*makeSurface)(WGPUInstance), std::function<void(bool)> ready);
  WGPUSurface surface = nullptr;
  std::function<void(bool)> onReady;

  WGPUBuffer buffer(const char* label, uint64_t size, WGPUBufferUsage usage, const void* data = nullptr);
  void write(WGPUBuffer b, const void* data, size_t size, uint64_t offset = 0);
  WGPUTexture texture(const char* label, uint32_t w, uint32_t h, WGPUTextureFormat f, WGPUTextureUsage usage, uint32_t layers = 1, uint32_t mips = 1);
  void upload(WGPUTexture t, uint32_t layer, uint32_t mip, uint32_t w, uint32_t h, uint32_t bytesPerPixel, const void* data);
  WGPUShaderModule shader(const char* label, const std::string& wgsl);
  WGPUComputePipeline compute(const char* label, WGPUShaderModule m, const char* entry);
  // Native only: waits for the GPU and copies a buffer back.
  std::vector<uint8_t> read(WGPUBuffer b, uint64_t size);
  void wait();
};

inline WGPUStringView sv(const char* s) { return WGPUStringView{s, WGPU_STRLEN}; }
inline WGPUStringView sv(const std::string& s) { return WGPUStringView{s.data(), s.size()}; }

struct Bind {
  WGPUBuffer buffer = nullptr; uint64_t size = 0;
  WGPUTextureView view = nullptr; WGPUSampler sampler = nullptr;
  Bind(WGPUBuffer b) : buffer(b), size(wgpuBufferGetSize(b)) {}
  Bind(WGPUTextureView v) : view(v) {}
  Bind(WGPUSampler s) : sampler(s) {}
};
WGPUBindGroup bindGroup(Gpu& g, WGPUBindGroupLayout layout, const std::vector<std::pair<uint32_t, Bind>>& entries);

// Shader sources, embedded by CMake. "#include name" lines are resolved here.
std::string shaderSource(const std::string& name);
