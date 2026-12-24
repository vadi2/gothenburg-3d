// gbg-view: walk and fly through the scene. The same program is the Linux window and the web page.
#include "film.h"
#include "flight.h"
#include "image.h"
#include "live.h"
#include "sparks.h"
#define GLFW_INCLUDE_NONE
#include <GLFW/glfw3.h>
#ifdef __EMSCRIPTEN__
#include <emscripten.h>
#include <emscripten/html5.h>
#else
#ifndef GBG_NO_WAYLAND
#define GLFW_EXPOSE_NATIVE_WAYLAND
#endif
#define GLFW_EXPOSE_NATIVE_X11
#include <GLFW/glfw3native.h>
#include <webgpu/wgpu.h>
#undef None
#undef Success
#include <thread>
#endif
#include <algorithm>
#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstring>

static double now() { return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count(); }

#ifdef __EMSCRIPTEN__
EM_JS(void, pageSays, (const char* what, const char* text), { globalThis.gbg?.say?.(UTF8ToString(what), UTF8ToString(text)); });
EM_JS(void, pageWants, (const char* file), { globalThis.gbg?.want?.(UTF8ToString(file)); });
#endif

/// Reads a few hundred points of the light back without waiting for them.
struct Meter {
  Gpu& g; WGPUComputePipeline pipe = nullptr; WGPUBuffer u = nullptr, spots = nullptr, back = nullptr; bool busy = false; std::vector<float> v; bool fresh = false;
  static const uint64_t BYTES = 64 * 27 * 16;
  explicit Meter(Gpu& gpu) : g(gpu) {}
  void look(WGPUBuffer light, WGPUBuffer guide, uint32_t w, uint32_t h, uint32_t tw, uint32_t th) {
    if (busy) return;
    if (!pipe) { pipe = g.compute("meter", g.shader("meter", shaderSource("meter.wgsl")), "main"); u = g.buffer("meter size", 16, WGPUBufferUsage_Uniform); spots = g.buffer("spots", BYTES, WGPUBufferUsage_Storage | WGPUBufferUsage_CopySrc);
      WGPUBufferDescriptor d = WGPU_BUFFER_DESCRIPTOR_INIT; d.size = BYTES; d.usage = WGPUBufferUsage_MapRead | WGPUBufferUsage_CopyDst; back = wgpuDeviceCreateBuffer(g.device, &d); }
    uint32_t size[4] = {w, h, tw, th}; g.write(u, size, 16); auto lay = wgpuComputePipelineGetBindGroupLayout(pipe, 0); auto b = bindGroup(g, lay, {{0, u}, {1, light}, {2, guide}, {3, spots}});
    auto e = wgpuDeviceCreateCommandEncoder(g.device, nullptr); auto p = wgpuCommandEncoderBeginComputePass(e, nullptr); wgpuComputePassEncoderSetPipeline(p, pipe); wgpuComputePassEncoderSetBindGroup(p, 0, b, 0, nullptr); wgpuComputePassEncoderDispatchWorkgroups(p, 8, 3, 1); wgpuComputePassEncoderEnd(p);
    wgpuCommandEncoderCopyBufferToBuffer(e, spots, 0, back, 0, BYTES); auto c = wgpuCommandEncoderFinish(e, nullptr); wgpuQueueSubmit(g.queue, 1, &c);
    wgpuCommandBufferRelease(c); wgpuComputePassEncoderRelease(p); wgpuCommandEncoderRelease(e); wgpuBindGroupRelease(b); wgpuBindGroupLayoutRelease(lay);
    WGPUBufferMapCallbackInfo cb = WGPU_BUFFER_MAP_CALLBACK_INFO_INIT; cb.mode = WGPUCallbackMode_AllowSpontaneous; cb.userdata1 = this; busy = true;
    cb.callback = [](WGPUMapAsyncStatus s, WGPUStringView, void* m, void*) { auto* t = (Meter*)m; t->busy = false; if (s != WGPUMapAsyncStatus_Success) return; const float* f = (const float*)wgpuBufferGetConstMappedRange(t->back, 0, BYTES); if (f) { t->v.assign(f, f + BYTES / 4); t->fresh = true; } wgpuBufferUnmap(t->back); };
    wgpuBufferMapAsync(back, WGPUMapMode_Read, 0, BYTES, cb);
  }
  /// Metres to what is at this spot of the picture (0..1).
  float distance(float x, float y) const { if (v.empty()) return 0; int i = std::clamp(int(x * 64), 0, 63), j = std::clamp(int(y * 27), 0, 26); return v[size_t(j * 64 + i) * 4 + 3]; }
  /// Metres to most of what is in the middle: whoever walks through does not pull the focus along.
  float middle() const { if (v.empty()) return 0; std::vector<float> d; for (size_t j = 9; j < 18; j++) for (size_t i = 24; i < 40; i++) d.push_back(v[(j * 64 + i) * 4 + 3]); std::nth_element(d.begin(), d.begin() + long(d.size() / 2), d.end()); return d[d.size() / 2]; }
};

