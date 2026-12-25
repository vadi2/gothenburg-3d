const OVERHEAD = 3; // m
/** Height at x,z of a street that lies on the ground. ctx.heightAt() alone says how high the bridge above it is, and the kerbs and lines of the street lay across that. */
export function streetY(ctx, x, z) {
  const y = ctx.heightAt(x, z), ground = ctx.groundAt?.(x, z) ?? y;
  return y - ground > OVERHEAD ? ground : y;
}
