// Districts with a table of their own: each file exports LOOKS (see ../suburbs.js) and settle(buildings, chance), which sets `b.look` and heights.
import { POSTWAR } from '../postwar.js';
import * as anggardenNew from './anggarden-new.js';
import * as anggardenRows from './anggarden-rows.js';
import * as anggardenFelt from './anggarden-felt.js';
import * as anggarden from './anggarden.js';
import * as anggardenWest from './anggarden-west.js';
import * as anggardenVillas from './anggarden-villas.js';
import * as anggardenGarages from './anggarden-garages.js';
import * as avenyn from './avenyn.js';
import * as ekmansgatan from './ekmansgatan.js';
import * as bagaregarden from './bagaregarden.js';
import * as backaRiver from './backa-river.js';
import * as backaWorks from './backa-works.js';
import * as stampen from './stampen.js';
import * as quayTops from './quay-tops.js';
import * as stationTops from './station-tops.js';
import * as strommensberg from './strommensberg.js';
import * as backaplan from './backaplan.js';
import * as brackeVillas from './bracke-villas.js';
import * as bramaregarden from './bramaregarden.js';
import * as bramaregardenBlocks from './bramaregarden-blocks.js';
import * as bruksgatan from './bruksgatan.js';
import * as backa from './backa.js';
import * as sagengatan from './sagengatan.js';
import * as backaTop from './backa-top.js';
import * as brunnsbo from './brunnsbo.js';
import * as brunnsboHills from './brunnsbo-hills.js';
import * as brunnsboNorth from './brunnsbo-north.js';
import * as brunnsboRoofs from './brunnsbo-roofs.js';
import * as buras from './buras.js';
import * as cathedral from './cathedral.js';
import * as chalmers from './chalmers.js';
import * as chapmans from './chapmans.js';
import * as egnahem from './egnahem.js';
import * as kungsladugardsgatan from './kungsladugardsgatan.js';
import * as bjorkekarrTops from './bjorkekarr-tops.js';
import * as easternEdge from './eastern-edge.js';
import * as bjorkekarrVillasEast from './bjorkekarr-villas-east.js';
import * as easternEstates from './eastern-estates.js';
import * as eklandagatan from './eklandagatan.js';
import * as easternSheds from './eastern-sheds.js';
import * as entrances from './entrances.js';
import * as entrancesSouthEast from './entrances-south-east.js';
import * as pathDoors from './path-doors.js';
import * as eriksberg from './eriksberg.js';
import * as eriksbergDocks from './eriksberg-docks.js';
import * as danaplatsen from './danaplatsen.js';
import * as tynnered from './tynnered.js';
import * as tynneredSolar from './tynnered-solar.js';
import * as kortedala from './kortedala.js';
import * as kviberg from './kviberg.js';
import * as utby from './utby.js';
import * as kvibergTram from './kviberg-tram.js';
import * as kvibergshusen from './kvibergshusen.js';
import * as kubhusen from './kubhusen.js';
import * as oddHouses from './odd-houses.js';
import * as ovreEriksberg from './ovre-eriksberg.js';
import * as farjenas from './farjenas.js';
import * as sannegardSlabs from './sannegard-slabs.js';
import * as schoolsWest from './schools-west.js';
import * as lundbyHalls from './lundby-halls.js';
import * as smallRows from './small-rows.js';
import * as westOddHouses from './west-odd-houses.js';
import * as villaRoofsWest from './villa-roofs-west.js';
import * as solarWest from './solar-west.js';
import * as tolered from './tolered.js';
import * as gamlaMasthugget from './gamla-masthugget.js';
import * as gamlestaden from './gamlestaden.js';
import * as gamlestadenNorth from './gamlestaden-north.js';
import * as kvibergWest from './kviberg-west.js';
import * as marieholm from './marieholm.js';
import * as garda from './garda.js';
import * as graberget from './graberget.js';
import * as grimmered from './grimmered.js';
import * as hagen from './hagen.js';
import * as hagenWest from './hagen-west.js';
import * as hagenChurch from './hagen-church.js';
import * as nyaVarvet from './nya-varvet.js';
import * as pavelund from './pavelund.js';
import * as hagenEdge from './hagen-edge.js';
import * as lokattsbacken from './lokattsbacken.js';
import * as guldringenWest from './guldringen-west.js';
import * as hagenShops from './hagen-shops.js';
import * as hagenCoast from './hagen-coast.js';
import * as onneredRows from './onnered-rows.js';
import * as pavelundWest from './pavelund-west.js';
import * as onnered from './onnered.js';
import * as bergsjonEast from './bergsjon-east.js';
import * as utbyEast from './utby-east.js';
import * as partilleWest from './partille-west.js';
import * as grimmeredAllotments from './grimmered-allotments.js';
import * as grimmeredsBySheds from './grimmereds-by-sheds.js';
import * as westernVillas from './western-villas.js';
import * as klippanNew from './klippan-new.js';
import * as grimmeredAnnexes from './grimmered-annexes.js';
import * as grimmeredSolar from './grimmered-solar.js';
import * as grimmeredTops from './grimmered-tops.js';
import * as grimmeredFloors from './grimmered-floors.js';
import * as raisedCellars from './raised-cellars.js';
import * as grimmeredEstates from './grimmered-estates.js';
import * as grimmeredWorks from './grimmered-works.js';
import * as grimmeredSouthWorks from './grimmered-south-works.js';
import * as stensjonFar from './stensjon-far.js';
import * as grimmeredFlats from './grimmered-flats.js';
import * as grimmeredHill from './grimmered-hill.js';
import * as grimmeredDealer from './grimmered-dealer.js';
import * as grimmeredGates from './grimmered-gates.js';
import * as grimmeredSchool from './grimmered-school.js';
import * as nyaVarvetCentre from './nya-varvet-centre.js';
import * as nyaVarvetEast from './nya-varvet-east.js';
import * as nyaVarvetQuays from './nya-varvet-quays.js';
import * as hisingenFloors from './hisingen-floors.js';
import * as hisingenWestSheds from './hisingen-west-sheds.js';
import * as gubbero from './gubbero.js';
import * as guldheden from './guldheden.js';
import * as guldhedenSingles from './guldheden-singles.js';
import * as haga from './haga.js';
import * as hagaSheds from './haga-sheds.js';
import * as handelshogskolan from './handelshogskolan.js';
import * as kommendantsangen from './kommendantsangen.js';
import * as linneSolar from './linne-solar.js';
import * as idegranen from './idegranen.js';
import * as annedalSlabs from './annedalSlabs.js';
import * as konstepidemin from './konstepidemin.js';
import * as hangmattan from './hangmattan.js';
import * as hogsbo from './hogsbo.js';
import * as beyondHogsbo from './beyond-hogsbo.js';
import * as southOfTheHospital from './south-of-the-hospital.js';
import * as flatas from './flatas.js';
import * as kaveros from './kaveros.js';
import * as hogsbotorp from './hogsbotorp.js';
import * as hogsbohojd from './hogsbohojd.js';
import * as hogsboTops from './hogsbo-tops.js';
import * as harlanda from './harlanda.js';
import * as harlandaAnnexes from './harlanda-annexes.js';
import * as kalltorp from './kalltorp.js';
import * as karlJohanstorget from './karl-johanstorget.js';
import * as mariaplan from './mariaplan.js';
import * as morsBacke from './mors-backe.js';
import * as godhemsBacke from './godhems-backe.js';
import * as borgen from './borgen.js';
import * as masthuggetHeights from './masthugget-heights.js';
import * as masthuggetRoofs from './masthugget-roofs.js';
import * as majornaRoofs from './majorna-roofs.js';
import * as sandarnaWorks from './sandarna-works.js';
import * as majornaSolar from './majorna-solar.js';
import * as fixfabriken from './fixfabriken.js';
import * as linnefabriken from './linnefabriken.js';
import * as spanjoletten from './spanjoletten.js';
import * as majnabbe from './majnabbe.js';
import * as hangmattanWest from './hangmattan-west.js';
import * as amiralitetsgatan from './amiralitetsgatan.js';
import * as harasgatan from './harasgatan.js';
import * as majornaMeasured from './majorna-measured.js';
import * as majornaForties from './majorna-forties.js';
import * as majornaSlopes from './majorna-slopes.js';
import * as stigbergstorget from './stigbergstorget.js';
import * as kyrkbyn from './kyrkbyn.js';
import * as quayCourts from './quay-courts.js';
import * as varvindsgatan from './varvindsgatan.js';
import * as landala from './landala.js';
import * as landalaTown from './landala-town.js';
import * as jattesten from './jattesten.js';
import * as johanneberg from './johanneberg.js';
import * as krokslattNorth from './krokslatt-north.js';
import * as krokslattNorthHomes from './krokslatt-north-homes.js';
import * as krokslattNorthOffices from './krokslatt-north-offices.js';
import * as krokslattNorthRoofs from './krokslatt-north-roofs.js';
import * as johannebergNorth from './johanneberg-north.js';
import * as johannebergRoofs from './johanneberg-roofs.js';
import * as krokslatt from './krokslatt.js';
import * as langangen from './langangen.js';
import * as kungSverre from './kung-sverre.js';
import * as kiosks from './kiosks.js';
import * as cityHuts from './city-huts.js';
import * as vallgraven from './vallgraven.js';
import * as kvarteretJohanna from './johanna.js';
import * as kvarteretVarnamo from './varnamo.js';
import * as storaNygatan from './stora-nygatan.js';
import * as kapellplatsen from './kapellplatsen.js';
import * as drottninggatan from './drottninggatan.js';
import * as drottninggatanEast from './drottninggatan-east.js';
import * as innerFronts from './inner-fronts.js';
import * as tradgardsgatan from './tradgardsgatan.js';
import * as kungsgatanRoofs from './kungsgatan-roofs.js';
import * as hedenRoofs from './heden-roofs.js';
import * as opalen from './opalen.js';
import * as violetOffice from './violet-office.js';
import * as kristusNeighbours from './kristus-neighbours.js';
import * as humanisten from './humanisten.js';
import * as artisten from './artisten.js';
import * as engelbrektsgatan from './engelbrektsgatan.js';
import * as hokegardsgatan from './hokegardsgatan.js';
import * as toltorpSouth from './toltorp-south.js';
import * as toltorpTerraces from './toltorp-terraces.js';
import * as poolRing from './pool-ring.js';
import * as toltorpSlope from './toltorp-slope.js';
import * as hotelHeden from './hotel-heden.js';
import * as skanegatan from './skanegatan.js';
import * as lorensbergsgatan from './lorensbergsgatan.js';
import * as stureplatsen from './stureplatsen.js';
import * as storaHamnkanalen from './stora-hamnkanalen.js';
import * as kronhusparken from './kronhusparken.js';
import * as lorensbergDeck from './lorensberg-deck.js';
import * as kanold from './kanold.js';
import * as sodraVagen from './sodra-vagen.js';
import * as korsvagenWest from './korsvagen-west.js';
import * as hedasgatan from './hedasgatan.js';
import * as arkivgatan from './arkivgatan.js';
import * as aschebergsgatan from './aschebergsgatan.js';
import * as viktoriagatan from './viktoriagatan.js';
import * as vasaplatsen from './vasaplatsen.js';
import * as kungshojd from './kungshojd.js';
import * as otterhallan from './otterhallan.js';
import * as vasagatanSouth from './vasagatan-south.js';
import * as foreningsgatan from './foreningsgatan.js';
import * as gotabergsgatan from './gotabergsgatan.js';
import * as bryggaregatan from './bryggaregatan.js';
import * as fairHall from './fair-hall.js';
import * as nackrosen from './nackrosen.js';
import * as langgatorna from './langgatorna.js';
import * as pustervik from './pustervik.js';
import * as langstromsgatan from './langstromsgatan.js';
import * as lindholmen from './lindholmen.js';
import * as lindholmenOdd from './lindholmen-odd.js';
import * as biskopsgarden from './biskopsgarden.js';
import * as mistralen from './mistralen.js';
import * as lansmansgardenWest from './lansmansgarden-west.js';
import * as biskopsgardenWest from './biskopsgarden-west.js';
import * as worksWest from './works-west.js';
import * as svarteMosse from './svarte-mosse.js';
import * as banersgatan from './banersgatan.js';
import * as koljan from './koljan.js';
import * as rya from './rya.js';
import * as ryaNorth from './rya-north.js';
import * as ryaRefinery from './rya-refinery.js';
import * as ryaSewage from './rya-sewage.js';
import * as ryaTanks from './rya-tanks.js';
import * as ryaWest from './rya-west.js';
import * as ryaWorks from './rya-works.js';
import * as bifrost from './bifrost.js';
import * as gruvgatan from './gruvgatan.js';
import * as bjurslatt from './bjurslatt.js';
import * as slattaDamm from './slatta-damm.js';
import * as gulmarevagen from './gulmarevagen.js';
import * as gulmarevagenNorth from './gulmarevagen-north.js';
import * as tuveWorks from './tuve-works.js';
import * as tuvevagenVillas from './tuvevagen-villas.js';
import * as tuveNorth from './tuve-north.js';
import * as tuvevagenWorks from './tuvevagen-works.js';
import * as slattaDammVillas from './slatta-damm-villas.js';
import * as slattaDammNorth from './slatta-damm-north.js';
import * as slattaDammWorks from './slatta-damm-works.js';
import * as nansensgatan from './nansensgatan.js';
import * as fyrklover from './fyrklover.js';
import * as lundbypark from './lundbypark.js';
import * as lundbyWorks from './lundby-works.js';
import * as porslinsfabriken from './porslinsfabriken.js';
import * as propellern from './propellern.js';
import * as rambergsstaden from './rambergsstaden.js';
import * as lundbySchools from './lundby-schools.js';
import * as hjalmarBrantingsgatan from './hjalmar-brantingsgatan.js';
import * as tuve from './tuve.js';
import * as tuveWest from './tuve-west.js';
import * as linnegatan from './linnegatan.js';
import * as kalleback from './kalleback.js';
import * as kallebackOffice from './kalleback-office.js';
import * as kallebackHill from './kalleback-hill.js';
import * as krokslattSlope from './krokslattSlope.js';
import * as krokslattGround from './krokslatt-ground.js';
import * as krokslattRoofs from './krokslatt-roofs.js';
import * as krokslattDoors from './krokslatt-doors.js';
import * as krokslattStacks from './krokslatt-stacks.js';
import * as krokslattSurvey from './krokslatt-survey.js';
import * as krokslattTiles from './krokslatt-tiles.js';
import * as molndalsvagen from './molndalsvagen.js';
import * as flojelbergsgatan from './flojelbergsgatan.js';
import * as molndalTops from './molndal-tops.js';
import * as molndal from './molndal.js';
import * as majberget from './majberget.js';
import * as majorna from './majorna.js';
import * as majornaParts from './majorna-parts.js';
import * as masthuggetBend from './masthugget-bend.js';
import * as lunden from './lunden.js';
import * as lundenHill from './lundenHill.js';
import * as lundenPark from './lundenPark.js';
import * as lundenPatio from './lundenPatio.js';
import * as newTown from './new-town.js';
import * as fiskhamnen from './fiskhamnen.js';
import * as masthugget from './masthugget.js';
import * as masthuggRiverfront from './masthugg-riverfront.js';
import * as masthuggskajen from './masthuggskajen.js';
import * as norraGuldheden from './norra-guldheden.js';
import * as olofshojd from './olofshojd.js';
import * as orgryte from './orgryte.js';
import * as oldVillas from './old-villas.js';
import * as vasaHedenRoofs from './vasa-heden-roofs.js';
import * as seenFromAbove from './seen-from-above.js';
import * as innerRoofs from './inner-roofs.js';
import * as olskroken from './olskroken.js';
import * as olskrokstorget from './olskrokstorget.js';
import * as osterOmHeden from './osterOmHeden.js';
import * as tradeFair from './trade-fair.js';
import * as olivedal from './olivedal.js';
import * as overas from './overas.js';
import * as karralund from './karralund.js';
import * as parkgatan from './parkgatan.js';
import * as parkingWest from './parking-west.js';
import * as parks from './parks.js';
import * as railwayWorks from './railway-works.js';
import * as railwayWorksNorth from './railway-works-north.js';
import * as gullbergHalls from './gullberg-halls.js';
import * as technicalHalls from './technical-halls.js';
import * as ringon from './ringon.js';
import * as gullbergRoofs from './gullberg-roofs.js';
import * as rosendal from './rosendal.js';
import * as sahlgrenskaRoofs from './sahlgrenska-roofs.js';
import * as sahlgrenskaSouth from './sahlgrenska-south.js';
import * as sandarna from './sandarna.js';
import * as sannegard from './sannegard.js';
import * as skalltorp from './skalltorp.js';
import * as skalltorpNorth from './skalltorp-north.js';
import * as skar from './skar.js';
import * as skarFloors from './skar-floors.js';
import * as skarLate from './skar-late.js';
import * as skarShallow from './skar-shallow.js';
import * as worksRoofs from './works-roofs.js';
import * as southEdge from './south-edge.js';
import * as molndalFloors from './molndal-floors.js';
import * as lackareback from './lackareback.js';
import * as lackarebackRest from './lackareback-rest.js';
import * as kikasHill from './kikas-hill.js';
import * as delsjon from './delsjon.js';
import * as bosgarden from './bosgarden.js';
import * as vanortsgatan from './vanortsgatan.js';
import * as stensjon from './stensjon.js';
import * as enerbacken from './enerbacken.js';
import * as kristinedal from './kristinedal.js';
import * as easternWoods from './eastern-woods.js';
import * as skarSouth from './skar-south.js';
import * as jakobsdal from './jakobsdal.js';
import * as rangeltorp from './rangeltorp.js';
import * as skarPairs from './skar-pairs.js';
import * as skarNorth from './skar-north.js';
import * as skarRoofs from './skar-roofs.js';
import * as skarTins from './skar-tins.js';
import * as skarRows from './skar-rows.js';
import * as skarVillas from './skar-villas.js';
import * as skarClay from './skar-clay.js';
import * as skarDoors from './skar-doors.js';
import * as skarDormers from './skar-dormers.js';
import * as majornaGables from './majorna-gables.js';
import * as skarFelt from './skar-felt.js';
import * as skarFlats from './skar-flats.js';
import * as skarPanels from './skar-panels.js';
import * as slakthuset from './slakthuset.js';
import * as sahlgrenska from './sahlgrenska.js';
import * as medicinareberget from './medicinareberget.js';
import * as skanstorget from './skanstorget.js';
import * as skatberget from './skatberget.js';
import * as slottsberget from './slottsberget.js';
import * as skeppsbron from './skeppsbron.js';
import * as stigberget from './stigberget.js';
import * as toltorp from './toltorp.js';
import * as toltorpWest from './toltorp-west.js';
import * as toltorpWestSlopes from './toltorp-west-slopes.js';
import * as toltorpEdge from './toltorp-edge.js';
import * as toltorpSouthEdge from './toltorp-south-edge.js';
import * as toltorpFarVillas from './toltorp-far-villas.js';
import * as toltorpWestDoors from './toltorp-west-doors.js';
import * as toltorpGarages from './toltorp-garages.js';
import * as garageFloors from './garage-floors.js';
import * as toltorpEastRoofs from './toltorp-east-roofs.js';
import * as krokslattDalRoofs from './krokslatt-dal-roofs.js';
import * as toltorpReservoir from './toltorp-reservoir.js';
import * as torpa from './torpa.js';
import * as valhalla from './valhalla.js';
import * as vastraTorpa from './vastra-torpa.js';
import * as torpaHospital from './torpa-hospital.js';
import * as wieselgren from './wieselgren.js';
import * as works from './works.js';
import * as gropegardsgatan from './gropegardsgatan.js';

