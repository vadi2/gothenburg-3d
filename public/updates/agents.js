// Which agent has which subject, in plain words, for updates.html. From TASKS.md and "Who builds which house" in CLAUDE.md.
// A number that is missing here is shown as "T76" alone.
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
  T51: 'Johanneberg', T52: 'Guldheden', T53: 'southern Krokslätt', T54: 'Skår, Kallebäck and the eastern edge', T55: 'Överås, Skår and Kallebäck',
  T56: 'east of Torpa', T57: 'Högsbo', T58: 'comparing the southern districts with photos', T59: 'Landala and east Mölndal', T60: 'Sahlgrenska and Annedalskyrkan',
  T61: 'Änggården', T62: 'Toltorp', T63: 'Toltorp and Mölndal', T64: 'northern Skår', T65: 'northern Krokslätt',
  T66: 'Kärralund', T67: 'Torpa and Björkekärr', T68: 'Kålltorp', T69: 'northern Grimmered', T70: 'southern Grimmered',
  T71: 'checking houses from the street', T72: 'Brunnsbo', T73: 'Slätta Damm', T74: 'Härlanda', T75: 'walking',
  T76: 'which tram runs where', T77: 'the city from above', T78: 'Hagabadet', T79: 'Rambergsskolan',
  T99: 'coordinating half of the districts', T103: 'a new way of drawing', T104: 'the clue hunt',
  T120: 'histories of buildings',
  coordinator: 'Coordinator', other: 'Another agent',
};

/** "T07, houses", or a neutral name, in the language of the visitor. */
export const agentName = (id) => (!/^T\d/.test(id) ? t(AGENTS[id] ?? AGENTS.other) : AGENTS[id] ? `${id}, ${t(AGENTS[id])}` : id);
