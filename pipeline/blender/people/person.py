# person.py <who> <out prefix>: builds a person of cast.py with MPFB, saves a .blend and renders face, bust and whole.
# PACKS=<folder with the unzipped asset packs>; the licence of every asset used is in public/credits.html.
import bpy,sys,os,glob,math,time
from mathutils import Vector
from cast import CAST
who,out=sys.argv[1:3];X=os.environ['PACKS']+'/'
bpy.ops.wm.read_factory_settings(use_empty=True)
import addon_utils
addon_utils.enable('bl_ext.user_default.mpfb',default_set=True)
from bl_ext.user_default.mpfb.services.humanservice import HumanService as H
from bl_ext.user_default.mpfb.services.targetservice import TargetService as T
DATA=os.path.expanduser('~/.config/blender/5.3/extensions/user_default/mpfb/data/targets/')
A=lambda n,pat='*': next(f for f in glob.glob(X+'**/'+n+('.mhmat' if pat=='m' else '.mhclo'),recursive=True))
W=CAST[who]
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
