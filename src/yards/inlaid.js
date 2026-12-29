/**
 * Courts for far/<place>.js that lie in one another, as a lawn in paving: `inlaid(court, ...others)`, where each of the others is a court or an `inlaid(…)` again and lies wholly inside the first.
 * The first gets a hole for each. Two courts one above the other are cut into other triangles, so on uneven ground the lower one comes through in patches.
 */
export const inlaid = (court, ...others) => {
  const lists = others.map((one) => (Array.isArray(one[0]) ? one : [one]));
  return [[...court, ...lists.map(([[, ring]]) => ring)], ...lists.flat()];
};
