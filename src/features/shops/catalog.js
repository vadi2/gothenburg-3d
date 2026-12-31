// What kind of shop each Overture place category becomes, and the invented names on the signs.
// Every name here is made up: real names from places.json are never displayed.

import { looksFor } from './signs.js';

/**
 * type: { front: shop-window drawing,
 *         awning: chance of an awning, board: pavement-sign texts, tables: outdoor seating chance, names }
 */
export const TYPES = {
  bageri: { front: 'bread', awning: 0.8, board: ['Färska|bullar', 'Dagens|bröd'], tables: 0.3,
    names: 'Fiskmåsens Bageri|Bageri Knaperkant|Vetebullens Hembageri|Degknådarn|Kardemumma & Råg|Limpan på Hörnet|Smulans Konditori|Bageri Mjöldamm|Bageri|Konditori|Surdegsbageriet Skorpan|Konditori Mandelmassan|Bageri Brödspaden|Brödboden Kavring|Bageri Jästklumpen|Konditori Vaniljstången|Hembageriet Bakplåten|Konditori Mazarinen|Brödstugan Kaveln|Bageri Rågkornet|Konditori Sockerkringlan' },
  kafe: { front: 'cafe', awning: 0.7, board: ['Fika|45:-', 'Kaffe &|kanelbulle', 'Hembakat|i dag'], tables: 0.8,
    names: 'Kafé Duggregn|Kafé Påtår|Kaffestugan Tretår|Spårvagnskaféet|Kafé Motvind|Fikarummet Ankan|Kafé Sill & Socker|Bönan & Koppen|Kafé Medvind|Fiket vid Kröken|Kafé Tvåskeden|Kafé Regnrocken|Kaffestugan Dopparn|Fikarummet Smulan|Kafé|Kafé & Konditori|Kafé Skedbladet|Kafé Gryningsljus|Espressobaren Knappen|Kafé Sockerbiten|Rosteriet Rökridån|Kafé Vita Servetten|Fikarummet Tretton|Kafé Mellanmålet|Tehuset Kannan|Kafé Kaffesumpen|Kafé Skorpan|Kafé Mjölkskummet|Kaffebaren Droppen|Kafé Tredje Bullen|Rosteriet Mörkrost|Kafé Novemberdis|Kafé Tekittel|Kafé Drömkakan|Kaffestugan Bryggkannan|Kafé Hörnsoffan|Kafé Lilla Slurken|Kafé Bondkakan|Kafé Paraplyet|Kaffebaren Språngmarsch|Kafé Sju Sorter|Kafé Långsam Morgon|Rosteriet Bönsäcken|Kafé Hallongrottan' },
  restaurang: { front: 'dining', awning: 0.45, board: ['Dagens|lunch', 'Räksmörgås|i dag', 'Ärtsoppa|torsdag'], tables: 0.5,
    names: 'Krog Kapten Kummel|Räkan & Dillen|Matsal Fyrskeppet|Matsalen Tjugotvå|Kastrullkrogen|Köttbullekällarn|Krogen Blåmusslan|Sillbordet|Nudelkoket|Kryddkvarnens Kök|Curry & Kanel|Krog Olivkvisten|Husmans Hörna|Gräddfil & Lax|Matsal Barlasten|Krog Tranlampan|Pannkaksloftet|Ärtsoppans Vänner|Krogen Halva Slanten|Dillkronans Matsal|Rotmosens Kök|Matsal Månskenet|Krog Fyra Gafflar|Stekpannan & Son|Gaffelbiten Elva|Restaurang|Lunchrestaurang|Krog Sju Kastruller|Matsal Kajkanten|Krogen Sotarn|Sillsalladen|Nudlar & Näsdukar|Ramenköket Dimman|Sushi Vågskvalp|Thaiköket Lime & Lök|Taverna Getosten|Trattoria Tre Basilikor|Osteria Vitlöken|Krog Gröna Luckan|Matsal Storseglet|Krogen Filttofflan|Brasserie Måndag|Köttgrytans Kök|Mezebordet Fikonträdet|Tapas Tretton|Krog Nattskiftet|Curryköket Saffran|Matstugan Morfars|Gårdskrogen Ekorren|Soppköket Skeden|Krog Kålpudding|Krog Rödspättan|Matsal Lanternan|Krogen Trasmattan|Krog Skorstenen|Matsal Regnbågen|Köket Pepparkornet|Krog Senapskruset|Matsal Fendern|Krogen Blåställ|Bistro Kastanjen|Bistro Kopparpannan|Krog Vedspisen|Matsal Akterdäck|Krog Silverskeden|Bistro Halva Månen|Krogen Stormlyktan|Sushi Risgubben|Ramenköket Ånga|Thaiköket Citrongräs|Curryköket Lerugnen|Taverna Olivlunden|Trattoria Durumvete|Trattoria Due Limoni|Osteria Rosmarin|Tapas Fem Oliver|Grillköket Glöden|Fiskköket Rödtungan|Matsal Havtornet|Krogen Tennsoldaten|Krog Kantarellen|Matsal Björksaven|Krogen Tallkotten|Bistro Saltkaret|Krog Enbusken|Matsal Brofästet|Krogen Gjutjärnet|Gårdskrogen Humlan|Lunchköket Brickan|Krog Mandelpotatis|Matsal Västanvind' },
  snabbmat: { front: 'cafe', awning: 0.4, board: ['Varm|korv', 'Pizza|& sallad'], tables: 0.3,
    names: 'Pizzeria Tre Tomater|Pizzeria Ugnsgubben|Falafel Fyren|Korvkiosken Senap|Burgarbåset|Korvkiosken Gurkan|Pizzeria Kaprisen|Falafel Fikonet|Burgarkajutan|Pizzeria|Kebab & Grill|Grillen Tändstickan|Pizzeria Fyra Hörn|Falafel Kikärtan|Burgarboden Briochen|Grillen Pommes|Kebabköket Vitlökssås|Pizzeria Degbullen|Falafel Sesam' },
  bar: { front: 'bottles', awning: 0.15, board: ['Öppet|till sent', 'Quiz|i kväll', 'Öl & vin'], tables: 0.35,
    names: 'Pub Ankarkättingen|Ölstugan Skummet|Bar Barometern|Vinstugan Korkskruven|Puben Torra Tunnan|Bar Månstrimman|Humlekällarn|Pub Skeva Masten|Bar Tidvattnet|Bar Dimhornet|Puben Våta Vanten|Ölstugan Korken|Vinstugan Druvklasen|Pub Tre Fat|Bar Lågvatten|Ölhallen Tappkranen|Bar Femte Droppen|Vinbaren Proppen|Puben Halva Litern|Bar Nattfjärilen|Cocktailbaren Isbiten|Pub Rostiga Spiken|Ölkällaren Bjällran|Bar Hängselbyxan|Pub Mässingskranen|Ölstugan Maltsäcken|Bar Tröskeln|Vinbaren Fatkällaren|Pub Gråsuggan|Bar Olivstenen|Ölhallen Kapsylen|Vinstugan Etiketten|Bar Sista Spårvagnen|Pub Blöta Mattan|Bar Kvällssol|Ölkällaren Jästen|Bar Lyktstolpen|Bar Barlasten|Puben Skeva Bordet|Vinbaren Långa Benet' },
  mode: { front: 'clothes', awning: 0.3, board: ['Rea!', 'Nytt|för våren', '3 för 2'], tables: 0,
    names: 'Kappa & Krage|Trådrullen Mode|Modehuset Ylle|Modeboden Snöret|Klädkammaren Kofta|Ylleboden|Herrkläder Hängslet|Klädboden Kullen|Butik Blåtyg|Butik Knapphålet|Rock & Revers|Kofta & Krage|Butik Lösa Tråden|Stass & Stärkelse|Butik Fodret|Mode|Dam & Herr|Butik Vindtyget|Butik Dubbelknäppt|Garderoben Mellanplagg|Butik Lin & Linning|Kappaffären Rävkragen|Butik Randigt|Jeansboden Sömmen|Klänningsverkstan Volangen|Modehuset Manchester|Butik Vändkragen|Butik Armbågslappen|Modeboden Kardborren|Klädkammaren Galgen|Butik Fållen|Butik Pressvecket|Modehuset Mullbär|Butik Sidenvante|Butik Tweed & Tyll|Kjol & Kavaj|Butik Raglan|Butik Rät & Avig|Butik Hällan|Jeansboden Femfickan|Kappaffären Slaget|Modeboden Muddan|Butik Hissad Krage|Klädboden Kamgarn|Butik Merino|Butik Linneskåpet|Modehuset Flanell|Butik Blåsippan|Butik Ficklocket|Rockboden Ulster|Butik Gabardin|Garderoben Malmedel|Modeboden Zick & Zack|Butik Kasthäftad|Butik Kypert|Klädkammaren Linningen|Butik Fiskben|Koftboden Lammull|Butik Pepitarutan|Butik Klockad Kjol|Modehuset Taft|Butik Sista Stygnet|Butik Tolv Knappar' },
  skor: { front: 'footwear', awning: 0.3, board: ['Rea!', 'Nya skor|& väskor', 'Klackning|på dagen'], tables: 0,
    names: 'Skoboden Klacken|Skomagasinet Snörhålet|Väskboden Handtaget|Hattmakeriet Skärmen|Skor|Skomakeri Halvsulan|Skor & Väskor|Skohörnan Tåhättan|Väskor & Handskar|Skomakare|Hattboden Brättet|Skohuset Stövelskaftet|Väskmakeriet Spännet|Skoboden Plösen|Skomagasinet Skohornet|Väskboden Axelremmen|Skor Vänster & Höger|Skohörnan Kängan|Hattboden Kullen|Skohuset Träbotten|Väskor & Bälten' },
  frisor: { front: 'salon', awning: 0.25, board: ['Drop-in|klipp', 'Lediga|tider', 'Klippning|350:-'], tables: 0,
    names: 'Salong Saxpaus|Frisör Lockarna|Klipp & Kamning|Barberare Mustasch|Hårstugan Spolen|Salong Snedlugg|Frisör Glanslock|Salong Daggdroppe|Salong Sneda Luggen|Lugg & Lock|Hårsalong Virveln|Klipparn i Porten|Frisör|Damfrisering|Herrfrisör|Barberare|Salong Lugna Vågen|Frisör Saxen & Jag|Hårverkstan Tofsen|Salong Hårfint|Barberare Skäggstubb|Frisör Virvelvinden|Salong Papiljotten|Klippstugan Kammen|Salong Morgonrufs|Hårateljén Flätan|Barberare Rakkniven|Salong Lilla Locken|Frisör Vid Spegeln|Salong Hårknuten|Salong Håll Still|Frisör Pannluggen|Salong Kortklippt|Barberare Polisongen|Hårstugan Hårnålen|Salong Vågrät|Salong Mittbena|Frisör Sidbenan|Klipparn på Hörnet|Hårsalong Tuperat|Salong Tinningen|Frisör Bakhuvudet|Salong Lång & Kort|Barberare Raklödder|Hårateljén Slingan|Salong Hårspännet|Frisör Regnlock|Salong Kopparhår|Barberare Ansad|Salong Hästsvansen|Frisör Tre Kammar|Salong Rufs & Reda|Hårverkstan Fönen|Salong Kastvind|Salong Balsam|Salong Pagen|Barberare Vaxad|Salong Toppat|Salong Handduken|Hårstugan Knollan|Salong Ny Lugg' },
  halsa: { front: 'waiting', awning: 0.1, board: ['Välkommen|in'], tables: 0,
    names: 'Massage Muskelmjuk|Yoga Stilla Vatten|Friskvård Andhämtning|Fotvård Lätta Steg|Massage|Friskvård|Fotvård Stortån|Massage Varma Stenar|Hudvård Persikan|Yoga Långa Andetag|Massage Lugna Händer|Fotvård Lilltån|Hudvård Gurkskivan|Friskvård Mjuk Rygg|Massage Nacken|Yoga Solhälsningen|Hudvård Havregryn' },
  livs: { front: 'grocery', awning: 0.75, board: ['Färsk|frukt', 'Jordgubbar|2 för 60'], tables: 0,
    names: 'Livs på Kullen|Kvarterslivs Kålroten|Ostboden Hålet|Fruktboden Klyftan|Närbutik Nattugglan|Delikatess Dillkronan|Livsmedel|Kolonialvaror|Kvartersbutiken Luckan|Livs Tomatkistan|Matboden Lingonriset|Ostaffären Hjulet|Livs Potatissäcken|Kvarterslivs Purjolöken|Ostboden Kanten|Fruktboden Päronet|Närbutik Kvällsöppet|Delikatess Kaprisen|Livs Mjölkpaketet|Matboden Rabarber|Kvarterslivs Rödbetan|Kryddboden Muskot|Livs Bruna Bönor|Matboden Äppellådan|Närbutik Grinden|Delikatess Salamin' },
  blommor: { front: 'flowers', awning: 0.8, board: ['Tulpaner|59:-', 'Buketter'], tables: 0, buckets: 1,
    names: 'Blomsterboden Vallmo|Blommor & Humlor|Florist Förgätmigej|Tulpanlökens Blommor|Presentboden Rosetten|Blommor|Blomsterhandel|Florist Stjälken|Blomsterboden Diket|Florist Luktärten|Blommor & Blad|Blomsterboden Pionen|Florist Vattenkannan|Blomsterboden Krukan|Florist Dahlian' },
  bok: { front: 'books', awning: 0.4, board: ['Pocket|4 för 3', 'Högläsning|lördag'], tables: 0,
    names: 'Bokhandel Hundörat|Bokboden Kapitel Ett|Antikvariat Pärmen|Bokkällaren Eselsörat|Bokhandel Läslampan|Böcker|Antikvariat Hyllmetern|Serieboden Pratbubblan|Bokhandel Sista Sidan|Antikvariat Dammkornet|Bokboden Fotnoten|Bokhandel Radbrytningen|Antikvariat Hundra Band|Bokstugan Bokmärket|Bokhandel Prologen|Serieboden Rutan' },
  cykel: { front: 'bikes', awning: 0.3, board: ['Punka?|Vi lagar', 'Vårservice'], tables: 0,
    names: 'Cykelverkstad Ekern|Cykelverkstan Kedjan|Cykelboden Pinglan|Velo Västan|Punka & Pump|Sportboden Löpsteget|Cykelverkstad|Cyklar & Service|Cykelboden Bakhjulet|Cykelverkstan Slangen|Cykelverkstad Styret|Cykelboden Sadeln|Cykelverkstan Navet|Velo Medvinden|Cykelboden Trampan|Cykelverkstad Pumpslangen' },
  jarn: { front: 'home', awning: 0.3, board: ['Nycklar|kopieras', 'Målarfärg'], tables: 0,
    names: 'Järnhandel Tumspiken|Skruv & Mutterboden|Färghandel Penseln|Järnhandel|Färg & Tapet|Verktygsboden Hyveln|Järnboden Gångjärnet|Järnhandel Vinkeljärnet|Färghandel Linoljan|Verktygsboden Rörtången|Järnboden Muttern|Färghandel Burklocket|Skruvboden Kullagret' },
  inredning: { front: 'interior', awning: 0.3, board: ['Mattor|& lampor', 'Nytt|för hemmet'], tables: 0,
    names: 'Möbelmakeriet Kvisten|Heminredning Hyllplanet|Lampboden Skenet|Möbelboden Karmstolen|Inredning Vardagsrum|Mattboden Fransen|Möbler & Mattor|Belysning|Möbelboden Pinnstolen|Lampboden Skärmen|Heminredning Soffhörnet|Mattboden Varpen|Möbelmakeriet Laxstjärten|Lampboden Glödtråden|Möbelboden Fåtöljen|Heminredning Kakelugnen|Inredning Ljusstaken' },
  elektronik: { front: 'screens', awning: 0.05, board: ['Vi lagar|mobiler'], tables: 0,
    names: 'Radiohuset Volten|Mobillagarn Pixeln|Elektronik Sladden|Datorboden Muspekaren|Mobilreparation|Elektronik Kontakten|Radiohuset Antennen|Mobillagarn Laddaren|Datorboden Tangenten|Elektronik Säkringen|Radiohuset Rattskalan|Mobillagarn Skärmen' },
  apotek: { front: 'pharmacy', awning: 0.1, board: ['Öppet|10–18'], tables: 0,
    names: 'Apotek Salvburken|Apotek Mortelstöten|Apotek Kamomillen|Hälsokost Nyponet|Apotek|Apotek Droppflaskan|Apotek Pipetten|Apotek Mätglaset|Apotek Salvian|Hälsokost Blåbäret' },
  optiker: { front: 'glasses', awning: 0.1, board: ['Synprov|i dag'], tables: 0,
    names: 'Optiker Skarpsyn|Glasögonboden Skalmen|Optik Linslusen|Optiker|Optiker Långtbort|Optiker Närsynt|Optik Brännpunkten|Glasögonboden Bågen|Optiker Nedersta Raden' },
  bank: { front: 'office', awning: 0, board: [], tables: 0,
    names: 'Sparkontoret Slanten|Bankkontor Spargrisen|Växelkontoret Öret|Bank|Bankkontor Räntan|Sparkontoret Kassaboken|Bankkontor Tian' },
  galleri: { front: 'gallery', awning: 0, board: ['Vernissage', 'Fri|entré'], tables: 0,
    names: 'Galleri Penseldraget|Galleri Blå Skymning|Ateljé Terpentin|Galleri Snedhängt|Konstboden Kladden|Galleri Våt Färg|Ramar & Konst|Galleri Tomma Ramen|Galleri Ockra|Ateljé Kolstiftet|Galleri Vita Väggen|Galleri Passepartout' },
  second: { front: 'clothes', awning: 0.45, board: ['Fynda!', 'Allt|50:-'], tables: 0,
    names: 'Andra Varvet Second Hand|Loppis Fyndlådan|Retroboden Teak|Vindsfyndet|Begagnat & Bra|Second Hand|Loppis Vindskontoret|Vintageboden Axelvadden|Loppis Resväskan|Retroboden Orange|Vindsfyndet Hattasken|Loppis Pinalen|Begagnat & Blankt' },
  leksaker: { front: 'toys', awning: 0.6, board: ['Spelkväll|torsdag'], tables: 0,
    names: 'Leksaksboden Snurran|Spelbutiken Sexan|Hobbyhörnan Limtuben|Leksaker|Leksaksboden Träloket|Leksaksboden Nallen|Spelbutiken Tärningen|Hobbyhörnan Tåget|Leksaksboden Studsbollen|Spelbutiken Brickan' },
  hotell: { front: 'lobby', awning: 0.7, board: [], tables: 0,
    names: 'Hotell Fyrvaktarn|Hotell Västerdyning|Pensionat Kudden|Hotell Skutseglet|Vandrarhem Kojplatsen|Hotell|Hotell Sängkammarn|Pensionat Nattlampan|Hotell Ankarspelet|Pensionat Frukosten|Hotell Morgonrocken|Hotell Kajutan|Pensionat Stärkta Lakan|Hotell Fjärilslampan|Hotell Nattportiern' },
  gym: { front: 'gym', awning: 0, board: ['Prova|gratis'], tables: 0,
    names: 'Gym Hantelhallen|Träningslokalen Svettis|Klätterhallen Greppet|Gym Armhävningen|Gym Skivstången|Motionslokalen Taktfast|Gym Upphoppet|Träningslokalen Hopprepet|Gym Magrutan|Klätterhallen Repet|Motionslokalen Tåspets|Gym Hantelstället' },
  djur: { front: 'pets', awning: 0.4, board: ['Hundar|välkomna'], tables: 0,
    names: 'Djurboden Tassavtryck|Hundtrim Pälsen|Zoohandel Guldfenan|Djurboden Morrhåret|Zoohandel Papegojan|Hundtrim Svansen|Djurboden Kattluckan|Djurboden Köttbenet' },
  kontor: { front: 'office', awning: 0, board: [], tables: 0,
    names: 'Advokatbyrå Paragraftecknet|Arkitektkontor Vinkelhaken|Mäklarhuset Nyckelknippan|Redovisning Kolumnen|Reklambyrån Pennvässaren|Ingenjörsfirman Räknestickan|Bokföring Kvittot|Arkitektkontor Fönsterkarmen|Advokatbyrå Vågskålen|Mäklarkontoret Hallmattan|Redovisning Gemet|Tolkbyrån Ordagrant|Redovisning Debet & Kredit|Arkitektkontor Skalstocken|Advokatbyrå Lagboken|Mäklarkontoret Balkongen|Bokföring Pärmryggen|Tolkbyrån Tungomål' },
  klinik: { front: 'waiting', awning: 0, board: [], tables: 0,
    names: 'Tandläkare Molaren|Tandvård Gaddarna|Mottagningen Plåstret|Klinik Stetoskopet|Tandläkare|Naprapat Raka Ryggen|Tandläkare Visdomen|Tandvård Tandborsten|Mottagningen Väntrummet|Klinik Gasbindan|Naprapat Knäskålen|Tandvård Plomben' },
  resa: { front: 'office', awning: 0.2, board: ['Sista|minuten'], tables: 0,
    names: 'Resebyrå Kompassnålen|Resebyrå Badbyxan|Resebyrå Utsikten|Resebyrå Solstolen|Resebyrå Kofferten|Resebyrå Vykortet' },
  tvatt: { front: 'laundry', awning: 0.2, board: ['Skjortor|5 för 4'], tables: 0,
    names: 'Kemtvätt Såpbubblan|Skrädderi Nålsögat|Kvarterstvätten Löddret|Kemtvätt|Skrädderi Fingerborgen|Kemtvätt Galgen|Skrädderi Måttbandet|Kemtvätt Strykjärnet' },
  musik: { front: 'music', awning: 0.1, board: ['Strängar|& stråkar'], tables: 0,
    names: 'Musikhandel Plektrumet|Pianomagasinet Tangenten|Gitarrverkstan Strängen|Musikhandel Stämgaffeln|Gitarrverkstan Plektret' },
  tryck: { front: 'office', awning: 0, board: ['Kopior|2:-'], tables: 0,
    names: 'Tryckeriet Svärtan|Kopieringsboden Pappret|Tryckeri|Tryckeriet Valsen|Tryckeriet Pappersarket' },
};
for (const t of Object.values(TYPES)) t.names = t.names.split('|');
for (const [type, t] of Object.entries(TYPES)) t.signs = looksFor(type, t.names); // colours, typeface and picture of each name's sign