// New places beyond the old edge: the line goes under your own number, here and in the two lists of numbers in DISTRICTS. Under one name two pull requests would meet, and each stop the other.
// T51
import * as hokallaEast from './hokalla-east.js';
import * as hokallaHills from './hokalla-hills.js';
// T52
import * as carWorks from './car-works.js';
import * as helgered from './helgered.js';
import * as ostergarde from './ostergarde.js';
import * as sorred from './sorred.js';
// T53
import * as bifrostSouth from './bifrost-south.js';
import * as solangen from './solangen.js';
import * as aby from './aby.js';
// T54
import * as utbyWest from './utby-west.js';
import * as utbyNorthWest from './utby-north-west.js';
import * as utbyRim from './utby-rim.js';
import * as kortedalaEdge from './kortedala-edge.js';
import * as kortedalaNorth from './kortedala-north.js';
import * as bellevue from './bellevue.js';
// T55
import * as openPlaces from './open-places.js';
import * as molndalCentre from './molndal-centre.js';
import * as brannas from './brannas.js';
import * as golfClub from './golf-club.js';
// T56
import * as ostraBergsjon from './ostra-bergsjon.js';
import * as savedalenWest from './savedalen-west.js';
import * as partilleWorks from './partille-works.js';
import * as smorslottet from './smorslottet.js';
import * as utbyHills from './utby-hills.js';
import * as utbyNorth from './utby-north.js';
import * as utbynas from './utbynas.js';
// T57
import * as altfiolgatan from './altfiolgatan.js';
import * as frolundaHuts from './frolunda-huts.js';
import * as kornettgatan from './kornettgatan.js';
import * as positivgatan from './positivgatan.js';
import * as mandolingatan from './mandolingatan.js';
import * as valthornsgatan from './valthornsgatan.js';
import * as frolundatorg from './frolundatorg.js';
import * as topasgatan from './topasgatan.js';
// T58
// T59
import * as bosgardenSouth from './bosgarden-south.js';
import * as molndalTorg from './molndal-torg.js';
import * as abyEast from './aby-east.js';
// T60
import * as jarnbrottNorth from './jarnbrott-north.js';
import * as frolundaTorgEast from './frolunda-torg-east.js';
import * as hospitalRoofs from './hospital-roofs.js';
import * as steppedVillas from './stepped-villas.js';
import * as jarnbrottVillas from './jarnbrott-villas.js';
import * as dragspelsgatan from './dragspelsgatan.js';
import * as tofta from './tofta.js';
// T61
import * as hogsboWorks from './hogsbo-works.js';
import * as hogsboRoofs from './hogsbo-roofs.js';
import * as ryaDepots from './rya-depots.js';
import * as railHalls from './rail-halls.js';
// T62
import * as biskopDeck from './biskop-deck.js';
import * as eklandaWest from './eklanda-west.js';
import * as langeberg from './langeberg.js';
// T63
import * as fredrikskulle from './fredrikskulle.js';
import * as eklanda from './eklanda.js';
import * as fassberg from './fassberg.js';
// T64
import * as mappedFar from './mapped-far.js';
// T65
import * as hokalla from './hokalla.js';
import * as tuveTop from './tuve-top.js';
// T66
// T67
import * as savedalen from './savedalen.js';
import * as vallhamra from './vallhamra.js';
import * as ljungkullen from './ljungkullen.js';
import * as brudaremossen from './brudaremossen.js';
import * as hospitalPark from './hospital-park.js';
import * as smorslottsparken from './smorslottsparken.js';
import * as robertshojdOdds from './robertshojd-odds.js';
import * as robertshojdTiles from './robertshojd-tiles.js';
import * as torpaFloors from './torpa-floors.js';
// T68
import * as eastEdge from './east-edge.js';
// T69
import * as karingberget from './karingberget.js';
import * as fiskeback from './fiskeback.js';
// T70
import * as hallstenshagen from './hallstenshagen.js';
import * as gardenHuts from './garden-huts.js';
import * as outbuildingRoofs from './outbuilding-roofs.js';
import * as turkosgatanEnd from './turkosgatan-end.js';
// T71
// T72
// T73
import * as karrdalen from './karrdalen.js';
import * as grinnekullen from './grinnekullen.js';
import * as brunnehagen from './brunnehagen.js';
import * as slattaDammen from './slatta-dammen.js';
import * as slattaDammLast from './slatta-damm-last.js';
import * as steppedSchool from './stepped-school.js';
import * as tuveNewSchool from './tuve-new-school.js';
// T74
import * as ballskar from './ballskar.js';
import * as exportgatan from './exportgatan.js';
import * as exportgatanNorth from './exportgatan-north.js';
import * as selma from './selma.js';

