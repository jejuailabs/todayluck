import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const ASSETS = new URL('./assets/', import.meta.url);
const ease = value => { const t = THREE.MathUtils.clamp(value, 0, 1); return t * t * (3 - 2 * t); };
const part = (p, start, end) => ease((p - start) / (end - start));
const materials = {
  coral: { color: '#e94a3e', roughness: .22, metalness: .02, clearcoat: .95, clearcoatRoughness: .12 },
  lime: { color: '#c9f42e', roughness: .25, metalness: .42, clearcoat: .65, clearcoatRoughness: .16 },
  silver: { color: '#c5c7cd', roughness: .25, metalness: .92 },
  dark: { color: '#191b21', roughness: .46, metalness: .1 },
  white: { color: '#fcfcfa', roughness: .31, clearcoat: .45 },
  purple: { color: '#ad89de', roughness: .22, metalness: .08, clearcoat: .95, clearcoatRoughness: .13 },
  blue: { color: '#1d39c9', roughness: .23, clearcoat: .8, clearcoatRoughness: .17 },
  paper: { color: '#f7efdc', roughness: .9 },
  glass: { color: '#f5f7fc', roughness: .07, metalness: 0, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: .05 }
};

function physical(name, extra = {}) { return new THREE.MeshPhysicalMaterial({ ...materials[name], ...extra }); }
const roundedCache = new Map();
function rounded(w, h, d, radius = .1) {
  const key = [w,h,d,radius].join('/');
  if (!roundedCache.has(key)) roundedCache.set(key, new RoundedBoxGeometry(w, h, d, 4, Math.min(radius,w/2,d/2,h/2)));
  return roundedCache.get(key);
}
function object(parent, geometry, material, x=0, y=0, z=0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x,y,z); mesh.castShadow = !material.transparent; mesh.receiveShadow = true; parent.add(mesh);
  return mesh;
}
function box(parent,w,h,d,material,x=0,y=0,z=0,r=.1) { return object(parent,rounded(w,h,d,r),material,x,y,z); }
function sphere(parent,r,material,x=0,y=0,z=0) { return object(parent,new THREE.SphereGeometry(r,40,28),material,x,y,z); }
function cylinder(parent,r1,r2,h,material,x=0,y=0,z=0,segments=64) { return object(parent,new THREE.CylinderGeometry(r1,r2,h,segments),material,x,y,z); }
function ring(parent,r,tube,material,x=0,y=0,z=0) { return object(parent,new THREE.TorusGeometry(r,tube,12,72),material,x,y,z); }
function action(item,id) { item.userData.ritualAction=id; return item; }
function canvasMap(width,height,paint) {
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const context=canvas.getContext('2d'); paint(context,width,height);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  return { canvas, context, texture };
}
function label(parent,text,w,h,x,y,z,{bg='#f8f7f1',ink='#101010',font='900 110px Arial, Malgun Gothic, Yu Gothic, Microsoft YaHei, sans-serif',line=null}={}) {
  const map=canvasMap(768,Math.max(96,Math.round(768*h/w)),(ctx,cw,ch)=>{
    ctx.fillStyle=bg;ctx.fillRect(0,0,cw,ch);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;
    ctx.font=font;let width=ctx.measureText(text).width;if(width>cw*.88){const size=parseFloat(font.match(/\d+px/)[0]);ctx.font=font.replace(/\d+px/,`${size*cw*.88/width}px`);}
    ctx.fillText(text,cw/2,ch/2);
    if(line){ctx.strokeStyle=line;ctx.lineWidth=6;ctx.strokeRect(7,7,cw-14,ch-14);}
  });
  const plane=object(parent,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:map.texture,toneMapped:false}),x,y,z);plane.castShadow=false;return plane;
}
function chromeScrew(parent,x,y,z,r=.085) {
  const screw=cylinder(parent,r,r,.05,physical('silver'),x,y,z,24);screw.rotation.x=Math.PI/2;
  box(parent,r*1.35,.022,.008,physical('dark'),x,y,z+.034,.004).rotation.z=.5;
}
function studioTexture(renderer) {
  const {texture}=canvasMap(1024,512,(ctx,w,h)=>{
    const gradient=ctx.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#eeeeeb');gradient.addColorStop(.38,'#b9b9b6');gradient.addColorStop(.7,'#636b78');gradient.addColorStop(1,'#a5a4a0');ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#ffffff';ctx.fillRect(78,65,220,180);ctx.fillRect(540,90,100,230);ctx.fillStyle='#e9efff';ctx.fillRect(865,22,75,190);
    ctx.fillStyle='#252833';ctx.fillRect(345,55,105,225);ctx.fillStyle='#f3f0ea';ctx.fillRect(670,290,240,100);
  });
  texture.mapping=THREE.EquirectangularReflectionMapping;const generator=new THREE.PMREMGenerator(renderer);
  const environment=generator.fromEquirectangular(texture);texture.dispose();generator.dispose();return environment;
}
function studio(scene,renderer,kind) {
  const environment=studioTexture(renderer);scene.environment=environment.texture;scene.environmentIntensity=kind==='tarot'?1.12:.85;
  const hemi=new THREE.HemisphereLight(0xffffff,0x6b7287,1.25);scene.add(hemi);
  const main=new THREE.DirectionalLight(0xfff6ec,2.35);main.position.set(-5,8,8);main.castShadow=true;main.shadow.mapSize.set(1024,1024);main.shadow.camera.left=-9;main.shadow.camera.right=9;main.shadow.camera.top=9;main.shadow.camera.bottom=-9;main.shadow.normalBias=.045;main.shadow.bias=-.0001;main.shadow.radius=4;scene.add(main);
  const fill=new THREE.DirectionalLight(0xd8deff,.8);fill.position.set(6,3,2);scene.add(fill);
  const rim=new THREE.DirectionalLight(0xffffff,1.45);rim.position.set(0,5,-6);scene.add(rim);
  return environment;
}
function backdrop(scene,floor,kind) {
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:kind==='tarot'?.19:.11}));shadow.rotation.x=-Math.PI/2;shadow.position.y=floor;shadow.receiveShadow=true;scene.add(shadow);
  const map=canvasMap(256,256,(ctx,w,h)=>{const g=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(20,18,32,.26)');g.addColorStop(.48,'rgba(25,20,38,.11)');g.addColorStop(1,'rgba(30,30,30,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);});
  const contact=new THREE.Mesh(new THREE.PlaneGeometry(9,6),new THREE.MeshBasicMaterial({map:map.texture,transparent:true,depthWrite:false,toneMapped:false}));contact.rotation.x=-Math.PI/2;contact.position.set(0,floor+.008,.25);scene.add(contact);
}
function receiptTexture(data) {
  return canvasMap(768,1000,(ctx,w,h)=>{
    ctx.fillStyle='#fff9eb';ctx.fillRect(0,0,w,h);ctx.fillStyle='#181817';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 54px Arial, sans-serif';ctx.fillText('TODAYLUCK',w/2,92);
    ctx.font='700 38px Malgun Gothic, Yu Gothic, Microsoft YaHei, sans-serif';ctx.fillText(data.labels.today,w/2,191);ctx.font='900 164px Arial, sans-serif';ctx.fillText(data.mode,w/2,319);
    ctx.strokeStyle='#b9e82d';ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(242,407);ctx.lineTo(525,398);ctx.stroke();
    ctx.strokeStyle='#9a9282';ctx.setLineDash([10,11]);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(69,454);ctx.lineTo(w-69,454);ctx.stroke();ctx.setLineDash([]);
    ctx.font='700 37px Malgun Gothic, Yu Gothic, Microsoft YaHei, sans-serif';ctx.textAlign='left';ctx.fillText(data.labels.animal,86,515);ctx.fillText(data.labels.sign,86,610);ctx.fillText(data.labels.tarot,86,705);ctx.textAlign='right';ctx.font='500 34px Malgun Gothic, Yu Gothic, Microsoft YaHei, sans-serif';ctx.fillText(data.animal,w-82,515);ctx.fillText(data.zodiac,w-82,610);ctx.fillText(data.tarotName,w-82,705);
    ctx.textAlign='center';ctx.font='700 30px Malgun Gothic, Yu Gothic, Microsoft YaHei, sans-serif';ctx.fillText(data.date,w/2,849);ctx.font='500 24px Arial, sans-serif';ctx.fillText('YOUR DAILY MODE',w/2,905);
  }).texture;
}

