# photo -> hollow two-sided shell in the cookie's own silhouette, split into two halves, shards.
import numpy as np,json
from PIL import Image
from scipy import ndimage as nd
A='C:/Users/na/Desktop/vibe2/0_todayluck/daily-play/assets/'
im=Image.open(A+'cookie-whole.webp').convert('RGBA');W0,H0=im.size
a0=np.asarray(im).astype(np.float32)/255;al=a0[...,3]
a0[al<.5,:3]=0
print(W0,H0,al.mean());ys,xs=np.where(al>.5);print(xs.min(),xs.max(),ys.min(),ys.max())
# bleed colour outside the silhouette so grazing texels never go black
idx=nd.distance_transform_edt(al<.9,return_distances=False,return_indices=True)
rgb=a0[...,:3][tuple(idx)];Image.fromarray((rgb*255).astype(np.uint8)).save('cookie-skin.webp',quality=93)
S=170.;CX,CY=385.,338.;rng=np.random.default_rng(11)
# ---- atlas: de-lit skin on top, crumb strip below
L=rgb@np.array([.3,.55,.15]);bl=nd.gaussian_filter(L,34);sk=rgb/np.clip(bl/bl[al>.5].mean(),.35,1.6)[...,None]**.6
lf=Image.open(A+'cookie-left.webp').convert('RGB').crop((506,120,544,388)).resize((256,512),Image.LANCZOS).rotate(90,expand=True)
c=np.asarray(lf).astype(np.float32)/255;c=np.hstack([c,c[:,::-1]]);cl=c@np.array([.3,.55,.15]);c=c/(nd.gaussian_filter(cl,26)/cl.mean())[...,None]**.7
at=np.zeros((1024,1024,3),np.float32);at[:]=sk.mean((0,1));at[:H0,:W0]=sk;at[H0:,:W0]=at[H0-1:H0,:W0];at[740:996]=np.asarray(Image.fromarray((np.clip(c[120:],0,1)*255).astype(np.uint8)).resize((1024,256),Image.LANCZOS))/255.;at[996:]=c[-1:]
Image.fromarray((np.clip(at,0,1)*255).astype(np.uint8)).save('cookie-atlas.webp',quality=92,method=6)
# ---- height field
a=nd.gaussian_filter(al,2.2);ins=a>.5;sd=nd.distance_transform_edt(ins)-nd.distance_transform_edt(~ins)
q=np.clip(sd/150,0,1);dome=np.sqrt(np.clip(1-(1-q)**2,0,1))
yy,xx=np.mgrid[:H0,:W0].astype(np.float32)
gv=np.exp(-((xx-398)/21)**2)*np.clip((yy-75)/60,0,1)
zf=nd.gaussian_filter(1.22*dome,7)*(1-.62*gv);zf=np.where(sd>0,zf,0);zf=nd.gaussian_filter(zf,2.5)
zb=-nd.gaussian_filter(.86*dome,9)
gx,gy=np.gradient(zf,axis=1)*S,np.gradient(zf,axis=0)*S;hx,hy=np.gradient(zb,axis=1)*S,np.gradient(zb,axis=0)*S
sdx,sdy=np.gradient(nd.gaussian_filter(sd,2),axis=1),np.gradient(nd.gaussian_filter(sd,2),axis=0)
def smp(f,x,y,o=1):return nd.map_coordinates(f,[y,x],order=o,mode='nearest')
ST=4.4;nx=int(W0/ST)+1;ny=int(H0/ST)+1
gxx,gyy=np.meshgrid(np.arange(nx)*ST,np.arange(ny)*ST);gxx=gxx.astype(np.float64);gyy=gyy.astype(np.float64)
s0=smp(sd,gxx,gyy);near=np.abs(s0)<ST*.8;gxx-=np.where(near,s0*smp(sdx,gxx,gyy),0);gyy-=np.where(near,s0*smp(sdy,gxx,gyy),0);s1=smp(sd,gxx,gyy);on=s1>-.6
cm=on[:-1,:-1]&on[1:,:-1]&on[:-1,1:]&on[1:,1:];pc=np.pad(cm,1);tot=sum(pc[a:a+ny,b:b+nx].astype(int) for a in(0,1) for b in(0,1));RIM=(tot>0)&(tot<4)
for _ in range(4):
    s_=smp(sd,gxx,gyy);ax,ay=smp(sdx,gxx,gyy),smp(sdy,gxx,gyy);q_=ax*ax+ay*ay+1e-3;gxx-=np.where(RIM,s_*ax/q_*.9,0).clip(-6,6);gyy-=np.where(RIM,s_*ay/q_*.9,0).clip(-6,6)