// One a line, so that two new districts do not meet in one line. A later one goes over an earlier one.
const DISTRICTS = [
  anggardenNew, // before the two lists for all of its ground
  anggardenRows, // before a list for all of Änggården
  anggardenVillas, // and this one
  anggardenGarages, // and this one
  anggardenWest,
  anggardenFelt, // before the list for all of Änggården
  anggarden,
  avenyn, ekmansgatan,
  bagaregarden,
  stampen,
  quayTops, stationTops, // only what stands on the roofs
  strommensberg,
  slattaDammWorks, backaplan,
  brackeVillas,
  bramaregarden,
  bruksgatan,
  buras,
  cathedral,
  chalmers,
  chapmans,
  hangmattan,
  egnahem,
  kungsladugardsgatan,
  krokslattNorth,
  krokslattNorthHomes, krokslattNorthOffices,
  eklandagatan,
  eriksberg,
  eriksbergDocks,
  torpa, // before Gamlestaden, which also has a look for two of its houses
  danaplatsen,
  kubhusen,
  oddHouses,
  ovreEriksberg,
  farjenas,
  sannegardSlabs,
  schoolsWest,
  lundbyHalls,
  smallRows,
  westOddHouses,
  villaRoofsWest, // only roofs
  solarWest, // only solar panels
  hisingenFloors, // only ground floors, and a few heights
  tolered,
  gamlaMasthugget,
  banersgatan,
  koljan,
  gamlestaden,
  garda,
  graberget,
  mariaplan,
  morsBacke, godhemsBacke, borgen, masthuggetHeights, majnabbe, hangmattanWest,
  // Places beyond the old edge, before westernVillas, which gives every house there that is left its walls and roof, and before easternEstates:
  // T51
  hokallaEast,
  hokallaHills,
  // T52
  carWorks, helgered, ostergarde, sorred,
  // T53
  bifrostSouth,
  solangen,
  aby,
  // T54
  // T55
  openPlaces, molndalCentre, brannas, golfClub,
  // T56
  ostraBergsjon, // before westernVillas, which gives every row a flat roof
  utbyNorth, // before utbyHills too
  savedalenWest,
  partilleWorks,
  smorslottet, // before easternEstates, as kviberg
  utbynas, // before the next, which gives its cottages to the villas that are left
  utbyHills, // before the next, which gives every row a flat roof
  // T57
  altfiolgatan, kornettgatan, positivgatan, mandolingatan, valthornsgatan, frolundatorg, topasgatan, frolundaHuts, // the huts after the houses
  // T58
  // T59
  bosgardenSouth,
  molndalTorg,
  abyEast,
  // T60
  jarnbrottNorth,
  frolundaTorgEast,
  hospitalRoofs, steppedVillas,
  jarnbrottVillas,
  dragspelsgatan,
  tofta,
  // T61
  hogsboWorks,
  hogsboRoofs,
  ryaDepots,
  // T62
  eklandaWest, // before onnered, which takes every row beyond the map
  langeberg,
  // T63
  fredrikskulle,
  eklanda,
  fassberg,
  // T64
  kikasHill,
  mappedFar, // only looks
  // T65
  hokalla,
  tuveTop,
  // T66
  // T67
  savedalen, vallhamra, ljungkullen, brudaremossen, hospitalPark, smorslottsparken, robertshojdOdds, torpaFloors,
  // T68
  eastEdge, // before grimmeredAnnexes, for the roofs of its annexes
  // T69
  karingberget, // before westernVillas
  fiskeback, // before westernVillas
  // T70
  hallstenshagen, // before westernVillas
  turkosgatanEnd,
  // T71
  // T72
  // T73
  karrdalen,
  grinnekullen,
  brunnehagen,
  slattaDammen,
  slattaDammLast,
  steppedSchool, tuveNewSchool,
  // T74
  ballskar, selma,
  exportgatanNorth, exportgatan, // the first before the second, which gives the rest there a look
  grimmered,
  hagen, // after grimmered
  hagenChurch, // likewise, and before hagenWest, which takes every row of homes that has no look yet
  nyaVarvet, // likewise
  nyaVarvetCentre,
  nyaVarvetEast,
  nyaVarvetQuays,
  pavelund, // likewise
  hagenEdge, // likewise
  hagenWest, // likewise
  guldringenWest,
  hagenShops,
  hagenCoast,
  onneredRows, // before pavelundWest and onnered
  pavelundWest,
  onnered,
  bergsjonEast, utbyEast, partilleWest, // before westernVillas, which takes every roof that has no look yet
  skalltorpNorth, // before westernVillas: rows with roofs of their own
  grimmeredAllotments, // before westernVillas
  westernVillas, // after grimmered, and before grimmeredAnnexes
  // Places beyond the old edge that need what westernVillas made of their roofs:
  // T51
  // T52
  // T53
  // T54
  utbyWest, utbyNorthWest, utbyRim, kortedalaEdge, kortedalaNorth, bellevue,
  // T55
  // T56
  // T57
  // T58
  // T59
  // T60
  // T61
  // T62
  // T63
  // T64
  // T65
  // T66
  // T67
  // T68
  // T69
  // T70
  // T71
  // T72
  // T73
  // T74
  lokattsbacken, // after westernVillas, and before grimmeredAnnexes
  klippanNew,
  slattaDamm, // before grimmeredAnnexes, as it has looks for some of the annexes there
  slattaDammVillas, // likewise, and it gives the villas their walls
  kvibergWest,
  marieholm,
  gamlestadenNorth, // before grimmeredAnnexes and easternEstates too, for the same reasons
  utby, // before easternEstates, as kviberg
  kvibergTram, kvibergshusen, // before the next, for its sheds
  kortedala,
  tynnered,
  tynneredSolar, // only solar panels, and four roofs under them
  kviberg, // before grimmeredAnnexes too, for the annexes of the works, and before easternEstates, which takes every small house with a door that is left
  tuveNorth, // before grimmeredAnnexes, for the shape of its annexes, and before easternEstates
  easternSheds, // before grimmeredAnnexes, which takes every annexe that has no look yet
  hisingenWestSheds, // as well
  grimmeredsBySheds, // before it
  grimmeredAnnexes,
  grimmeredSolar,
  grimmeredEstates,
  grimmeredWorks, grimmeredSouthWorks, grimmeredFlats, grimmeredHill, grimmeredDealer, grimmeredGates, grimmeredSchool,
  grimmeredTops,
  grimmeredFloors,
  gubbero,
  guldheden,
  guldhedenSingles,
  hogsbo,
  hogsbotorp,
  raisedCellars, // after all that give a house in and round Grimmered and in Högsbotorp its look
  beyondHogsbo,
  flatas,
  kaveros,
  southOfTheHospital,
  biskopDeck, // before the districts round it
  biskopsgarden,
  mistralen,
  worksWest, // before biskopsgardenWest, which takes every house in its rectangle that has no look yet
  biskopsgardenWest, lansmansgardenWest,
  svarteMosse,
  rya, ryaNorth, ryaRefinery, ryaSewage, ryaTanks, ryaWest, ryaWorks,
  bifrost,
  gruvgatan,
  hogsbohojd,
  hogsboTops,
  torpaHospital,
  vastraTorpa, // before Kålltorp and Rosendal, which have a look for some of its houses
  easternEdge, // before Kålltorp and Rosendal, which have rules for all that is left
  bjorkekarrVillasEast,
  stensjonFar, // before easternEstates, as kviberg
  easternEstates, // beyond the map, in a list of their own
  gardenHuts, // after all that give one of them a look: only door and roof
  outbuildingRoofs, // likewise: only roofs, and the look of nine wide garages
  robertshojdTiles, // after easternEstates, whose colours it replaces
  harlanda, harlandaAnnexes,
  kalltorp,
  bjorkekarrTops, // after Kålltorp, which sets what stands on its own roofs
  karlJohanstorget,
  amiralitetsgatan, harasgatan, majornaForties,
  majornaSlopes,
  stigbergstorget,
  jattesten,
  johanneberg,
  johannebergNorth,
  johannebergRoofs,
  kalleback,
  kallebackOffice,
  kallebackHill,
  krokslattSurvey, // flats moved onto the survey's outlines, before the tables of Krokslätt
  krokslattGround, // only where the ground floor stands
  krokslattSlope,
  molndalsvagen,
  krokslatt,
  krokslattRoofs, // only roofs, and the walls of a preschool, a school and some flats, after the tables of Burås, Krokslätt, its slope and Mölndalsvägen
  krokslattStacks, // only the walls of flats with their balconies, after the tables they are made from
  krokslattTiles, // only the colour of tiles, after all tables with houses of Krokslätt
  kungSverre,
  kyrkbyn,
  quayCourts,
  varvindsgatan,
  kiosks, cityHuts,
  vallgraven,
  kvarteretJohanna,
  kvarteretVarnamo, storaNygatan, tradgardsgatan, drottninggatan, drottninggatanEast, innerFronts, kapellplatsen, kungsgatanRoofs, hedenRoofs, opalen, violetOffice, kristusNeighbours, artisten, engelbrektsgatan, hotelHeden, skanegatan, lorensbergsgatan, stureplatsen, storaHamnkanalen, kronhusparken, nackrosen, lorensbergDeck, kanold, sodraVagen, korsvagenWest, hedasgatan, arkivgatan, aschebergsgatan, viktoriagatan, vasaplatsen, kungshojd, otterhallan, vasagatanSouth, foreningsgatan, gotabergsgatan, bryggaregatan, fairHall,
  humanisten,
  newTown,
  lindholmen, bjurslatt, fyrklover, lundbypark, lundbyWorks, propellern, rambergsstaden, lundbySchools, hjalmarBrantingsgatan, tuve, // with Lundby and Bjurslätt
  nansensgatan,
  backa, sagengatan, backaTop, brunnsbo, brunnsboHills, brunnsboNorth, brunnsboRoofs,
  railwayWorks, railwayWorksNorth, skalltorp,
  gulmarevagen, gulmarevagenNorth, tuveWorks, tuvevagenVillas, tuvevagenWorks, slattaDammNorth,
  tuveWest,
  sannegard,
  landala,
  backaWorks, backaRiver,
  landalaTown,
  langangen,
  langgatorna,
  pustervik,
  langstromsgatan,
  majberget,
  majorna,
  majornaParts,
  masthuggetBend, masthuggetRoofs, majornaRoofs, sandarnaWorks, majornaSolar, spanjoletten, fixfabriken, linnefabriken, majornaMeasured,
  linnegatan,
  lunden,
  lundenHill,
  lundenPark,
  lundenPatio,
  olivedal,
  fiskhamnen,
  masthugget,
  masthuggRiverfront,
  masthuggskajen,
  norraGuldheden,
  olofshojd,
  jakobsdal,
  rangeltorp,
  skarNorth,
  skarVillas,
  orgryte,
  olskroken,
  olskrokstorget,
  osterOmHeden,
  tradeFair,
  overas,
  karralund,
  parkgatan,
  worksRoofs,
  parkingWest,
  flojelbergsgatan, // before molndal: five of its works
  molndalTops,
  molndal,
  porslinsfabriken,
  ringon, gullbergHalls, technicalHalls, gullbergRoofs,
  rosendal,
  sahlgrenskaSouth,
  sandarna,
  krokslattNorthRoofs, // only roofs, after the tables with the walls
  skarPairs, // only ridges and sloping ends
  skarFloors, // only ground floors, for houses of any table
  skarLate,
  skarShallow,
  southEdge,
  molndalFloors, // after the looks: floors
  lackareback,
  lackarebackRest,
  delsjon,
  bosgarden,
  vanortsgatan,
  stensjon,
  enerbacken,
  kristinedal,
  easternWoods,
  skarFlats,
  skarSouth,
  skar,
  skarRoofs, // only roofs, and windows in the gables
  skarClay, // after the tables of Örgryte, Rangeltorp and Skår: more colour for their orange tiles
  skarFelt, // after them too: which of their grey roofs are smooth, and how dark
  skarDormers, // no looks, only what stands on roofs
  majornaGables, // the same, and the deck behind Första Långgatan
  skarTins, // no looks, only dormers and their colours
  bramaregardenBlocks, // after skarDormers, which clears the dormers of every house
  skarRows, // no looks, only colours of roofs
  skarDoors, // no looks, only where doors are
  skarPanels, // only solar panels
  slakthuset,
  sahlgrenskaRoofs, // before the list for all of the hospital
  sahlgrenska,
  medicinareberget,
  skanstorget,
  skatberget,
  slottsberget,
  lindholmenOdd,
  skeppsbron,
  stigberget,
  hokegardsgatan,
  toltorpSouth,
  toltorpTerraces,
  poolRing,
  toltorpSlope,
  toltorp,
  toltorpWest,
  toltorpWestSlopes, // only heights, for villas on slopes
  toltorpEdge,
  toltorpSouthEdge,
  toltorpGarages, // before the next, which gives every house a look
  toltorpFarVillas, // after those two: every house there that has no look yet
  toltorpWestDoors, // only doors
  garageFloors, // only garages: floors and gates
  toltorpReservoir,
  toltorpEastRoofs,
  krokslattDalRoofs, // only roofs
  valhalla,
  parks,
  wieselgren,
  entrances, // only doors, for houses of any table
  entrancesSouthEast, // the same
  krokslattDoors, // the same, for houses that still have none
  pathDoors, // the same, only on walls where a path ends
  railHalls, // before the guess for industrial land
  gropegardsgatan, // before the guess for industrial land
  works,
  annedalSlabs,
  hagaSheds,
  konstepidemin,
  kommendantsangen,
  linneSolar, // only solar panels, for houses of any table
  handelshogskolan,
  idegranen,
  vasaHedenRoofs, // a few roofs; the walls stay
  seenFromAbove,
  innerRoofs,
  oldVillas, // no looks, only roofs, after every table with villas
  haga, // last: it has a rule for every house in Haga that no table above has taken
];

// Two looks of one name: the later one would silently dress the houses of both.
const names = [POSTWAR, ...DISTRICTS.map((d) => d.LOOKS)].flatMap(Object.keys), twice = names.filter((n, i) => names.indexOf(n) < i);
if (twice.length) console.error(`Looks with the same name: ${twice.join(', ')}`);

export const DISTRICT_LOOKS = Object.assign({}, ...DISTRICTS.map((d) => d.LOOKS));
export const settleDistricts = (buildings, chance) => DISTRICTS.reduce((n, d) => n + d.settle(buildings, chance), 0);
