import bpy,bmesh,math,sys,random
from mathutils import Vector,Matrix
a=sys.argv[sys.argv.index('--')+1:];RES=int(a[0]);SPP=int(a[1]);OUT=a[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;col=sc.collection
def V(x,y,z):return Vector((x,-z,y))   # three -> blender
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return tuple((x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4) for x in c)+(1,)
def mat(n,c,r,m=0,coat=0,**k):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=next(x for x in M.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.06
    for q,v in k.items():b.inputs[q].default_value=v
    return M,b
def noise(M,scale,detail=6):
    n=M.node_tree.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=detail
    t=M.node_tree.nodes.new('ShaderNodeTexCoord');M.node_tree.links.new(t.outputs['Object'],n.inputs['Vector']);return n
def ramp(M,src,a,b,ca=(0,0,0,1),cb=(1,1,1,1)):
    r=M.node_tree.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=a;r.color_ramp.elements[1].position=b;r.color_ramp.elements[0].color=ca;r.color_ramp.elements[1].color=cb;M.node_tree.links.new(src,r.inputs['Fac']);return r
def bump(M,b,src,s,d=.02):
    n=M.node_tree.nodes.new('ShaderNodeBump');n.inputs['Strength'].default_value=s;n.inputs['Distance'].default_value=d;M.node_tree.links.new(src,n.inputs['Height']);M.node_tree.links.new(n.outputs['Normal'],b.inputs['Normal']);return n
# enamel with worn edges
red,b=mat('enamel','#d8281f',.3,0,.9);L=red.node_tree.links;N=red.node_tree.nodes
g=N.new('ShaderNodeNewGeometry');n1=noise(red,3.1,9);n2=noise(red,11,8)
bev=N.new('ShaderNodeBevel');bev.samples=6;bev.inputs['Radius'].default_value=.11
dot=N.new('ShaderNodeVectorMath');dot.operation='DOT_PRODUCT';L.new(bev.outputs['Normal'],dot.inputs[0]);L.new(g.outputs['Normal'],dot.inputs[1])
edge=ramp(red,dot.outputs['Value'],.90,.995,(1,1,1,1),(0,0,0,1))
mul=N.new('ShaderNodeMath');mul.operation='MULTIPLY';L.new(edge.outputs['Color'],mul.inputs[0]);nr=ramp(red,n2.outputs['Fac'],.56,.60);L.new(nr.outputs['Color'],mul.inputs[1])
chip=ramp(red,n1.outputs['Fac'],.735,.745);mx=N.new('ShaderNodeMath');mx.operation='MAXIMUM';L.new(mul.outputs[0],mx.inputs[0]);L.new(chip.outputs['Color'],mx.inputs[1])
mix=N.new('ShaderNodeMix');mix.data_type='RGBA';L.new(mx.outputs[0],mix.inputs['Factor'])
tone=ramp(red,n1.outputs['Fac'],.3,.7,lin('#cf241c'),lin('#e2352a'));L.new(tone.outputs['Color'],[i for i in mix.inputs if i.name=='A' and i.type=='RGBA'][0]);[i for i in mix.inputs if i.name=='B' and i.type=='RGBA'][0].default_value=lin('#b9aaa0')
L.new([o for o in mix.outputs if o.type=='RGBA'][0],b.inputs['Base Color'])
n3=noise(red,1.4,3);bump(red,b,n3.outputs['Fac'],.12,.06)
steel,b=mat('steel','#c9c8c6',.24,1);n=noise(steel,5,4);r=ramp(steel,n.outputs['Fac'],.3,.75,(.15,.15,.15,1),(.27,.27,.27,1));steel.node_tree.links.new(r.outputs['Color'],b.inputs['Roughness']);bump(steel,b,n.outputs['Fac'],.02)
dark,_=mat('dark','#15100f',.75);ink,_=mat('ink','#0d0d0d',.5)
paper,b=mat('paper','#f6ead0',.92);n=noise(paper,60,6);bump(paper,b,n.outputs['Fac'],.25,.006)
glass=bpy.data.materials.new('glass');glass.use_nodes=True;_n=glass.node_tree.nodes;_n.clear();_o=_n.new('ShaderNodeOutputMaterial');_m=_n.new('ShaderNodeMixShader');_t=_n.new('ShaderNodeBsdfTransparent');_g=_n.new('ShaderNodeBsdfGlossy');_g.inputs['Roughness'].default_value=.03;_f=_n.new('ShaderNodeFresnel');_f.inputs[0].default_value=1.25
for _a,_b in((_f.outputs[0],_m.inputs[0]),(_t.outputs[0],_m.inputs[1]),(_g.outputs[0],_m.inputs[2]),(_m.outputs[0],_o.inputs[0])):glass.node_tree.links.new(_a,_b)
_unused=mat('glass','#ffffff',.02,0,0,**{'Transmission Weight':1.,'IOR':1.02,'Specular IOR Level':.5})
wall,_=mat('wall','#ead9d3',.9)
def mesh(name,bm,m,smooth=True):
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);col.objects.link(o);me.materials.append(m)
    if smooth:
        for p in me.polygons:p.use_smooth=True
        w=o.modifiers.new('wn','WEIGHTED_NORMAL');w.keep_sharp=True
    return o
def rr(w,h,r,rt=None,seg=14):
    rt=rt or r;P=[]
    for cx,cy,s,R in((w/2-rt,h/2-rt,0,rt),(-w/2+rt,h/2-rt,90,rt),(-w/2+r,-h/2+r,180,r),(w/2-r,-h/2+r,270,r)):
        for i in range(seg+1):
            t=math.radians(s+90*i/seg);P.append((cx+R*math.cos(t),cy+R*math.sin(t)))
    return P
def slab(name,w,h,d,x,y,z,r,m,rt=None,bev=.05,seg=4,apply=True):
    """rounded-rect front view, depth d centred on z"""
    bm=bmesh.new();P=rr(w,h,r,rt)
    f=bm.faces.new([bm.verts.new(V(x+p[0],y+p[1],z-d/2)) for p in P]);e=bmesh.ops.extrude_face_region(bm,geom=[f])
    bmesh.ops.translate(bm,vec=V(0,0,d),verts=[v for v in e['geom'] if isinstance(v,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    o=mesh(name,bm,m)
    if bev:
        q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=seg;q.limit_method='ANGLE';q.angle_limit=math.radians(50);o.modifiers.move(1,0)
    return o
def cut(o,c):
    q=o.modifiers.new('cut','BOOLEAN');q.object=c;q.operation='DIFFERENCE';q.solver='EXACT';c.hide_render=True;(o.modifiers.move(len(o.modifiers)-1,len(o.modifiers)-2) if 'wn' in o.modifiers else None)
def frame(name,w,h,d,x,y,z,r,t,m):
    o=slab(name,w,h,d,x,y,z,r,m,bev=0);c=slab(name+'c',w-2*t,h-2*t,d*3,x,y,z,max(.03,r-t),m,bev=0);cut(o,c)
    q=o.modifiers.new('b','BEVEL');q.width=min(.045,t*.4);q.segments=4;q.limit_method='ANGLE';q.angle_limit=math.radians(50);o.modifiers.move(len(o.modifiers)-1,len(o.modifiers)-2);return o
WX,WY,WW,WH=-.66,3.28,2.02,2.45;SX,SY,SW,SH=0,1.28,2.86,.6;LX,LY=1.43,3.2
body=slab('body',4.4,4.40,2.4,0,2.6,0,.12,red,bev=.2,seg=18)
body.modifiers.remove(body.modifiers['wn'])
for p in body.data.polygons:p.use_smooth=False
lid=slab('lid',4.54,1.22,2.54,0,5.34,0,.07,red,rt=.98,bev=.17,seg=8)
slab('seam',4.36,.1,2.36,0,4.76,0,.04,dark,bev=0)
cw=slab('cw',WW-.02,WH-.02,1.7,WX,WY,1.05,.22,dark,bev=0);cs=slab('cs',SW,SH,1.8,SX,SY,1.05,.1,dark,bev=0);cl=slab('cl',.3,1.2,1.2,LX,LY,1.1,.06,dark,bev=0)
for c in(cw,cs,cl):cut(body,c)
slab('base',4.84,.56,2.9,0,.28,0,.1,steel,bev=.09)
slab('baselip',4.6,.12,2.6,0,.6,0,.05,steel,bev=.03)
frame('wf',WW+.22,WH+.22,.2,WX,WY,1.22,.38,.13,steel)
frame('sf',SW+.34,SH+.34,.3,SX,SY,1.24,.2,.19,steel)
frame('lf',.68,1.95,.12,LX,LY,1.23,.14,.215,steel)
for nm,w,h,d,x,y,z in(('wb',WW,WH,.05,WX,WY,.25),('sb',SW,SH,.05,SX,SY,.2),('lb',.3,1.2,.05,LX,LY,.55)):slab(nm,w,h,d,x,y,z,.05,dark,bev=0)
def screw(x,y,z,r=.065):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=V(x,y,z),segments=24,ring_count=12);o=bpy.context.object;o.scale=(1,.45,1);o.data.materials.append(steel);bpy.ops.object.shade_smooth()
    c=slab('sl',r*1.5,.018,.03,x,y,z+r*.42,.005,dark,bev=0)
slab('np',2.25,.6,.12,0,5.33,1.3,.16,steel,bev=.035)
for x in(-.98,.98):screw(x,5.33,1.37,.06)
for y in(4.02,2.38):screw(LX,y,1.3,.06)
cu=bpy.data.curves.new('t','FONT');cu.body='TODAYLUCK';cu.font=bpy.data.fonts.load('C:/Windows/Fonts/impact.ttf');cu.size=.43;cu.align_x='CENTER';cu.align_y='CENTER';cu.extrude=.006
t=bpy.data.objects.new('t',cu);col.objects.link(t);t.location=V(0,5.33,1.368);t.rotation_euler=(math.pi/2,0,0);cu.materials.append(ink)
# folded slips, two columns
random.seed(4)
for c in(0,1):
    y=WY-WH/2+.03
    for i in range(11 if c else 10):
        x=WX+(-.49 if c==0 else .49)+random.uniform(-.03,.03);tl=random.uniform(-.045,.045);z0=.86+random.uniform(-.04,.05);h=.185+random.uniform(-.015,.02)
        bm=bmesh.new();prof=[(0,0),(.5,.035),(.02,.085),(.49,.12),(0,h-.012)]
        w=.9+random.uniform(-.04,.04);rows=[]
        for px,py in prof:
            rows.append([bm.verts.new(V(x+(k/6-.5)*w,y+py+tl*(k/6-.5)*w+.012*math.sin(k*1.7+i),z0-.23+px+.01*math.sin(k+i))) for k in range(7)])
        for p,q in zip(rows,rows[1:]):
            for k in range(6):bm.faces.new((p[k],p[k+1],q[k+1],q[k]))
        o=mesh('slip',bm,paper,False);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.012;y+=h*.98
slab('gl',WW,WH,.02,WX,WY,1.2,.3,glass,bev=0)
# cyclorama
bm=bmesh.new();prof=[(14,0)]+[(-2.5-2.2*math.sin(t*math.pi/24),2.2-2.2*math.cos(t*math.pi/24)) for t in range(13)]+[(-4.7,26)]
rows=[[bm.verts.new(V(x,y,z)) for x in(-30,30)] for z,y in prof]
for p,q in zip(rows,rows[1:]):bm.faces.new((p[0],p[1],q[1],q[0]))
bmesh.ops.recalc_face_normals(bm,faces=bm.faces);mesh('cyc',bm,wall)
def area(p,tgt,sx,sy,e,c=(1,1,1)):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=c;o=bpy.data.objects.new('a',l);col.objects.link(o);o.location=V(*p);o.rotation_euler=(V(*tgt)-V(*p)).to_track_quat('-Z','Y').to_euler()
area((9,11,10),(0,2.5,0),3.2,3.2,1750,(1,.95,.89));area((-9,6,8),(0,3,0),4,9,330,(.93,.96,1));area((0,13,2),(0,0,0),9,4,260)
area((WX,WY+WH/2-.05,1.0),(WX,WY-1,.8),1.6,.25,16,(1,.93,.8))
area((WX,WY+.1,3.2),(WX,WY-.1,.8),.5,.9,16,(1,.95,.86));bpy.context.scene.collection.objects[-1].visible_glossy=False
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,.97,.95,1);w.node_tree.nodes['Background'].inputs[1].default_value=.36
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);col.objects.link(co);sc.camera=co
P,T=V(.6,4.6,17),V(0,2.45,0);co.location=P;co.rotation_euler=(T-P).to_track_quat('-Z','Y').to_euler();cam.angle=math.radians(34)
sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=SPP;cy.use_denoising=True;cy.adaptive_threshold=.02;cy.max_bounces=7;cy.caustics_reflective=False;cy.caustics_refractive=False
sc.view_settings.view_transform='Standard';sc.render.resolution_x=sc.render.resolution_y=RES;sc.render.image_settings.file_format='PNG';sc.render.filepath=OUT
bpy.ops.render.render(write_still=True)
