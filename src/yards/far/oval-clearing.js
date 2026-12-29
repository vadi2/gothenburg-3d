// The oval of gravel in the wood behind the villas at (-4819, 6172), with a low rim of timber and two low walls (T70). Off the city's aerial photo of 2025 (CC0); what it was made for is not known. m, x east and z south.
import { boards } from '../yard-things.js';

const GRAVEL = '#a89d8a', WOOD = '#6f5f4b', DARK = '#3f3a37';
const WEST = [[-4832, 6171.8], [-4828, 6167.6]], SOUTH = [[-4807, 6195.6], [-4814.5, 6201]];
const RIM = [[-4828, 6167.6], [-4825, 6166.9], [-4820.5, 6167], [-4815, 6170], [-4810, 6174], [-4806.5, 6178.3], [-4804.2, 6184], [-4803.8, 6190], [-4805, 6194], [-4807, 6195.6]];

export const COURTS = [[GRAVEL, [WEST[0], ...RIM, SOUTH[1], [-4822, 6199], [-4829, 6193], [-4830.5, 6185], [-4829.5, 6180], [-4831, 6174]]]];

export const BLOCKS = [...boards(WOOD, 0.25, 0.2, RIM), ...boards(DARK, 0.6, 0.3, WEST), ...boards(DARK, 0.6, 0.3, SOUTH)];
