# drape.py <who>: lowers the arms, lets the sweater fall as cloth over the trousers (whose folds are modelled already), renders, saves blend/<who>-draped.blend
import bpy,sys,os,math,time
import numpy as np,bmesh
from mathutils.bvhtree import BVHTree
from mathutils import Vector,Matrix
from cast import CAST
who=sys.argv[1];out='blend/'+who
bpy.ops.wm.open_mainfile(filepath=out+'.blend')
s=bpy.context.scene;O=bpy.data.objects;rig=O['Human.rig'];body=O['Human']
P=CAST[who]['drape']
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
LOOSE={} # garment: its buttons, the points of each, the cloth before it falls
# collider: the whole body without helpers
col=body.copy();col.data=body.data.copy();col.name='collider';s.collection.objects.link(col)
for m in list(col.modifiers):
    if m.name.startswith('Delete'): col.modifiers.remove(m)
# cloth spans from one bulge to the next: every level slice of the trunk, down to the top of the thighs, is made convex
def hull(q):
    q=sorted(map(tuple,q));out_=[]
    for l in (q,q[::-1]):
        h=[]
        for p in l:
            while len(h)>1 and (h[-1][0]-h[-2][0])*(p[1]-h[-2][1])-(h[-1][1]-h[-2][1])*(p[0]-h[-2][0])<=0: h.pop()
            h.append(p)
        out_+=h[:-1]
    return np.array(out_)
limb={g.index for g in col.vertex_groups if any(k in g.name for k in ('Arm','Hand','Shoulder','Neck','Head'))}
ids=[v.index for v in col.data.vertices if v.index<13380 and sum(g.weight for g in v.groups if g.group in limb)<.15]
now=np.array([v.co[:] for v in col.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.vertices])[:13380]
thigh,chest=rig.data.bones['mixamorig:LeftUpLeg'].head_local.z,rig.data.bones['mixamorig:Spine2'].tail_local.z;Q=now[ids]
key=col.shape_key_add(name='span',from_mix=False);key.value=1
for i,p in zip(ids,Q):
    w=max(0,min(1,(p[2]-thigh+.22)/.08,(chest-p[2])/.08))
    if not w: continue
    near=Q[abs(Q[:,2]-p[2])<.012][:,:2];h=hull(near);mid=(h.min(0)+h.max(0))/2;d=p[:2]-mid;r=np.hypot(*d);d=d/max(r,1e-6)
    e=np.roll(h,-1,0)-h;n=np.stack([e[:,1],-e[:,0]],1);n/=np.linalg.norm(n,axis=1)[:,None]+1e-12;far=n@d;R=min(((h-mid)*n).sum(1)[far>1e-3]/far[far>1e-3])
    if R>r: key.data[i].co+=Vector((*(d*(R-r)*w),0))
# cloth lies over the hollows of the chest, not in them: along the edge of a muscle it would fold as if ironed
flat=col.vertex_groups.new(name='FLAT');spine={g.index for g in col.vertex_groups if 'mixamorig:Spine' in g.name}
for v in col.data.vertices:
    w=sum(g.weight for g in v.groups if g.group in spine)
    if w>.05: flat.add([v.index],min(1,w),'REPLACE')
m=col.modifiers.new('flat','SMOOTH');m.factor=.5;m.iterations=30;m.vertex_group='FLAT'
# what hangs over the trousers falls on a smooth shape around them: their belt loops and pockets would catch it
legs=[O['Human.'+n] for n in P if any(k in n for k in ('jeans','pants','trousers'))];over=any((c or {}).get('hem')!=1 for n,c in P.items() if O['Human.'+n] not in legs)
if over:
    dg=bpy.context.evaluated_depsgraph_get();e=col.evaluated_get(dg);T=[BVHTree.FromObject(t,dg) for t in legs];g=col.vertex_groups.new(name='WIDE');far=.06;arm={x.index for x in col.vertex_groups if 'Arm' in x.name or 'Hand' in x.name}
    for v in e.data.vertices:
        if v.index>=13380 or any(x.group in arm and x.weight>.1 for x in v.groups): continue
        out_=0
        for t in T:
            p=v.co.copy();left=far
            while left>0:
                hit,_,_,d=t.ray_cast(p,v.normal,left)
                if hit is None: break
                p=hit+v.normal*.0005;left-=d+.0005;out_=far-left
        if out_: g.add([v.index],min(1,out_/far),'REPLACE')
    m=col.modifiers.new('wide','DISPLACE');m.strength=far;m.mid_level=0;m.vertex_group='WIDE'
    m=col.modifiers.new('even','SMOOTH');m.factor=.5;m.iterations=12;m.vertex_group='WIDE'
