#include "gpu.h"
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <sstream>
#ifndef __EMSCRIPTEN__
#include <webgpu/wgpu.h>
#endif

static std::string str(WGPUStringView v) {
  if (!v.data) return "";
  return v.length == WGPU_STRLEN ? std::string(v.data) : std::string(v.data, v.length);
}

static void requestDevice(Gpu* g) {
  WGPUAdapterInfo info = WGPU_ADAPTER_INFO_INIT;
  wgpuAdapterGetInfo(g->adapter, &info);
  g->name = str(info.device);
  if (g->name.empty()) g->name = str(info.vendor) + " " + str(info.architecture);
  g->limits = WGPU_LIMITS_INIT;
  wgpuAdapterGetLimits(g->adapter, &g->limits);
  std::vector<WGPUFeatureName> features;
  if (wgpuAdapterHasFeature(g->adapter, WGPUFeatureName_TimestampQuery)) { features.push_back(WGPUFeatureName_TimestampQuery); g->timestamps = true; }
  // Filterable 32-bit floats are optional; the renderer sticks to 16-bit ones.
  WGPULimits need = WGPU_LIMITS_INIT;
  need.maxBufferSize = g->limits.maxBufferSize;
  need.maxStorageBufferBindingSize = g->limits.maxStorageBufferBindingSize;
  need.maxStorageBuffersPerShaderStage = g->limits.maxStorageBuffersPerShaderStage < 10 ? g->limits.maxStorageBuffersPerShaderStage : 10;
  need.maxTextureDimension2D = g->limits.maxTextureDimension2D;
  need.maxStorageTexturesPerShaderStage = g->limits.maxStorageTexturesPerShaderStage < 8 ? g->limits.maxStorageTexturesPerShaderStage : 8;
  WGPUDeviceDescriptor d = WGPU_DEVICE_DESCRIPTOR_INIT;
  d.requiredFeatures = features.data(); d.requiredFeatureCount = features.size();
  d.requiredLimits = &need;
  d.uncapturedErrorCallbackInfo.callback = [](WGPUDevice const*, WGPUErrorType, WGPUStringView m, void* u, void*) {
    auto* gg = (Gpu*)u; gg->lastError = str(m); fprintf(stderr, "[gpu] %s\n", gg->lastError.c_str());
  };
  d.uncapturedErrorCallbackInfo.userdata1 = g;
  d.deviceLostCallbackInfo.mode = WGPUCallbackMode_AllowSpontaneous; d.deviceLostCallbackInfo.userdata1 = g;
  d.deviceLostCallbackInfo.callback = [](WGPUDevice const*, WGPUDeviceLostReason why, WGPUStringView m, void* u, void*) {
    if (why == WGPUDeviceLostReason_Destroyed) return; auto* gg = (Gpu*)u; gg->lost = true; gg->lastError = str(m); fprintf(stderr, "[gpu] the graphics card gave up: %s\n", gg->lastError.c_str());
  };
  WGPURequestDeviceCallbackInfo cb = WGPU_REQUEST_DEVICE_CALLBACK_INFO_INIT;
  cb.mode = WGPUCallbackMode_AllowSpontaneous;
  cb.userdata1 = g;
  cb.callback = [](WGPURequestDeviceStatus s, WGPUDevice dev, WGPUStringView m, void* u, void*) {
    auto* gg = (Gpu*)u;
    if (s != WGPURequestDeviceStatus_Success) { fprintf(stderr, "[gpu] no device: %s\n", str(m).c_str()); gg->onReady(false); return; }
    gg->device = dev; gg->queue = wgpuDeviceGetQueue(dev);
    gg->onReady(true);
  };
  wgpuAdapterRequestDevice(g->adapter, &d, cb);
}