struct Viewer {
  Options o; Gpu g; Renderer r{g}; Live live{r}; Film film{g}; Meter meter{g};
  GLFWwindow* win = nullptr; WGPUTextureFormat format = WGPUTextureFormat_BGRA8Unorm; WGPURenderPipeline show = nullptr; WGPUBuffer uShow = nullptr; uint32_t ww = 0, wh = 0;
  std::vector<Options> shots; Flight flight; Options shot; Env env; std::string sky, wantSky;
  Scene scene; int stage = 0; bool failed = false, bench = false;
  // where the camera is and how it moves
  float eye[3] = {0, 2, 0}, yaw = 0, pitch = 0, vel[3] = {0, 0, 0}, vyaw = 0, vpitch = 0, focal = 35, focalWant = 35, focus = 0, focusWant = 0, exposure = 0, ev = 0; double mx = 0, my = 0; bool dragging = false, moved = true, frozen = false, autofocus = true, placed = true; double pressed = 0;
  uint32_t lamps = 0; bool flying = false; float flightTime = 0; double last = 0;
  // time and size
  float scale = .6f, target = 40; bool adapt = true; int inFlight = 0; std::vector<float> ms; float shown = 0; double said = 0, resized = 0; std::vector<float> all; int frames = 0; double benchStart = 0;

  void say(const char* what, const std::string& text) {
#ifdef __EMSCRIPTEN__
    pageSays(what, text.c_str());
#else
    if (!strcmp(what, "time")) { if (win) glfwSetWindowTitle(win, ("Gothenburg - " + text).c_str()); } else printf("%s\n", text.c_str());
#endif
  }
  bool there(const std::string& f) { if (FILE* q = fopen(f.c_str(), "rb")) { fclose(q); return true; }
#ifdef __EMSCRIPTEN__
    pageWants(f.c_str());
#endif
    return false; }

  void use(const Options& x, bool jump = true) {
    shot = x; if (jump) { applyCamera(x, r.cam); memcpy(eye, r.cam.eye, 12); float d[3]; for (int k = 0; k < 3; k++) d[k] = r.cam.at[k] - eye[k]; yaw = atan2f(d[0], -d[2]); pitch = atan2f(d[1], hypotf(d[0], d[2])); focal = focalWant = r.cam.focal; focus = focusWant = x.num("focus", 0); placed = focus > 0; autofocus = true; exposure = 0; live.reset(); for (float& v : vel) v = 0; }
    wantSky = x.str("env"); ev = x.num("ev", 0); applyFilm(x, film.look); if (wantSky == sky) applyLook(x, env, r.look);
  }
  bool changeSky() { // true: the sky that is wanted is in place
    if (wantSky == sky) return true; if (!there(wantSky)) return sky != ""; Env e; if (!loadEnv(wantSky, e, shot.str("tint"))) { fprintf(stderr, "cannot read %s\n", wantSky.c_str()); wantSky = sky; return sky != ""; }
    e.takeSun(r.look.sunCos); r.setEnv(e); env = std::move(e); env.rgb.clear(); sky = wantSky; applyLook(shot, env, r.look); live.reset(); exposure = 0; return true;
  }

