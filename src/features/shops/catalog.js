// What kind of shop each Overture place category becomes, and the invented names on the signs.
// Every name here is made up: real names from places.json are never displayed.

/**
 * type: { front: shop-window drawing, icon: hanging-sign drawing, bg/fg: sign colours,
 *         awning: chance of an awning, board: pavement-sign texts, tables: outdoor seating chance, names }
 */
export const TYPES = {
  bageri: { front: 'bread', icon: 'pretzel', bg: '#704b2e', fg: '#ffe9c4', awning: 0.8, board: ['Färska|bullar', 'Dagens|bröd'], tables: 0.3,
    names: 'Fiskmåsens Bageri|Bageri Knaperkant|Vetebullens Hembageri|Degknådarn|Kardemumma & Råg|Limpan på Hörnet|Smulans Konditori|Bageri Mjöldamm' },
  kafe: { front: 'cafe', icon: 'cup', bg: '#24473e', fg: '#fff3d9', awning: 0.7, board: ['Fika|45:-', 'Kaffe &|kanelbulle'], tables: 0.8,
    names: 'Kafé Duggregn|Kafé Påtår|Kaffestugan Tretår|Spårvagnskaféet|Kafé Motvind|Fikarummet Ankan|Kafé Sill & Socker|Bönan & Koppen|Kafé Medvind|Fiket vid Kröken|Kafé Tvåskeden|Kafé Regnrocken|Kaffestugan Dopparn|Fikarummet Smulan' },
  restaurang: { front: 'dining', icon: 'cutlery', bg: '#562529', fg: '#f7e3b5', awning: 0.45, board: ['Dagens|lunch', 'Räksmörgås|i dag'], tables: 0.5,
    names: 'Krog Kapten Kummel|Räkan & Dillen|Matsal Fyrskeppet|Matsalen Tjugotvå|Kastrullkrogen|Köttbullekällarn|Krogen Blåmusslan|Sillbordet|Nudelkoket|Kryddkvarnens Kök|Curry & Kanel|Krog Olivkvisten|Husmans Hörna|Gräddfil & Lax|Matsal Barlasten|Krog Tranlampan|Pannkaksloftet|Ärtsoppans Vänner|Krogen Halva Slanten|Dillkronans Matsal|Rotmosens Kök|Matsal Månskenet|Krog Fyra Gafflar|Stekpannan & Son|Gaffelbiten Elva' },
  snabbmat: { front: 'cafe', icon: 'pizza', bg: '#923f32', fg: '#fff6df', awning: 0.4, board: ['Varm|korv', 'Pizza|& sallad'], tables: 0.3,
    names: 'Pizzeria Tre Tomater|Pizzeria Ugnsgubben|Falafel Fyren|Korvkiosken Senap|Burgarbåset|Korvkiosken Gurkan|Pizzeria Kaprisen|Falafel Fikonet|Burgarkajutan' },
  bar: { front: 'bottles', icon: 'glass', bg: '#1f2a24', fg: '#e8b84a', awning: 0.15, board: ['Öppet|till sent', 'Quiz|i kväll'], tables: 0.35,
    names: 'Pub Ankarkättingen|Ölstugan Skummet|Bar Barometern|Vinstugan Korkskruven|Puben Torra Tunnan|Bar Månstrimman|Humlekällarn|Pub Skeva Masten|Bar Tidvattnet|Bar Dimhornet|Puben Våta Vanten|Ölstugan Korken|Vinstugan Druvklasen' },
  mode: { front: 'clothes', icon: 'shirt', bg: '#22242b', fg: '#ffffff', awning: 0.3, board: ['Rea!', 'Nytt|för våren'], tables: 0,
    names: 'Kappa & Krage|Trådrullen Mode|Modehuset Ylle|Modeboden Snöret|Klädkammaren Kofta|Regnrocksboden|Herrkläder Hängslet|Klädboden Kullen|Butik Blåtyg|Butik Knapphålet|Rock & Revers|Kofta & Krage|Butik Lösa Tråden|Stass & Stärkelse|Butik Fodret' },
  frisor: { front: 'salon', icon: 'scissors', bg: '#e6dfd0', fg: '#7c2f45', awning: 0.25, board: ['Drop-in|klipp', 'Lediga|tider'], tables: 0,
    names: 'Salong Saxpaus|Frisör Lockarna|Klipp & Kamning|Barberare Mustasch|Hårstugan Spolen|Salong Snedlugg|Frisör Glanslock|Salong Daggdroppe|Salong Sneda Luggen|Lugg & Lock|Hårsalong Virveln|Klipparn i Porten' },
  halsa: { front: 'waiting', icon: 'leaf', bg: '#dbe4d3', fg: '#33543c', awning: 0.1, board: ['Välkommen|in'], tables: 0,
    names: 'Massage Muskelmjuk|Yoga Stilla Vatten|Friskvård Andhämtning|Fotvård Lätta Steg' },
  livs: { front: 'grocery', icon: 'apple', bg: '#326838', fg: '#fff8dc', awning: 0.75, board: ['Färsk|frukt', 'Jordgubbar|2 för 60'], tables: 0,
    names: 'Livs på Kullen|Kvarterslivs Kålroten|Ostboden Hålet|Fruktboden Klyftan|Närbutik Nattugglan|Delikatess Dillkronan' },
  blommor: { front: 'flowers', icon: 'flower', bg: '#ebd7d7', fg: '#8a2f55', awning: 0.8, board: ['Tulpaner|59:-', 'Buketter'], tables: 0, buckets: 1,
    names: 'Blomsterboden Vallmo|Blommor & Humlor|Florist Förgätmigej|Tulpanlökens Blommor|Presentboden Rosetten' },
  bok: { front: 'books', icon: 'book', bg: '#28364e', fg: '#f3dfae', awning: 0.4, board: ['Pocket|4 för 3', 'Högläsning|lördag'], tables: 0,
    names: 'Bokhandel Hundörat|Bokboden Kapitel Ett|Antikvariat Pärmen|Bokkällaren Eselsörat|Bokhandel Läslampan' },
  cykel: { front: 'bikes', icon: 'bike', bg: '#a88a42', fg: '#1d1d1f', awning: 0.3, board: ['Punka?|Vi lagar', 'Vårservice'], tables: 0,
    names: 'Cykelverkstad Ekern|Cykelverkstan Kedjan|Cykelboden Pinglan|Velo Västan|Punka & Pump|Sportboden Löpsteget' },
  jarn: { front: 'home', icon: 'hammer', bg: '#71332b', fg: '#fff0d8', awning: 0.3, board: ['Nycklar|kopieras', 'Målarfärg'], tables: 0,
    names: 'Järnhandel Tumspiken|Skruv & Mutterboden|Färghandel Penseln|Möbelmakeriet Kvisten|Heminredning Hyllplanet|Kakelboden Fogen|Lampboden Skenet' },
  elektronik: { front: 'screens', icon: 'bolt', bg: '#284169', fg: '#ffffff', awning: 0.05, board: ['Vi lagar|mobiler'], tables: 0,
    names: 'Radiohuset Volten|Mobillagarn Pixeln|Elektronik Sladden|Datorboden Muspekaren' },
  apotek: { front: 'pharmacy', icon: 'cross', bg: '#dae7dd', fg: '#1f6b46', awning: 0.1, board: ['Öppet|10–18'], tables: 0,
    names: 'Apotek Salvburken|Apotek Mortelstöten|Apotek Kamomillen|Hälsokost Nyponet' },
  optiker: { front: 'glasses', icon: 'glasses', bg: '#23424c', fg: '#ffffff', awning: 0.1, board: ['Synprov|i dag'], tables: 0,
    names: 'Optiker Skarpsyn|Glasögonboden Skalmen|Optik Linslusen' },
  bank: { front: 'office', icon: 'coin', bg: '#30343c', fg: '#e6cf96', awning: 0, board: [], tables: 0,
    names: 'Sparkontoret Slanten|Bankkontor Spargrisen|Växelkontoret Öret' },
  galleri: { front: 'gallery', icon: 'palette', bg: '#e8e4da', fg: '#26262a', awning: 0, board: ['Vernissage', 'Fri|entré'], tables: 0,
    names: 'Galleri Penseldraget|Galleri Blå Skymning|Ateljé Terpentin|Galleri Snedhängt|Konstboden Kladden' },
  second: { front: 'clothes', icon: 'shirt', bg: '#995b3a', fg: '#fff1cf', awning: 0.45, board: ['Fynda!', 'Allt|50:-'], tables: 0,
    names: 'Andra Varvet Second Hand|Loppis Fyndlådan|Retroboden Teak|Vindsfyndet|Begagnat & Bra' },
  leksaker: { front: 'toys', icon: 'ball', bg: '#994541', fg: '#fff4c2', awning: 0.6, board: ['Spelkväll|torsdag'], tables: 0,
    names: 'Leksaksboden Snurran|Spelbutiken Sexan|Hobbyhörnan Limtuben' },
  hotell: { front: 'lobby', icon: 'bed', bg: '#2b2440', fg: '#f0d58c', awning: 0.7, board: [], tables: 0,
    names: 'Hotell Fyrvaktarn|Hotell Västerdyning|Pensionat Kudden|Hotell Skutseglet|Vandrarhem Kojplatsen' },
  gym: { front: 'gym', icon: 'dumbbell', bg: '#17191d', fg: '#c8e650', awning: 0, board: ['Prova|gratis'], tables: 0,
    names: 'Gym Hantelhallen|Träningslokalen Svettis|Klätterhallen Greppet|Gym Armhävningen' },
  djur: { front: 'pets', icon: 'paw', bg: '#3d6d76', fg: '#fff3d9', awning: 0.4, board: ['Hundar|välkomna'], tables: 0,
    names: 'Djurboden Tassavtryck|Hundtrim Pälsen|Zoohandel Guldfenan' },
  kontor: { front: 'office', icon: 'key', bg: '#3b4148', fg: '#f2f2ee', awning: 0, board: [], tables: 0,
    names: 'Advokatbyrå Paragraftecknet|Arkitektkontor Vinkelhaken|Mäklarhuset Nyckelknippan|Redovisning Kolumnen|Reklambyrån Pennvässaren|Ingenjörsfirman Räknestickan|Bokföring Kvittot' },
  klinik: { front: 'waiting', icon: 'tooth', bg: '#d3e4ea', fg: '#1d4f66', awning: 0, board: [], tables: 0,
    names: 'Tandläkare Molaren|Tandvård Gaddarna|Mottagningen Plåstret|Klinik Stetoskopet' },
  resa: { front: 'lobby', icon: 'compass', bg: '#295e73', fg: '#fff6d6', awning: 0.2, board: ['Sista|minuten'], tables: 0,
    names: 'Resebyrå Kompassnålen|Resebyrå Badbyxan' },
  tvatt: { front: 'clothes', icon: 'shirt', bg: '#d2e1e8', fg: '#274b66', awning: 0.2, board: ['Skjortor|5 för 4'], tables: 0,
    names: 'Kemtvätt Såpbubblan|Skrädderi Nålsögat|Kvarterstvätten Löddret' },
  musik: { front: 'music', icon: 'note', bg: '#33222b', fg: '#f2c46d', awning: 0.1, board: ['Strängar|& stråkar'], tables: 0,
    names: 'Musikhandel Plektrumet|Pianomagasinet Tangenten' },
  tryck: { front: 'office', icon: 'book', bg: '#e0e0e0', fg: '#c0282d', awning: 0, board: ['Kopior|2:-'], tables: 0,
    names: 'Tryckeriet Svärtan|Kopieringsboden Pappret' },
};
for (const t of Object.values(TYPES)) t.names = t.names.split('|');

