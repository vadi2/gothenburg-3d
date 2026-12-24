# drape.py <who>: lowers the arms, lets the sweater fall as cloth over the trousers (whose folds are modelled already), renders, saves blend/<who>-draped.blend
import bpy,sys,os,math,time
from mathutils import Vector,Matrix
who=sys.argv[1];out='blend/'+who
bpy.ops.wm.open_mainfile(filepath=out+'.blend')
s=bpy.context.scene;O=bpy.data.objects;rig=O['Human.rig'];body=O['Human']
P=dict(woman=[('mindfront_knitted_sweater_01',1,dict(shrink=-.07,bend=4,tension=15,off=.012,mass=.35),'top'),('mindfront_male_trousers_1',0,None,'')],
 man=[('mindfront_knitted_sweater_02',1,dict(shrink=-.06,bend=4,tension=15,off=.007,mass=.35),'top'),('mindfront_male_trousers_2',0,None,'')])[who]
# pose
FR=36;s.frame_start=1;s.frame_end=90;s.frame_set(1)
pb=rig.pose.bones;aim={}
for sd,x in (('Left',1),('Right',-1)):
    aim[sd+'Arm']=Vector((.26*x,.03,-1));aim[sd+'ForeArm']=Vector((.2*x,-.2,-1));aim[sd+'Hand']=Vector((.08*x,-.18,-1));aim[sd+'UpLeg']=Vector((.035*x,-.02,-1));aim[sd+'Leg']=Vector((.02*x,.05,-1))
for b in pb: b.rotation_mode='QUATERNION';b.keyframe_insert('rotation_quaternion',frame=1)
for n in ('LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand'):
    b=pb['mixamorig:'+n];bpy.context.view_layer.update()
    d=(b.tail-b.head).normalized();q=d.rotation_difference(aim[n].normalized()).to_matrix().to_4x4()
    m=b.matrix.copy();t=m.translation.copy();m.translation=(0,0,0);r=q@m;r.translation=t;b.matrix=r;bpy.context.view_layer.update()
    b.keyframe_insert('rotation_quaternion',frame=FR)
s.frame_set(1)
def active(o): bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
# collider: the whole body without helpers
col=body.copy();col.data=body.data.copy();col.name='collider';s.collection.objects.link(col)
for m in list(col.modifiers):
    if m.name.startswith('Delete'): col.modifiers.remove(m)
col.modifiers.new('c','COLLISION');col.collision.thickness_outer=.004;col.collision.cloth_friction=8;col.hide_render=True
for n,lev,c,pin in P:
    o=O['Human.'+n];active(o)
    if not c: o.modifiers.new('c','COLLISION');o.collision.thickness_outer=.005;o.collision.cloth_friction=6;continue
    for m in list(o.modifiers):
        if m.type=='SUBSURF': o.modifiers.remove(m)
    import bmesh
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004)
    seen=set();isl=[]
    for v in bm.verts:
        if v in seen: continue
        st=[v];seen.add(v);il=[]
        while st:
            u=st.pop();il.append(u)
            for e in u.link_edges:
                w=e.other_vert(u)
                if w not in seen: seen.add(w);st.append(w)
        isl.append(il)
    print(n,'islands',sorted(map(len,isl))[-8:]);big=max(map(len,isl));bmesh.ops.delete(bm,geom=[v for il in isl if len(il)<big*.3 for v in il],context='VERTS');bm.to_mesh(o.data);bm.free()
    if lev: m=o.modifiers.new('sub','SUBSURF');m.levels=lev;bpy.ops.object.modifier_move_to_index(modifier='sub',index=0);bpy.ops.object.modifier_apply(modifier='sub')
    # stand off from the body before starting
    m=o.modifiers.new('sw','SHRINKWRAP');m.target=col;m.offset=c['off'];m.wrap_method='NEAREST_SURFACEPOINT';m.wrap_mode='OUTSIDE';bpy.ops.object.modifier_move_to_index(modifier='sw',index=0);bpy.ops.object.modifier_apply(modifier='sw')
    g=o.vertex_groups.new(name='PIN');zs=[v.co.z for v in o.data.vertices];hi=max(zs);wide=max(abs(v.co.x) for v in o.data.vertices);k=max(o.dimensions.z,.1)
    trousers='jean' in n or 'pants' in n;band=.09 if trousers else .05
    for v in o.data.vertices:
        w=max(0,min(1,(v.co.z-(hi-band))/(band*.6)))
        if not trousers: w=max(w,.9*max(0,min(1,(abs(v.co.x)-(wide-.05))/.03))) # the cuffs stay at the wrists
        if w>0: g.add([v.index],w,'REPLACE')
    m=o.modifiers.new('cloth','CLOTH');t=m.settings;t.quality=5;t.mass=c['mass'];t.tension_stiffness=t.compression_stiffness=c['tension'];t.shear_stiffness=c['tension']*.5;t.bending_stiffness=c['bend'];t.shrink_min=c['shrink'];t.vertex_group_mass='PIN';t.pin_stiffness=50;t.air_damping=2
    q=m.collision_settings;q.collision_quality=2;q.distance_min=.003;q.use_self_collision='jean' not in n;q.self_distance_min=.003;q.self_friction=5
    m.point_cache.frame_start=1;m.point_cache.frame_end=90
    if 'jean' in n or 'pants' in n: o.modifiers.new('c','COLLISION');o.collision.thickness_outer=.004
    print(n,len(o.data.vertices))