  bool asked = false;
  void configure() {
    if (!asked) { asked = true; WGPUSurfaceCapabilities q = WGPU_SURFACE_CAPABILITIES_INIT; wgpuSurfaceGetCapabilities(g.surface, g.adapter, &q); for (size_t i = q.formatCount; i-- > 0;) if (q.formats[i] == WGPUTextureFormat_BGRA8Unorm || q.formats[i] == WGPUTextureFormat_RGBA8Unorm) format = q.formats[i]; wgpuSurfaceCapabilitiesFreeMembers(q); }
    int a, b; glfwGetFramebufferSize(win, &a, &b); if (a < 8 || b < 8) return; if (uint32_t(a) == ww && uint32_t(b) == wh) return; ww = uint32_t(a); wh = uint32_t(b);
    WGPUSurfaceConfiguration c = WGPU_SURFACE_CONFIGURATION_INIT; c.device = g.device; c.format = format; c.usage = WGPUTextureUsage_RenderAttachment; c.width = ww; c.height = wh; c.alphaMode = WGPUCompositeAlphaMode_Auto; c.presentMode = WGPUPresentMode_Fifo;
#ifndef __EMSCRIPTEN__
    if (bench) { WGPUSurfaceCapabilities q = WGPU_SURFACE_CAPABILITIES_INIT; wgpuSurfaceGetCapabilities(g.surface, g.adapter, &q); for (size_t i = 0; i < q.presentModeCount; i++) if (q.presentModes[i] == WGPUPresentMode_Immediate || (q.presentModes[i] == WGPUPresentMode_Mailbox && c.presentMode == WGPUPresentMode_Fifo)) c.presentMode = q.presentModes[i]; wgpuSurfaceCapabilitiesFreeMembers(q); }
#endif
    wgpuSurfaceConfigure(g.surface, &c);
  }
  void size() { // of the picture that is traced, 2.39 : 1
    uint32_t w, h, W = std::min(uint32_t(std::min(float(ww), float(wh) * 2.39f)) & ~15u, 2560u); if (frozen) W = std::max(320u, W);
    if (o.count("size")) sscanf(o["size"].c_str(), "%ux%u", &w, &h); else { float full = std::min(float(ww), float(wh) * 2.39f); w = std::max(320u, uint32_t(std::min(full, 2560.f) * (frozen ? 1.f : scale)) & ~15u); h = uint32_t(float(w) / 2.39f + 4) & ~7u; }
    while (uint64_t(w) * h * 64 > g.limits.maxStorageBufferBindingSize) { w = w * 7 / 8 & ~15u; h = uint32_t(float(w) / 2.39f + 4) & ~7u; }
    if (!bench) live.show(W, uint32_t(float(W) / 2.39f + 4) & ~7u); if (w != r.w || h != r.h) r.resize(w, h);   // the picture itself goes on: no new start
  }