s1=np.where(RIM,0,smp(sd,gxx,gyy))
def lab(seed,shards):
    r=np.random.default_rng(seed);k=np.arange(ny);j=nd.gaussian_filter1d(r.standard_normal(ny),5)*42+nd.gaussian_filter1d(r.standard_normal(ny),1.6)*5
    seam=394+j;f=nd.gaussian_filter(r.standard_normal((ny,nx)),3)*70+nd.gaussian_filter(r.standard_normal((ny,nx)),1.3)*6
    cx=(np.arange(nx-1)+.5)*ST;cy=(np.arange(ny-1)+.5)*ST;X,Y=np.meshgrid(cx,cy);l=np.where(X<seam[:-1,None],0,1);best=np.ones_like(X)
    for i,(sx,sy,rx,ry) in enumerate(shards):
        d=np.hypot((X-sx+f[:-1,:-1])/rx,(Y-sy+f[1:,1:])/ry);t=d<np.minimum(best,1);l=np.where(t,10+i,l);best=np.where(t,d,best)
    return l
F=lab(5,[(372,60,40,34),(430,108,34,40),(378,168,27,44),(424,232,31,46),(385,322,30,42),(452,44,26,22)])
B=lab(9,[(400,70,46,38),(372,150,36,48),(420,215,40,42),(388,310,36,46)]);B=np.where(B>=10,B+10,B)
# near the rim the shell is steep: run cracks straight over it instead of zig-zagging
def rim(l):
    cx=(np.arange(nx-1)+.5)*ST;cy=(np.arange(ny-1)+.5)*ST;X,Y=np.meshgrid(cx,cy);s=smp(sd,X,Y);gx_,gy_=smp(sdx,X,Y),smp(sdy,X,Y);q=np.hypot(gx_,gy_)+1e-6;m=np.clip(34-s,0,60)*(s<34)
    return l[np.clip(((Y+gy_/q*m)/ST).astype(int),0,ny-2),np.clip(((X+gx_/q*m)/ST).astype(int),0,nx-2)]
F,B=rim(F),rim(B)
cell=cm
F=np.where(cell,F,-1);B=np.where(cell,B,-1)
def clean(l):
    for v in np.unique(l):
        if v<0:continue
        c,n=nd.label(l==v)
        if n>1:
            z=nd.sum(l==v,c,range(1,n+1));
            for i in range(n):
                if i!=np.argmax(z):
                    m=c==i+1;ring=nd.binary_dilation(m)&~m&(l>=0)&(l!=v);w=l[ring];l[m]=np.bincount(w).argmax() if len(w) else l[m]
    return l
def major(l):
    vs=[v for v in np.unique(l) if v>=0];st=np.stack([nd.gaussian_filter((l==v).astype(np.float32),1.25) for v in vs]);return np.where(l>=0,np.array(vs)[st.argmax(0)],-1)
def trim(l):
    sh=l>=10;idx=nd.distance_transform_edt(~sh,return_distances=False,return_indices=True)
    for v in(0,1):
        m=l==v;p=np.pad(m,12,mode='edge');o=nd.binary_opening(p,np.hypot(*np.mgrid[-6:7,-6:7])<=6.2)[12:-12,12:-12];cx=np.arange(l.shape[1])*ST;band=np.abs(cx-394)<85;z=m&~o&band[None,:];l=np.where(z,l[tuple(idx)],l)
    return l
F,B=clean(major(trim(major(F)))),clean(major(trim(major(B))))
# boundary jitter shared by both sides of a crack
jx,jy=[nd.gaussian_filter(rng.standard_normal((ny,nx)),.7)*3.2 for _ in'ab']
def brk(l):
    p=np.pad(l,1,constant_values=-1);s=np.stack([p[:-1,:-1],p[1:,:-1],p[:-1,1:],p[1:,1:]]);hi=s.max(0);lo=np.where(s<0,99,s).min(0);return hi!=lo
