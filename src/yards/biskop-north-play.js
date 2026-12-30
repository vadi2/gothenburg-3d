// The playground (-4045, -2010) and the preschool's yard (-3987, -2005) in the north of Norra Biskopsgården (T59), after the city's aerial photo of 2025 (CC0), to about half a metre.
// Where each thing stands is seen; which sort it is, is a guess from its shadow. The ground under them: pipeline/biskop_courts.py.
import { placesOf } from './skar-play.js';

const PLACES = [
  [-4043, -2007, 14, [['swings', -4035.9, -2010.6, 0.48, 0.5, 2], ['rocker', -4049.9, -2010.3, 0.3, 0.5, 1], ['pyramid', -4047.8, -2004.8, 0.4, 0.5, 2]]],
  [-4069, -2022, 8, [['swings', -4070.4, -2024.2, -0.5, 0.4, 1], ['tower', -4067.4, -2018.4, 0.6, 0.5, 0]]],
  [-3985, -2006, 14, [['tower', -3987.7, -1999.3, 0.4, 0.5, 2], ['rocker', -3986.4, -2003.6, 1.1, 0.5, 0], ['sandpit', -3981, -2012.7, 0.4, 0.5, 1], ['rocker', -3983.2, -2020.4, 0.2, 0.5, 0]]],
];
export const biskopNorthPlay = (ctx) => placesOf(ctx, PLACES);
