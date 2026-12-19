# two/four-tone print -> 4x vector-like upscale + foil mask + relief normal
import numpy as np,sys
from PIL import Image,ImageFilter
from scipy import ndimage as nd
A='C:/Users/na/Desktop/vibe2/0_todayluck/daily-play/assets/'
def up(p,W,H,crop=None):
    im=Image.open(p).convert('RGB')
    if crop:im=im.crop(crop)
    return np.asarray(im.resize((W,H),Image.LANCZOS)).astype(np.float32)/255
def soft(x,c,w):return np.clip((x-c)/w+.5,0,1)
def normal(h,s):
    gx=nd.sobel(h,1)/8;gy=nd.sobel(h,0)/8;n=np.dstack([-gx*s,gy*s,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True);return n*.5+.5
def rounded(H,W,r):
    y,x=np.mgrid[:H,:W];qx=np.abs(x-(W-1)/2)-(W/2-r);qy=np.abs(y-(H-1)/2)-(H/2-r);return np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r
rng=np.random.default_rng(3)
def grain(H,W):
    return sum(nd.gaussian_filter(rng.standard_normal((H,W)),s)*s*w for s,w in((1.2,.5),(3.5,.35),(9,.2)))
def save(a,n,q=90):Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(n,quality=q,method=6)
NAVY=np.array([.085,.09,.36]);LIL=np.array([.80,.76,.90])
# --- back: symmetric print, average L/R mirror to suppress JPEG-like noise
W,H=720,1224
b=up(A+'tarot-back.webp',W,H,(3,4,157,312))
lum=b@np.array([.3,.5,.2]);lum=nd.gaussian_filter(lum,1.1);base=nd.gaussian_filter(lum,38);d_=lum-base*.6;lo,hi=np.percentile(d_[90:-90,70:-70],[35,97]);print('back',lo,hi);m=soft(d_,lo+(hi-lo)*.42,(hi-lo)*.36)
sd=rounded(H,W,44);ring=(soft(-sd,12,2)*(1-soft(-sd,30,2)))          # clean foil border
line=soft(-sd,42,2)*(1-soft(-sd,46,2));inner=soft(-sd,52,2);m=np.maximum(m*inner,np.maximum(line,(1-soft(-sd,30,2))))
lb_,nn=nd.label(m>.5);sz=nd.sum(m>.5,lb_,range(nn+1));keep=sz>230;keep[0]=False;m=m*nd.gaussian_filter(nd.binary_dilation(keep[lb_],iterations=4).astype(np.float32),1.2)
m[:,W//2:]=m[:,:W//2][:,::-1]
Y_,X_=np.mgrid[:H,:W].astype(np.float32);X_-=(W-1)/2;CYY=556.;R_=np.hypot(X_,Y_-CYY)
clear=np.maximum(soft(204-R_,0,8),soft(np.where(Y_>790,15.,38.)-np.abs(X_),0,4)*(inner));m=m*(1-clear)
def star(cx,cy,r,n=8,k=.5):
    x=X_-cx;y=Y_-cy;rr=np.hypot(x,y)+1e-3;th=np.arctan2(x,-y);st=2*np.pi/n;i=np.round(th/st);d=np.abs(th-i*st);R=np.where(i.astype(int)%2==0,r,r*k)
    w=.16*r*(1-rr*np.cos(d)/R);return soft(np.minimum(w-rr*np.sin(d),R-rr),0,2)
v=np.zeros_like(m)
for q,wd in((176,2.6),(190,1.5)):v=np.maximum(v,soft(wd/2-np.abs(R_-q)+.5,0,1.4))
v=np.maximum(v,star(0,CYY,158,8,.62))
for k_ in range(8):
    an=k_*np.pi/4+np.pi/8;v=np.maximum(v,soft(5-np.hypot(X_-np.sin(an)*120,Y_-CYY+np.cos(an)*120),0,1.5))
v=np.maximum(v,soft(1.3-np.abs(X_)+.4,0,1.4)*((Y_>120)&(Y_<H-120)&(R_>176)))
for cy_,r_ in((86,46),(H-88,42),(CYY-190-74,26),(CYY+190+74,26)):v=v*(1-soft(r_+5-np.hypot(X_,Y_-cy_),0,3));v=np.maximum(v,star(0,cy_,r_))
for cy_ in(CYY-200-34,CYY-200-110,CYY+200+34,CYY+200+110,CYY+200+190):v=np.maximum(v,soft(5.5-np.hypot(X_,Y_-cy_),0,1.5))
m=np.maximum(m,v)
g=grain(H,W);col=NAVY*(1+.10*g[...,None])*(1-m[...,None])+LIL*(1+.03*g[...,None])*m[...,None]
save(col,'tarot-back.webp');hh=nd.gaussian_filter(m,1.6)
np.save('b_m.npy',m);save(normal(hh*1.0+.035*g,9),'tarot-back-n.webp',92)
orm=np.dstack([np.zeros_like(m),.62-.36*m+.03*g,m]);save(orm,'tarot-back-orm.webp',92)
# --- front
W,H=960,1584
f=up(A+'tarot-front.webp',W,H,(0,0,337,556));f=np.dstack([nd.gaussian_filter(f[...,i],1.0) for i in range(3)])
blur=nd.gaussian_filter(f,(3,3,0));det=f+(f-blur)*1.5
r,gc,bl=[det[...,i] for i in range(3)]
lime=soft(np.minimum(gc-bl,r-bl*.7),.16,.12);l=det@np.array([.3,.5,.2]);light=soft(l,.43,.2)
flat=np.clip(nd.gaussian_filter(f,(.8,.8,0))*1.0+(det-f)*.8,0,1)
navy=np.array([.07,.075,.34]);col=navy*(1-light[...,None])+flat*light[...,None]
col=col*(1-lime[...,None])+np.clip(det*1.02,0,1)*lime[...,None]
g=grain(H,W);col*=1+.02*g[...,None];save(col,'tarot-front.webp',91)
y,x=np.mgrid[:H,:W];u=x/W;v=y/H;frame=1-soft(np.minimum(np.minimum(u-.037,.963-u)*W,np.minimum(v-.092,.895-v)*H),0,4)
foil=np.clip(light*(frame+.0)+light*soft(bl-r,.03,.05)*.85,0,1)*(1-lime)
save(normal(nd.gaussian_filter(light*.6+lime*.6,1.6)+.05*g*frame,8),'tarot-front-n.webp',92)
save(np.dstack([lime*soft(.97-v,0,.02),.58-.34*foil+.03*g,foil*.95]),'tarot-front-orm.webp',92)
Image.fromarray(np.hstack([np.asarray(Image.open(n).convert('RGB').resize((480,800))) for n in('tarot-back.webp','tarot-back-orm.webp','tarot-front.webp','tarot-front-orm.webp')])).save('tt.png')