  /// Loading, one step per frame, so that the page or window can say what is going on.
  bool prepare() {
    auto next = [&](const char* text) { say("step", text); stage++; return false; };
    switch (stage) {
      case 0: return next("Reading the city");
      case 1: if (!there(o.str("scene", "city.gscn"))) return false; if (!scene.load(o.str("scene", "city.gscn"))) { say("error", "The city file cannot be read."); failed = true; return false; } return next("Sorting the triangles");
      case 2: {
#ifdef __EMSCRIPTEN__
        r.setScene(scene, 1);
#else
        r.setScene(scene, int(std::max(1u, std::thread::hardware_concurrency())));
#endif
        for (auto& l : scene.lights) lamps += l.shows > 0; live.setSparks(scene.sparks, lamps); scene.verts = {}; scene.index = {}; scene.triMat = {}; scene.morph = {}; char t[120]; snprintf(t, sizeof t, "Unpacking the materials (%zu triangles)", r.bvh.tris.size()); r.bvh.forget(); return next(t); }
      case 3: { std::vector<TextureSet> sets; if (!scene.layers.empty() && !loadTextureSets(o.str("textures", "assets/textures"), scene.layers, sets)) { say("error", "The materials cannot be read."); failed = true; return false; } r.setTextures(sets); { Drawing a, b; decodeAtlas(scene.atlas[0], a); decodeAtlas(scene.atlas[1], b); addRooms(scene.atlas[2], b); r.setAtlas(a, b); } return next("Hanging up the sky"); }
      case 4: if (!changeSky()) return false; return next("Preparing the graphics card");
      case 5: configure(); size(); stage++; say("ready", "Ready"); last = now(); benchStart = now(); return true;
    }
    return true;
  }

  void steer(float dt) {
    auto key = [&](int k) { return glfwGetKey(win, k) == GLFW_PRESS ? 1.f : 0.f; }; float fast = key(GLFW_KEY_LEFT_SHIFT) > 0 ? 30.f : 7.f;
    float f = key(GLFW_KEY_W) + key(GLFW_KEY_UP) - key(GLFW_KEY_S) - key(GLFW_KEY_DOWN), s = key(GLFW_KEY_D) + key(GLFW_KEY_RIGHT) - key(GLFW_KEY_A) - key(GLFW_KEY_LEFT), u = key(GLFW_KEY_E) - key(GLFW_KEY_Q);
    float cp = cosf(pitch), d[3] = {sinf(yaw) * cp, sinf(pitch), -cosf(yaw) * cp}, side[3] = {cosf(yaw), 0, sinf(yaw)}, want[3];
    float ease = 1 - expf(-dt * 3.5f), turn = 1 - expf(-dt * 14); // a heavy camera: it starts and stops softly
    for (int k = 0; k < 3; k++) { want[k] = (d[k] * f + side[k] * s + (k == 1 ? u : 0)) * fast; vel[k] += (want[k] - vel[k]) * ease; if (fabsf(vel[k]) < .004f && want[k] == 0) vel[k] = 0; eye[k] += vel[k] * dt; if (vel[k] != 0) moved = true; }
    eye[1] = std::clamp(eye[1], .6f, 600.f);
    float ty = vyaw * turn, tp = vpitch * turn; vyaw -= ty; vpitch -= tp; if (fabsf(ty) + fabsf(tp) > 1e-5f) { yaw += ty; pitch = std::clamp(pitch + tp, -1.45f, 1.45f); moved = true; }
    float was = focal; focal += (focalWant - focal) * (1 - expf(-dt * 5)); if (fabsf(focal - was) > .002f) moved = true;
    if (f != 0 || s != 0 || u != 0) { if (flying) flying = false; frozen = false; }
    applyCamera(shot, r.cam); cp = cosf(pitch); memcpy(r.cam.eye, eye, 12); r.cam.at[0] = eye[0] + sinf(yaw) * cp * 50; r.cam.at[1] = eye[1] + sinf(pitch) * 50; r.cam.at[2] = eye[2] - cosf(yaw) * cp * 50; r.cam.focal = focal; r.cam.roll = 0; r.cam.stop = std::max(r.cam.stop, 5.6f); if (moved) placed = false;   // whoever walks about wants to see where: the wide open lens is for the flight
  }

