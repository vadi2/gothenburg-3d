const OVERHEAD = 3; // m
/** Height at x,z of what lies or stands on the ground: a street, a tree. ctx.heightAt() alone says how high the bridge above it is: kerbs and lines lay across bridges, and a tree stood on Älvsborgsbron. */
export function streetY(ctx, x, z) {
  const y = ctx.heightAt(x, z), ground = ctx.groundAt?.(x, z) ?? y;
  return y - ground > OVERHEAD ? ground : y;
}
const BESIDE = 8; // m
/** The same for what people set down, a bin or a sign: it is on the bridge where water lies below, or no street that it could belong to. */
export function thingY(ctx, x, z) {
  const y = ctx.heightAt(x, z), low = streetY(ctx, x, z);
  return low !== y && (ctx.bridges?.deckUnder(x, z)?.piece.a.wet || !ctx.nearestRoad(x, z, BESIDE, (s) => !s.bridge)) ? y : low;
}
/** The same for what is drawn on the bare ground wherever it is, like guard rails. For `foot` in ctx.posts. */
export const groundY = (ctx, x, z) => ctx.groundAt?.(x, z) ?? ctx.heightAt(x, z);