function makePrinter(root,data) {
  const coral=physical('coral'),silver=physical('silver'),dark=physical('dark'),paper=physical('paper');
  const machine=new THREE.Group();root.add(machine);machine.position.y=.30;
  box(machine,4.58,5.13,1.94,coral,0,0,0,.48);
  box(machine,4.61,.27,1.98,silver,0,-2.43,.03,.11);
  box(machine,4.45,.075,1.89,physical('coral',{color:'#a7322d'}),0,1.55,.05,.04);
  for(const x of [-1.53,1.53]) cylinder(machine,.25,.26,.17,silver,x,-2.65,.42,36);
  box(machine,2.57,.61,.13,silver,0,2.02,1.02,.13);
  box(machine,2.36,.44,.035,physical('paper'),0,2.02,1.10,.065);
  label(machine,'TODAYLUCK',2.22,.42,0,2.02,1.128,{bg:'#f2e5d0',font:'900 110px Impact, Arial, sans-serif'});
  for(const x of [-1.17,1.17])chromeScrew(machine,x,2.02,1.13,.065);
  // The window stack is separate folded paper geometry; the copper-red body frames it.
  box(machine,2.45,2.70,.17,silver,-.68,.21,.99,.20);
  box(machine,2.19,2.42,.10,dark,-.68,.21,1.095,.17);
  const stack=new THREE.Group();machine.add(stack);
  for(let i=0;i<12;i++) {
    const layer=box(stack,1.86,.095,.60,paper,-.68,-.85+i*.176,1.19,.025);layer.rotation.z=Math.sin(i*1.7)*.024;
    box(stack,1.78,.055,.285,physical('paper',{color:'#d5c3a6'}),-.68,-.82+i*.176,1.46,.015).rotation.x=.30;
  }
  const windowMesh=box(machine,2.13,2.36,.047,physical('glass',{opacity:.12}),-.68,.21,1.59,.15);windowMesh.renderOrder=5;
  // Separate lever, pivot, slot and ball. A drag or tap moves the metal assembly.
  box(machine,.72,2.17,.13,silver,1.48,.26,1.025,.17);
  box(machine,.25,1.27,.035,dark,1.48,.23,1.12,.04);
  chromeScrew(machine,1.48,1.14,1.16,.065);chromeScrew(machine,1.48,-.59,1.16,.065);
  const lever=action(new THREE.Group(),'primary');lever.position.set(1.48,-.30,1.16);machine.add(lever);
  box(lever,.18,1.35,.16,silver,0,.67,.05,.06);sphere(lever,.28,silver,0,1.34,.10);
  const axle=cylinder(machine,.25,.25,.12,silver,1.48,-.30,1.15,36);axle.rotation.x=Math.PI/2;
  const slot=action(new THREE.Group(),'primary');machine.add(slot);
  box(slot,3.25,.78,.18,silver,0,-1.69,1.02,.15);
  box(slot,2.91,.47,.16,dark,0,-1.69,1.14,.085);
  box(slot,2.85,.095,.20,physical('silver',{roughness:.34}),0,-1.95,1.23,.025);
  const ticketGeo=new THREE.PlaneGeometry(2.63,3.3,3,24);
  const printed=new THREE.MeshStandardMaterial({map:receiptTexture(data),side:THREE.DoubleSide,roughness:.8});
  const ticket=object(root,ticketGeo,printed,0,0,0);ticket.castShadow=true;ticket.visible=false;
  const positions=ticketGeo.attributes.position;const initial=positions.array.slice();
  function updatePaper(length) {
    ticket.visible=length>.001;
    for(let i=0;i<positions.count;i++) {
      const t=(3.3/2-initial[i*3+1])/3.3;
      const distance=t*length;
      positions.setXYZ(i,initial[i*3],-1.39-.89*distance-.10*Math.sin(distance*2.2),1.23+2.87*distance);
    }
    positions.needsUpdate=true;ticketGeo.computeVertexNormals();ticketGeo.computeBoundingSphere();
  }
  return {bounds:[6.8,6.6],target:[0,-.10,.35],floor:-2.42,direction:[.26,.26,1],duration:2.7,revealZoom:1.14,
    animate(p){lever.rotation.x=2.23*part(p,0,.29);stack.position.y=-.16*part(p,.19,.38);updatePaper(part(p,.31,.91));},
    reset(){lever.rotation.x=0;stack.position.y=0;updatePaper(0);},
    finish(){updatePaper(1);}
  };
}