/** Overture basic_category -> type, or [type, share, the type of the others]: without a third, those sit upstairs, not in a shop. */
const MAP = {
  restaurant: 'restaurang', casual_eatery: 'restaurang', food_and_drink: 'restaurang',
  fast_food_restaurant: 'snabbmat', food_court: 'snabbmat',
  cafe: 'kafe', coffee_shop: 'kafe', smoothie_juice_bar: 'kafe', non_alcoholic_beverage_venue: 'kafe',
  bar: 'bar', lounge: 'bar', brewery: 'bar', alcoholic_beverage_venue: 'bar', dance_club: 'bar', music_venue: 'bar',
  fashion_and_apparel_store: ['mode', 0.93, 'skor'], department_store: 'mode', shopping: 'mode', specialty_store: 'mode',
  personal_or_beauty_service: ['frisor', 0.7], personal_care_and_beauty_store: 'frisor',
  wellness_service: ['halsa', 0.4], complementary_and_alternative_medicine: ['halsa', 0.4], fitness_studio: 'gym', gym: ['gym', 0.6],
  food_and_beverage_store: ['bageri', 0.45, 'livs'], convenience_store: 'livs', flowers_and_gifts_store: 'blommor',
  books_music_and_video_store: 'bok', library: 'bok', sporting_goods_store: 'cykel', recreational_equipment_rental: 'cykel',
  hardware_home_and_garden_store: ['inredning', 0.6, 'jarn'], electronics_store: 'elektronik', office_supply_store: 'tryck', printing_service: ['tryck', 0.6],
  pharmacy_and_drug_store: 'apotek', vision_or_eye_care_clinic: 'optiker', bank_or_credit_union: 'bank', financial_service: ['bank', 0.2],
  art_gallery: 'galleri', arts_and_crafts_space: 'galleri', second_hand_store: 'second', discount_store: 'second',
  toys_and_games_store: 'leksaker', arts_crafts_and_hobby_store: 'leksaker', gaming_venue: 'leksaker',
  hotel: 'hotell', lodging: ['hotell', 0.5], bed_and_breakfast: 'hotell',
  animal_and_pet_store: 'djur', animal_or_pet_service: 'djur', dental_clinic: ['klinik', 0.6], medical_service: ['klinik', 0.4],
  travel_service: ['resa', 0.4], laundry_service: 'tvatt', musical_instrument_and_pro_audio_store: 'musik',
  real_estate_service: ['kontor', 0.35], design_service: ['kontor', 0.3], attorney_or_law_firm: ['kontor', 0.3],
  professional_service: ['kontor', 0.2],
};