void Gpu::init(WGPUSurface (*makeSurface)(WGPUInstance), std::function<void(bool)> ready) {
  onReady = std::move(ready);
  instance = wgpuCreateInstance(nullptr);
  if (makeSurface) surface = makeSurface(instance);
  WGPURequestAdapterOptions o = WGPU_REQUEST_ADAPTER_OPTIONS_INIT;
  o.powerPreference = WGPUPowerPreference_HighPerformance;
  o.compatibleSurface = surface;
  WGPURequestAdapterCallbackInfo cb = WGPU_REQUEST_ADAPTER_CALLBACK_INFO_INIT;
  cb.mode = WGPUCallbackMode_AllowSpontaneous;
  cb.userdata1 = this;
  cb.callback = [](WGPURequestAdapterStatus s, WGPUAdapter a, WGPUStringView m, void* u, void*) {
    auto* g = (Gpu*)u;
    if (s != WGPURequestAdapterStatus_Success) { fprintf(stderr, "[gpu] no adapter: %s\n", str(m).c_str()); g->onReady(false); return; }
    g->adapter = a; requestDevice(g);
  };
  wgpuInstanceRequestAdapter(instance, &o, cb);
}

WGPUBuffer Gpu::buffer(const char* label, uint64_t size, WGPUBufferUsage usage, const void* data) {
  WGPUBufferDescriptor d = WGPU_BUFFER_DESCRIPTOR_INIT;
  d.label = sv(label); d.size = (size + 15) & ~15ull; d.usage = usage | WGPUBufferUsage_CopyDst;
  WGPUBuffer b = wgpuDeviceCreateBuffer(device, &d);
  if (data) write(b, data, size);
  return b;
}

void Gpu::write(WGPUBuffer b, const void* data, size_t size, uint64_t offset) {
  // In pieces: a single write of hundreds of MB needs a staging buffer of that size.
  const size_t step = 64 << 20;
  for (size_t at = 0; at < size; at += step) {
    size_t n = size - at < step ? size - at : step;
    if (n % 4 == 0) { wgpuQueueWriteBuffer(queue, b, offset + at, (const char*)data + at, n); continue; }
    std::vector<char> pad((n + 3) & ~size_t(3)); memcpy(pad.data(), (const char*)data + at, n);
    wgpuQueueWriteBuffer(queue, b, offset + at, pad.data(), pad.size());
  }
}

WGPUTexture Gpu::texture(const char* label, uint32_t w, uint32_t h, WGPUTextureFormat f, WGPUTextureUsage usage, uint32_t layers, uint32_t mips) {
  WGPUTextureDescriptor d = WGPU_TEXTURE_DESCRIPTOR_INIT;
  d.label = sv(label); d.size = {w, h, layers}; d.format = f; d.usage = usage; d.mipLevelCount = mips;
  d.dimension = WGPUTextureDimension_2D;
  return wgpuDeviceCreateTexture(device, &d);
}

void Gpu::upload(WGPUTexture t, uint32_t layer, uint32_t mip, uint32_t w, uint32_t h, uint32_t bpp, const void* data) {
  WGPUTexelCopyTextureInfo dst = WGPU_TEXEL_COPY_TEXTURE_INFO_INIT;
  dst.texture = t; dst.mipLevel = mip; dst.origin = {0, 0, layer};
  WGPUTexelCopyBufferLayout lay = WGPU_TEXEL_COPY_BUFFER_LAYOUT_INIT;
  lay.bytesPerRow = w * bpp; lay.rowsPerImage = h;
  WGPUExtent3D size{w, h, 1};
  wgpuQueueWriteTexture(queue, &dst, data, size_t(w) * h * bpp, &lay, &size);
}

WGPUShaderModule Gpu::shader(const char* label, const std::string& code) {
  WGPUShaderSourceWGSL w = WGPU_SHADER_SOURCE_WGSL_INIT;
  w.code = sv(code);
  WGPUShaderModuleDescriptor d = WGPU_SHADER_MODULE_DESCRIPTOR_INIT;
  d.label = sv(label); d.nextInChain = &w.chain;
  return wgpuDeviceCreateShaderModule(device, &d);
}