col.modifiers.new('c','COLLISION');col.collision.thickness_outer=.004;col.collision.cloth_friction=8;col.hide_render=True
for n,c in P.items():
    o=O['Human.'+n];active(o)
    if not c:
        if not over: o.modifiers.new('c','COLLISION');o.collision.thickness_outer=.005;o.collision.cloth_friction=6
        elif o not in legs: # not cloth, but it hangs over the trousers all the same
            g=o.vertex_groups.new(name='OVER');top=max(v.co.z for t in legs for v in t.data.vertices)+.04
            for v in o.data.vertices:
                if v.co.z<top: g.add([v.index],min(1,(top-v.co.z)/.04),'REPLACE')
            m=o.modifiers.new('over','SHRINKWRAP');m.target=col;m.offset=.004;m.wrap_method='NEAREST_SURFACEPOINT';m.wrap_mode='OUTSIDE';m.vertex_group='OVER'
        continue
    for m in list(o.modifiers):
        if m.type=='SUBSURF': o.modifiers.remove(m)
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
    print(n,'islands',sorted(map(len,isl))[-8:]);big=max(map(len,isl));small=[il for il in isl if len(il)<big*.3]
    if small and c.get('buttons'): # they are no cloth: each goes along with the cloth it sits on
        bm.verts.index_update();ids=[[v.index for v in il] for il in small];bm.to_mesh(o.data);lo=o.copy();lo.data=o.data.copy();LOOSE[n]=(lo,ids)
    bmesh.ops.delete(bm,geom=[v for il in small for v in il],context='VERTS');bm.to_mesh(o.data);bm.free()
    if n in LOOSE: LOOSE[n]+=(np.array([v.co[:] for v in o.data.vertices]),)
    m=o.modifiers.new('sub','SUBSURF');m.levels=1;bpy.ops.object.modifier_move_to_index(modifier='sub',index=0);bpy.ops.object.modifier_apply(modifier='sub')
    if 'long' in c: # a shirt cut to be tucked in hangs over the waistband: longer, wider towards the hem, and level there, however its pattern ends
        me=o.data;n_=np.zeros(len(me.edges),int);np.add.at(n_,[l.edge_index for l in me.loops],1);co=np.array([v.co[:] for v in me.vertices]);low=co[:,2].min()
        rim=co[sorted({i for e in me.edges if n_[e.index]==1 for i in e.vertices})];rim=rim[rim[:,2]<low+.15];mid=rim[:,:2].mean(0);turn=np.arctan2(*(rim[:,:2]-mid).T)
        for v in me.vertices:
            if v.co.z>low+.2: continue
            to=np.arctan2(v.co.x-mid[0],v.co.y-mid[1]);ends=rim[abs(np.angle(np.exp(1j*(turn-to)))).argsort()[:3],2].mean();u=min(1.05,(low+.2-v.co.z)/(low+.2-ends))
            v.co.z=low+.2-u*(.2+c['long']);f=1+c.get('wide',0)*u;v.co.x*=f;v.co.y=mid[1]+(v.co.y-mid[1])*f
    # stand off from the body before starting
    m=o.modifiers.new('sw','SHRINKWRAP');m.target=col;m.offset=c['off'];m.wrap_method='NEAREST_SURFACEPOINT';m.wrap_mode='OUTSIDE';bpy.ops.object.modifier_move_to_index(modifier='sw',index=0);bpy.ops.object.modifier_apply(modifier='sw')
    g=o.vertex_groups.new(name='PIN');zs=[v.co.z for v in o.data.vertices];hi=max(zs);wide=max(abs(v.co.x) for v in o.data.vertices);k=max(o.dimensions.z,.1)
    trousers='jean' in n or 'pants' in n;band=c.get('band',.09 if trousers else .05)
    for v in o.data.vertices:
        w=max(0,min(1,(v.co.z-(hi-band))/(band*.6)))
        if not trousers: w=max(w,.9*max(0,min(1,(abs(v.co.x)-(wide-.05))/.03))) # the cuffs stay at the wrists
        if v.co.z<min(zs)+.06: w=max(w,c.get('hem',0))
        if w>0: g.add([v.index],w,'REPLACE')
    m=o.modifiers.new('cloth','CLOTH');t=m.settings;t.quality=5;t.mass=c['mass'];t.tension_stiffness=t.compression_stiffness=c['tension'];t.shear_stiffness=c['tension']*.5;t.bending_stiffness=c['bend'];t.shrink_min=c['shrink'];t.vertex_group_mass='PIN';t.pin_stiffness=50;t.air_damping=2
    q=m.collision_settings;q.collision_quality=2;q.distance_min=.003;q.use_self_collision='jean' not in n and not c.get('once');q.self_distance_min=.003;q.self_friction=5
    m.point_cache.frame_start=1;m.point_cache.frame_end=90
    if 'jean' in n or 'pants' in n: o.modifiers.new('c','COLLISION');o.collision.thickness_outer=.004
    print(n,len(o.data.vertices))
t0=time.time()
for f in range(1,91):
    s.frame_set(f)
    if f%10==0: print('frame',f,round(time.time()-t0),'s',flush=True)