function makeRadio(root,data) {
  const silver=physical('silver'),dark=physical('dark'),purple=physical('purple');
  box(root,6.23,3.53,1.42,physical('purple',{color:'#bba2e6',opacity:1}),0,.03,0,.48);
  box(root,6.03,3.33,1.45,physical('purple',{color:'#b097d6',roughness:.15}),0,.03,.04,.45);
  box(root,5.78,3.07,.16,physical('silver',{roughness:.37}),0,.03,.86,.31);
  box(root,5.59,2.91,.045,physical('silver',{roughness:.44,color:'#d2cfd2'}),0,.03,.97,.28);
  for(const x of [-2.65,2.65])for(const y of [-1.30,1.34])chromeScrew(root,x,y,1.04,.068);
  for(const x of [-2.03,2.03]) cylinder(root,.21,.24,.12,purple,x,-1.76,.24,32);
  // Antenna with articulated chrome joints.
  sphere(root,.13,silver,-2.17,1.84,-.12);
  const antenna=new THREE.Group();antenna.position.set(-2.17,1.84,-.12);antenna.rotation.z=-.87;root.add(antenna);
  cylinder(antenna,.049,.074,1.90,silver,0,.95,0,24);cylinder(antenna,.035,.048,1.09,silver,0,2.43,0,24);sphere(antenna,.085,silver,0,2.99,0);
  // A real engraved speaker grille and separate electronics display.
  const grilleMat=physical('dark',{roughness:.72});
  for(let row=0;row<9;row++)for(let col=0;col<7;col++){const hole=cylinder(root,.052,.052,.022,grilleMat,-2.26+col*.18,.91-row*.20,1.012,14);hole.rotation.x=Math.PI/2;}
  box(root,2.39,.91,.15,dark,-.18,.93,1.02,.14);
  const lcd=canvasMap(850,290,(ctx,w,h)=>{ctx.fillStyle='#12151b';ctx.fillRect(0,0,w,h);});
  const display=object(root,new THREE.PlaneGeometry(2.17,.68),new THREE.MeshBasicMaterial({map:lcd.texture,toneMapped:false}),-.18,.93,1.11);display.castShadow=false;
  const bandNames=[['animal',data.labels.animal,'#f27167'],['zodiac',data.labels.sign,'#bd9ce5'],['job',data.labels.job,'#f2c94c'],['mood',data.labels.mood,'#8fd0a0'],['tarot',data.labels.tarot,'#a2aafa']];
  const bands=new Map();
  bandNames.forEach(([id,name,color],i)=>{
    const group=action(new THREE.Group(),`band:${id}`);group.position.set(i<3?-.83+i*.60:-.53+(i-3)*.60,i<3?-.02:-.58,1.08);root.add(group);
    box(group,.56,.51,.18,physical('dark'),0,0,0,.12);const button=box(group,.52,.47,.17,physical('white',{color,roughness:.28}),0,0,.095,.14);
    label(group,name,.45,.25,0,0,.187,{bg:color,font:'900 270px Malgun Gothic, Yu Gothic, Microsoft YaHei, sans-serif'});bands.set(id,{group,button});
  });
  label(root,'TODAYLUCK',1.35,.23,-.23,-1.14,1.025,{bg:'#c9c7ca',font:'900 140px Impact, Arial, sans-serif'});
  const dial=action(new THREE.Group(),'primary');dial.position.set(1.87,.11,1.04);root.add(dial);
  const base=cylinder(dial,1.09,1.09,.25,dark,0,0,.09);base.rotation.x=Math.PI/2;
  const knob=cylinder(dial,1.0,1.07,.37,physical('lime',{color:'#a6dc29',metalness:.72,roughness:.21}),0,0,.29);knob.rotation.x=Math.PI/2;
  for(let i=0;i<65;i++){const a=i/65*Math.PI*2;const tooth=box(dial,.035,.105,.28,physical('lime',{color:'#8ca72b',metalness:.65,roughness:.29}),Math.sin(a)*1.027,Math.cos(a)*1.027,.29,.012);tooth.rotation.z=-a;}
  box(dial,.052,.31,.025,dark,0,.70,.502,.009);
  for(let i=0;i<24;i++){const a=-2.55+i*5.1/23;const tick=box(root,.024,i%4===0?.15:.085,.022,dark,1.87+Math.sin(a)*1.24,.11+Math.cos(a)*1.24,1.022,.004);tick.rotation.z=-a;}
  const chosen=new Set(),full=bandNames.length,turns=[0,.5,1.3,2.5,4.2,6.6];
  let from=0,to=0,start=0,len=0; // the swing after each signal: every one is wider and longer than the last
  function settle(){len=0;dial.scale.setScalar(1);root.rotation.z=0;}
  function drawDisplay(text,signal=1){const c=lcd.context,w=lcd.canvas.width,h=lcd.canvas.height;c.fillStyle='#10161a';c.fillRect(0,0,w,h);c.fillStyle='#c6ff72';c.font='900 105px Arial, sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillText(text,45,h/2);for(let i=0;i<5;i++){c.globalAlpha=i<signal?1:.18;c.fillRect(w-175+i*24,h-69-i*24,14,20+i*24);}c.globalAlpha=1;lcd.texture.needsUpdate=true;}
  drawDisplay(data.baseCode?`${data.baseCode} → ?`:`0/${full}`,0);
  return {bounds:[7.4,6.55],target:[0,.93,.1],floor:-1.85,direction:[.25,.18,1],duration:2.1,
    select(id){if(!bands.has(id)||chosen.has(id))return;chosen.add(id);const info=bands.get(id);info.group.position.z=1.015;info.button.material.emissive.set('#252b08');info.button.material.emissiveIntensity=.25;drawDisplay(`${data.baseCode?`${data.baseCode} · `:''}${chosen.size}/${full}`,chosen.size);from=dial.rotation.z;to=-turns[chosen.size];start=performance.now();len=matchMedia('(prefers-reduced-motion: reduce)').matches?1:430+chosen.size*190;},
    tick(now){if(!len)return false;const n=chosen.size,p=THREE.MathUtils.clamp((now-start)/len,0,1),c=.9+n*.12,q=1+(c+1)*(p-1)**3+c*(p-1)**2;dial.rotation.z=from+(to-from)*q;dial.scale.setScalar(1+Math.sin(p*Math.PI)*.022*n);root.rotation.z=Math.sin(p*Math.PI*6)*(1-p)*.005*n;if(p>=1)settle();return true;},
    animate(p){settle();dial.rotation.z=-turns[chosen.size]-9.4*part(p,0,.93);drawDisplay(p>.80?`${data.code} !`:`${data.baseCode} ${Math.round(p*99)}`.trim(),p>.8?5:Math.floor(p*5)+1);},
    reset(){settle();dial.rotation.z=0;chosen.clear();for(const {group,button} of bands.values()){group.position.z=1.08;button.material.emissive.set('#000000');}drawDisplay(data.baseCode?`${data.baseCode} → ?`:`0/${full}`,0);}
  };
}

function cookieMaterial() {
  const {texture}=canvasMap(512,512,(ctx,w,h)=>{
    ctx.fillStyle='#d99529';ctx.fillRect(0,0,w,h);
    let state=8081;const rnd=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;};
    for(let i=0;i<19000;i++){const x=rnd()*w,y=rnd()*h,r=.5+rnd()*3.1;ctx.fillStyle=i%4===0?`rgba(88,35,5,${rnd()*.38})`:`rgba(255,218,127,${rnd()*.71})`;ctx.fillRect(x,y,r,r*.8);}
    for(let i=0;i<280;i++){ctx.fillStyle=`rgba(120,56,10,${rnd()*.22})`;ctx.beginPath();ctx.ellipse(rnd()*w,rnd()*h,rnd()*6+1,rnd()*3+1,rnd()*Math.PI,0,Math.PI*2);ctx.fill();}
  });texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(.36,.36);
  return new THREE.MeshPhysicalMaterial({color:'#e8a43d',map:texture,bumpMap:texture,bumpScale:.10,roughness:.82,clearcoat:.10,clearcoatRoughness:.67});
}