  void frame() {
    glfwPollEvents();
#ifndef __EMSCRIPTEN__
    wgpuInstanceProcessEvents(g.instance); wgpuDevicePoll(g.device, false, nullptr);
#endif
    if (g.lost && !failed) { failed = true; say("error", "The graphics card stopped working on this: " + g.lastError); }
    if (failed) return; if (stage < 6) { prepare(); return; }
    if (inFlight > 1) return;                         // the card is behind: do not pile up work
    double t = now(); float dt = std::min(.1f, float(t - last)); last = t; if (bench) dt = 1 / 30.f; changeSky(); configure(); moved = false;
    if (flying) { flightTime += dt; if (flightTime > flight.length()) { if (bench) { flightTime = flight.length(); } else flightTime = 0; } Options k = flight.at(flightTime); applyFilm(k, film.look); ev = k.num("ev", 0); shot = k; if (k.str("env") != wantSky) wantSky = k.str("env"); applyLook(k, env, r.look);
      applyCamera(k, r.cam); memcpy(eye, r.cam.eye, 12); float d[3]; for (int c = 0; c < 3; c++) d[c] = r.cam.at[c] - eye[c]; yaw = atan2f(d[0], -d[2]); pitch = atan2f(d[1], hypotf(d[0], d[2])); focal = focalWant = r.cam.focal; moved = true; }
    else steer(dt);
    if (moved) frozen = false; if (!frozen) { r.time += dt; moved = true; }    // the river never stands still, unless the picture is frozen
    // Focus and exposure follow slowly, as a camera assistant would.
    if (!flying || r.cam.focus <= 0) { if (autofocus && !placed && meter.fresh) { float d = meter.middle(); focusWant = std::clamp(d, .7f, 2000.f); } if (focus <= 0) focus = focusWant; if (focusWant > 0) focus = expf(logf(focus) + (logf(focusWant) - logf(focus)) * (1 - expf(-dt * 3))); if (!frozen && focus > 0) r.cam.focus = focus; }
    if (frozen) r.cam.focus = focus;
    if (meter.fresh) { std::vector<float> p = meter.v; float e = ::meter(p.data(), p.size() / 4) * powf(2, ev); exposure = exposure <= 0 ? e : expf(logf(exposure) + (logf(e) - logf(exposure)) * (1 - expf(-dt * 1.5f))); meter.fresh = false; }
    film.look.exposure = exposure > 0 ? exposure : .2f; film.look.seed = float(int(r.time * 24) % 997);   // grain changes 24 times a second, as on film
    if (!frozen) r.walk(scene, r.time); adjust(t); size(); if (lamps) live.beacons(beacons(r.globals(), scene.lights, r.w)); live.frame(moved, 1); film.develop(live.light, live.width(), live.height()); if (frames % 8 == 0 || exposure <= 0) meter.look(live.light, live.distances(), live.width(), live.height(), r.w, r.h); present();
    struct Mark { Viewer* v; double t; }; auto* m = new Mark{this, t}; inFlight++; WGPUQueueWorkDoneCallbackInfo cb = WGPU_QUEUE_WORK_DONE_CALLBACK_INFO_INIT; cb.mode = WGPUCallbackMode_AllowSpontaneous; cb.userdata1 = m;
    cb.callback = [](WGPUQueueWorkDoneStatus, auto... rest) { void* u = std::get<sizeof...(rest) - 2>(std::make_tuple(rest...)); auto* k = (Mark*)u; k->v->done(k->t); delete k; };
    wgpuQueueOnSubmittedWorkDone(g.queue, cb); frames++; if (exposure <= 0) live.reset();
  }
  double lastDone = 0;
  void done(double began) { inFlight--; double t = now(); float d = float(t - std::max(began, lastDone)) * 1000; lastDone = t; ms.push_back(d); all.push_back(d); }  // time the card spent on this frame alone
  void adjust(double t) {
    if (ms.size() < 6) return; std::vector<float> s = ms; std::sort(s.begin(), s.end()); shown = s[s.size() / 2];
    if (t - said > .5) { said = t; char b[160]; snprintf(b, sizeof b, frozen ? "%.1f ms per frame, %u x %u of %u x %u, %u rays per pixel so far" : "%.1f ms per frame, %u x %u of %u x %u", shown, r.w, r.h, live.width(), live.height(), live.samples); say("time", b); }
    if (adapt && !bench && !frozen && t - resized > 2) { float k = sqrtf(target / std::max(shown, .5f)); float want = std::clamp(scale * k, .33f, 1.f); if (k < .88f || k > 1.2f) if (fabsf(want - scale) > .04f) { scale = k < 1 ? want : std::min(want, scale * 1.2f); resized = t; ms.clear(); } }
    if (ms.size() > 40) ms.erase(ms.begin(), ms.begin() + 20);
  }

