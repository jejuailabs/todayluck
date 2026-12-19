import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const mount = document.getElementById('cabinetScene');
const loading = document.getElementById('sceneLoading');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const scene = new THREE.Scene();
const cabinet = new THREE.Group();
scene.add(cabinet);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (error) {
  loading.textContent = '이 브라우저에서는 3D 그래픽을 사용할 수 없습니다. 운세 메뉴에서 계속 체험할 수 있어요.';
  console.error('TODAYLUCK WebGL initialization failed', error);
}

if (renderer) initializeCabinet();

function initializeCabinet() {
  renderer.setClearColor(0xf1e4d3, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.86;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute('aria-label', '눌러서 서랍을 열거나 렌즈를 선택할 수 있는 실제 3D 행운 보관함');
  mount.append(renderer.domElement);

  const camera = new THREE.OrthographicCamera(-7, 7, 5, -5, 0.1, 80);
  camera.position.set(0.75, 0.75, 18);
  camera.lookAt(0, 0.14, 0);
  const cameraGoal = new THREE.Vector2(0.75, 0.75);

  const hemi = new THREE.HemisphereLight(0xfff3dc, 0x59433a, 1.15);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d9, 2.25);
  sun.position.set(-5.6, 8.3, 9.0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -9;
  sun.shadow.camera.right = 9;
  sun.shadow.camera.top = 8;
  sun.shadow.camera.bottom = -7;
  sun.shadow.normalBias = 0.025;
  sun.shadow.bias = -0.00018;
  sun.shadow.radius = 3;
  scene.add(sun);
  const bounce = new THREE.DirectionalLight(0xffd8b3, 0.45);
  bounce.position.set(5.5, 1.4, 4.8);
  scene.add(bounce);

  const environmentCanvas = document.createElement('canvas');
  environmentCanvas.width = 512;
  environmentCanvas.height = 256;
  const envContext = environmentCanvas.getContext('2d');
  const envGradient = envContext.createLinearGradient(0, 0, 512, 256);
  envGradient.addColorStop(0, '#b7a38e');
  envGradient.addColorStop(0.28, '#fff4d8');
  envGradient.addColorStop(0.55, '#8f7b69');
  envGradient.addColorStop(1, '#e8d3b8');
  envContext.fillStyle = envGradient;
  envContext.fillRect(0, 0, 512, 256);
  envContext.fillStyle = '#fffaf0';
  envContext.fillRect(35, 22, 105, 144);
  envContext.fillRect(366, 31, 55, 121);
  const envTexture = new THREE.CanvasTexture(environmentCanvas);
  envTexture.mapping = THREE.EquirectangularReflectionMapping;
  envTexture.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(envTexture).texture;
  scene.environmentIntensity = 0.48;
  envTexture.dispose();
  pmrem.dispose();

  function coloredTexture(hex, grain = 1, size = 512) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const color = new THREE.Color(hex);
    const rgb = color.getRGB({}, THREE.SRGBColorSpace);
    const data = ctx.createImageData(size, size);
    let seed = 1861;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const index = (y * size + x) * 4;
        const bend = Math.sin(y * 0.013 + x * 0.004) * 7 + Math.sin(y * 0.039) * 2.7;
        const darkGrain = Math.max(0, Math.sin((x + bend) * 0.32 + Math.sin(y * 0.009) * 2.4)) ** 8;
        const softGrain = Math.sin((x + bend) * 0.083) * 4.5 + Math.sin(x * 0.021 + y * 0.007) * 3;
        const noise = (random() - 0.5) * 10;
        const variation = (softGrain - darkGrain * 8) * grain + noise;
        data.data[index] = rgb.r * 255 + variation;
        data.data[index + 1] = rgb.g * 255 + variation;
        data.data[index + 2] = rgb.b * 255 + variation;
        data.data[index + 3] = 255;
      }
    }
    ctx.putImageData(data, 0, 0);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return texture;
  }

  const lacquer = new THREE.MeshPhysicalMaterial({ map: coloredTexture('#a82e1d', 0.32), roughness: 0.36, metalness: 0.02, clearcoat: 0.6, clearcoatRoughness: 0.27 });
  const redEdge = new THREE.MeshStandardMaterial({ color: '#a12918', roughness: 0.36, metalness: 0.07 });
  const walnut = new THREE.MeshStandardMaterial({ map: coloredTexture('#70432c', 0.85), roughness: 0.67 });
  const darkWalnut = new THREE.MeshStandardMaterial({ map: coloredTexture('#4b291a', 1.85), roughness: 0.72 });
  const sage = new THREE.MeshPhysicalMaterial({ map: coloredTexture('#87916e', 0.25), roughness: 0.69, clearcoat: 0.15 });
  const ivory = new THREE.MeshStandardMaterial({ map: coloredTexture('#e6d4b4', 0.08, 256), roughness: 0.9 });
  const parchment = new THREE.MeshStandardMaterial({ map: coloredTexture('#c8a784', 0.1, 256), roughness: 0.88 });
  const brass = new THREE.MeshStandardMaterial({ color: '#c69b52', metalness: 0.72, roughness: 0.27 });
  const brassDark = new THREE.MeshStandardMaterial({ color: '#8c6332', metalness: 0.61, roughness: 0.37 });
  const porcelain = new THREE.MeshPhysicalMaterial({ color: '#f0e6d3', roughness: 0.3, clearcoat: 0.25, clearcoatRoughness: 0.25 });
  const ocher = new THREE.MeshStandardMaterial({ color: '#a65b31', roughness: 0.63 });
  const goldInk = new THREE.MeshStandardMaterial({ color: '#a26c33', roughness: 0.62 });

  function mesh(geometry, material, x = 0, y = 0, z = 0, parent = cabinet) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }

  const boxCache = new Map();
  function box(width, height, depth, material, x, y, z, parent = cabinet, radius = 0.035) {
    const r = Math.min(radius, width / 3, height / 3, depth / 3);
    const key = `${width}:${height}:${depth}:${r}`;
    let geometry = boxCache.get(key);
    if (!geometry) {
      geometry = new RoundedBoxGeometry(width, height, depth, 3, r);
      boxCache.set(key, geometry);
    }
    return mesh(geometry, material, x, y, z, parent);
  }

  function outline() {
    const shape = new THREE.Shape();
    shape.moveTo(-5.7, -3.82);
    shape.quadraticCurveTo(-6, -3.82, -6, -3.48);
    shape.lineTo(-6, 2.32);
    shape.bezierCurveTo(-6, 3.22, -5.18, 3.85, -4.42, 3.65);
    shape.bezierCurveTo(-2.48, 3.44, -1.16, 4.37, 0.69, 4.31);
    shape.bezierCurveTo(2.22, 4.30, 3.42, 3.69, 4.45, 3.78);
    shape.bezierCurveTo(5.40, 4.06, 6, 3.28, 6, 2.38);
    shape.lineTo(6, -3.48);
    shape.quadraticCurveTo(6, -3.82, 5.68, -3.82);
    shape.closePath();
    return shape;
  }
  function innerPath(scaleX, scaleY) {
    const original = outline().getPoints(70);
    const points = new THREE.Path();
    original.forEach((point, index) => {
      const x = point.x * scaleX;
      const y = point.y * scaleY;
      if (index === 0) points.moveTo(x, y); else points.lineTo(x, y);
    });
    points.closePath();
    return points;
  }
  function extrusion(shape, depth, material, z, parent = cabinet, bevel = 0.035) {
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, steps: 1, curveSegments: 28 });
    return mesh(geometry, material, 0, 0, z, parent);
  }
  extrusion(outline(), 0.15, darkWalnut, -0.73, cabinet, 0.025);
  const ring = outline();
  ring.holes.push(innerPath(0.947, 0.942));
  extrusion(ring, 1.02, lacquer, -0.49, cabinet, 0.065);
  const back = new THREE.Shape(innerPath(0.953, 0.947).getPoints());
  extrusion(back, 0.10, walnut, -0.49, cabinet, 0.025);

  // A slightly raised, continuous molded lip gives the whole cabinet a hand-crafted edge.
  const curvePoints = outline().getPoints(130).map(point => new THREE.Vector3(point.x * 0.995, point.y * 0.994, 0.565));
  const contour = new THREE.CatmullRomCurve3(curvePoints, true, 'centripetal');
  mesh(new THREE.TubeGeometry(contour, 220, 0.04, 8, true), redEdge);

  // Cavity backs, shelves, and rail thickness are modeled as separate objects.
  function rail(width, height, x, y) { return box(width, height, 0.83, lacquer, x, y, 0.22, cabinet, 0.038); }
  box(6.30, 5.42, 0.18, ivory, 0, 0.68, -0.22, cabinet, 0.065);
  box(5.92, 5.05, 0.05, parchment, 0, 0.68, -0.08, cabinet, 0.025);
  box(5.78, 4.93, 0.065, ivory, 0, 0.68, -0.037, cabinet, 0.04);
  rail(0.18, 6.02, -3.22, 0.57);
  rail(0.18, 6.02, 3.22, 0.57);
  rail(6.61, 0.18, 0, 3.60);
  rail(6.61, 0.24, 0, -2.39);
  // Left/right column shelves, including the exposed sculpture niches.
  rail(2.35, 0.15, -4.50, 1.25);
  rail(2.35, 0.15, -4.50, -0.48);
  rail(2.35, 0.16, -4.50, -2.87);
  rail(2.35, 0.16, 4.50, 1.05);
  rail(2.35, 0.16, 4.50, -0.08);
  rail(2.35, 0.18, 4.50, -1.33);
  rail(2.35, 0.18, 4.50, -2.57);
  rail(8.68, 0.16, 1.08, -3.60);
  rail(0.15, 1.14, -0.49, -3.01);
  rail(0.15, 1.14, 2.48, -3.01);

  // Lathed brass feet, fitted under the cabinet.
  const footProfile = [[0.16,-0.31],[0.20,-0.26],[0.25,-0.22],[0.25,0.02],[0.17,0.14],[0.17,0.22]].map(([x,y]) => new THREE.Vector2(x,y));
  const footGeometry = new THREE.LatheGeometry(footProfile, 36);
  for (const x of [-5.17, 5.17]) {
    mesh(footGeometry, brass, x, -3.88, 0.12);
    mesh(new THREE.CylinderGeometry(0.25,0.25,0.045,36), brassDark, x, -4.18, 0.12);
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.ShadowMaterial({ opacity: 0.20 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -4.23, 0);
  ground.receiveShadow = true;
  scene.add(ground);

  function textTexture(text, width = 768, height = 256, options = {}) {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (options.paper !== false) {
      const gradient = ctx.createLinearGradient(0,0,width,height);
      gradient.addColorStop(0, '#f9eacc'); gradient.addColorStop(1, '#dbb98a');
      ctx.fillStyle = gradient; ctx.fillRect(0,0,width,height);
      ctx.strokeStyle = '#986c3c'; ctx.lineWidth = 4;
      ctx.strokeRect(13, 13, width-26, height-26);
      ctx.strokeStyle = '#fff7df'; ctx.lineWidth = 2;
      ctx.strokeRect(20,20,width-40,height-40);
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = options.color || '#35261b';
    const lines = text.split('\n');
    let fontSize = options.fontSize || Math.floor(height * (lines.length > 1 ? 0.36 : 0.57));
    const stack = options.serif === false ? '"Noto Sans KR", "Malgun Gothic", sans-serif' : '"HAN Batang", "Batang", Georgia, serif';
    ctx.font = `700 ${fontSize}px ${stack}`;
    const longest = Math.max(...lines.map(line => ctx.measureText(line).width));
    if (longest > width * 0.85) { fontSize *= width * 0.85 / longest; ctx.font = `700 ${fontSize}px ${stack}`; }
    const gap = fontSize * 1.12;
    lines.forEach((line,index) => ctx.fillText(line, width/2, height/2 + (index-(lines.length-1)/2)*gap));
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return texture;
  }
  function plaque(parent, text, x, y, z, width, height, options = {}) {
    box(width + 0.055, height + 0.055, 0.07, brassDark, x, y, z, parent, 0.035);
    const material = new THREE.MeshBasicMaterial({ map: textTexture(text, 768, options.multiline ? 512 : 256, options), toneMapped: false });
    const plane = mesh(new THREE.PlaneGeometry(width, height), material, x, y, z+0.042, parent);
    plane.castShadow = false;
    return plane;
  }
  function torus(radius, tube, material, x,y,z,parent=cabinet) { return mesh(new THREE.TorusGeometry(radius,tube,16,60), material,x,y,z,parent); }
  function ball(radius, material, x,y,z,parent=cabinet) { return mesh(new THREE.SphereGeometry(radius,24,18), material,x,y,z,parent); }
  function handle(parent, x,y,z, ringHandle = false) {
    const base = mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.05, 26), brassDark, x,y,z,parent);
    base.rotation.x = Math.PI/2;
    if (ringHandle) {
      const little = ball(0.11, brass, x,y+0.065,z+0.08,parent);
      little.scale.set(1,0.86,0.7);
      torus(0.205,0.045,brass,x,y-0.17,z+0.12,parent);
    } else {
      const knob = ball(0.135, brass,x,y,z+0.13,parent); knob.scale.set(1,1,0.88);
    }
  }

  function hinge(parent,x,y,z) {
    const pin = mesh(new THREE.CylinderGeometry(0.043,0.043,0.32,14),brass,x,y,z,parent);
    mesh(new THREE.CylinderGeometry(0.060,0.060,0.045,14),brassDark,x,y+0.165,z,parent);
    mesh(new THREE.CylinderGeometry(0.060,0.060,0.045,14),brassDark,x,y-0.165,z,parent);
    return pin;
  }

  const drawers = new Map();
  function archedShape(width,height) {
    const s = new THREE.Shape();
    s.moveTo(0,-height/2); s.lineTo(width,-height/2); s.lineTo(width,height/2-width*0.44);
    s.quadraticCurveTo(width,height/2,width*0.5,height/2);
    s.quadraticCurveTo(0,height/2,0,height/2-width*0.44); s.closePath();
    return s;
  }

  function createHingedDoor(id,x,y,w,h,material,options={}) {
    const pivot = new THREE.Group();
    pivot.position.set(x-w/2,y,0.69);
    pivot.userData.interaction = { action: options.main ? 'daily' : 'drawer', value:id };
    cabinet.add(pivot);
    if (options.arch) {
      extrusion(archedShape(w,h),0.17,material,0,pivot,0.034);
    } else {
      box(w,h,0.20,material,w/2,0,0.09,pivot,0.052);
      const trim = options.main ? redEdge : (material===walnut ? darkWalnut : brassDark);
      box(w-0.12,0.038,0.034,trim,w/2,h/2-0.10,0.208,pivot,0.009);
      box(w-0.12,0.038,0.034,trim,w/2,-h/2+0.10,0.208,pivot,0.009);
      box(0.038,h-0.16,0.034,trim,0.10,0,0.208,pivot,0.009);
      box(0.038,h-0.16,0.034,trim,w-0.1,0,0.208,pivot,0.009);
    }
    plaque(pivot,options.label||id,w/2,options.main ? 0.30 : Math.min(0.20,h*.12),0.225,
      options.main?2.26:Math.min(w*.77,1.42),options.main?1.35:Math.min(.36,h*.45),{multiline:options.main});
    handle(pivot,options.main?w/2:w-0.30,options.main?-h/2+0.56:-h/2+0.29,0.22,options.main);
    hinge(cabinet,x-w/2,y+h*.33,0.68);
    hinge(cabinet,x-w/2,y-h*.33,0.68);
    const entry = { id,pivot,type:'hinge',open:false,target:0,openValue:options.main?-1.81:-1.63 };
    drawers.set(id,entry);
    return entry;
  }

  function createSlidingDrawer(id,x,y,w,h,material,label) {
    const group = new THREE.Group();
    group.position.set(x,y,0.70);
    group.userData.interaction = { action:'drawer',value:id };
    cabinet.add(group);
    box(w,h,0.18,material,0,0,0.08,group,0.052);
    box(w-.13,0.032,0.05,brassDark,0,h/2-.075,0.2,group,0.008);
    box(w-.13,0.032,0.05,brassDark,0,-h/2+.075,0.2,group,0.008);
    // Real drawer bottom and side walls remain attached as it slides forward.
    box(w-.14,0.10,0.89,walnut,0,-h/2+.10,-0.46,group,0.018);
    box(0.075,h*.66,0.90,walnut,-w/2+.09,-h*.10,-0.43,group,0.012);
    box(0.075,h*.66,0.90,walnut,w/2-.09,-h*.10,-0.43,group,0.012);
    box(w-.18,h*.46,.07,walnut,0,-h*.18,-.86,group,.013);
    const cardWidth=Math.min(w-.39,1.28);
    const card=box(cardWidth,.065,.55,ivory,0,-h/2+.18,-.44,group,.027);
    card.rotation.y=.05;
    const inscription=mesh(new THREE.PlaneGeometry(cardWidth*.90,.46),new THREE.MeshBasicMaterial({map:textTexture(label,512,256,{fontSize:100}),toneMapped:false}),0,-h/2+.22,-.44,group);
    inscription.rotation.x=-Math.PI/2;inscription.rotation.z=-.05;inscription.castShadow=false;
    plaque(group,label,0,0.08,0.225,Math.min(w*.65,1.45),Math.min(.37,h*.5));
    handle(group,w/2-.30,-h*.12,0.235);
    const entry = {id,pivot:group,type:'slide',open:false,target:0.70,openValue:1.44};
    drawers.set(id,entry);
    return entry;
  }

  function domainObject(id) { const group=new THREE.Group();group.userData.interaction={action:'domain',value:id};cabinet.add(group);return group; }

  // The upper-left sculpture has ceramic clouds and a small moon, intentionally
  // modeled from volumes rather than rendered onto a flat photograph.
  const moonGroup = domainObject('animal');
  const moon = ball(.73,porcelain,-4.49,2.48,-.03,moonGroup);moon.scale.set(.89,.98,.72);
  for (const [dx,dy,r] of [[-.46,-.29,.29],[-.17,-.34,.37],[.17,-.36,.33],[.46,-.27,.28]]) ball(r,porcelain,-4.49+dx,2.24+dy,.33,moonGroup).scale.set(1.15,.70,.78);
  mesh(new THREE.CylinderGeometry(.47,.60,.12,40),brass,-4.49,1.53,.10,moonGroup);
  mesh(new THREE.LatheGeometry([new THREE.Vector2(.22,-.18),new THREE.Vector2(.40,-.07),new THREE.Vector2(.27,.14),new THREE.Vector2(.48,.24)],28),brass,-4.49,1.70,.10,moonGroup);

  const mbtiObject = domainObject('mbti');
  for (let i=0;i<3;i++) { const cardHorizontal=box(1.13,.73,.07,[ivory,sage,parchment][i],-4.50+(i-1)*.10,.37+i*.05,.04+i*.08,mbtiObject,.025);cardHorizontal.rotation.z=(i-1)*.06; }
  plaque(mbtiObject,'ENFP',-4.48,.37,.37,.98,.30);

  const handGroup = domainObject('palm');
  mesh(new THREE.CylinderGeometry(.53,.58,.12,40),brass,-4.48,-2.63,.10,handGroup);
  const palmBody = ball(.44,porcelain,-4.47,-1.72,.15,handGroup);palmBody.scale.set(0.93,1.27,.48);
  const fingerSpecs = [[-.32,.46,.39,-.12],[-.11,.77,.57,-.025],[.10,.84,.65,.01],[.31,.70,.52,.055],[.46,.42,.32,.20]];
  for (const [dx,dy,length,tilt] of fingerSpecs) {
    const finger=mesh(new THREE.CapsuleGeometry(.105,length,7,12),porcelain,-4.51+dx,-1.71+dy,.16,handGroup);finger.rotation.z=tilt;
  }
  const wrist=mesh(new THREE.CylinderGeometry(.25,.28,.52,20),porcelain,-4.47,-2.24,.15,handGroup);wrist.scale.z=.68;
  const handLines = [[[-4.77,-1.80,.37],[-4.52,-1.57,.42],[-4.24,-1.71,.37]],[[-4.7,-1.50,.39],[-4.48,-1.86,.44],[-4.39,-2.04,.37]]];
  for(const line of handLines) mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line.map(p=>new THREE.Vector3(...p))),20,.012,6,false),goldInk,0,0,0,handGroup);

  const sajuObject = domainObject('saju');
  for(let i=0;i<4;i++) box(1.32,.16,.52,[walnut,ivory,sage,parchment][i],4.54,1.24+i*.17,-.02,sajuObject,.025);
  const suBook=box(.80,1.31,.16,ivory,4.45,2.28,.02,sajuObject,.04);suBook.rotation.z=-.13;
  plaque(sajuObject,'四柱',4.45,2.31,.22,.58,.37);

  const animalObject = domainObject('animal');
  const rabbitBody = ball(.43,porcelain,4.40,.47,.08,animalObject);rabbitBody.scale.set(1.25,.79,.65);
  const rabbitHead = ball(.30,porcelain,4.76,.79,.14,animalObject);rabbitHead.scale.set(.78,1.0,.82);
  for(const [x,tilt] of [[4.64,.15],[4.88,-.16]]) { const ear=mesh(new THREE.CapsuleGeometry(.075,.41,6,12),porcelain,x,1.16,.12,animalObject);ear.rotation.z=tilt; }
  ball(.04,darkWalnut,4.91,.82,.36,animalObject);ball(.10,porcelain,3.92,.55,.09,animalObject);
  mesh(new THREE.CylinderGeometry(.72,.76,.10,48),parchment,4.44,.11,.05,animalObject);

  const romance = domainObject('compatibility');
  const ring1=torus(.37,.048,brass,4.36,-.67,.32,romance);ring1.rotation.y=.18;ring1.rotation.z=.35;
  const ring2=torus(.36,.052,brass,4.72,-.70,.35,romance);ring2.rotation.y=-.15;ring2.rotation.z=-.48;
  box(1.32,.22,.50,ivory,4.52,-1.07,.02,romance,.045);

  const dreamObject = domainObject('dream');
  for (const [dx,dy,r] of [[-.47,0,.27],[-.21,.18,.39],[.15,.03,.30],[.43,-.02,.23]]) {
    const cloud=ball(r,porcelain,4.5+dx,-1.91+dy,.21,dreamObject);cloud.scale.set(1.18,.81,.67);
  }
  torus(.13,.026,brass,4.48,-2.14,.32,dreamObject);

  const faceObject = domainObject('face');
  const mirrorShape = new THREE.Shape();
  mirrorShape.moveTo(-.78,-.25);mirrorShape.bezierCurveTo(-1.02,.12,-.65,.45,-.34,.48);mirrorShape.bezierCurveTo(.10,.63,.65,.40,.79,.08);mirrorShape.bezierCurveTo(.89,-.24,.59,-.43,.24,-.45);mirrorShape.bezierCurveTo(-.25,-.57,-.66,-.49,-.78,-.25);
  const mirrorHolder = new THREE.Group();mirrorHolder.position.set(-1.84,-3.04,.02);faceObject.add(mirrorHolder);
  extrusion(mirrorShape,.11,brass,.05,mirrorHolder,.04);
  const mirrorInside = mesh(new THREE.ShapeGeometry(mirrorShape,24),new THREE.MeshPhysicalMaterial({color:'#deded1',metalness:1,roughness:.08}),0,0,.168,mirrorHolder);mirrorInside.scale.set(.86,.84,1);

  const year = domainObject('tojeong');
  box(1.50,.86,.15,ivory,4.06,-3.02,.04,year,.04);
  const yearCanvas = textTexture('12개월',512,256,{paper:false,color:'#9d3b20',fontSize:88});
  mesh(new THREE.PlaneGeometry(1.32,.61),new THREE.MeshBasicMaterial({map:yearCanvas,transparent:true}),4.06,-3.02,.14,year).castShadow=false;
  for(const x of [3.59,4.53]) torus(.105,.025,brass,x,-2.59,.16,year);

  // A small painted mountain scene, set into a wooden frame on the bottom rail.
  const landscape = document.createElement('canvas');
  landscape.width=768;landscape.height=300;
  const ink=landscape.getContext('2d');
  const paper=ink.createLinearGradient(0,0,0,300);
  paper.addColorStop(0,'#eed7ad');paper.addColorStop(1,'#c6aa7d');
  ink.fillStyle=paper;ink.fillRect(0,0,768,300);
  ink.fillStyle='#9c3b2b';ink.beginPath();ink.arc(579,86,24,0,Math.PI*2);ink.fill();
  const ranges=[
    {color:'#a69b82',points:[[0,209],[113,161],[209,184],[345,91],[448,168],[563,137],[768,198]]},
    {color:'#776f5b',points:[[0,252],[116,211],[217,230],[310,165],[431,212],[538,163],[663,218],[768,205]]},
    {color:'#474633',points:[[0,269],[102,236],[170,246],[253,213],[368,264],[492,248],[604,274],[768,253]]}
  ];
  for(const range of ranges) {
    ink.fillStyle=range.color;ink.beginPath();ink.moveTo(0,300);
    for(const [x,y] of range.points)ink.lineTo(x,y);
    ink.lineTo(768,300);ink.closePath();ink.fill();
  }
  ink.strokeStyle='#393a2d';ink.lineCap='round';
  for(const [x,y,size] of [[85,242,63],[142,246,48],[218,235,74],[654,278,43]]) {
    ink.lineWidth=4;ink.beginPath();ink.moveTo(x,y);ink.lineTo(x+5,y-size);ink.stroke();
    for(let n=0;n<5;n++) {
      const cy=y-size+n*8;const w=(n+1)*size*.12;
      ink.lineWidth=3;ink.beginPath();ink.moveTo(x+5-w,cy+8);ink.lineTo(x+5,cy);ink.lineTo(x+5+w,cy+8);ink.stroke();
    }
  }
  const paintingTexture=new THREE.CanvasTexture(landscape);paintingTexture.colorSpace=THREE.SRGBColorSpace;
  box(2.80,1.03,.11,walnut,.99,-3.01,.65,cabinet,.035);
  mesh(new THREE.PlaneGeometry(2.61,.86),new THREE.MeshBasicMaterial({map:paintingTexture,toneMapped:false}),.99,-3.01,.716).castShadow=false;

  createHingedDoor('mbti',-4.47,.39,2.18,1.54,walnut,{label:'MBTI'});
  createHingedDoor('saju',4.49,2.41,2.18,2.55,sage,{label:'사주',arch:true});
  createSlidingDrawer('compatibility',4.50,-.72,2.16,1.07,sage,'궁합');
  createSlidingDrawer('dream',4.50,-1.97,2.17,1.03,ivory,'해몽');
  createSlidingDrawer('palm',-4.49,-3.23,2.18,.61,walnut,'손금');
  createSlidingDrawer('face',-1.85,-3.01,2.65,1.05,sage,'관상');
  createSlidingDrawer('tojeong',4.11,-3.01,3.06,1.05,sage,'토정비결');

  const centralDoor = createHingedDoor('today',0,.63,6.20,5.69,lacquer,{label:'오늘의\n운세',main:true});
  // A real beveled inset panel and raised rim on the central door.
  box(5.84,5.28,.045,redEdge,3.10,0,0.19,centralDoor.pivot,.035);
  box(5.71,5.15,.055,lacquer,3.10,0,0.221,centralDoor.pivot,.03);
  // The inset is mounted behind the existing plaque/handle; their offset keeps them exposed.
  for (const child of centralDoor.pivot.children) {
    if (child.position.z > 0.22 && child.geometry?.type !== 'RoundedBoxGeometry') child.position.z += .05;
  }
  // The inside of the main door has its own raised inset and nameplate.
  box(5.68,5.13,.04,redEdge,3.10,0,-.024,centralDoor.pivot,.035);
  box(5.43,4.90,.04,lacquer,3.10,0,-.043,centralDoor.pivot,.035);
  const innerPlate=new THREE.Group();innerPlate.position.set(3.10,.25,-.055);innerPlate.rotation.y=Math.PI;centralDoor.pivot.add(innerPlate);
  plaque(innerPlate,'오늘의\n운세',0,0,0,1.86,.99,{multiline:true});

  function makeLensShape(radius,variant) {
    const shape = new THREE.Shape();
    const points=[];
    for (let i=0;i<9;i++) {
      const angle=i/9*Math.PI*2+0.12;
      const irregular=1+Math.sin(i*2.7+variant)*.06;
      points.push(new THREE.Vector2(Math.cos(angle)*radius*irregular,Math.sin(angle)*radius*irregular));
    }
    for(let i=0;i<points.length;i++) {
      const current=points[i],next=points[(i+1)%points.length];
      const before=points[(i-1+points.length)%points.length];
      const start=current.clone().lerp(before,.15);
      const end=current.clone().lerp(next,.15);
      if (i===0) shape.moveTo(start.x,start.y); else shape.lineTo(start.x,start.y);
      shape.quadraticCurveTo(current.x,current.y,end.x,end.y);
    }
    shape.closePath();return shape;
  }

  function etchedIcon(kind) {
    const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d');
    ctx.strokeStyle='#fff3d9';ctx.fillStyle='#fff3d9';ctx.lineWidth=8;ctx.lineJoin='round';ctx.lineCap='round';
    if(kind==='animal') {
      ctx.beginPath();ctx.ellipse(258,277,112,74,-.29,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.ellipse(333,209,48,47,0,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.ellipse(322,127,18,65,-.35,0,Math.PI*2);ctx.ellipse(360,127,18,62,.21,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.arc(352,204,5,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(137,279,28,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.moveTo(238,335);ctx.quadraticCurveTo(192,371,154,361);ctx.moveTo(312,324);ctx.quadraticCurveTo(337,359,372,352);ctx.stroke();
    } else if(kind==='zodiac') {
      const stars=[[125,300],[208,208],[274,274],[343,151],[405,245]];
      ctx.beginPath();stars.forEach(([x,y],i)=>i===0?ctx.moveTo(x,y):ctx.lineTo(x,y));ctx.stroke();
      for(const [x,y] of stars){ctx.beginPath();ctx.moveTo(x-17,y);ctx.lineTo(x+17,y);ctx.moveTo(x,y-17);ctx.lineTo(x,y+17);ctx.stroke();}
      ctx.font='600 72px Georgia, serif';ctx.textAlign='center';ctx.fillText('♎︎',256,390);
    } else {
      ctx.save();ctx.translate(256,252);ctx.rotate(-.12);ctx.strokeRect(-105,-155,210,310);ctx.strokeRect(-90,-140,180,280);ctx.beginPath();
      for(let i=0;i<16;i++){const a=i/16*Math.PI*2-Math.PI/2,r=i%2===0?78:25;const x=Math.cos(a)*r,y=Math.sin(a)*r;i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.closePath();ctx.stroke();
      ctx.font='500 37px Georgia, serif';ctx.textAlign='center';ctx.fillText('XVII',0,124);ctx.restore();
    }
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
  }

  const lensDefs=[
    {key:'animal',color:'#de3c29',position:[0,1.60,.20],rotation:.045},
    {key:'zodiac',color:'#165bc1',position:[-1.37,-.26,.24],rotation:-.06},
    {key:'tarot',color:'#e9bc24',position:[1.37,-.26,.28],rotation:.07}
  ];
  const lensModels=new Map();
  lensDefs.forEach((definition,index)=>{
    const group=new THREE.Group(); group.position.set(...definition.position);group.rotation.z=definition.rotation;
    group.userData.interaction={action:'lens',value:definition.key};cabinet.add(group);
    const shape=makeLensShape(1.14,index+2);
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:.075,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:3,steps:1,curveSegments:18});
    const material=new THREE.MeshPhysicalMaterial({color:definition.color,roughness:.24,metalness:0,transparent:true,opacity:.74,clearcoat:.68,clearcoatRoughness:.14,depthWrite:false,premultipliedAlpha:true,blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.FrontSide});
    const lens=mesh(geometry,material,0,0,-.04,group);lens.renderOrder=10+index*2;lens.castShadow=false;
    const outlinePoints=shape.getPoints(75).map(point=>new THREE.Vector3(point.x,point.y,.055));
    const rim=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outlinePoints,true),134,.012,6,true),new THREE.MeshBasicMaterial({color:definition.color,transparent:true,opacity:.9,depthWrite:false}),0,0,0,group);rim.castShadow=false;rim.renderOrder=11+index*2;
    const decal=mesh(new THREE.PlaneGeometry(1.66,1.66),new THREE.MeshBasicMaterial({map:etchedIcon(definition.key),transparent:true,opacity:.89,depthWrite:false}),.04,.01,.079,group);decal.castShadow=false;decal.renderOrder=11+index*2;
    const grommet=torus(.095,.023,new THREE.MeshStandardMaterial({color:'#f9e7bc',transparent:true,opacity:.92,roughness:.5,depthWrite:false}),-.70,.69,.074,group);grommet.castShadow=false;grommet.renderOrder=12+index*2;
    lensModels.set(definition.key,{group,start:new THREE.Vector3(...definition.position),target:new THREE.Vector3(...definition.position),baseRotation:definition.rotation,scale:1});
  });

  // The result is a separate, camera-facing 3D text plane revealed only after
  // the three physical meshes have moved into their overlapping positions.
  const resultMaterial=new THREE.MeshBasicMaterial({map:textTexture('INFJ',512,192,{paper:false,color:'#fff4d9',fontSize:142}),transparent:true,opacity:0,depthWrite:false,toneMapped:false});
  const resultPlane=mesh(new THREE.PlaneGeometry(2.5,.94),resultMaterial,0,.25,1.18);
  resultPlane.castShadow=false;resultPlane.renderOrder=30;resultPlane.userData.interaction={action:'result',value:'today'};

  let currentState='closed';
  let selected=new Set();
  const overlapPositions={animal:[0,1.02,.40],zodiac:[-.88,-.36,.49],tarot:[.88,-.36,.58]};
  function updateLensTargets() {
    for(const [key,model] of lensModels) {
      if(currentState==='revealed') {
        model.target.set(...overlapPositions[key]);model.scale=1.36;
      } else {
        model.target.copy(model.start);
        if(currentState==='open' && selected.has(key)) {
          model.target.x*=.84;model.target.y*=.84;model.target.z+=.15;model.scale=1.085;
        } else { model.scale=1; }
      }
    }
  }

  function setState(next) {
    if(next===currentState)return;
    currentState=next;
    centralDoor.open=next!=='closed';
    centralDoor.target=centralDoor.open?centralDoor.openValue:0;
    for(const entry of drawers.values()) {
      if(entry.id!=='today'&&entry.open) {entry.open=false;entry.target=entry.type==='slide'?.70:0;}
    }
    if(next==='closed') selected.clear();
    updateLensTargets();
  }
  function setSelected(values) { selected=new Set(values); updateLensTargets(); }
  function toggleDrawer(id) {
    const entry=drawers.get(id);
    if(!entry || id==='today') return false;
    const willOpen=!entry.open;
    for(const other of drawers.values()) {
      if(other.id!=='today'&&other!==entry&&other.open) {other.open=false;other.target=other.type==='slide'?.70:0;}
    }
    entry.open=willOpen;entry.target=willOpen?entry.openValue:entry.type==='slide'?.70:0;
    return willOpen;
  }

  const raycaster=new THREE.Raycaster();
  const pointer=new THREE.Vector2();
  function interactionAt(event) {
    const rect=renderer.domElement.getBoundingClientRect();
    pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
    raycaster.setFromCamera(pointer,camera);
    for(const hit of raycaster.intersectObjects(cabinet.children,true)) {
      let object=hit.object;
      while(object && object!==cabinet) {
        const item=object.userData.interaction;
        if(item) {
          if(item.action==='lens'&&currentState==='closed') break;
          if(item.action==='result'&&currentState!=='revealed') break;
          return item;
        }
        object=object.parent;
      }
    }
    return null;
  }
  let pointerDown=null;
  let manualYaw=0;
  renderer.domElement.addEventListener('pointerdown',event=>{pointerDown={x:event.clientX,y:event.clientY,moved:false};});
  renderer.domElement.addEventListener('pointermove',event=>{
    const rect=renderer.domElement.getBoundingClientRect();
    const nx=(event.clientX-rect.left)/rect.width-.5;
    const ny=(event.clientY-rect.top)/rect.height-.5;
    if(pointerDown&&Math.abs(event.clientX-pointerDown.x)>10) {pointerDown.moved=true;manualYaw=THREE.MathUtils.clamp((event.clientX-pointerDown.x)*.003,-.42,.42);}
    cameraGoal.set(.75+nx*.67+manualYaw*2.8,.75-ny*.32);
    renderer.domElement.style.cursor=interactionAt(event)?'pointer':'grab';
  });
  renderer.domElement.addEventListener('pointerup',event=>{
    const moved=pointerDown&&(pointerDown.moved||Math.hypot(event.clientX-pointerDown.x,event.clientY-pointerDown.y)>12);
    pointerDown=null;
    if(moved)return;
    const hit=interactionAt(event);
    if(hit)window.dispatchEvent(new CustomEvent('cabinetinteraction',{detail:hit}));
  });
  renderer.domElement.addEventListener('pointercancel',()=>{pointerDown=null;});
  renderer.domElement.addEventListener('pointerleave',()=>{pointerDown=null;manualYaw=0;cameraGoal.set(.75,.75);});
  renderer.domElement.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();window.dispatchEvent(new CustomEvent('cabinetinteraction',{detail:{action:'daily',value:'today'}}));}});

  let pendingRender=true;
  function resize() {
    const width=mount.clientWidth,height=mount.clientHeight;
    if(!width||!height)return;
    const aspect=width/height;
    const halfHeight=Math.max(4.52,6.42/aspect);
    camera.left=-halfHeight*aspect;camera.right=halfHeight*aspect;
    camera.top=halfHeight;camera.bottom=-halfHeight;
    camera.updateProjectionMatrix();renderer.setSize(width,height,false);
    pendingRender=true;
  }
  new ResizeObserver(resize).observe(mount);resize();

  let previous=performance.now();
  renderer.setAnimationLoop(now=>{
    const delta=Math.min((now-previous)/1000,.35);previous=now;
    const mix=reduceMotion.matches?1:1-Math.exp(-delta*8.6);
    let moving=false;
    for(const entry of drawers.values()) {
      const value=entry.type==='hinge'?entry.pivot.rotation.y:entry.pivot.position.z;
      if(Math.abs(value-entry.target)>.0006) {
        moving=true;
        const next=THREE.MathUtils.lerp(value,entry.target,mix);
        if(entry.type==='hinge') entry.pivot.rotation.y=next;
        else entry.pivot.position.z=next;
      }
    }
    for(const model of lensModels.values()) {
      const visible=currentState!=='closed'||Math.abs(centralDoor.pivot.rotation.y)>.08;
      const rotation=currentState==='revealed'?0:model.baseRotation;
      if(model.group.visible!==visible||model.group.position.distanceTo(model.target)>.0006||Math.abs(model.group.scale.x-model.scale)>.0006||Math.abs(model.group.rotation.z-rotation)>.0006) moving=true;
      model.group.position.lerp(model.target,mix*.8);
      const nextScale=THREE.MathUtils.lerp(model.group.scale.x,model.scale,mix*.7);model.group.scale.setScalar(nextScale);
      model.group.rotation.z=THREE.MathUtils.lerp(model.group.rotation.z,rotation,mix*.7);
      model.group.visible=visible;
    }
    const lensesReady=[...lensModels.values()].every(model=>model.group.position.distanceTo(model.target)<.12);
    const targetOpacity=currentState==='revealed'&&lensesReady?1:0;
    if(Math.abs(resultMaterial.opacity-targetOpacity)>.0006) moving=true;
    resultMaterial.opacity=THREE.MathUtils.lerp(resultMaterial.opacity,targetOpacity,mix);
    resultPlane.visible=resultMaterial.opacity>.01;
    const outerOpen=[...drawers.values()].some(entry=>entry.id!=='today'&&entry.open);
    const xGoal=cameraGoal.x+(outerOpen?1.75:0);
    const yGoal=cameraGoal.y+(outerOpen?2.30:0);
    const zoomGoal=mount.clientWidth<600 && currentState!=='closed' && !outerOpen ? 1.22 : 1;
    const cameraMoving=Math.abs(camera.position.x-xGoal)>.001||Math.abs(camera.position.y-yGoal)>.001||Math.abs(camera.zoom-zoomGoal)>.001;
    if(cameraMoving) {
      camera.position.x=THREE.MathUtils.lerp(camera.position.x,xGoal,mix*.35);
      camera.position.y=THREE.MathUtils.lerp(camera.position.y,yGoal,mix*.35);
      camera.zoom=THREE.MathUtils.lerp(camera.zoom,zoomGoal,mix*.55);
      camera.updateProjectionMatrix();
      camera.lookAt(0,.14,0);
    }
    if(moving||cameraMoving||pendingRender) {
      if(moving) renderer.shadowMap.needsUpdate=true;
      renderer.render(scene,camera);
      pendingRender=false;
    }
  });

  loading.hidden=true;
  window.todayluckCabinet={
    setState,setSelected,toggleDrawer,
    getState:()=>({stage:currentState,doorAngle:centralDoor.pivot.rotation.y,doors:Object.fromEntries([...drawers].map(([id,entry])=>[id,{open:entry.open,value:entry.type==='hinge'?entry.pivot.rotation.y:entry.pivot.position.z}])),lenses:[...lensModels].map(([key,model])=>({key,position:model.group.position.toArray()}))})
  };
  window.dispatchEvent(new Event('cabinetready'));
}
