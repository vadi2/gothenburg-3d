// Gives flat canvas drawings some volume: whatever is filled with a plain colour is filled again with light and
// shade, as if lamps hung above and a little to the left. Done once while the atlas is drawn, so it costs no frame time.
const LIGHT = (a) => `rgba(255,246,226,${a})`, DARK = (a) => `rgba(24,14,10,${a})`;

/** Make fillRect and fill of the 2D context `c` shade what they draw. Things under 5 px and see-through colours stay flat. */
export function shaded(c) {
  const P = CanvasRenderingContext2D.prototype;
  let x0, y0, x1, y1, round;
  const grow = (x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); };
  const plain = () => typeof c.fillStyle === 'string' && c.fillStyle[0] === '#';
  const again = (stops, gradient, paint) => {
    const flat = c.fillStyle;
    for (const [at, col] of stops) gradient.addColorStop(at, col);
    c.fillStyle = gradient; paint(); c.fillStyle = flat;
  };
  c.beginPath = () => { x0 = y0 = Infinity; x1 = y1 = -Infinity; round = true; P.beginPath.call(c); };
  c.moveTo = (x, y) => { grow(x, y); P.moveTo.call(c, x, y); };
  c.lineTo = (x, y) => { round = false; grow(x, y); P.lineTo.call(c, x, y); };
  c.quadraticCurveTo = (a, b, x, y) => { round = false; grow(x, y); P.quadraticCurveTo.call(c, a, b, x, y); };
  c.arc = (x, y, r, ...rest) => { grow(x - r, y - r); grow(x + r, y + r); P.arc.call(c, x, y, r, ...rest); };
  c.ellipse = (x, y, a, b, ...rest) => { grow(x - a, y - b); grow(x + a, y + b); P.ellipse.call(c, x, y, a, b, ...rest); };
  c.fill = () => {
    P.fill.call(c);
    const w = x1 - x0, h = y1 - y0;
    if (!plain() || Math.min(w, h) < 5) return;
    const paint = () => P.fill.call(c);
    if (round) {
      const r = Math.max(w, h) / 2, x = (x0 + x1) / 2, y = (y0 + y1) / 2;
      again([[0, LIGHT(0.2)], [0.45, LIGHT(0.03)], [0.55, DARK(0.02)], [1, DARK(0.32)]], c.createRadialGradient(x - r * 0.3, y - r * 0.42, 0, x - r * 0.1, y - r * 0.15, r * 1.15), paint);
    } else again([[0, DARK(0.16)], [0.2, DARK(0.01)], [0.36, LIGHT(0.07)], [0.6, DARK(0.03)], [1, DARK(0.28)]], c.createLinearGradient(x0, 0, x1, 0), paint);
  };
  c.fillRect = (x, y, w, h) => {
    P.fillRect.call(c, x, y, w, h);
    if (!plain() || Math.min(w, h) < 5 || w * h > 30000) return; // walls keep their own light
    const paint = () => P.fillRect.call(c, x, y, w, h);
    if (h > w) again([[0, DARK(0.1)], [0.2, LIGHT(0.08)], [0.6, DARK(0.02)], [1, DARK(0.22)]], c.createLinearGradient(x, 0, x + w, 0), paint);
    if (h <= w || h > 40) again([[0, LIGHT(0.14)], [Math.min(0.4, 6 / h), LIGHT(0.01)], [1, DARK(0.26)]], c.createLinearGradient(0, y, 0, y + h), paint);
  };
  return c;
}
