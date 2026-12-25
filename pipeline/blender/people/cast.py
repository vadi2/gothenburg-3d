# The people built in Blender: body and face (targets of MakeHuman), skin, clothes, what is draped as cloth (None: its folds are modelled already),
# and the colours for export.py. combed: long hair whose picture runs from root to end; plain: shoes without coloured signs,
# and what lies in these parts of their picture (u0, v0 from the top, u1, v1) is painted over; even: how far
# the light and dark of a picture are evened out; vest: a T-shirt under an open collar; curls: hair of tight curls, without loose locks; hem: how firmly a hem that would roll up is held in its place.
# The licence of every asset is in credits/t13.html. Take none whose own file names another licence than its pack.
TENNIS = [(.31, .495, .395, .625), (.58, .5, .625, .625), (.2, .88, .81, .99)] # the maker's name on both soles and a row of signs along the side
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
  export=dict(eyes='blue',skin='#bd8a72',top='#2a3444',legs='#34363b',hair='#4b3a2c')),
 # About fifty: short ash blond hair going grey, patterned cardigan, wool trousers, ankle boots.
 'woman2':dict(name='woman_02', sex='f',
  macro=dict(gender=0.0,age=.7,muscle=.42,weight=.56,height=.56,proportions=.6,cupsize=.5,firmness=.4,race=dict(asian=.03,caucasian=.95,african=.02)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.3,'expression/units/caucasian/eyebrows-right-inner-up':.35,'arms/l-upperarm-shoulder-muscle-decr':.6,'arms/r-upperarm-shoulder-muscle-decr':.6,'head/head-round':.35,'nose/nose-hump-incr':.15,'nose/nose-width3-incr':.25,'mouth/mouth-scale-horiz-incr':.3,'mouth/mouth-upperlip-volume-decr':.3,'mouth/mouth-laugh-lines-in':.4,'mouth/mouth-angles-up':.4,'cheek/l-cheek-volume-incr':.2,'cheek/r-cheek-volume-incr':.25,'chin/chin-width-incr':.2,'eyes/l-eye-bag-incr':.4,'eyes/r-eye-bag-incr':.45,'eyes/l-eye-eyefold-down':.35,'eyes/r-eye-eyefold-down':.3},
  skin='onlytheghosts_middle_aged_eurasian_female',parts=[('high-poly','Eyes'),('eyelashes02','Eyelashes'),('eyebrow010','Eyebrows'),('teeth_base','Teeth'),('short01','Hair'),('mindfront_lusekofta','Clothes'),('toigo_wool_pants','Clothes'),('toigo_ankle_boots_male','Clothes')],
  drape={'mindfront_lusekofta':None,'toigo_wool_pants':None},
  export=dict(eyes='bluegreen',skin='#c8937b',hair='#a08a6c',even=dict(hair=.45),vest='#1c1c1f',brows='#6b5743',legs='#2c2c30',shoes='#2a221d')),
 # In her twenties: dark ponytail, hooded jacket, straight jeans, white trainers.
 'woman3':dict(name='woman_03', sex='f',
  macro=dict(gender=0.0,age=0.48,muscle=.5,weight=.48,height=.5,proportions=.75,cupsize=.4,firmness=.6,race=dict(asian=.3,caucasian=.45,african=.25)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.08,'expression/units/caucasian/eyebrows-right-inner-up':.05,'arms/l-upperarm-shoulder-muscle-decr':.6,'arms/r-upperarm-shoulder-muscle-decr':.6,'head/head-oval':.4,'nose/nose-width3-incr':.2,'nose/nose-hump-incr':.3,'nose/nose-point-down':.15,'mouth/mouth-lowerlip-volume-incr':.4,'mouth/mouth-upperlip-volume-incr':.25,'mouth/mouth-angles-up':.4,'cheek/l-cheek-bones-incr':.4,'cheek/r-cheek-bones-incr':.35,'eyes/l-eye-scale-incr':.1,'eyes/r-eye-scale-incr':.1,'chin/chin-width-decr':.15},
  skin='cutoff3d_indian_female_skin',parts=[('high-poly','Eyes'),('eyelashes02','Eyelashes'),('eyebrow009','Eyebrows'),('teeth_base','Teeth'),('ponytail01','Hair'),('elvs_hooded_sweat_jacket1','Clothes'),('elvs_jeans_straight_leg','Clothes'),('punkduck_tennis_shoes','Clothes')],
  drape={'elvs_hooded_sweat_jacket1':None,'elvs_jeans_straight_leg':None},
  export=dict(eyes='brown',skin='#a06f54',hair='#2a201b',brows='#3b2b21',vest='#e4e1da',top='#4d5145',legs='#46536a',combed=1,plain=TENNIS)),
 # About seventy: short grey hair, fisherman's sweater, dark trousers, brown boots.
 'man2':dict(name='man_02', sex='m',
  macro=dict(gender=1.0,age=.86,muscle=.42,weight=.56,height=.48,proportions=.55,cupsize=.5,firmness=.5,race=dict(asian=.02,caucasian=.96,african=.02)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.3,'expression/units/caucasian/eyebrows-right-inner-up':.2,'torso/torso-vshape-decr':.6,'arms/l-upperarm-shoulder-muscle-decr':1,'arms/r-upperarm-shoulder-muscle-decr':1,'torso/measure-shoulder-dist-decr':.35,'head/head-square':.25,'nose/nose-volume-incr':.35,'nose/nose-hump-incr':.2,'nose/nose-point-width-incr':.3,'mouth/mouth-upperlip-volume-decr':.4,'mouth/mouth-laugh-lines-in':.4,'mouth/mouth-angles-up':.45,'ears/l-ear-scale-incr':.35,'ears/r-ear-scale-incr':.35,'neck/neck-double-incr':.3,'eyes/l-eye-bag-incr':.6,'eyes/r-eye-bag-incr':.55,'eyes/l-eye-eyefold-down':.4,'eyes/r-eye-eyefold-down':.5},
  skin='onlytheghosts_old_eurasian_male',parts=[('high-poly','Eyes'),('eyelashes01','Eyelashes'),('eyebrow001','Eyebrows'),('teeth_base','Teeth'),('short04','Hair'),('toigo_fisherman_sweater','Clothes'),('mindfront_male_trousers_2','Clothes'),('toigo_ankle_boots_male','Clothes')],
  drape={'toigo_fisherman_sweater':dict(shrink=-.06,bend=4,tension=15,off=.010,mass=.35,hem=.7),'mindfront_male_trousers_2':None},
  export=dict(eyes='lightblue',skin='#c18e78',hair='#a9a59d',brows='#6f675c',top='#8d8370',even=dict(top=.6,hair=.3),legs='#33363c',shoes='#4a3324')),
 # About thirty: short black curls, wine red sweater, dark blue trousers, trainers.
 'man3':dict(name='man_03', sex='m',
  macro=dict(gender=1.0,age=.53,muscle=.52,weight=.45,height=.56,proportions=.8,cupsize=.5,firmness=.5,race=dict(asian=.02,caucasian=.13,african=.85)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.25,'expression/units/caucasian/eyebrows-right-inner-up':.3,'torso/torso-scale-horiz-decr':.35,'torso/torso-vshape-decr':.5,'arms/l-upperarm-shoulder-muscle-decr':1,'arms/r-upperarm-shoulder-muscle-decr':1,'torso/measure-shoulder-dist-decr':.35,'head/head-oval':.4,'mouth/mouth-angles-up':.4,'cheek/l-cheek-bones-incr':.3,'cheek/r-cheek-bones-incr':.35,'chin/chin-prominent-incr':.15},
  skin='mindfront_skin_male_african_middleage',parts=[('high-poly','Eyes'),('eyelashes01','Eyelashes'),('eyebrow001','Eyebrows'),('teeth_base','Teeth'),('short01','Hair'),('mindfront_knitted_sweater_02','Clothes'),('mindfront_male_trousers_1','Clothes'),('punkduck_tennis_shoes','Clothes')],
  drape={'mindfront_knitted_sweater_02':dict(shrink=-.06,bend=4,tension=15,off=.007,mass=.35,hem=.7),'mindfront_male_trousers_1':None},
  export=dict(eyes='brown',skin='#6b4632',hair='#2a2320',brows='#2b201a',curls=1,top='#6d2f2c',legs='#2c3340',plain=TENNIS)),
}