function cookieSurface(parent,file,w,h,x,y,z,invalidate) {
  const texture=new THREE.TextureLoader().load(new URL(file,ASSETS).href,()=>invalidate());texture.colorSpace=THREE.SRGBColorSpace;
  // Curved independent photo-textured mesh surfaces maintain the commissioned cookie's baked detail.
  const geometry=new THREE.PlaneGeometry(w,h,24,20),positions=geometry.attributes.position;
  for(let i=0;i<positions.count;i++){const px=positions.getX(i),py=positions.getY(i);const curvature=.25*Math.max(0,1-(px/(w/2))**2-(py/(h/2))**2);positions.setZ(i,curvature);}
  geometry.computeVertexNormals();
  const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.12,side:THREE.DoubleSide,toneMapped:false});
  const mesh=object(parent,geometry,material,x,y,z);mesh.castShadow=true;mesh.renderOrder=5;return mesh;
}
function makeCookie(root,data,invalidate) {
  cylinder(root,3.17,2.88,.25,physical('blue',{color:'#142eae',roughness:.38}),0,-1.14,.2,104);
  const rim=ring(root,2.92,.21,physical('blue',{color:'#1935bb',roughness:.36}),0,-.93,.2);rim.rotation.x=Math.PI/2;
  cylinder(root,2.77,2.66,.06,physical('blue',{color:'#1c38be',roughness:.40}),0,-.98,.2,96);
  const cookie=action(new THREE.Group(),'primary');root.add(cookie);cookie.position.set(0,.76,.25);cookie.rotation.x=-.30;
  const mat=cookieMaterial();
  const whole=cookieSurface(cookie,'cookie-whole.webp',4.55,3.93,0,.12,0,invalidate);
  const left=cookieSurface(cookie,'cookie-left.webp',2.66,3.91,-1.04,.12,0,invalidate);
  const right=cookieSurface(cookie,'cookie-right.webp',2.66,3.91,1.04,.12,0,invalidate);left.visible=right.visible=false;
  const crumbs=[];
  for(let i=0;i<17;i++){const crumb=object(root,new THREE.IcosahedronGeometry(.023+(i%5)*.008,0),mat,0,-.85,0);crumb.visible=false;crumb.scale.set(1,.8,1.28);crumbs.push(crumb);}
  const map=canvasMap(1152,256,(ctx,w,h)=>{ctx.fillStyle='#fffaf0';ctx.fillRect(0,0,w,h);ctx.fillStyle='#12203a';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 35px Malgun Gothic, Yu Gothic, Microsoft YaHei, sans-serif';ctx.fillText(`TODAYLUCK · ${data.labels.cookie}`,w/2,60);ctx.font='800 56px Malgun Gothic, Yu Gothic, Microsoft YaHei, sans-serif';const measured=ctx.measureText(data.cookie).width;if(measured>w*.90)ctx.font=`800 ${56*w*.9/measured}px Malgun Gothic, Yu Gothic, Microsoft YaHei, sans-serif`;ctx.fillText(data.cookie,w/2,151);});
  const paper=object(root,new THREE.PlaneGeometry(5.18,1.02,12,2),new THREE.MeshBasicMaterial({map:map.texture,side:THREE.DoubleSide,toneMapped:false}),0,-.15,1.01);paper.rotation.x=-.39;paper.visible=false;paper.scale.x=.1;
  return {bounds:[7.35,5.5],target:[0,.17,.45],floor:-1.31,direction:[.025,.38,1],duration:1.75,
    animate(p){const open=part(p,.10,.61);whole.visible=p<.11;left.visible=right.visible=p>=.11;left.position.x=-1.04-.86*open;right.position.x=1.04+.86*open;left.rotation.z=.15*open;right.rotation.z=-.15*open;left.rotation.y=-.12*open;right.rotation.y=.12*open;crumbs.forEach((crumb,i)=>{crumb.visible=p>.21;const t=part(p,.23,.68),a=i*2.399;crumb.position.set(Math.sin(a)*(.34+i*.068)*t,-.85+Math.sin(t*Math.PI)*.22,1.2+Math.cos(a)*(.45+i*.055)*t);crumb.rotation.set(i*t,i*t*.55,t);});paper.visible=p>.34;paper.scale.x=Math.max(.01,part(p,.36,.87));paper.position.y=-.15+.14*part(p,.38,.83);},
    reset(){whole.visible=true;left.visible=right.visible=false;left.position.x=-1.04;right.position.x=1.04;left.rotation.set(0,0,0);right.rotation.set(0,0,0);paper.visible=false;crumbs.forEach(c=>c.visible=false);}
  };
}

function makeTarot(root,data,invalidate) {
  const loader=new THREE.TextureLoader();
  const back=loader.load(new URL('tarot-back.webp',ASSETS).href,()=>invalidate());back.colorSpace=THREE.SRGBColorSpace;
  const front=loader.load(new URL(data.card?`tarot/${data.card}.webp`:'tarot-front.webp',ASSETS).href,()=>invalidate());front.colorSpace=THREE.SRGBColorSpace;
  const blue=physical('blue',{color:'#171b64',roughness:.37});const silver=physical('silver',{roughness:.31});
  const frontMaterial=new THREE.MeshBasicMaterial({map:front,toneMapped:false});const backMaterial=new THREE.MeshBasicMaterial({map:back,toneMapped:false});
  const cards=[];
  const haloMap=canvasMap(256,256,(ctx,w,h)=>{const g=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(157,167,255,.65)');g.addColorStop(.35,'rgba(120,137,248,.24)');g.addColorStop(1,'rgba(92,112,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);});
  const haloMat=new THREE.MeshBasicMaterial({map:haloMap.texture,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const halo=object(root,new THREE.PlaneGeometry(6.5,6.4),haloMat,0,.30,-.9);halo.castShadow=false;
  const flareMap=canvasMap(128,128,(ctx,w,h)=>{const c=w/2,g=ctx.createRadialGradient(c,c,1,c,c,c);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.11,'rgba(255,255,255,.95)');g.addColorStop(.30,'rgba(202,212,255,.35)');g.addColorStop(1,'rgba(202,212,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.strokeStyle='rgba(255,255,255,.82)';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(c,3);ctx.lineTo(c,h-3);ctx.moveTo(3,c);ctx.lineTo(w-3,c);ctx.stroke();});
  const flareMaterial=new THREE.SpriteMaterial({map:flareMap.texture,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
  const flare=new THREE.Sprite(flareMaterial);flare.position.set(.88,1.75,1.9);flare.scale.set(.76,.76,1);root.add(flare);
  for(let i=0;i<5;i++){
    const card=action(new THREE.Group(),`card:${i}`);const x=(i-2)*1.10;card.position.set(x,-.11-Math.abs(i-2)*.13,.08-Math.abs(i-2)*.12);card.rotation.z=(2-i)*.17;root.add(card);
    box(card,1.93,3.18,.075,silver,0,0,0,.07);box(card,1.85,3.10,.08,blue,0,0,0,.055);
    const reverse=object(card,new THREE.PlaneGeometry(1.79,3.03),backMaterial,0,0,.046);reverse.castShadow=false;
    const face=object(card,new THREE.PlaneGeometry(1.79,3.03),frontMaterial,0,0,-.046);face.rotation.y=Math.PI;face.castShadow=false;
    cards.push({card,start:card.position.clone(),angle:card.rotation.z});
  }
  let picked=2;
  return {bounds:[7.0,5.2],target:[0,.25,.30],floor:-2.05,direction:[.01,.08,1],duration:1.82,
    prepare(options){picked=options?.index??2;},
    animate(p){const lift=part(p,0,.48),flip=part(p,.25,.85);haloMat.opacity=.80*part(p,.24,.7);flareMaterial.opacity=Math.sin(Math.PI*part(p,.43,.98))*.85;cards.forEach(({card,start,angle},i)=>{if(i===picked){card.position.copy(start).lerp(new THREE.Vector3(0,.20,1.67),lift);card.rotation.z=angle*(1-lift);card.rotation.y=Math.PI*flip;card.scale.setScalar(1+lift*.27);}else{card.position.copy(start);card.position.z-=part(p,.05,.52)*.77;card.position.x+=Math.sign(i-picked)*part(p,.05,.75)*.78;card.scale.setScalar(1-part(p,.03,.84)*.28);card.visible=p<.92;}});},
    reset(){haloMat.opacity=0;flareMaterial.opacity=0;cards.forEach(({card,start,angle})=>{card.visible=true;card.position.copy(start);card.rotation.set(0,0,angle);card.scale.setScalar(1);});}
  };
}

function lottoBallColor(n){return n<=10?'#f6be00':n<=20?'#2fa7e6':n<=30?'#f05a5a':n<=40?'#8ec42b':'#8f97ab';}
function ballMaterial(color) {
  return physical('white',{color,roughness:.16,metalness:.06,clearcoat:1.0,clearcoatRoughness:.06,reflectivity:.9});
}
function numberedBall(parent,num,color,r=.36) {
  const group=new THREE.Group();parent.add(group);
  sphere(group,r,ballMaterial(color));
  const map=canvasMap(256,256,(ctx,w,h)=>{ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(w/2,h/2,w*.47,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#14195322';ctx.lineWidth=10;ctx.stroke();ctx.fillStyle='#141953';ctx.font='900 132px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(num).padStart(2,'0'),w/2,h/2+4);});
  const front=object(group,new THREE.CircleGeometry(r*.63,40),new THREE.MeshBasicMaterial({map:map.texture,toneMapped:false}),0,0,r+.012);front.castShadow=false;
  const back=object(group,new THREE.CircleGeometry(r*.63,40),new THREE.MeshBasicMaterial({map:map.texture,toneMapped:false}),0,0,-(r+.012));back.rotation.y=Math.PI;back.castShadow=false;
  return group;
}
function makeNumbers(root,data,onProgress) {
  const brass=physical('silver',{color:'#c9a456',metalness:.88,roughness:.22,clearcoat:.5});
  const cream=physical('white',{color:'#f4f0e6',roughness:.24,clearcoat:.55,clearcoatRoughness:.16});
  const navy=physical('white',{color:'#141953',roughness:.28,clearcoat:.65});
  const glass=physical('glass',{opacity:.20,roughness:.04,clearcoat:1.0});
  const center=new THREE.Vector3(0,.72,0),radius=1.86;
  // Sculpted cream ceramic & brass base
  cylinder(root,1.42,1.98,1.10,cream,0,-1.71,0,80);
  cylinder(root,1.98,2.04,.16,brass,0,-2.34,0,80);
  cylinder(root,1.46,1.56,.16,brass,0,-1.10,0,72);
  ring(root,1.72,.045,navy,0,-1.68,0).rotation.x=Math.PI/2;
  // Crystal clear globe with richer glass rim + brass crown & axis
  const shell=object(root,new THREE.SphereGeometry(radius,72,48),glass,...center.toArray());shell.renderOrder=6;shell.castShadow=false;
  const fresnel=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.FrontSide,vertexShader:'varying vec3 n; varying vec3 v; void main(){vec4 p=modelViewMatrix*vec4(position,1.0);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n; varying vec3 v; void main(){float f=pow(1.0-abs(dot(normalize(n),normalize(v))),2.6);gl_FragColor=vec4(vec3(0.82,0.88,0.98),0.025+0.42*f);}'});
  const outline=object(root,new THREE.SphereGeometry(radius+.01,72,48),fresnel,...center.toArray());outline.renderOrder=8;outline.castShadow=false;
  cylinder(root,.56,.78,.16,brass,0,2.56,0,56);sphere(root,.23,brass,0,2.80,0);
  const band=ring(root,1.85,.045,brass,0,.72,0);band.rotation.x=Math.PI/2;band.renderOrder=5;
  const axis=cylinder(root,.05,.05,3.56,brass,0,.70,.01,20);axis.castShadow=false;
  // Sculpted mixer paddle arms inside the drum
  const paddle=new THREE.Group();paddle.position.copy(center);root.add(paddle);
  for(let k=0;k<4;k++){const arm=cylinder(paddle,.032,.032,1.65,brass,0,-.82,0,12);arm.rotation.z=k*Math.PI/2+Math.PI/4;arm.position.set(Math.cos(k*Math.PI/2)*.42,-.65,Math.sin(k*Math.PI/2)*.42);}
  // Curved clear chute + brass mouth ring
  const chutePoints=[new THREE.Vector3(.54,-1.20,1.08),new THREE.Vector3(.97,-1.55,1.49),new THREE.Vector3(1.46,-1.92,1.99),new THREE.Vector3(1.87,-2.16,2.30)];
  const path=new THREE.CatmullRomCurve3(chutePoints);const chute=object(root,new THREE.TubeGeometry(path,44,.42,32,false),physical('glass',{opacity:.26}),0,0,0);chute.renderOrder=7;chute.castShadow=false;
  const mouth=ring(root,.42,.05,brass,1.87,-2.16,2.30);mouth.rotation.y=.75;mouth.rotation.x=-.24;
  // Sculpted brass crank handle
  const knob=action(new THREE.Group(),'primary');knob.position.set(1.56,-1.52,.74);root.add(knob);box(knob,.82,.15,.15,brass,.40,0,0,.06);box(knob,.14,.62,.14,brass,.78,-.26,.01,.06);sphere(knob,.21,navy,.78,-.56,.01);
  // Real Lotto 6/45 colored balls: 6 winning + 14 lively swirling filler balls
  const resultBalls=data.numbers.map(num=>numberedBall(root,num,lottoBallColor(num),.39));
  const fillerNums=[3,7,11,14,18,22,25,29,31,34,38,41,43,45];
  const fillers=fillerNums.map(n=>numberedBall(root,n,lottoBallColor(n),.32));
  const all=[...resultBalls,...fillers];
  const tray=box(root,5.56,.22,.96,navy,0,-2.34,2.67,.18);tray.visible=false;
  const restingPositions=all.map((_,i)=>{const layer=Math.floor(i/6),idx=i%6,ang=idx*1.05+layer*.55,rr=layer===0?1.08:layer===1?.86:.52;return [Math.cos(ang)*rr,-.42+layer*.56,Math.sin(ang)*rr*.78];});
  function resting(ball,i){ball.position.set(...restingPositions[i]);ball.rotation.set(0,Math.sin(i*1.7)*.4,Math.cos(i*2.1)*.18);}
  all.forEach(resting);let progress=-1;
  function spin(ball,i,t){const a=i*2.399+t*9.2;const b=i*.89+t*6.4;const r=1.18+.22*Math.sin(b);ball.position.set(Math.cos(a)*r,center.y+Math.sin(b)*1.16,Math.sin(a)*r*.79);ball.rotation.x=t*5.4+i;ball.rotation.z=t*7.2+i;ball.rotation.y=Math.sin(a)*.8;}
  return {bounds:[7.2,6.8],target:[0,-.08,.48],floor:-2.46,direction:[.19,.24,1],duration:4.6,revealZoom:1.07,
    animate(p,seconds){knob.rotation.x=seconds*8.5;paddle.rotation.y=seconds*6.2;const t=seconds;tray.visible=p>.20;
      fillers.forEach((ball,i)=>{spin(ball,i+6,t);if(p>.93)ball.position.lerp(new THREE.Vector3(...restingPositions[i+6]),part(p,.93,1));});
      resultBalls.forEach((ball,i)=>{const start=.18+i*.108,end=start+.105;if(p<start)spin(ball,i,t);else{const q=part(p,start,end);const final=new THREE.Vector3((i-2.5)*.80,-1.94,2.67);if(q<.60)ball.position.copy(new THREE.Vector3(Math.sin(i*2.2)*.6,-.05,.30)).lerp(path.getPoint(q/.60),q/.60);else ball.position.copy(path.getPoint(1)).lerp(final,(q-.60)/.40);ball.rotation.set(0,(1-q)*1.6,(1-q)*Math.PI*2);}});
      const count=resultBalls.filter((_,i)=>p>=.18+i*.108+.105).length;if(count!==progress){progress=count;onProgress?.(count);}},
    reset(){all.forEach(resting);tray.visible=false;paddle.rotation.set(0,0,0);progress=-1;knob.rotation.set(0,0,0);onProgress?.(0);}
  };
}

/** Each ritual has its own modeled objects and timeline, rendered on demand. */
export function createRitualScene(mount,kind,data,{onAction,onProgress,onComplete}={}) {
  let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true});}catch(error){console.warn('WebGL unavailable',error);return null;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.setClearColor(0x000000,0);
  renderer.domElement.setAttribute('aria-label',data.labels.canvas);renderer.domElement.tabIndex=0;mount.append(renderer.domElement);
  const scene=new THREE.Scene(),root=new THREE.Group();scene.add(root);const environment=studio(scene,renderer,kind);
  let disposed=false,raf=0,pending=false,animation=null,model=null,camera=null,yaw=0,goalYaw=0;
  function invalidate(){if(disposed||pending)return;pending=true;raf=requestAnimationFrame(frame);}
  const factory={draw:()=>makePrinter(root,data),frequency:()=>makeRadio(root,data),cookie:()=>makeCookie(root,data,invalidate),tarot:()=>makeTarot(root,data,invalidate),numbers:()=>makeNumbers(root,data,onProgress)}[kind];
  if(!factory){renderer.dispose();renderer.domElement.remove();return null;}
  model=factory();backdrop(scene,model.floor,kind);
  camera=new THREE.PerspectiveCamera(33,1,.1,100);
  const target=new THREE.Vector3(...model.target),direction=new THREE.Vector3(...model.direction);
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  let width=1,height=1,distance=12,finished=false,revealView=0;
  function resize(){if(disposed)return;width=Math.max(1,mount.clientWidth);height=Math.max(1,mount.clientHeight);camera.aspect=width/height;
    const fov=THREE.MathUtils.degToRad(camera.fov/2);distance=Math.max(model.bounds[1]/2/Math.tan(fov),model.bounds[0]/2/(Math.tan(fov)*camera.aspect))*1.03;camera.updateProjectionMatrix();renderer.setSize(width,height,false);invalidate();}
  function positionCamera(){const viewTarget=target.clone();if(model.revealZoom){viewTarget.y-=.22*revealView;viewTarget.z+=.34*revealView;}const offset=direction.clone().normalize().multiplyScalar(distance*(1+((model.revealZoom||1)-1)*revealView));offset.applyAxisAngle(new THREE.Vector3(0,1,0),yaw);camera.position.copy(viewTarget).add(offset);camera.lookAt(viewTarget);camera.updateMatrixWorld();}
  function frame(now){pending=false;if(disposed)return;
    if(animation){const elapsed=(now-animation.start)/1000;const p=THREE.MathUtils.clamp(elapsed/animation.duration,0,1);model.animate(p,elapsed);revealView=part(p,.32,.90);renderer.shadowMap.needsUpdate=true;if(p>=1){model.finish?.();const notify=animation.notify;animation=null;finished=true;if(notify)queueMicrotask(()=>{if(!disposed)onComplete?.();});}}
    const swing=!animation&&model.tick?.(now);if(swing)renderer.shadowMap.needsUpdate=true;
    yaw=THREE.MathUtils.lerp(yaw,goalYaw,.17);positionCamera();renderer.render(scene,camera);
    if(animation||swing||Math.abs(goalYaw-yaw)>.001)invalidate();
  }
  function hitAt(event){const rect=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);for(const hit of raycaster.intersectObjects(root.children,true)){let obj=hit.object;while(obj&&obj!==root){if(obj.userData.ritualAction)return obj.userData.ritualAction;obj=obj.parent;}}return null;}
  const canvas=renderer.domElement;let pointerDown=null;
  canvas.addEventListener('pointerdown',event=>{pointerDown={x:event.clientX,y:event.clientY,action:hitAt(event),moved:false};canvas.setPointerCapture?.(event.pointerId);});
  canvas.addEventListener('pointermove',event=>{if(pointerDown){const dx=event.clientX-pointerDown.x,dy=event.clientY-pointerDown.y;if(Math.hypot(dx,dy)>10)pointerDown.moved=true;if(!pointerDown.action&&pointerDown.moved){goalYaw=THREE.MathUtils.clamp(dx*.003,-.35,.35);invalidate();}}canvas.style.cursor=hitAt(event)?'pointer':'grab';});
  canvas.addEventListener('pointerup',event=>{const start=pointerDown;pointerDown=null;if(start?.action&&(!finished||start.action.startsWith('band:')))onAction?.(start.action);else if(start&&!start.moved&&!finished)onAction?.(hitAt(event)||'primary');});
  canvas.addEventListener('pointercancel',()=>{pointerDown=null;});
  canvas.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();onAction?.('primary');}});
  const observer=new ResizeObserver(resize);observer.observe(mount);resize();
  function run(options={},notify=true){if(disposed||animation)return false;model.prepare?.(options);finished=false;const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?.06:model.duration;animation={start:performance.now(),duration,notify};invalidate();return true;}
  function reset(){animation=null;finished=false;revealView=0;model.reset();renderer.shadowMap.needsUpdate=true;invalidate();}
  function select(id){model.select?.(id);renderer.shadowMap.needsUpdate=true;invalidate();}
  function dispose(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();scene.traverse(obj=>{if(obj.isMesh){if(![...roundedCache.values()].includes(obj.geometry))obj.geometry?.dispose();const mats=Array.isArray(obj.material)?obj.material:[obj.material];for(const mat of mats){mat.map?.dispose();mat.dispose();}}});environment.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();}
  reset();return {canvas,run,reset,select,dispose,get finished(){return finished;},get running(){return !!animation;},get duration(){return model.duration;}};
}
