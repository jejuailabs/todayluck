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
def mesh(name,bm,m,smooth=True):
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);col.objects.link(o);me.materials.append(m)
    if smooth:
        for p in me.polygons:p.use_smooth=True
        w=o.modifiers.new('wn','WEIGHTED_NORMAL');w.keep_sharp=True
    return o
def area(p,tgt,sx,sy,e,c=(1,1,1)):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=c;o=bpy.data.objects.new('a',l);col.objects.link(o);o.location=V(*p);o.rotation_euler=(V(*tgt)-V(*p)).to_track_quat('-Z','Y').to_euler()

def H(r):
    t=min(1,max(0,(r-2.55)/1.75));return .16+.5*t*t*(3-2*t)
glz,b=mat('glaze','#0c1f9c',.2,0,1.);n=noise(glz,1.6,4);bump(glz,b,n.outputs['Fac'],.10,.05);r=ramp(glz,n.outputs['Fac'],.3,.7,lin('#0a1b8c'),lin('#1230b4'));glz.node_tree.links.new(r.outputs['Color'],b.inputs['Base Color'])
bg,_=mat('bg','#ffd23f',.9)
prof=[(R*4.3/60,H(R*4.3/60)+.0022*math.sin(R*.8)*(1 if R<52 else 0)) for R in range(61)]+[(4.38,.665),(4.43,.63),(4.42,.58),(4.3,.52),(3.3,.16),(2.6,.0),(0,0)]
bm=bmesh.new();S=160;rows=[]
for R,y in prof:rows.append([bm.verts.new(V(R*math.cos(q*2*math.pi/S),y,R*math.sin(q*2*math.pi/S))) for q in range(S)])
for p,q in zip(rows,rows[1:]):
    for k in range(S):bm.faces.new((p[k],p[(k+1)%S],q[(k+1)%S],q[k]))
bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);o=mesh('dish',bm,glz);o.modifiers.clear()
bm=bmesh.new();bm.faces.new([bm.verts.new(V(*p)) for p in((-40,0,-40),(-40,0,40),(40,0,40),(40,0,-40))]);mesh('tab',bm,bg,False)
area((-6,11,-3),(0,0,0),1.5,1.5,1250,(1,.96,.9));area((7,8,5),(0,0,0),3,3,260);area((0,9,-9),(0,0,0),9,2.5,110);area((0,12,-12),(0,0,-16),14,4,900);bpy.context.scene.collection.objects[-1].visible_glossy=False
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,.97,.95,1);w.node_tree.nodes['Background'].inputs[1].default_value=.3
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);col.objects.link(co);sc.camera=co
P,T=V(0,9.2,13),V(0,1.1,.35);co.location=P;co.rotation_euler=(T-P).to_track_quat('-Z','Y').to_euler();cam.angle=math.radians(36)
sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=SPP;cy.use_denoising=True;cy.adaptive_threshold=.02;cy.max_bounces=7;cy.caustics_reflective=False;cy.caustics_refractive=False
sc.view_settings.view_transform='Standard';sc.render.resolution_x=sc.render.resolution_y=RES;sc.render.image_settings.file_format='PNG';sc.render.filepath=OUT
bpy.ops.render.render(write_still=True)
