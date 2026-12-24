# person.py <who> <out prefix>: builds a test person with MPFB, saves a .blend and renders face, bust and whole.
# PACKS=<folder with the unzipped asset packs>; the licence of every asset used is in public/credits.html or credits/.
import bpy,sys,os,glob,math,time
from mathutils import Vector
who,out=sys.argv[1:3];X=os.environ['PACKS']+'/'
bpy.ops.wm.read_factory_settings(use_empty=True)
import addon_utils
addon_utils.enable('bl_ext.user_default.mpfb',default_set=True)
from bl_ext.user_default.mpfb.services.humanservice import HumanService as H
from bl_ext.user_default.mpfb.services.targetservice import TargetService as T
DATA=os.path.expanduser('~/.config/blender/5.3/extensions/user_default/mpfb/data/targets/')
A=lambda n,pat='*': next(f for f in glob.glob(X+'**/'+n+('.mhmat' if pat=='m' else '.mhclo'),recursive=True))
W={
 'woman':dict(macro=dict(gender=0.0,age=0.5,muscle=.45,weight=.46,height=.6,proportions=.8,cupsize=.38,firmness=.6,race=dict(asian=.06,caucasian=.9,african=.04)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.42,'expression/units/caucasian/eyebrows-right-inner-up':.38,'torso/torso-scale-horiz-decr':.45,'torso/torso-vshape-decr':.4,'arms/l-upperarm-shoulder-muscle-decr':.6,'arms/r-upperarm-shoulder-muscle-decr':.6,'head/head-oval':.5,'nose/nose-scale-horiz-incr':.15,'nose/nose-hump-incr':.25,'nose/nose-point-up':.2,'mouth/mouth-scale-horiz-incr':.2,'mouth/mouth-lowerlip-volume-incr':.25,'cheek/l-cheek-bones-incr':.35,'cheek/r-cheek-bones-incr':.28,'eyes/l-eye-scale-decr':.08,'eyes/r-eye-scale-decr':.1,'chin/chin-width-decr':.2,'eyes/l-eye-bag-incr':.25,'eyes/r-eye-bag-incr':.25,'eyes/r-eye-trans-down':.06,'mouth/mouth-angles-up':.45},
  skin='onlytheghosts_young_eurasian_female',parts=[('high-poly','Eyes'),('eyelashes02','Eyelashes'),('eyebrow010','Eyebrows'),('teeth_base','Teeth'),('toigo_curled_under_bob','Hair'),('mindfront_knitted_sweater_01','Clothes'),('mindfront_male_trousers_1','Clothes'),('punkduck_tennis_shoes','Clothes')]),
 'man':dict(macro=dict(gender=1.0,age=.58,muscle=.45,weight=.46,height=.52,proportions=.75,cupsize=.5,firmness=.5,race=dict(asian=.04,caucasian=.92,african=.04)),
  face={'expression/units/caucasian/eyebrows-left-inner-up':.25,'expression/units/caucasian/eyebrows-right-inner-up':.3,'torso/torso-scale-horiz-decr':.45,'torso/torso-vshape-decr':.5,'arms/l-upperarm-shoulder-muscle-decr':1,'arms/r-upperarm-shoulder-muscle-decr':1,'torso/measure-shoulder-dist-decr':.35,'mouth/mouth-angles-up':.4,'head/head-rectangular':.4,'nose/nose-hump-incr':.35,'nose/nose-scale-vert-incr':.2,'chin/chin-width-incr':.3,'chin/chin-prominent-incr':.2,'cheek/l-cheek-volume-decr':.35,'cheek/r-cheek-volume-decr':.3,'eyes/l-eye-scale-decr':.35,'eyes/r-eye-scale-decr':.35,'eyes/l-eye-bag-incr':.4,'eyes/r-eye-bag-incr':.4,'mouth/mouth-scale-horiz-incr':.2,'nose/nose-trans-out':.03},
  skin='jartur69_middleage_slavic_male_with_genitals_and_beard',parts=[('high-poly','Eyes'),('eyelashes01','Eyelashes'),('eyebrow001','Eyebrows'),('teeth_base','Teeth'),('short02','Hair'),('mindfront_knitted_sweater_02','Clothes'),('mindfront_male_trousers_2','Clothes'),('mindfront_shoes_oxford_male','Clothes')])}[who]
b=H.create_human(macro_detail_dict=W['macro'],mask_helpers=True)
for t,v in W['face'].items():
    f=glob.glob(DATA+t+'.target*')
    if not f: print('NO TARGET',t);continue
    T.load_target(b,f[0],weight=v,name=os.path.basename(t))
H.add_builtin_rig(b,'mixamo')
H.set_character_skin(A(W['skin'],'m'),b,skin_type='ENHANCED_SSS')
for n,k in W['parts']:
    try:
        o=H.add_mhclo_asset(A(n),b,asset_type=k,subdiv_levels=1,material_type='MAKESKIN');print(k,n,len(o.data.vertices),len(o.data.polygons),[i.image.size[:] for m in o.data.materials for i in m.node_tree.nodes if i.type=='TEX_IMAGE' and i.image])
    except Exception as e: print('FAIL',n,repr(e)[:300])
print('body',len(b.data.vertices)); bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=out+'.blend')
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=True;s.view_settings.view_transform='AgX'
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.62,.74,.95,1);bg.inputs[1].default_value=.7
l=bpy.data.lights.new('sun','SUN');l.energy=3.2;l.angle=.02;l.color=(1,.93,.84);lo=bpy.data.objects.new('sun',l);s.collection.objects.link(lo);lo.rotation_euler=(math.radians(50),0,math.radians(38))
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);s.collection.objects.link(co);s.camera=co
top=max((b.matrix_world@v.co).z for v in b.data.vertices if v.index<13380);print('top',top)
deps=bpy.context.evaluated_depsgraph_get();me=b.evaluated_get(deps).data;top=max((b.matrix_world@v.co).z for v in me.vertices);print('height',top)
for n,(h,d,fov,rx,ry,a) in dict(face=(top-.13,1.2,17,800,800,.45),bust=(top-.32,2.0,20,700,800,-.5),whole=(top*.5,5,22,520,1000,.3)).items():
    t0=time.time();c.angle=math.radians(fov);s.render.resolution_x,s.render.resolution_y=rx,ry
    co.location=(math.sin(a)*d,-math.cos(a)*d,h+.05);co.rotation_euler=(Vector((0,0,h))-co.location).to_track_quat('-Z','Y').to_euler();s.render.filepath=f'{out}_{n}.png';bpy.ops.render.render(write_still=True);print(n,round(time.time()-t0),'s')
