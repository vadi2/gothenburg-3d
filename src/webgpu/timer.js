// How long the graphics card takes for each pass, for the bench only: an encoder that notes the time at both ends of every pass, by the pass's label.
const MOST = 96; // passes in one picture

/** null if the card cannot tell the time. */
export function createTimer(device) {
  if (!device.features.has('timestamp-query')) return null;
  const U = GPUBufferUsage, times = device.createQuerySet({ type: 'timestamp', count: 2 * MOST }), size = 16 * MOST;
  const taken = device.createBuffer({ size, usage: U.QUERY_RESOLVE | U.COPY_SRC }), sum = new Map(), idle = [];
  let labels = [], pictures = 0, on = false;
  const wrap = (encoder) => {
    labels = [];
    const timed = (begin) => (d = {}) => {
      if (labels.length >= MOST) return begin.call(encoder, d);
      const at = 2 * labels.push(d.label || 'other') - 2;
      return begin.call(encoder, { ...d, timestampWrites: { querySet: times, beginningOfPassWriteIndex: at, endOfPassWriteIndex: at + 1 } });
    };
    const own = { beginRenderPass: timed(encoder.beginRenderPass), beginComputePass: timed(encoder.beginComputePass) };
    return new Proxy(encoder, { get: (e, k) => own[k] ?? (typeof e[k] === 'function' ? e[k].bind(e) : e[k]) });
  };
  return {
    start() { sum.clear(); pictures = 0; on = true; },
    stop() { on = false; },
    /** The encoder of one picture. Its finish() stays; call done(encoder) before and read() after it has been sent. */
    open: () => (on ? wrap(device.createCommandEncoder()) : device.createCommandEncoder()),
    done(encoder) {
      if (!on || !labels.length) return () => {};
      const to = idle.pop() ?? device.createBuffer({ size, usage: U.COPY_DST | U.MAP_READ }), of = labels;
      encoder.resolveQuerySet(times, 0, 2 * of.length, taken, 0); encoder.copyBufferToBuffer(taken, 0, to, 0, 16 * of.length);
      return () => to.mapAsync(GPUMapMode.READ).then(() => {
        const t = new BigUint64Array(to.getMappedRange(0, 16 * of.length)), own = new Map();
        of.forEach((label, i) => { const ms = Number(t[2 * i + 1] - t[2 * i]) / 1e6; if (ms >= 0 && ms < 1e4) own.set(label, (own.get(label) ?? 0) + ms); });
        for (const [label, ms] of own) sum.set(label, (sum.get(label) ?? 0) + ms);
        pictures++; to.unmap(); idle.push(to);
      }, () => {});
    },
    /** label -> ms in one picture, on average. */
    get result() { return Object.fromEntries([...sum].map(([k, ms]) => [k, +(ms / Math.max(1, pictures)).toFixed(2)]).sort((a, b) => b[1] - a[1])); },
    get pictures() { return pictures; },
  };
}