/** Overture basic_category -> type, or [type, share kept] when many of them sit upstairs, not in a shop. */
const MAP = {
  restaurant: 'restaurang', casual_eatery: 'restaurang', food_and_drink: 'restaurang',
  fast_food_restaurant: 'snabbmat', food_court: 'snabbmat',
  cafe: 'kafe', coffee_shop: 'kafe', smoothie_juice_bar: 'kafe', non_alcoholic_beverage_venue: 'kafe',
  bar: 'bar', lounge: 'bar', brewery: 'bar', alcoholic_beverage_venue: 'bar', dance_club: 'bar', music_venue: 'bar',
  fashion_and_apparel_store: 'mode', department_store: 'mode', shopping: 'mode', specialty_store: 'mode',
  personal_or_beauty_service: ['frisor', 0.7], personal_care_and_beauty_store: 'frisor',
  wellness_service: ['halsa', 0.4], complementary_and_alternative_medicine: ['halsa', 0.4], fitness_studio: 'gym', gym: ['gym', 0.6],
  food_and_beverage_store: 'livs', convenience_store: 'livs', flowers_and_gifts_store: 'blommor',
  books_music_and_video_store: 'bok', library: 'bok', sporting_goods_store: 'cykel', recreational_equipment_rental: 'cykel',
  hardware_home_and_garden_store: 'jarn', electronics_store: 'elektronik', office_supply_store: 'tryck', printing_service: ['tryck', 0.6],
  pharmacy_and_drug_store: 'apotek', vision_or_eye_care_clinic: 'optiker', bank_or_credit_union: 'bank', financial_service: ['bank', 0.2],
  art_gallery: 'galleri', arts_and_crafts_space: 'galleri', second_hand_store: 'second', discount_store: 'second',
  toys_and_games_store: 'leksaker', arts_crafts_and_hobby_store: 'leksaker', gaming_venue: 'leksaker',
  hotel: 'hotell', lodging: ['hotell', 0.5], bed_and_breakfast: 'hotell',
  animal_and_pet_store: 'djur', animal_or_pet_service: 'djur', dental_clinic: ['klinik', 0.6], medical_service: ['klinik', 0.4],
  travel_service: ['resa', 0.4], laundry_service: 'tvatt', musical_instrument_and_pro_audio_store: 'musik',
  real_estate_service: ['kontor', 0.35], design_service: ['kontor', 0.3], attorney_or_law_firm: ['kontor', 0.3],
  professional_service: ['kontor', 0.2],
};