  void present() {
    if (!ww) return; WGPUSurfaceTexture st = WGPU_SURFACE_TEXTURE_INIT; wgpuSurfaceGetCurrentTexture(g.surface, &st); if (!st.texture) { ww = 0; return; }
    if (!show) {
      WGPUShaderModule m = g.shader("show", shaderSource("show.wgsl")); WGPURenderPipelineDescriptor d = WGPU_RENDER_PIPELINE_DESCRIPTOR_INIT; d.vertex.module = m; d.vertex.entryPoint = sv("corner"); WGPUColorTargetState c = WGPU_COLOR_TARGET_STATE_INIT; c.format = format; WGPUFragmentState f = WGPU_FRAGMENT_STATE_INIT; f.module = m; f.entryPoint = sv("shade"); f.targetCount = 1; f.targets = &c; d.fragment = &f; d.primitive.topology = WGPUPrimitiveTopology_TriangleList;
      show = wgpuDeviceCreateRenderPipeline(g.device, &d); uShow = g.buffer("show", 32, WGPUBufferUsage_Uniform);
    }
    float k[8] = {float(ww), float(wh), float(live.width()), float(live.height()), 1, 1, 0, 0}; g.write(uShow, k, 32); auto lay = wgpuRenderPipelineGetBindGroupLayout(show, 0); auto b = bindGroup(g, lay, {{0, uShow}, {1, film.picture}}); WGPUTextureView v = wgpuTextureCreateView(st.texture, nullptr);
    WGPURenderPassColorAttachment a = WGPU_RENDER_PASS_COLOR_ATTACHMENT_INIT; a.view = v; a.loadOp = WGPULoadOp_Clear; a.storeOp = WGPUStoreOp_Store; WGPURenderPassDescriptor d = WGPU_RENDER_PASS_DESCRIPTOR_INIT; d.colorAttachmentCount = 1; d.colorAttachments = &a;
    auto e = wgpuDeviceCreateCommandEncoder(g.device, nullptr); auto p = wgpuCommandEncoderBeginRenderPass(e, &d); wgpuRenderPassEncoderSetPipeline(p, show); wgpuRenderPassEncoderSetBindGroup(p, 0, b, 0, nullptr); wgpuRenderPassEncoderDraw(p, 3, 1, 0, 0); wgpuRenderPassEncoderEnd(p); auto c = wgpuCommandEncoderFinish(e, nullptr); wgpuQueueSubmit(g.queue, 1, &c);
    wgpuCommandBufferRelease(c); wgpuRenderPassEncoderRelease(p); wgpuCommandEncoderRelease(e); wgpuTextureViewRelease(v); wgpuBindGroupRelease(b); wgpuBindGroupLayoutRelease(lay);
#ifndef __EMSCRIPTEN__
    wgpuSurfacePresent(g.surface);
#endif
    wgpuTextureRelease(st.texture);
  }