WGPUComputePipeline Gpu::compute(const char* label, WGPUShaderModule m, const char* entry) {
  WGPUComputePipelineDescriptor d = WGPU_COMPUTE_PIPELINE_DESCRIPTOR_INIT;
  d.label = sv(label); d.compute.module = m; d.compute.entryPoint = sv(entry);
  return wgpuDeviceCreateComputePipeline(device, &d);
}

WGPUBindGroup bindGroup(Gpu& g, WGPUBindGroupLayout layout, const std::vector<std::pair<uint32_t, Bind>>& entries) {
  std::vector<WGPUBindGroupEntry> es;
  for (auto& [i, b] : entries) {
    WGPUBindGroupEntry e = WGPU_BIND_GROUP_ENTRY_INIT;
    e.binding = i;
    if (b.buffer) { e.buffer = b.buffer; e.size = b.size; }
    e.textureView = b.view; e.sampler = b.sampler;
    es.push_back(e);
  }
  WGPUBindGroupDescriptor d = WGPU_BIND_GROUP_DESCRIPTOR_INIT;
  d.layout = layout; d.entries = es.data(); d.entryCount = es.size();
  return wgpuDeviceCreateBindGroup(g.device, &d);
}

#ifndef __EMSCRIPTEN__
void Gpu::wait() { wgpuDevicePoll(device, true, nullptr); }

std::vector<uint8_t> Gpu::read(WGPUBuffer b, uint64_t size) {
  size = (size + 3) & ~3ull;
  WGPUBufferDescriptor d = WGPU_BUFFER_DESCRIPTOR_INIT;
  d.size = size; d.usage = WGPUBufferUsage_MapRead | WGPUBufferUsage_CopyDst;
  WGPUBuffer s = wgpuDeviceCreateBuffer(device, &d);
  WGPUCommandEncoder e = wgpuDeviceCreateCommandEncoder(device, nullptr);
  wgpuCommandEncoderCopyBufferToBuffer(e, b, 0, s, 0, size);
  WGPUCommandBuffer c = wgpuCommandEncoderFinish(e, nullptr);
  wgpuQueueSubmit(queue, 1, &c);
  WGPUBufferMapCallbackInfo cb = WGPU_BUFFER_MAP_CALLBACK_INFO_INIT;
  cb.mode = WGPUCallbackMode_AllowSpontaneous;
  bool done = false; cb.userdata1 = &done;
  cb.callback = [](WGPUMapAsyncStatus, WGPUStringView, void* u, void*) { *(bool*)u = true; };
  wgpuBufferMapAsync(s, WGPUMapMode_Read, 0, size, cb);
  while (!done) wgpuDevicePoll(device, true, nullptr);
  std::vector<uint8_t> out(size);
  memcpy(out.data(), wgpuBufferGetConstMappedRange(s, 0, size), size);
  wgpuBufferUnmap(s); wgpuBufferRelease(s); wgpuCommandBufferRelease(c); wgpuCommandEncoderRelease(e);
  return out;
}
#else
void Gpu::wait() {}
std::vector<uint8_t> Gpu::read(WGPUBuffer, uint64_t) { return {}; }
#endif

struct Embedded { const char* name; const char* text; };
extern const Embedded embeddedShaders[];

std::string shaderSource(const std::string& name) {
  std::string text;
  const char* dir = getenv("SHADER_DIR"); // to try a change without building again
  if (dir) { if (FILE* f = fopen((std::string(dir) + "/" + name).c_str(), "rb")) { char b[4096]; size_t n; while ((n = fread(b, 1, sizeof b, f))) text.append(b, n); fclose(f); } }
  if (text.empty()) for (const Embedded* e = embeddedShaders; e->name; e++) if (name == e->name) text = e->text;
  if (text.empty()) { fprintf(stderr, "no shader %s\n", name.c_str()); exit(1); }
  std::stringstream in(text); std::string out, line;
  while (std::getline(in, line)) {
    if (line.rfind("#include ", 0) == 0) out += shaderSource(line.substr(9)); else out += line + "\n";
  }
  return out;
}