// Seen on photos (docs/reference), by the place's position in places.json: what it is, and the paint of the long tables outside.
export const KNOWN = {
  '-29838,-25224': { type: 'kafe', paint: '#2c5c8e' }, // the café at Mariagatan's corner
};

/** Shop type for a place, or null. `roll` is a stable 0..1 number for that place. */
export function typeFor(category, roll) {
  const m = MAP[category];
  if (!m) return null;
  if (typeof m === 'string') return category === 'food_and_beverage_store' && roll < 0.45 ? 'bageri' : m;
  return roll < m[1] ? m[0] : null;
}

// Places data is patchy: real shopping streets have rows of shops where it lists only a few. On these streets,
// that share of the still-empty facades gets an invented shop from the street's typical mix. A third number: only north of that z, homes begin there.
const HAGA = ['kafe', 'kafe', 'bageri', 'second', 'blommor', 'jarn', 'galleri', 'mode', 'leksaker', 'bok', 'livs', 'restaurang'];
const CITY = ['mode', 'mode', 'mode', 'kafe', 'restaurang', 'bok', 'optiker', 'elektronik', 'jarn', 'frisor', 'blommor', 'apotek'];
const LOCAL = ['restaurang', 'bar', 'kafe', 'frisor', 'livs', 'second', 'cykel', 'bageri', 'musik', 'blommor', 'tvatt', 'snabbmat'];
const SQUARE = ['livs', 'frisor', 'blommor', 'kafe', 'tvatt', 'optiker', 'bok', 'snabbmat', 'bageri'];
export const SHOPPING_STREETS = {
  'Haga Nygata': [0.8, HAGA], 'Linnégatan': [0.55, LOCAL, 1230], 'Andra Långgatan': [0.6, LOCAL], 'Första Långgatan': [0.35, LOCAL],
  'Kungsgatan': [0.75, CITY], 'Vallgatan': [0.6, CITY], 'Korsgatan': [0.7, CITY], 'Magasinsgatan': [0.6, CITY], 'Fredsgatan': [0.7, CITY],
  'Södra Larmgatan': [0.5, CITY], 'Kungsportsavenyen': [0.6, ['restaurang', 'restaurang', 'kafe', 'bar', 'mode', 'hotell']],
  'Vasagatan': [0.35, LOCAL], 'Karl Johansgatan': [0.35, LOCAL],
  'Doktor Fries torg': [1, SQUARE], 'Chapmans Torg': [1, SQUARE], 'Guldhedstorget': [1, SQUARE],
  'Kyrkbytorget, inside': [1, SQUARE], // the street of that name also runs behind the houses, where there are none
};
/** Squares with shops all round, as lines down their middle: a street in the data has its name, a paved square has none. */
export const SHOPPING_SQUARES = [
  { t: 'road', n: 'Guldhedstorget', p: [353, -19677, -123, -20498] }, // the rows south-east of it
  { t: 'road', n: 'Doktor Fries torg', p: [2790, -26190, 3240, -25660] },
  { t: 'road', n: 'Kyrkbytorget, inside', p: [-35300, 5490, -35570, 4610] }, // the west side
  { t: 'road', n: 'Kyrkbytorget, inside', p: [-35195, 4470, -35085, 4985, -34900, 5225, -34700, 5170] }, // the east side and the corner north of it
];