  void press(int k) {
    if (k >= GLFW_KEY_1 && k <= GLFW_KEY_9 && size_t(k - GLFW_KEY_1) < shots.size()) { flying = frozen = false; use(shots[size_t(k - GLFW_KEY_1)]); }
    if (k == GLFW_KEY_F && !flight.keys.empty()) { flying = !flying; flightTime = 0; frozen = false; live.reset(); }
    if (k == GLFW_KEY_SPACE) { frozen = !frozen; flying = false; ms.clear(); }
    if (k == GLFW_KEY_R) { if (adapt) { adapt = false; scale = 1; } else { adapt = true; } ms.clear(); }
    if (k == GLFW_KEY_X) autofocus = true;
    if (k == GLFW_KEY_EQUAL || k == GLFW_KEY_KP_ADD) ev += .25f; if (k == GLFW_KEY_MINUS || k == GLFW_KEY_KP_SUBTRACT) ev -= .25f;
    // Weather: rain on the ground, and the sun further round.
    if (k == GLFW_KEY_G) { shot["wet"] = shot.num("wet", 0) > 0 ? "0" : "1"; applyLook(shot, env, r.look); live.reset(); }
    if (k == GLFW_KEY_J || k == GLFW_KEY_L) { float b = atan2f(r.look.sunDir[0], -r.look.sunDir[2]) * 180 / float(M_PI) + (k == GLFW_KEY_J ? -10 : 10); shot["sun"] = std::to_string(b); applyLook(shot, env, r.look); live.reset(); }
#ifndef __EMSCRIPTEN__
    if (k == GLFW_KEY_ESCAPE) glfwSetWindowShouldClose(win, 1);
    if (k == GLFW_KEY_P) save();
#endif
  }
#ifndef __EMSCRIPTEN__
  void save(const std::string& name = "") { auto px = g.read(film.picture, uint64_t(live.width()) * live.height() * 4); std::vector<uint8_t> rgb(size_t(live.width()) * live.height() * 3); for (size_t i = 0; i < size_t(live.width()) * live.height(); i++) for (size_t c = 0; c < 3; c++) rgb[i * 3 + c] = px[i * 4 + c]; std::string f = name.empty() ? "gothenburg-" + std::to_string(frames) + ".png" : name; writePng(f, int(live.width()), int(live.height()), rgb.data()); printf("saved %s\n", f.c_str()); }
#endif

  bool open() {
    if (!glfwInit()) { fprintf(stderr, "no window system\n"); return false; } glfwWindowHint(GLFW_CLIENT_API, GLFW_NO_API); int w = 1600, h = 670; if (o.count("window")) sscanf(o["window"].c_str(), "%dx%d", &w, &h);
    win = glfwCreateWindow(w, h, "Gothenburg", o.count("full") ? glfwGetPrimaryMonitor() : nullptr, nullptr); if (!win) { fprintf(stderr, "no window\n"); return false; } glfwSetWindowUserPointer(win, this);
    glfwSetKeyCallback(win, [](GLFWwindow* q, int k, int, int a, int) { if (a == GLFW_PRESS) ((Viewer*)glfwGetWindowUserPointer(q))->press(k); });
    glfwSetMouseButtonCallback(win, [](GLFWwindow* q, int b, int a, int) { auto* v = (Viewer*)glfwGetWindowUserPointer(q); if (b) return; glfwGetCursorPos(q, &v->mx, &v->my); v->dragging = a == GLFW_PRESS; if (a == GLFW_PRESS) { v->pressed = 0; v->flying = false; } else if (v->pressed < 4) v->focusAt(v->mx, v->my); });
    glfwSetCursorPosCallback(win, [](GLFWwindow* q, double x, double y) { auto* v = (Viewer*)glfwGetWindowUserPointer(q); if (!v->dragging) return; float k = .0024f * 35 / v->focal; v->vyaw -= float(x - v->mx) * k; v->vpitch += float(y - v->my) * k; v->pressed += fabs(x - v->mx) + fabs(y - v->my); v->mx = x; v->my = y; });
    glfwSetScrollCallback(win, [](GLFWwindow* q, double, double y) { auto* v = (Viewer*)glfwGetWindowUserPointer(q); v->focalWant = std::clamp(v->focalWant * powf(1.08f, float(std::clamp(y, -3., 3.))), 18.f, 200.f); });
    return true;
  }
  void focusAt(double x, double y) { int a, b; glfwGetWindowSize(win, &a, &b); double w = std::min(double(a), b * 2.39), h = w / 2.39; float d = meter.distance(float((x - (a - w) / 2) / w), float((y - (b - h) / 2) / h)); if (d > 0) { autofocus = false; focusWant = d; if (frozen) { focus = d; live.reset(); } } }
};