t0=time.time()
for f in range(1,91):
    s.frame_set(f)
    if f%10==0: print('frame',f,round(time.time()-t0),'s',flush=True)
# no body under the clothes
bw=body.vertex_groups;keep=set()
def inside(v): return .16<v.co.z<1.47 and not any(any(k in bw[g.group].name for k in ('Hand','ForeArm','Neck','Head')) and g.weight>.02 for g in v.groups if 'mixamo' in bw[g.group].name)
hid=body.vertex_groups.new(name='UNDER');hid.add([v.index for v in body.data.vertices if inside(v)],1,'REPLACE')
# hems and cuffs: the open edge runs smoothly
def hem(me,times=12):
    import bmesh
    bm=bmesh.new();bm.from_mesh(me);near={v:[e.other_vert(v) for e in v.link_edges if e.is_boundary] for v in bm.verts if v.is_boundary}
    for _ in range(times):
        new={v:v.co.lerp(sum((w.co for w in l),Vector())/len(l),.5) for v,l in near.items() if len(l)==2}
        for v,c in new.items(): v.co=c
    bm.to_mesh(me);bm.free()
m=body.modifiers.new('under','MASK');m.vertex_group='UNDER';m.invert_vertex_group=True
# freeze and render
dg=bpy.context.evaluated_depsgraph_get()
for n,*_ in P:
    o=O['Human.'+n];me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));k=bpy.data.objects.new(n+'-drape',me);k.matrix_world=o.matrix_world;[k.vertex_groups.new(name=x.name) for x in o.vertex_groups if x.name not in k.vertex_groups];s.collection.objects.link(k);o.hide_render=True
    for p in me.polygons:p.use_smooth=True
    if _[1]: hem(me)
    for m in me.materials: m.use_backface_culling=False
    su=k.modifiers.new('fine','SUBSURF');su.levels=su.render_levels=1
    so=k.modifiers.new('thick','SOLIDIFY');so.thickness=.004;so.offset=-1
bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=out+'-draped.blend')
s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=True;s.view_settings.view_transform='AgX'
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.62,.74,.95,1);bg.inputs[1].default_value=.7
l=bpy.data.lights.new('sun','SUN');l.energy=3.2;l.angle=.02;l.color=(1,.93,.84);lo=O.new('sun',l);s.collection.objects.link(lo);lo.rotation_euler=(math.radians(50),0,math.radians(60))
c=bpy.data.cameras.new('c');co=O.new('c',c);s.collection.objects.link(co);s.camera=co;top=1.62 if who=='woman' else 1.79
for i,(h,d,fov,rx,ry,a) in enumerate([(top*.72,2.2,24,700,800,.4),(top*.5,5,22,460,1000,.35),(top*.5,5,22,460,1000,2.6)]):
    c.angle=math.radians(fov);s.render.resolution_x,s.render.resolution_y=rx,ry;co.location=(math.sin(a)*d,-math.cos(a)*d,h+.05);co.rotation_euler=(Vector((0,0,h))-co.location).to_track_quat('-Z','Y').to_euler();s.render.filepath=f'{out}_d{i}.png';bpy.ops.render.render(write_still=True)
