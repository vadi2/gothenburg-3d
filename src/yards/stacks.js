// What lies in heaps and stands in rows on the yards of works, as blocks for the lists of far/<place>.js (T57).

/** A stack of piles: a core that stops a bike, and the piles round it, each of its own length and height. */
export const stack = (x, z, long, wide, tall, turn, tones) => {
  const n = Math.round(wide / 0.55), a = (turn * Math.PI) / 180;
  return [[x, z, long - 1.5, wide - 0.5, tall - 0.15, turn, tones[1]], ...Array.from({ length: n }, (_, k) => {
    const aside = (k + 0.5) * (wide / n) - wide / 2, on = Math.sin(k * 2.4 + x) * 0.5; // m: along the stack
    return [x + Math.sin(a) * aside + Math.cos(a) * on, z + Math.cos(a) * aside - Math.sin(a) * on, long - 0.6 * (k % 3), 0.42, tall - 0.12 * ((k * 2) % 3), turn, tones[(k + (k >> 2)) % 3], 0];
  })];
};
export const container = (x, z, turn, colour) => [x, z, 6.1, 2.5, 2.6, turn, colour];
/** A trailer of a lorry, parked: the box, which floats, and what carries it, which stops a bike. */
export const trailer = (x, z, turn, colour = '#dfe1df') => [[x, z, 13.4, 2.5, 2.8, turn, colour, 1.15], [x, z, 12, 2.1, 1.2, turn, '#3c4247']];
/** A plain block inside each skip and pack of a list of GOODS that has a size: their models are drawn only near the rider, this from the air too. */
export const cores = (goods) => goods.flatMap(([kind, x, z, turn, colour, long, wide]) => ({ skip: [[x, z, long - 1.2, wide - 0.4, 0.7, turn, colour]], timber: [[x, z, long - 0.4, wide - 0.25, 0.95, turn, colour]] })[kind] ?? []);
