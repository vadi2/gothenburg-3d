"""Houses south and west of Grimmered, beyond the old edge of the map, whose outline in Overture Maps is wrong: two villas in one, two with a flat
part, two that lack their west wing, one without a measured height. docs/reference/grimmered.md. Corners and eaves are from the city's survey (byggnad_l, as in measure_heights.py), save where a line says otherwise.
The form is that of BLOCKS in split_blocks.py."""
FLAT = {"rs": "flat"}
BLOCKS = [
    ((-40478, -39164), 8, [
        (5.0, [-40480,-39153,-40554,-39134,-40578,-39228,-40504,-39247]),
        (3.5, [-40475,-39183,-40498,-39269,-40426,-39289,-40403,-39203]),
    ]),
    ((-37047, -42902), 8, [  # the map's corners, cut where the roofs meet
        (4.2, [-37136,-42895,-37145,-43004,-37056,-43004,-37047,-42902]),
        (3.2, [-37124,-43005,-37131,-43097,-37044,-43104,-37036,-43005], FLAT),
    ]),
    ((-38978, -41633), 6, [
        (2.4, [-39056,-41610,-39069,-41760,-39014,-41764,-39003,-41640,-38981,-41638,-38979,-41618]),
        (2.9, [-39003,-41640,-39011,-41736,-38955,-41742,-38944,-41642], FLAT),
    ]),
    ((-41497, -35645), 8, [(2.9, [-41498,-35635,-41564,-35632,-41565,-35639,-41635,-35636,-41638,-35712,-41569,-35716,-41570,-35736,-41503,-35739])]),
    ((-41474, -43331), 4, [(2.7, [-41486,-43320,-41604,-43326,-41600,-43415,-41482,-43409])]),
    # The map's corners. Extended after the city measured it; from the lowest foot of its walls to the eaves of the old part.
    ((-41526, -42505), 6, [(5.6, [-41616,-42508,-41613,-42597,-41451,-42592,-41454,-42473,-41527,-42475,-41526,-42505], {"e": 1})]),
]
