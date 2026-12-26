# Rays (`src/webgpu/rays/`)
State: first version. Static and moving instances, `traceNearest`, `traceAny`, `pick`, refit, removal, eviction. Node test and notes on measurements still to come.

```js
import { createRays } from './rays/index.js';
const rays = createRays(device, { level: 'high' });           // pick: true keeps a CPU copy for pick()
rays.setMesh(id, { positions, stride, offset, index, colours, glow, importance, dynamic, scale, normalized });  // -> promise<boolean>
rays.setInstances({ count, transforms, meshes, tints, flags, still });
// each picture, before any pass that traces: rays.update(encoder); then use rays.bindGroup (it can be a new object)
// shader: rays.wgsl({ group }) + yours; pipeline layout: rays.layout at that group
```
- Colours and tints: sRGB, **red in the lowest byte** (as rgba8), high byte of a colour: how much light goes through.
- A mesh is usable when its promise resolves, which needs `update()` calls; `rays.busy` says whether anything is still on its way.
- Instances with flag bit 1 are built into a small tree on the page every `setInstances`; put them after the still ones.