/** Where all shops within `r` metres have the same awnings on photos: the lots that a shop draws in shops.js and awnings.js, by name (`a` low: it has one, `aw` high: plain, `s` 0: green, `ro` high: out). */
export const SAME_CLOTH = [{ at: [-1946.8, 891], r: 13, lots: { a: 0, aw: 1, s: 0, ro: 1 } }]; // beside the cinema on Stigbergstorget

/** Where something hangs before the wall at the height of a name that src/buildings/overhangs.js does not see: no shop within 3 m. [x, z] */
export const HUNG = [[1469, -398], [82.4, 13], [136.9, -248], [-418.9, 984.5]];

// Seen on photos (docs/reference), by the place's position in places.json: what it is, and the paint of the long tables outside.
export const KNOWN = {
  '-29838,-25224': { type: 'kafe', paint: '#2c5c8e' }, // the café at Mariagatan's corner
};

/** Offices, surgeries and gyms, which have no goods to show. Print shops and travel agencies have an office behind the glass too, but are shops. */
export const officeLike = (type) => !['tryck', 'resa'].includes(type) && ['office', 'gym', 'waiting'].includes(TYPES[type].front);

const SHOES = /\bsko|skor?\b|shoe|foot|sneak|väsk|hatt/i; // the data files shoe shops under clothes, but their own names say so
/** Shop type for a place, or null. `roll` is a stable 0..1 number for that place, `name` what it is really called: only read here, never shown. */
export function typeFor(category, roll, name = '') {
  const m = MAP[category];
  if (!m) return null;
  if (category === 'fashion_and_apparel_store' && SHOES.test(name)) return 'skor';
  if (typeof m === 'string') return m;
  return roll < m[1] ? m[0] : m[2] ?? null;
}