parts={}
TH=.15
def add(l,front):
    b=brk(l)&(s1>3);st_=1/(1+np.hypot(smp(gx if front else hx,gxx,gyy),smp(gy if front else hy,gxx,gyy))*.9);X=gxx+jx*b*st_;Y=gyy+jy*b*st_;Z=smp(zf if front else zb,X,Y)*~RIM;gxs=smp(gx if front else hx,X,Y);gys=smp(gy if front else hy,X,Y);sg=1 if front else -1
    N=np.stack([-gxs*sg,gys*sg,np.full_like(X,sg)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)
    P=np.stack([(X-CX)/S,(CY-Y)/S,Z],-1);I=P-N*TH;I[...,2]=np.maximum(I[...,2],.004) if front else np.minimum(I[...,2],-.004)
    U=np.stack([X/1024,1-Y/1024],-1)
    for v in np.unique(l):
        if v<0:continue
        d=parts.setdefault(int(v),dict(P=[],N=[],U=[],C=[],I=[],n=0));m=l==v
        use=np.zeros((ny,nx),bool);use[:-1,:-1]|=m;use[1:,:-1]|=m;use[:-1,1:]|=m;use[1:,1:]|=m
        for inner in(0,1):
            ix=np.full((ny,nx),-1);ix[use]=np.arange(use.sum())+d['n'];d['n']+=use.sum()
            d['P'].append((I if inner else P)[use]);d['N'].append((-N if inner else N)[use]);d['U'].append(U[use]);d['C'].append(np.full(use.sum(),196 if inner else 255))
            A_,B_,C_,D_=ix[:-1,:-1][m],ix[:-1,1:][m],ix[1:,:-1][m],ix[1:,1:][m];t=np.concatenate([np.stack([A_,C_,B_],1),np.stack([B_,C_,D_],1)])
            if front==bool(inner):t=t[:,::-1]
            d['I'].append(t)
        e=[]
        pm=np.pad(m,1);pl=np.pad(l,1,constant_values=-1)
        for (dy,dx,p,r) in((0,1,(0,1),(1,1)),(0,-1,(1,0),(0,0)),(1,0,(1,1),(1,0)),(-1,0,(0,0),(0,1))):
            nb=pl[1+dy:ny+dy,1+dx:nx+dx];w=m&(nb!=v)&(nb>=0)
            for i,j in zip(*np.where(w)):e.append(((i+p[0],j+p[1]),(i+r[0],j+r[1])))
        R=4
        for p,r in e:
            rows=[]
            for k in range(R+1):
                t=k/R;row=[]
                for g in(p,r):
                    h=np.random.default_rng(g[0]*5000+g[1]*7+k).standard_normal(3)*(.018 if 0<k<R else 0);row.append(P[g]*(1-t)+I[g]*t+h)
                rows.append(row)
            for k in range(R):
                a0_,b0_,a1_,b1_=rows[k][0],rows[k][1],rows[k+1][0],rows[k+1][1];n=np.cross(b0_-a0_,a1_-a0_);n=n/(np.linalg.norm(n)+1e-9)
                if not front:n=-n
                o=d['n'];d['n']+=4;d['P'].append(np.array([a0_,b0_,a1_,b1_]));d['N'].append(np.array([n]*4))
                uu=[((g[0]+g[1])*.0105)%.9+.04 for g in(p,r)];
                if abs(uu[0]-uu[1])>.3:uu[1]=uu[0]+.01
                d['U'].append(np.array([[uu[0],.27-k*.055],[uu[1],.27-k*.055],[uu[0],.215-k*.055],[uu[1],.215-k*.055]]));d['C'].append(np.full(4,235))
                t=np.array([[0,1,2],[1,3,2]])+o;d['I'].append(t if front else t[:,::-1])
add(F,True);add(B,False)
blob=b'';meta=[]
for v in sorted(parts):
    d=parts[v];P=np.concatenate(d['P']);N=np.concatenate(d['N']);U=np.concatenate(d['U']);C=np.concatenate(d['C']);T=np.concatenate(d['I'])
    assert len(P)<65536
    c=np.zeros(3) if v<2 else (P.max(0)+P.min(0))/2;P=P-c
    dirs=rng.standard_normal((400,3));ext=P[np.unique((P@dirs.T).argmax(0))];o=[0]
    while len(o)<min(14,len(ext)):o.append(int(np.min([np.linalg.norm(ext-ext[i],axis=1) for i in o],0).argmax()))
    m=dict(id=v,c=c.round(4).tolist(),v=len(P),t=len(T),o=len(blob),sup=ext[o].round(3).tolist())
    for arr in((P/3*32767).astype('<i2'),(N*32767).astype('<i2'),(U*65535).clip(0,65535).astype('<u2'),C.astype('<u2'),T.astype('<u2')):blob+=arr.tobytes()
    meta.append(m)
open('cookie.bin','wb').write(blob);json.dump(dict(scale=3,parts=meta),open('cookie.json','w'))
print(len(blob),[(m['id'],m['v'],m['t'],[round(x,2) for x in m['c']]) for m in meta])
