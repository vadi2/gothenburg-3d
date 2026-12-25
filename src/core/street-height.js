const OVERHEAD = 3; // m
/** Height at x,z of what lies or stands on the ground: a street, a tree. ctx.heightAt() alone says how high the bridge above it is: kerbs and lines lay across bridges, and a tree stood on Älvsborgsbron. */
export function streetY(ctx, x, z) {
  const y = ctx.heightAt(x, z), ground = ctx.groundAt?.(x, z) ?? y;
  return y - ground > OVERHEAD ? ground : y;
}