// Places data is patchy: real shopping streets have rows of shops where it lists only a few. On these streets,
// that share of the still-empty facades gets an invented shop from the street's typical mix. A third number: only north of that z, homes begin there.
const HAGA = ['kafe', 'kafe', 'bageri', 'second', 'blommor', 'inredning', 'galleri', 'mode', 'leksaker', 'bok', 'livs', 'restaurang'];
const CITY = ['mode', 'skor', 'mode', 'kafe', 'restaurang', 'bok', 'optiker', 'elektronik', 'inredning', 'frisor', 'blommor', 'apotek'];
const LOCAL = ['restaurang', 'bar', 'kafe', 'frisor', 'livs', 'second', 'cykel', 'bageri', 'musik', 'blommor', 'tvatt', 'snabbmat'];
const SQUARE = ['livs', 'frisor', 'blommor', 'kafe', 'tvatt', 'optiker', 'bok', 'snabbmat', 'bageri'];
export const SHOPPING_STREETS = {
  'Haga Nygata': [0.8, HAGA], 'Linnégatan': [0.55, LOCAL, 1230], 'Andra Långgatan': [0.6, LOCAL], 'Första Långgatan': [0.35, LOCAL],
  'Kungsgatan': [0.75, CITY], 'Vallgatan': [0.6, CITY], 'Korsgatan': [0.7, CITY], 'Magasinsgatan': [0.6, CITY], 'Fredsgatan': [0.7, CITY],
  'Södra Larmgatan': [0.5, CITY], 'Kungsportsavenyen': [0.6, ['restaurang', 'restaurang', 'kafe', 'bar', 'mode', 'hotell']],
  'Vasagatan': [0.35, LOCAL], 'Karl Johansgatan': [0.35, LOCAL],
  'Doktor Fries torg': [1, SQUARE], 'Chapmans Torg': [1, SQUARE], 'Guldhedstorget': [1, SQUARE],
  'Kungsportsplatsen, inside': [1, CITY],
  'Kyrkbytorget, inside': [1, SQUARE], // the street of that name also runs behind the houses, where there are none
  'Kaggeledstorget': [1, ['snabbmat', 'halsa', 'djur', 'kafe', 'livs', 'frisor']],
};
/** Squares with shops all round, as lines down their middle: a street in the data has its name, a paved square has none. */
export const SHOPPING_SQUARES = [
  { t: 'road', n: 'Guldhedstorget', p: [353, -19677, -123, -20498] }, // the rows south-east of it
  { t: 'road', n: 'Doktor Fries torg', p: [2790, -26190, 3240, -25660] },
  { t: 'road', n: 'Kyrkbytorget, inside', p: [-35300, 5490, -35570, 4610] }, // the west side
  { t: 'road', n: 'Kyrkbytorget, inside', p: [-35195, 4470, -35085, 4985, -34900, 5225, -34700, 5170] }, // the east side and the corner north of it
  { t: 'road', n: 'Kaggeledstorget', p: [40510, 17660, 40660, 17440], open: 1 }, // `open`: no street or path in the data lies on it. New ones below it, so that every other shop keeps its number
  { t: 'road', n: 'Kungsportsplatsen, inside', p: [1565, -2960, 2230, -2765, 2330, -2760, 2430, -2680, 2440, -2520, 2400, -2400] }, // Centrumhuset, the long front, the bow and the end
];
