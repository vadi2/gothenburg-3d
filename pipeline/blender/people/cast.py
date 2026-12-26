# The people built in Blender: body and face (targets of MakeHuman), skin, clothes, what is draped as cloth (None: its folds are modelled already),
# and the colours for export.py. swing: how much a loose hem goes with the thigh under it rather than with both (0 to 1); combed: long hair whose picture runs from root to end, and how long its loose ends are (1: usual, .3: cut sharp); sole: leather shoes, and the colour of the sole that is painted on them; plain: shoes without coloured signs,
# and what lies in these parts of their picture (u0, v0 from the top, u1, v1) is painted over; even: how far
# the light and dark of a picture are evened out; vest: a T-shirt under an open collar; bare: skin there, where the collar shows more than the neck; bib: how far down either goes (m); calm: how much of spots and freckles stays; knobs: colour of buttons that are black squares; dots: no dark spots under the buttons; curls: hair of tight curls, without loose locks; hem: how firmly a hem that would roll up is held in its place, and 1: it is tucked into the trousers;
# short: sleeves that end above the elbow, so the arm is seen; long: metres of cloth added to a shirt that is too short; wide: how much wider it gets towards the hem (.16: 16%); iron: rounds of smoothing for the whole garment after it fell (3 take all folds away);
# band: metres from the top that stay as modelled, so that a collar keeps its shape;
# buttons: the small pieces on a garment go along with the cloth;
# once: cloth in two layers (pockets) that would push each other away.
# folds: how deep the folds are that are painted into a plain top whose cloth has none, or too few (1: about 4 mm);
# mend: signs of a maker on trousers, see export.py.
# The licence of every asset is in credits/t13.html. Take none whose own file names another licence than its pack.
TENNIS = [(.31, .495, .395, .625), (.58, .5, .625, .625), (.2, .88, .81, .99)] # the maker's name on both soles and a row of signs along the side
RUNNING = [(.36, .5, .395, .625), (.585, .5, .62, .625), (.89, .15, .935, .21), *((x, y, x + .065, y + .05) for x, y in ((.213, .937), (.278, .921), (.343, .906), (.406, .886), (.545, .888), (.608, .904), (.67, .92), (.733, .938)))] # and one on the tongue
CAST = {
 # In her twenties: brown bob, pale sweater, blue trousers, white trainers.
 'woman':dict(name='woman_01', sex='f',
  macro=dict(gender=0.0,age=0.5,muscle=.45,weight=.46,height=.6,proportions=.8,cupsize=.38,firmness=.6,race=dict(asian=.06,caucasian=.9,african=.04)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.42,'expression/units/caucasian/eyebrows-right-inner-up':.38,'torso/torso-scale-horiz-decr':.45,'torso/torso-vshape-decr':.4,'arms/l-upperarm-shoulder-muscle-decr':.6,'arms/r-upperarm-shoulder-muscle-decr':.6,'head/head-oval':.5,'nose/nose-scale-horiz-incr':.15,'nose/nose-hump-incr':.25,'nose/nose-point-up':.2,'mouth/mouth-scale-horiz-incr':.2,'mouth/mouth-lowerlip-volume-incr':.25,'cheek/l-cheek-bones-incr':.35,'cheek/r-cheek-bones-incr':.28,'eyes/l-eye-scale-decr':.08,'eyes/r-eye-scale-decr':.1,'chin/chin-width-decr':.2,'eyes/l-eye-bag-incr':.25,'eyes/r-eye-bag-incr':.25,'eyes/r-eye-trans-down':.06,'mouth/mouth-angles-up':.45},
  skin='onlytheghosts_young_eurasian_female',parts=[('high-poly','Eyes'),('eyelashes02','Eyelashes'),('eyebrow010','Eyebrows'),('teeth_base','Teeth'),('toigo_curled_under_bob','Hair'),('mindfront_knitted_sweater_01','Clothes'),('mindfront_male_trousers_1','Clothes'),('punkduck_tennis_shoes','Clothes')],
  drape={'mindfront_knitted_sweater_01':dict(shrink=-.07,bend=4,tension=15,off=.012,mass=.35),'mindfront_male_trousers_1':None},
  export=dict(eyes='grey',skin='#cb9880',hair='#6e4c34',legs='#3a4250',combed=1,plain=TENNIS)),
 # In his thirties: short brown hair, navy sweater, dark trousers.
 'man':dict(name='man_01', sex='m',
  macro=dict(gender=1.0,age=.58,muscle=.45,weight=.46,height=.52,proportions=.75,cupsize=.5,firmness=.5,race=dict(asian=.04,caucasian=.92,african=.04)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.25,'expression/units/caucasian/eyebrows-right-inner-up':.3,'torso/torso-scale-horiz-decr':.45,'torso/torso-vshape-decr':.5,'arms/l-upperarm-shoulder-muscle-decr':1,'arms/r-upperarm-shoulder-muscle-decr':1,'torso/measure-shoulder-dist-decr':.35,'mouth/mouth-angles-up':.4,'head/head-rectangular':.4,'nose/nose-hump-incr':.35,'nose/nose-scale-vert-incr':.2,'chin/chin-width-incr':.3,'chin/chin-prominent-incr':.2,'cheek/l-cheek-volume-decr':.35,'cheek/r-cheek-volume-decr':.3,'eyes/l-eye-scale-decr':.35,'eyes/r-eye-scale-decr':.35,'eyes/l-eye-bag-incr':.4,'eyes/r-eye-bag-incr':.4,'mouth/mouth-scale-horiz-incr':.2,'nose/nose-trans-out':.03},
  skin='jartur69_middleage_slavic_male_with_genitals_and_beard',parts=[('high-poly','Eyes'),('eyelashes01','Eyelashes'),('eyebrow001','Eyebrows'),('teeth_base','Teeth'),('short02','Hair'),('mindfront_knitted_sweater_02','Clothes'),('mindfront_male_trousers_2','Clothes'),('mindfront_shoes_oxford_male','Clothes')],
  drape={'mindfront_knitted_sweater_02':dict(shrink=-.06,bend=4,tension=15,off=.007,mass=.35),'mindfront_male_trousers_2':None},
  export=dict(shoes='#2b2827',sole='#221d1a',eyes='blue',skin='#bd8a72',top='#2a3444',legs='#34363b',hair='#4b3a2c')),
 # About fifty: short ash blond hair going grey, patterned cardigan, wool trousers, ankle boots.
 'woman2':dict(name='woman_02', sex='f',
  macro=dict(gender=0.0,age=.7,muscle=.42,weight=.56,height=.56,proportions=.6,cupsize=.5,firmness=.4,race=dict(asian=.03,caucasian=.95,african=.02)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.3,'expression/units/caucasian/eyebrows-right-inner-up':.35,'arms/l-upperarm-shoulder-muscle-decr':.6,'arms/r-upperarm-shoulder-muscle-decr':.6,'head/head-round':.35,'nose/nose-hump-incr':.15,'nose/nose-width3-incr':.25,'mouth/mouth-scale-horiz-incr':.3,'mouth/mouth-upperlip-volume-decr':.3,'mouth/mouth-laugh-lines-in':.4,'mouth/mouth-angles-up':.4,'cheek/l-cheek-volume-incr':.2,'cheek/r-cheek-volume-incr':.25,'chin/chin-width-incr':.2,'eyes/l-eye-bag-incr':.4,'eyes/r-eye-bag-incr':.45,'eyes/l-eye-eyefold-down':.35,'eyes/r-eye-eyefold-down':.3},
  skin='onlytheghosts_middle_aged_eurasian_female',parts=[('high-poly','Eyes'),('eyelashes02','Eyelashes'),('eyebrow010','Eyebrows'),('teeth_base','Teeth'),('short01','Hair'),('mindfront_lusekofta','Clothes'),('toigo_wool_pants','Clothes'),('toigo_ankle_boots_male','Clothes')],
  drape={'mindfront_lusekofta':None,'toigo_wool_pants':None},
  export=dict(shoes='#43352d',sole='#241f1c',eyes='bluegreen',skin='#c8937b',hair='#a08a6c',even=dict(hair=.45,shoes=.8),vest='#1c1c1f',brows='#6b5743',legs='#2c2c30')),
 # In her twenties: dark ponytail, hooded jacket, straight jeans, white trainers.
 'woman3':dict(name='woman_03', sex='f',
  macro=dict(gender=0.0,age=0.48,muscle=.5,weight=.48,height=.5,proportions=.75,cupsize=.4,firmness=.6,race=dict(asian=.3,caucasian=.45,african=.25)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.08,'expression/units/caucasian/eyebrows-right-inner-up':.05,'arms/l-upperarm-shoulder-muscle-decr':.6,'arms/r-upperarm-shoulder-muscle-decr':.6,'head/head-oval':.4,'nose/nose-width3-incr':.2,'nose/nose-hump-incr':.3,'nose/nose-point-down':.15,'mouth/mouth-lowerlip-volume-incr':.4,'mouth/mouth-upperlip-volume-incr':.25,'mouth/mouth-angles-up':.4,'cheek/l-cheek-bones-incr':.4,'cheek/r-cheek-bones-incr':.35,'eyes/l-eye-scale-incr':.1,'eyes/r-eye-scale-incr':.1,'chin/chin-width-decr':.15},
  skin='cutoff3d_indian_female_skin',parts=[('high-poly','Eyes'),('eyelashes02','Eyelashes'),('eyebrow009','Eyebrows'),('teeth_base','Teeth'),('ponytail01','Hair'),('elvs_hooded_sweat_jacket1','Clothes'),('elvs_jeans_straight_leg','Clothes'),('punkduck_tennis_shoes','Clothes')],
  drape={'elvs_hooded_sweat_jacket1':None,'elvs_jeans_straight_leg':None},
  export=dict(swing=.3,folds=1,eyes='brown',skin='#a06f54',hair='#2a201b',brows='#3b2b21',vest='#e4e1da',top='#4d5145',legs='#46536a',combed=1,plain=TENNIS)),
 # About seventy: short grey hair, fisherman's sweater, dark trousers, brown boots.
 'man2':dict(name='man_02', sex='m',
  macro=dict(gender=1.0,age=.86,muscle=.42,weight=.56,height=.48,proportions=.55,cupsize=.5,firmness=.5,race=dict(asian=.02,caucasian=.96,african=.02)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.3,'expression/units/caucasian/eyebrows-right-inner-up':.2,'torso/torso-vshape-decr':.6,'arms/l-upperarm-shoulder-muscle-decr':1,'arms/r-upperarm-shoulder-muscle-decr':1,'torso/measure-shoulder-dist-decr':.35,'head/head-square':.25,'nose/nose-volume-incr':.35,'nose/nose-hump-incr':.2,'nose/nose-point-width-incr':.3,'mouth/mouth-upperlip-volume-decr':.4,'mouth/mouth-laugh-lines-in':.4,'mouth/mouth-angles-up':.45,'ears/l-ear-scale-incr':.35,'ears/r-ear-scale-incr':.35,'neck/neck-double-incr':.3,'eyes/l-eye-bag-incr':.6,'eyes/r-eye-bag-incr':.55,'eyes/l-eye-eyefold-down':.4,'eyes/r-eye-eyefold-down':.5},
  skin='onlytheghosts_old_eurasian_male',parts=[('high-poly','Eyes'),('eyelashes01','Eyelashes'),('eyebrow001','Eyebrows'),('teeth_base','Teeth'),('short04','Hair'),('toigo_fisherman_sweater','Clothes'),('mindfront_male_trousers_2','Clothes'),('toigo_ankle_boots_male','Clothes')],
  drape={'toigo_fisherman_sweater':dict(shrink=-.06,bend=4,tension=15,off=.010,mass=.35,hem=.7),'mindfront_male_trousers_2':None},
  export=dict(shoes='#4f3d2f',sole='#8c7658',eyes='lightblue',skin='#c18e78',hair='#a9a59d',brows='#6f675c',top='#8d8370',even=dict(top=.6,hair=.3,shoes=.8),legs='#33363c')),
 # About thirty: short black curls, wine red sweater, dark blue trousers, trainers.
 'man3':dict(name='man_03', sex='m',
  macro=dict(gender=1.0,age=.53,muscle=.52,weight=.45,height=.56,proportions=.8,cupsize=.5,firmness=.5,race=dict(asian=.02,caucasian=.13,african=.85)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.25,'expression/units/caucasian/eyebrows-right-inner-up':.3,'torso/torso-scale-horiz-decr':.35,'torso/torso-vshape-decr':.5,'arms/l-upperarm-shoulder-muscle-decr':1,'arms/r-upperarm-shoulder-muscle-decr':1,'torso/measure-shoulder-dist-decr':.35,'head/head-oval':.4,'mouth/mouth-angles-up':.4,'cheek/l-cheek-bones-incr':.3,'cheek/r-cheek-bones-incr':.35,'chin/chin-prominent-incr':.15},
  skin='mindfront_skin_male_african_middleage',parts=[('high-poly','Eyes'),('eyelashes01','Eyelashes'),('eyebrow001','Eyebrows'),('teeth_base','Teeth'),('short01','Hair'),('mindfront_knitted_sweater_02','Clothes'),('mindfront_male_trousers_1','Clothes'),('punkduck_tennis_shoes','Clothes')],
  drape={'mindfront_knitted_sweater_02':dict(shrink=-.06,bend=4,tension=15,off=.007,mass=.35),'mindfront_male_trousers_1':None},
  export=dict(eyes='brown',skin='#6b4632',hair='#2a2320',brows='#2b201a',curls=1,top='#6d2f2c',legs='#2c3340',plain=TENNIS)),
 # About thirty-five: blond bob, T-shirt, slim blue jeans, canvas shoes.
 'woman4':dict(name='woman_04', sex='f', short=1,
  macro=dict(gender=0.0,age=.57,muscle=.5,weight=.5,height=.62,proportions=.7,cupsize=.45,firmness=.55,race=dict(asian=.02,caucasian=.96,african=.02)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.2,'expression/units/caucasian/eyebrows-right-inner-up':.25,'arms/l-upperarm-shoulder-muscle-decr':.5,'arms/r-upperarm-shoulder-muscle-decr':.5,'head/head-rectangular':.3,'nose/nose-hump-incr':.35,'nose/nose-scale-vert-incr':.2,'nose/nose-width1-decr':.2,'mouth/mouth-scale-horiz-incr':.25,'mouth/mouth-upperlip-volume-decr':.2,'mouth/mouth-angles-up':.5,'mouth/mouth-laugh-lines-in':.25,'cheek/l-cheek-bones-incr':.4,'cheek/r-cheek-bones-incr':.45,'eyes/l-eye-bag-incr':.3,'eyes/r-eye-bag-incr':.3,'eyes/l-eye-scale-decr':.12,'eyes/r-eye-scale-decr':.12,'chin/chin-prominent-incr':.2},
  skin='toigo_light_skin_female_freckles',parts=[('high-poly','Eyes'),('eyelashes02','Eyelashes'),('eyebrow010','Eyebrows'),('teeth_base','Teeth'),('toigo_inverted_bob','Hair'),('toigo_basic_tucked_t-shirt','Clothes'),('punkduck_female_tight_jeans','Clothes'),('punkduck_comfortable_sneakers','Clothes')],
  drape={'toigo_basic_tucked_t-shirt':dict(band=.11,shrink=0,bend=20,tension=30,off=.011,mass=.4,long=.1,wide=.16,iron=1),'punkduck_female_tight_jeans':None},
  export=dict(folds=1,calm=.55,eyes='blue',skin='#cf9c84',bare=1,bib=.09,hair='#bd9a70',brows='#8a7050',top='#c9c4b8',even=dict(top=.7),legs='#46597a',combed=1,mend=[(.645,.108,.745,.16,.62,.5),(.772,.108,.88,.16,.82,.5)])),
 # About seventy: grey bob, long plum sweater, wool trousers, black shoes.
 'woman5':dict(name='woman_05', sex='f',
  macro=dict(gender=0.0,age=.88,muscle=.4,weight=.62,height=.5,proportions=.5,cupsize=.55,firmness=.3,race=dict(asian=.02,caucasian=.96,african=.02)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.3,'expression/units/caucasian/eyebrows-right-inner-up':.35,'arms/l-upperarm-shoulder-muscle-decr':.7,'arms/r-upperarm-shoulder-muscle-decr':.7,'head/head-round':.3,'nose/nose-volume-incr':.2,'nose/nose-point-down':.2,'mouth/mouth-upperlip-volume-decr':.5,'mouth/mouth-lowerlip-volume-decr':.3,'mouth/mouth-laugh-lines-in':.5,'mouth/mouth-angles-up':.5,'neck/neck-double-incr':.3,'eyes/l-eye-bag-incr':.6,'eyes/r-eye-bag-incr':.55,'eyes/l-eye-eyefold-down':.45,'eyes/r-eye-eyefold-down':.4},
  skin='onlytheghosts_old_eurasian_female',parts=[('high-poly','Eyes'),('eyelashes01','Eyelashes'),('eyebrow010','Eyebrows'),('teeth_base','Teeth'),('toigo_blunt_bob','Hair'),('janexx_old_female_sweater','Clothes'),('toigo_wool_pants','Clothes'),('mindfront_shoes_oxford_female','Clothes')],
  drape={'janexx_old_female_sweater':dict(shrink=-.05,bend=2,tension=12,off=.009,mass=.3),'toigo_wool_pants':None},
  export=dict(swing=.3,folds=1,shoes='#3c2827',sole='#1d1a1a',eyes='bluegreen',skin='#c69079',bare=1,bib=.09,hair='#b4b0a8',brows='#8a8178',even=dict(top=1,hair=.4),top='#6a4256',legs='#3a3b40',combed=1)),
 # In her twenties: black bob with a fringe, white T-shirt, straight jeans, trainers.
 'woman6':dict(name='woman_06', sex='f', short=1,
  macro=dict(gender=0.0,age=.49,muscle=.45,weight=.44,height=.56,proportions=.75,cupsize=.35,firmness=.6,race=dict(asian=.92,caucasian=.06,african=.02)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.1,'expression/units/caucasian/eyebrows-right-inner-up':.15,'arms/l-upperarm-shoulder-muscle-decr':.5,'arms/r-upperarm-shoulder-muscle-decr':.5,'head/head-oval':.35,'nose/nose-hump-decr':.2,'nose/nose-width3-incr':.15,'mouth/mouth-lowerlip-volume-incr':.3,'mouth/mouth-angles-up':.5,'cheek/l-cheek-volume-incr':.2,'cheek/r-cheek-volume-incr':.15,'eyes/l-eye-scale-decr':.08,'eyes/r-eye-scale-decr':.08,'chin/chin-width-decr':.2},
  skin='young_asian_female',parts=[('high-poly','Eyes'),('eyelashes02','Eyelashes'),('eyebrow009','Eyebrows'),('teeth_base','Teeth'),('toigo_inverted_bob_with_bangs','Hair'),('toigo_basic_tucked_t-shirt','Clothes'),('mindfront_male_trousers_1','Clothes'),('punkduck_tennis_shoes','Clothes')],
  drape={'toigo_basic_tucked_t-shirt':dict(band=.11,shrink=0,bend=20,tension=30,off=.011,mass=.4,long=.1,wide=.16,iron=1),'mindfront_male_trousers_1':None},
  export=dict(folds=1,eyes='brown',skin='#d9b094',bare=1,bib=.09,hair='#1d1a1b',brows='#2a2322',top='#d8d5ce',even=dict(top=.7),legs='#5b6a80',combed=.3,plain=TENNIS)),
 # In his twenties: ginger, freckles, green T-shirt, dark jeans, running shoes.
 'man4':dict(name='man_04', sex='m', short=1,
  macro=dict(gender=1.0,age=.5,muscle=.5,weight=.42,height=.6,proportions=.75,cupsize=.5,firmness=.5,race=dict(asian=.02,caucasian=.96,african=.02)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.2,'expression/units/caucasian/eyebrows-right-inner-up':.15,'torso/torso-scale-horiz-decr':.45,'torso/torso-vshape-decr':.5,'arms/l-upperarm-shoulder-muscle-decr':.8,'arms/r-upperarm-shoulder-muscle-decr':.8,'torso/measure-shoulder-dist-decr':.35,'head/head-oval':.4,'head/head-scale-horiz-decr':.2,'nose/nose-point-up':.25,'nose/nose-scale-vert-incr':.15,'mouth/mouth-scale-horiz-incr':.2,'mouth/mouth-angles-up':.5,'ears/l-ear-scale-incr':.2,'ears/r-ear-scale-incr':.25,'chin/chin-width-decr':.25,'neck/neck-scale-horiz-decr':.2},
  skin='toigo_light_skin_male_ginger',parts=[('high-poly','Eyes'),('eyelashes01','Eyelashes'),('eyebrow001','Eyebrows'),('teeth_base','Teeth'),('short02','Hair'),('toigo_basic_tucked_t-shirt','Clothes'),('punkduck_male_classic_jeans','Clothes'),('punkduck_running_shoes_01','Clothes')],
  drape={'toigo_basic_tucked_t-shirt':dict(band=.11,shrink=-.02,bend=10,tension=25,off=.007,mass=.3,hem=1,iron=1),'punkduck_male_classic_jeans':None},
  export=dict(folds=1,calm=.55,eyes='green',skin='#cf9a82',bare=1,bib=.09,hair='#8f5230',brows='#8a5a3a',top='#4f5f4c',legs='#2f3a4e',shoes='#3b3e44',plain=RUNNING,mend=[(.69,.178,.805,.224,.2,.4),(.843,.178,.958,.224,.2,.4),(0,.39,.136,.5,.2,.5)])),
 # About fifty, stout: greying hair and beard, polo shirt, dark trousers, leather shoes.
 'man5':dict(name='man_05', sex='m', short=1,
  macro=dict(gender=1.0,age=.7,muscle=.5,weight=.72,height=.52,proportions=.5,cupsize=.5,firmness=.5,race=dict(asian=.03,caucasian=.94,african=.03)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.2,'expression/units/caucasian/eyebrows-right-inner-up':.25,'torso/torso-vshape-decr':.6,'arms/l-upperarm-shoulder-muscle-decr':.8,'arms/r-upperarm-shoulder-muscle-decr':.8,'torso/measure-shoulder-dist-decr':.3,'head/head-square':.3,'nose/nose-volume-incr':.4,'nose/nose-width3-incr':.3,'mouth/mouth-laugh-lines-in':.35,'mouth/mouth-angles-up':.5,'cheek/l-cheek-volume-incr':.3,'cheek/r-cheek-volume-incr':.3,'neck/neck-double-incr':.4,'eyes/l-eye-bag-incr':.45,'eyes/r-eye-bag-incr':.5,'eyes/l-eye-eyefold-down':.3,'eyes/r-eye-eyefold-down':.35},
  skin='jartur69_old_slavic_male_with_genitals_and_beard',parts=[('high-poly','Eyes'),('eyelashes01','Eyelashes'),('eyebrow001','Eyebrows'),('teeth_base','Teeth'),('short04','Hair'),('namuhekam_male_polo_shirt','Clothes'),('mindfront_male_trousers_2','Clothes'),('mindfront_shoes_monk_strap_male','Clothes')],
  drape={'namuhekam_male_polo_shirt':None,'mindfront_male_trousers_2':None},
  export=dict(folds=1,shoes='#3c2b23',sole='#1f1b19',swing=.3,knobs='#46536a',eyes='brownlight',skin='#bf866e',bare=1,bib=.2,hair='#6d6760',brows='#574c43',top='#39495e',legs='#5a5347')),
 # About thirty: black hair, light blue shirt over a T-shirt, sand-coloured trousers, trainers.
 'man6':dict(name='man_06', sex='m',
  macro=dict(gender=1.0,age=.55,muscle=.52,weight=.5,height=.5,proportions=.7,cupsize=.5,firmness=.5,race=dict(asian=.25,caucasian=.6,african=.15)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.15,'expression/units/caucasian/eyebrows-right-inner-up':.2,'torso/torso-scale-horiz-decr':.4,'torso/torso-vshape-decr':.5,'arms/l-upperarm-shoulder-muscle-decr':1,'arms/r-upperarm-shoulder-muscle-decr':1,'torso/measure-shoulder-dist-decr':.35,'head/head-rectangular':.3,'nose/nose-hump-incr':.45,'nose/nose-point-down':.2,'nose/nose-scale-vert-incr':.15,'mouth/mouth-lowerlip-volume-incr':.2,'mouth/mouth-angles-up':.45,'cheek/l-cheek-bones-incr':.3,'cheek/r-cheek-bones-incr':.25,'chin/chin-prominent-incr':.2,'eyes/l-eye-bag-incr':.25,'eyes/r-eye-bag-incr':.3},
  skin='toigo_light_skin_male_bronze',parts=[('high-poly','Eyes'),('eyelashes02','Eyelashes'),('eyebrow001','Eyebrows'),('teeth_base','Teeth'),('short01','Hair'),('elvs_male_shirt_untucked_bd1','Clothes'),('mindfront_male_trousers_2','Clothes'),('punkduck_tennis_shoes','Clothes')],
  drape={'elvs_male_shirt_untucked_bd1':dict(shrink=-.01,bend=2.5,tension=14,off=.007,mass=.22,buttons=1,once=1),'mindfront_male_trousers_2':None},
  export=dict(folds=1,dots=1,eyes='brown',skin='#a8765a',hair='#1f1b1a',brows='#241d1a',vest='#e2dfd8',top='#93a5b8',legs='#8c7c62',plain=TENNIS)),
}
