// Which agent has which subject, in plain words, for updates.html. From TASKS.md and "Who builds which house" in CLAUDE.md.
// A number that is missing here is shown as "T59" alone.
import { t } from '../language/i18n.js';

export const AGENTS = {
  T01: 'hills and ground', T02: 'trees', T03: 'riding everywhere', T04: 'the rider and the bike', T05: 'faster loading',
  T06: 'smooth riding', T07: 'houses', T08: 'river and harbour', T09: 'monuments and squares', T10: 'trams',
  T11: 'tram wires', T12: 'boats', T13: 'people', T14: 'cars and buses', T15: 'shops and cafés',
  T16: 'streets', T17: 'bridges and quays', T18: 'sky and light', T19: 'map', T20: 'sound',
  T21: 'touch and camera', T22: 'tests and publishing', T23: 'old houses and named buildings', T24: 'ramps and junctions', T25: 'finding faults',
  T26: 'materials', T27: 'the film', T28: 'suburbs and gardens', T29: 'studying photos', T30: 'getting unstuck',
  T31: 'speed', T32: 'districts', T33: 'landshövdingehus', T34: 'modelled parts', T35: 'Chalmers, Guldheden and Högsbo',
  T36: 'Nordstan and Kvillebäcken', T37: 'trying out Blender', T38: 'close-ups', T39: 'Majorna and Masthugget', T40: 'the old town, Vasastaden and Avenyn',
  T41: 'Gårda, Olskroken and Gamlestaden', T42: 'Johanneberg, Krokslätt and Örgryte', T43: 'Lindholmen, Lundby and Ringön', T44: 'heights and roofs', T45: 'street layout',
  T46: 'parks and woods', T47: 'Haga, Linnéstaden and Annedal', T48: 'Eriksberg and western Hisingen', T49: 'bike paths', T50: 'showing what improved',
  T51: 'Johanneberg and Landala', T52: 'Guldheden and Änggården', T53: 'Krokslätt', T54: 'Skår and Kallebäck', T55: 'Överås and Kärralund',
  T56: 'Kålltorp, Torpa and Björkekärr', T57: 'Högsbo and Grimmered', T58: 'comparing the southern districts with photos',
  T120: 'histories of buildings',
  coordinator: 'Coordinator', other: 'Another agent',
};

/** "T07, houses", or a neutral name, in the language of the visitor. */
export const agentName = (id) => (!/^T\d/.test(id) ? t(AGENTS[id] ?? AGENTS.other) : AGENTS[id] ? `${id}, ${t(AGENTS[id])}` : id);