static Viewer* V;
static WGPUSurface surfaceOf(WGPUInstance i) {
  WGPUSurfaceDescriptor d = WGPU_SURFACE_DESCRIPTOR_INIT;
#ifdef __EMSCRIPTEN__
  WGPUEmscriptenSurfaceSourceCanvasHTMLSelector c = WGPU_EMSCRIPTEN_SURFACE_SOURCE_CANVAS_HTML_SELECTOR_INIT; c.selector = sv("#canvas"); d.nextInChain = &c.chain; return wgpuInstanceCreateSurface(i, &d);
#else
#ifndef GBG_NO_WAYLAND
  if (glfwGetPlatform() == GLFW_PLATFORM_WAYLAND) { WGPUSurfaceSourceWaylandSurface w = WGPU_SURFACE_SOURCE_WAYLAND_SURFACE_INIT; w.display = glfwGetWaylandDisplay(); w.surface = glfwGetWaylandWindow(V->win); d.nextInChain = &w.chain; return wgpuInstanceCreateSurface(i, &d); }
#endif
  WGPUSurfaceSourceXlibWindow x = WGPU_SURFACE_SOURCE_XLIB_WINDOW_INIT; x.display = glfwGetX11Display(); x.window = glfwGetX11Window(V->win); d.nextInChain = &x.chain; return wgpuInstanceCreateSurface(i, &d);
#endif
}

int main(int argc, char** argv) {
  setvbuf(stdout, nullptr, _IOLBF, 0); static Viewer v; V = &v; v.o = commandLine(argc, argv); v.bench = v.o.count("bench") > 0;
  { Options q; q["shots"] = v.o.str("shots", "shots.txt"); if (v.o.count("only")) q["only"] = v.o["only"]; v.shots = readShots(q); } v.flight.load(v.o.str("flight", "flight.txt")); if (v.shots.empty()) return 1;
  v.use(v.shots[0]); v.target = v.o.num("target", 33); v.scale = v.o.num("scale", .6f); if (v.bench && !v.o.count("size")) v.o["size"] = "1920x804"; if (v.bench || v.o.count("fly")) v.flying = !v.flight.keys.empty(); if (v.flying) v.wantSky = v.flight.at(0).str("env"), v.shot = v.flight.at(0);
  if (!v.open()) return 1; bool ok = false, asked = true;
#ifdef __EMSCRIPTEN__
  (void)ok; (void)asked; v.g.init(surfaceOf, [](bool good) { if (!good) { V->say("error", "This browser gives no access to the graphics card (WebGPU)."); return; } V->say("card", V->g.name); emscripten_set_main_loop([] { V->frame(); }, 0, false); });
#else
  v.g.init(surfaceOf, [&](bool good) { ok = good; asked = false; }); if (asked || !ok) return 1; printf("graphics card: %s\n", v.g.name.c_str()); int n = int(v.o.num("frames", v.bench ? 240 : 0));
  while (!glfwWindowShouldClose(v.win) && !v.failed && (!n || v.frames < n)) { v.frame(); if (v.inFlight > 1 && v.stage > 5) wgpuDevicePoll(v.g.device, true, nullptr); }
  v.g.wait(); if (v.o.count("save")) v.save(v.o["save"]);
  if (v.bench && v.all.size() > 20) { auto a = v.all; a.erase(a.begin(), a.begin() + 5); double sum = 0; for (float x : a) sum += x; std::sort(a.begin(), a.end()); printf("benchmark on %s: %zu frames of %u x %u, mean %.1f ms (%.1f per second), 95 of 100 under %.1f ms\n", v.g.name.c_str(), a.size(), v.r.w, v.r.h, sum / double(a.size()), 1000 * double(a.size()) / sum, a[a.size() * 95 / 100]); }
  glfwTerminate();
#endif
}