# no body under the clothes
bw=body.vertex_groups;keep=set()
# The arm is seen from well inside a short sleeve, which slides up when the arms come down; in a long one the elbow would come through where the arm bends.
end=max(abs(v.co.x) for n in P for v in O['Human.'+n].data.vertices)-(.15 if CAST[who].get('short') else .1)
def inside(v): return .16<v.co.z<1.47 and abs(v.co.x)<end and not any(any(k in bw[g.group].name for k in ('Hand','Neck','Head')+(('ForeArm',) if CAST[who].get('short') else ())) and g.weight>.02 for g in v.groups if 'mixamo' in bw[g.group].name)
hid=body.vertex_groups.new(name='UNDER');hid.add([v.index for v in body.data.vertices if inside(v)],1,'REPLACE')
# hems and cuffs: the open edge runs smoothly, and the rows behind it go along, or they crumple and the baked shade draws a dashed line there. iron: rounds for all of the cloth
def hem(me,iron=0,times=12,rows=4):
    bm=bmesh.new();bm.from_mesh(me);row={v:0 for v in bm.verts if v.is_boundary}
    for r in range(1,rows+1):
        for v in [v for v,k in row.items() if k==r-1]:
            for e in v.link_edges: row.setdefault(e.other_vert(v),r)
    near={v:[e.other_vert(v) for e in v.link_edges if row.get(v)!=0 or e.is_boundary] for v in bm.verts}
    for k in range(max(times,iron)):
        new={v:v.co.lerp(sum((w.co for w in l),Vector())/len(l),.5) for v,l in near.items() if l and (k<iron or k<times and v in row) and (row.get(v)!=0 or len(l)==2)}
        for v,c in new.items(): v.co=c
    bm.to_mesh(me);bm.free()
m=body.modifiers.new('under','MASK');m.vertex_group='UNDER';m.invert_vertex_group=True
def buttons(k,lo,ids,was):
    now=np.array([v.co[:] for v in k.data.vertices])[:len(was)];bm=bmesh.new();bm.from_mesh(lo.data);bm.verts.ensure_lookup_table()
    for il in ids:
        P0=np.array([bm.verts[i].co[:] for i in il]);near=np.argsort(((was-P0.mean(0))**2).sum(1))[:8];a,b=was[near],now[near]
        u,_,v=np.linalg.svd((a-a.mean(0)).T@(b-b.mean(0)));R=v.T@np.diag([1,1,np.sign(np.linalg.det(v.T@u.T))])@u.T # how the cloth there turned
        for i,p in zip(il,(P0-a.mean(0))@R.T+b.mean(0)): bm.verts[i].co=p
    keep={i for il in ids for i in il};bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.index not in keep],context='VERTS');bm.to_mesh(lo.data);bm.free()
    lo.modifiers.clear();s.collection.objects.link(lo);lo.matrix_world=k.matrix_world
    active(k);lo.select_set(True);bpy.ops.object.join()
# freeze and render
dg=bpy.context.evaluated_depsgraph_get()
for n,c in P.items():
    o=O['Human.'+n];me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));k=bpy.data.objects.new(n+'-drape',me);k.matrix_world=o.matrix_world;[k.vertex_groups.new(name=x.name) for x in o.vertex_groups if x.name not in k.vertex_groups];s.collection.objects.link(k);o.hide_render=True
    for p in me.polygons:p.use_smooth=True
    if c: hem(me,c.get('iron',0)) # before the buttons join the cloth: their open edges would shrink
    if n in LOOSE: buttons(k,*LOOSE[n])
    for m in me.materials: m.use_backface_culling=False
    su=k.modifiers.new('fine','SUBSURF');su.levels=su.render_levels=1
    so=k.modifiers.new('thick','SOLIDIFY');so.thickness=.004;so.offset=-1
bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=out+'-draped.blend')
s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=True;s.view_settings.view_transform='AgX'
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.62,.74,.95,1);bg.inputs[1].default_value=.7
l=bpy.data.lights.new('sun','SUN');l.energy=3.2;l.angle=.02;l.color=(1,.93,.84);lo=O.new('sun',l);s.collection.objects.link(lo);lo.rotation_euler=(math.radians(50),0,math.radians(60))
c=bpy.data.cameras.new('c');co=O.new('c',c);s.collection.objects.link(co);s.camera=co;top=max((body.matrix_world@v.co).z for v in body.data.vertices if v.index<13380)
for i,(h,d,fov,rx,ry,a) in enumerate([(top*.72,2.2,24,700,800,.4),(top*.5,5,22,460,1000,.35),(top*.5,5,22,460,1000,2.6)]):
    c.angle=math.radians(fov);s.render.resolution_x,s.render.resolution_y=rx,ry;co.location=(math.sin(a)*d,-math.cos(a)*d,h+.05);co.rotation_euler=(Vector((0,0,h))-co.location).to_track_quat('-Z','Y').to_euler();s.render.filepath=f'{out}_d{i}.png';bpy.ops.render.render(write_still=True)
