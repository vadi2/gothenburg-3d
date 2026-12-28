// The oval of gravel in the wood behind the villas at (-4819, 6172), with a low rim of timber and two low walls (T70). Off the city's aerial photo of 2025 (CC0); what it was made for is not known. m, x east and z south.
const GRAVEL = '#a89d8a', WOOD = '#6f5f4b', DARK = '#3f3a37';
const WEST = [[-4832, 6171.8], [-4828, 6167.6]], SOUTH = [[-4807, 6195.6], [-4814.5, 6201]];
const RIM = [[-4828, 6167.6], [-4825, 6166.9], [-4820.5, 6167], [-4815, 6170], [-4810, 6174], [-4806.5, 6178.3], [-4804.2, 6184], [-4803.8, 6190], [-4805, 6194], [-4807, 6195.6]];

export const COURTS = [[GRAVEL, [WEST[0], ...RIM, SOUTH[1], [-4822, 6199], [-4829, 6193], [-4830.5, 6185], [-4829.5, 6180], [-4831, 6174]]]];

/** A low beam or wall from one point to the other. */
const edge = ([x, z], [u, w], wide, tall, colour) => [(x + u) / 2, (z + w) / 2, Math.hypot(u - x, w - z) + wide, wide, tall, (Math.atan2(z - w, u - x) * 180) / Math.PI, colour];
export const BLOCKS = [...RIM.slice(1).map((end, i) => edge(RIM[i], end, 0.2, 0.25, WOOD)), edge(...WEST, 0.3, 0.6, DARK), edge(...SOUTH, 0.3, 0.6, DARK)];
