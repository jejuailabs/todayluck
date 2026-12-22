// Hand-driven, physically simulated rituals: capsule machine, fortune cookie, tarot.
// Static sets are path-traced plates; everything that moves is simulated and lit live.
import * as THREE from 'three';

const ASSETS = new URL('./assets/live/', import.meta.url);
const V3 = THREE.Vector3, { clamp, lerp, degToRad } = THREE.MathUtils;
const v3 = (x, y, z) => new V3(x, y, z);
const smooth = t => { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
const seg = (t, a, b) => smooth((t - a) / (b - a));
/** Damped oscillation from 1 to 0, used for mechanical aftershocks. */
const ring = (t, f, d) => t < 0 ? 0 : Math.exp(-t * d) * Math.cos(t * f * Math.PI * 2);
const settle = (t, f, d) => t <= 0 ? 0 : 1 - ring(t, f, d);
const KR = '"Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo","Yu Gothic","Hiragino Sans","Microsoft YaHei","PingFang SC",sans-serif';
// draw one line, shrinking it when a language needs more room
function fitText(ctx, text, x, y, max) { const w = ctx.measureText(text).width; if (w > max) ctx.font = ctx.font.replace(/(\d+(?:\.\d+)?)px/, (_, s) => `${s * max / w}px`); ctx.fillText(text, x, y); }

class Spring {
  constructor(x, f, z) { this.x = this.to = x; this.v = 0; this.f = f; this.z = z; }
  step(dt) { const w = this.f * Math.PI * 2; this.v += (w * w * (this.to - this.x) - 2 * this.z * w * this.v) * dt; this.x += this.v * dt; return this.x; }
  set(x) { this.x = this.to = x; this.v = 0; }
  get still() { return Math.abs(this.v) < .002 && Math.abs(this.to - this.x) < .001; }
}
function random(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function canvasTexture(w, h, paint) {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d'); paint(ctx, w, h);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;
  return { canvas, ctx, texture };
}
async function loadTexture(name, srgb = true) {
  const t = await new THREE.TextureLoader().loadAsync(new URL(name, ASSETS).href);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function paperGrain(ctx, w, h, seed = 7) {
  const r = random(seed);
  for (let i = 0; i < w * h / 170; i++) { ctx.fillStyle = r() > .5 ? `rgba(120,92,48,${r() * .07})` : `rgba(255,255,255,${r() * .16})`; ctx.fillRect(r() * w, r() * h, 1 + r() * 5, 1); }
}
/** Same soft boxes as the path-traced set, so live metal and paper sit in the same room. */
function studioEnvironment(renderer, boxes, ambient) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(ambient);
  for (const [p, w, h, power, color = '#fff'] of boxes) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...p); m.lookAt(0, 0, 0); scene.add(m);
  }
  const g = new THREE.PMREMGenerator(renderer), env = g.fromScene(scene, .02);
  scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); g.dispose(); return env;
}
function keyLight(scene, from, size, intensity, color, radius = 5) {
  const l = new THREE.DirectionalLight(color, intensity); l.position.set(...from); l.castShadow = true; l.shadow.mapSize.set(1024, 1024);
  const c = l.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 1; c.far = 40; l.shadow.radius = radius; l.shadow.bias = -.0006; l.shadow.normalBias = .03; scene.add(l); return l;
}
/** A path-traced plate seen through a camera that may rotate and zoom but not travel. */
function makePlate(scene, texture, plateCamera) {
  const uniforms = { map: { value: texture }, vp: { value: new THREE.Matrix4().multiplyMatrices(plateCamera.projectionMatrix, plateCamera.matrixWorldInverse) }, inv: { value: new THREE.Matrix4() }, eye: { value: plateCamera.position.clone() }, win: { value: new THREE.Vector4(2, 2, 2, 2) }, drop: { value: 0 }, dim: { value: 1 } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 p; void main(){p=position.xy; gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D map; uniform mat4 vp,inv; uniform vec3 eye; uniform vec4 win; uniform float drop,dim; varying vec2 p;
      void main(){ vec4 w=inv*vec4(p,.5,1.); vec3 d=w.xyz/w.w-eye; vec4 c=vp*vec4(d,0.); vec2 uv=c.xy/c.w*.5+.5;
        if(uv.x>win.x&&uv.x<win.z&&uv.y>win.y&&uv.y<win.w) uv.y=min(uv.y+drop,win.w);
        gl_FragColor=vec4(texture2D(map,clamp(uv,.001,.999)).rgb*dim,1.);
        #include <colorspace_fragment>
      }` }));
  mesh.frustumCulled = false; mesh.renderOrder = -10; scene.add(mesh);
  mesh.onBeforeRender = (r, s, camera) => { uniforms.inv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); };
  return { mesh, uniforms, project(p) { const q = p.clone().applyMatrix4(uniforms.vp.value); return { x: q.x * .5 + .5, y: q.y * .5 + .5 }; } };
}
function plateCamera(eye, target, fov) { const c = new THREE.PerspectiveCamera(fov, 1, .5, 80); c.position.copy(eye); c.lookAt(target); c.updateMatrixWorld(); c.updateProjectionMatrix(); return c; }

/** Ribbon mesh whose rows follow a curve: centre, tangent, normal and side per row. */
const plainBack = (m, rgb) => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\nif(!gl_FrontFacing) diffuseColor.rgb=vec3(${rgb});`); }; return m; };
class Ribbon {
  constructor(rows, cols, material) {
    this.rows = rows; this.cols = cols; const g = this.geometry = new THREE.PlaneGeometry(1, 1, cols - 1, rows - 1);
    this.shade = new Float32Array(rows * cols * 3).fill(1); g.setAttribute('color', new THREE.BufferAttribute(this.shade, 3));
    this.mesh = new THREE.Mesh(g, material); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
  }
  row(i, c, side, n, width, cup = 0, shade = 1) {
    const a = this.geometry.attributes.position.array;
    for (let j = 0; j < this.cols; j++) {
      const u = j / (this.cols - 1) - .5, k = (i * this.cols + j) * 3, q = cup * (u * u * 4 - .33);
      a[k] = c.x + side.x * u * width + n.x * q; a[k + 1] = c.y + side.y * u * width + n.y * q; a[k + 2] = c.z + side.z * u * width + n.z * q;
      this.shade[k] = this.shade[k + 1] = this.shade[k + 2] = shade;
    }
  }
  commit() { this.geometry.attributes.position.needsUpdate = true; this.geometry.attributes.color.needsUpdate = true; this.geometry.computeVertexNormals(); }
}

/* ------------------------------------------------------------------ machine */
async function makeMachine(stage, data) {
  const { scene, renderer } = stage;
  const plateTexture = await loadTexture('machine.webp');
  const eye = v3(.6, 4.6, 17), target = v3(0, 2.45, 0), base = plateCamera(eye, target, 34), plate = makePlate(scene, plateTexture, base);
  const a = plate.project(v3(-1.56, 2.08, 1.2)), b = plate.project(v3(.24, 4.42, 1.2));
  plate.uniforms.win.value.set(a.x, a.y, b.x, b.y); const pitch = plate.project(v3(0, 3.4, 1)).y - plate.project(v3(0, 3.215, 1)).y;
  const env = studioEnvironment(renderer, [[[9, 11, 10], 5, 5, 16, '#fff2e3'], [[-9, 6, 8], 4, 9, 3.2, '#edf5ff'], [[0, 13, 2], 9, 4, 3.4], [[0, -6, 4], 22, 14, .75, '#e9d5ce'], [[-3.2, 4, 13], 2.4, 8, 5.5], [[5, 1, 12], 1.2, 6, 3]], '#a8958f');
  scene.environment = env.texture; scene.environmentIntensity = .62;
  keyLight(scene, [9, 11, 10], 8, 2.3, 0xfff1e2, 6); scene.add(new THREE.HemisphereLight(0xfff6f0, 0xd9b9b0, .55));

  // Invisible stand-ins: hide paper behind the cabinet and catch live shadows on the plate.
  const hide = new THREE.MeshBasicMaterial({ colorWrite: false }), catcher = new THREE.ShadowMaterial({ opacity: .34, depthWrite: false, color: 0x3a1410 });
  const block = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hide); m.position.set(x, y, z); m.renderOrder = -5; scene.add(m); };
  block(4.4, 3.2, 2.5, 0, 3.22, .06); block(4.4, .38, 2.75, 0, .80, 0); block(.75, .62, 2.5, -1.82, 1.28, .06); block(.75, .62, 2.5, 1.82, 1.28, .06); block(4.84, .56, 2.9, 0, .28, 0);
  const shadow = (w, h, x, y, z, flat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), catcher); m.position.set(x, y, z); if (flat) m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.renderOrder = -4; scene.add(m); };
  shadow(40, 30, 0, .012, 14, true); shadow(4.3, 3.1, 0, 3.22, 1.33); shadow(4.8, .5, 0, .28, 1.47);

  const chrome = new THREE.MeshPhysicalMaterial({ color: '#d2d1cf', metalness: 1, roughness: .11, envMapIntensity: 2.9 }), steel = new THREE.MeshStandardMaterial({ color: '#b9b7b4', metalness: 1, roughness: .27, envMapIntensity: 2.3 });
  const lever = new THREE.Group(); lever.position.set(1.43, 3.2, 1.02); scene.add(lever);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(.075, .105, 1.5, 4, 1), steel); arm.rotation.y = Math.PI / 4; arm.position.y = .78; arm.geometry = arm.geometry.toNonIndexed(); arm.geometry.computeVertexNormals();
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(.11, .13, .13, 32), chrome); collar.position.y = 1.42;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.36, 56, 40), chrome); ball.position.y = 1.74;
  for (const m of [arm, collar, ball]) { m.castShadow = true; m.receiveShadow = m !== ball; lever.add(m); }
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.85), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 1.6; lever.add(hit);

  // --- ticket
  const W = 2.3, L = 4.35, N = 46, ds = L / (N - 1), TW = 1024, TH = Math.round(TW * L / W);
  const edge = (ctx, w, h) => { ctx.globalCompositeOperation = 'destination-out'; const n = 26, s = w / n; for (const y of [0, h]) { ctx.beginPath(); for (let i = 0; i < n; i++) { ctx.moveTo(i * s, y); ctx.lineTo((i + .5) * s, y + (y ? -17 : 17)); ctx.lineTo((i + 1) * s, y); } ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; };
  function paintTicket(ctx, w, h) {
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#f6ecd6'; ctx.fillRect(0, 0, w, h); paperGrain(ctx, w, h); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const f of [.25, .5, .75]) { const g = ctx.createLinearGradient(0, h * f - 14, 0, h * f + 14); g.addColorStop(0, 'rgba(110,80,40,0)'); g.addColorStop(.48, 'rgba(110,80,40,.17)'); g.addColorStop(.52, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, h * f - 14, w, 28); }
    ctx.fillStyle = '#171614'; ctx.font = '900 60px Impact,"Arial Black",sans-serif'; ctx.fillText('TODAYLUCK', w / 2, 128); ctx.strokeStyle = '#171614'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(w / 2, 126, 196, 58, 0, 0, 7); ctx.stroke();
    ctx.font = `700 45px ${KR}`; ctx.fillStyle = '#6d6557'; if (data.baseline) fitText(ctx, `${data.labels.usual} ${data.baseline}`, w / 2, 280, w * .8); ctx.fillStyle = '#171614'; ctx.font = `900 80px ${KR}`; fitText(ctx, data.labels.today, w / 2, 392, w * .8);
    ctx.fillStyle = '#131312'; ctx.font = '900 330px "Arial Black",Impact,sans-serif'; const m = ctx.measureText(data.mode).width; ctx.font = `900 ${Math.min(330, 330 * w * .8 / m)}px "Arial Black",Impact,sans-serif`; ctx.fillText(data.mode, w / 2, 610);
    ctx.setLineDash([9, 12]); ctx.lineWidth = 3; ctx.strokeStyle = '#8d8270'; const y0 = 905, step = 122;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(90, y0 + i * step); ctx.lineTo(w - 90, y0 + i * step); ctx.stroke(); } ctx.setLineDash([]);
    [[data.labels.animal, data.animal], [data.labels.sign, data.zodiac], [data.labels.tarot, data.tarotName]].forEach(([k, v], i) => { ctx.textAlign = 'left'; ctx.fillStyle = '#6d6557'; ctx.font = `700 46px ${KR}`; fitText(ctx, k, 110, y0 + (i + .5) * step + 3, 290); ctx.textAlign = 'right'; ctx.fillStyle = '#171614'; ctx.font = `800 50px ${KR}`; fitText(ctx, v, w - 110, y0 + (i + .5) * step + 3, 510); });
    ctx.textAlign = 'center'; ctx.font = `800 47px ${KR}`; fitText(ctx, data.theme || '', w / 2, 1385, w - 180); ctx.font = '700 36px Arial,sans-serif'; ctx.fillStyle = '#6d6557'; ctx.fillText(data.displayDate || data.date, w / 2, 1480);
    const r = random(91); ctx.fillStyle = '#171614'; for (let x = 250; x < w - 250;) { const q = 3 + Math.floor(r() * 4) * 3; ctx.fillRect(x, 1560, q, 120); x += q + 4 + r() * 12; }
    edge(ctx, w, h);
  }
  const art = canvasTexture(TW, TH, paintTicket);
  // the highlighter is a mask wiped in by the shader, so the ticket is never repainted while it moves
  const pen = canvasTexture(TW / 2, Math.round(TH / 2), (c, w) => { c.scale(.5, .5); w *= 2; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = 60; c.beginPath(); c.moveTo(w * .17, 742); c.bezierCurveTo(w * .4, 715, w * .62, 752, w * .84, 716); c.stroke(); c.lineWidth = 24; c.beginPath(); c.moveTo(w * .25, 790); c.quadraticCurveTo(w * .55, 766, w * .8, 780); c.stroke(); }), mark = { value: 0 };
  const paper = plainBack(new THREE.MeshStandardMaterial({ map: art.texture, vertexColors: true, roughness: .93, side: THREE.DoubleSide, alphaTest: .5, envMapIntensity: .75 }), '.86,.76,.58'), tint = paper.onBeforeCompile;
  paper.onBeforeCompile = s => { tint(s); Object.assign(s.uniforms, { pen: { value: pen.texture }, mark }); s.fragmentShader = 'uniform sampler2D pen;uniform float mark;\n' + s.fragmentShader.replace('if(!gl_FrontFacing)', 'diffuseColor.rgb*=mix(vec3(1.),vec3(.62,1.06,.03),texture2D(pen,vMapUv).a*(1.-smoothstep(-.012,.012,vMapUv.x-(.10+.82*mark)))*step(.001,mark));\nif(!gl_FrontFacing)'); }; paper.customProgramCacheKey = () => 'ticket';
  const ribbon = new Ribbon(N, 11, paper); scene.add(ribbon.mesh);

  // Inextensible paper in the (y,z) plane. Node 0 leaves the slot first and is the foot of the ticket.
  const EY = 1.235, EZ = 1.40, y = new Float64Array(N), z = new Float64Array(N), py = new Float64Array(N), pz = new Float64Array(N), phi = new Float64Array(N), phi0 = new Float64Array(N);
  let fed = 0, fedWas = 0, mode = 'idle', t = 0, lift = 0, marked = 0, pull = 0, held = false, auto = null, root = v3(0, 0, 0), root0 = v3(0, 0, 0), bound = 0;
  const angle = new Spring(0, 4.4, .34), dropS = new Spring(0, 5.5, .28), sway = new Spring(0, .55, .16), tiltS = new Spring(0, 1.1, .5), zoom = new Spring(1, .7, 1);
  function resetPaper() { for (let i = 0; i < N; i++) { y[i] = py[i] = EY; z[i] = pz[i] = EZ - .02 - Math.min(1.1, i * ds); } fed = fedWas = 0; }
  const spans = [[2, .55], [4, .40], [7, .22]];
  function simulate(dt) {
    const K = 12, H = dt / K, speed = (fed - fedWas) / dt;
    for (let k = 1; k <= K; k++) {
      const now = fedWas + (fed - fedWas) * k / K, loose = Math.min(N, Math.ceil(now / ds - 1e-6));
      for (let i = 0; i < N; i++) {
        if (i >= loose) { const d = i * ds - now; y[i] = EY + Math.min(.10, d * .10); z[i] = EZ - Math.min(d, 1.1); py[i] = y[i] + speed * H * .10; pz[i] = z[i] - speed * H; continue; }
        const vy = clamp((y[i] - py[i]) * .9975, -.05, .05), vz = clamp((z[i] - pz[i]) * .9975, -.05, .05); py[i] = y[i]; pz[i] = z[i]; y[i] += vy - 13 * H * H; z[i] += vz;
      }
      for (let it = 0; it < 14; it++) {
        for (const [n, w] of spans) for (let i = 0; i + n < N && i < loose; i++) { // sheets resist folding: keep distant rows near full distance
          const dy = y[i] - y[i + n], dz = z[i] - z[i + n], q = Math.hypot(dy, dz) || 1e-6, want = n * ds * .995; if (q >= want) continue; const fixed = i + n >= loose, c = (q - want) / q * w * (fixed ? 1 : .5); y[i] -= dy * c; z[i] -= dz * c; if (!fixed) { y[i + n] += dy * c; z[i + n] += dz * c; }
        }
        for (let i = Math.min(loose, N - 1) - 1; i >= 0; i--) { const fixed = i + 1 >= loose, dy = y[i] - y[i + 1], dz = z[i] - z[i + 1], q = Math.hypot(dy, dz) || 1e-6, c = (q - ds) / q * (fixed ? 1 : .5); y[i] -= dy * c; z[i] -= dz * c; if (!fixed) { y[i + 1] += dy * c; z[i + 1] += dz * c; } }
        for (let i = 0; i < loose; i++) { if (y[i] < .045) { y[i] = .045; pz[i] += (z[i] - pz[i]) * .004; py[i] = y[i]; } if (y[i] < .60 && z[i] < 1.5) { if (.60 - y[i] < 1.5 - z[i]) y[i] = .60; else z[i] = 1.5; } else if (y[i] < 1.05 && z[i] < 1.42) z[i] = 1.42; }
      }
    }
  }
  const SIDE = v3(1, 0, 0), c = v3(0, 0, 0), n = v3(0, 0, 0), side = v3(1, 0, 0);
  function drawSim() {
    for (let i = 0; i < N; i++) {
      const j = Math.min(N - 2, i), k = Math.max(0, j - (i === N - 1 ? 0 : 1)), dy = y[j + 1] - y[k], dz = z[j + 1] - z[k], q = Math.hypot(dy, dz) || 1; n.set(0, -dz / q, dy / q);
      c.set(.02 * Math.sin(i * .12), y[i], z[i]); const out = i * ds < fed; ribbon.row(N - 1 - i, c, SIDE, n, W, .035, out ? clamp(.72 + (z[i] - EZ) * 1.2, .6, 1) : clamp(.5 - (i * ds - fed) * .5, .06, .5));
    } ribbon.mesh.visible = fed > 0; ribbon.commit();
  }
  function beginLift() {
    mode = 'lift'; lift = 0; for (let i = 0; i < N; i++) { const j = Math.min(i, N - 2); let a2 = Math.atan2(y[j + 1] - y[j], -(z[j + 1] - z[j])); if (i) while (a2 - phi0[i - 1] > Math.PI) a2 -= Math.PI * 2; if (i) while (a2 - phi0[i - 1] < -Math.PI) a2 += Math.PI * 2; phi0[i] = a2; }
    root0.set(0, y[N - 1], z[N - 1]); sway.set(.0); sway.v = 1.3; tiltS.set(-.12); tiltS.to = 0; stage.tick(14);
  }
  function drawLift(dt) {
    lift += dt; const u = seg(lift, 0, 1.25), up = seg(lift, -.1, .95); sway.step(dt); tiltS.step(dt);
    root.set(lerp(root0.x, -.05, u), lerp(root0.y, 5.32, up) + .12 * Math.sin(Math.PI * u), lerp(root0.z, 6.1, seg(lift, .12, 1.25)));
    const live = Math.exp(-Math.max(0, lift - 1) * .8), face = Math.PI / 2 - .11; let cy = root.y, cz = root.z;
    for (let i = N - 1; i >= 0; i--) {
      const q = 1 - i / (N - 1), p = smooth((lift - q * .42) / .82), flutter = Math.sin(lift * 6.2 - q * 5.2) * .34 * q * live * Math.sin(Math.min(1, lift * 1.4) * Math.PI / 2) + Math.sin(lift * 1.5 - q * 2.4) * .035 * q, curl = -.40 * Math.max(0, q - .62) * (1 - .4 * p) + .16 * (q - .4);
      phi[i] = lerp(phi0[i], face + flutter * p + curl * 1.1, p); if (i < N - 1) { cy -= Math.sin(phi[i]) * ds; cz += Math.cos(phi[i]) * ds; }
      const yaw = (sway.x * .55 + tiltS.x) * (.35 + q), roll = sway.x * .10 * u; side.set(Math.cos(yaw) * Math.cos(roll), Math.sin(roll), -Math.sin(yaw)); n.set(0, Math.cos(phi[i]), Math.sin(phi[i]));
      c.set(root.x + sway.x * .42 * q * q * u - .03 * q, cy, cz); ribbon.row(N - 1 - i, c, side, n, W, lerp(.035, .075, u), lerp(i * ds > fed - .15 ? .6 : 1, 1, p));
    } ribbon.commit();
    const want = clamp((lift - 1.12) / .42, 0, 1); if (want !== marked) { marked = want; mark.value = smooth(want); if (want === 1) { zoom.v -= .30; stage.tick(22); } }
  }
  function trip() { if (mode !== 'idle') return; mode = 'feed'; t = 0; held = false; stage.tick([12, 30, 34]); stage.shake(.010, 17, 8); dropS.to = 1; stage.onStart(); }
  // Clunks, then the cutter spits the rest out — drawn over ~4s so the three loading lines have room.
  const FEED = [[.37, .46, .55], [1.01, .30, .55], [1.50, .30, .55], [1.98, .30, .55], [2.46, .30, .55], [2.99, .97, 1.75]];
  const LIFT_AT = 4.39, LEVER_BACK = .97;
  function feedAt(time) { let f = 0; for (const [s, d, l] of FEED) { const q = clamp((time - s) / d, 0, 1); f += l * (1 - (1 - q) * (1 - q)); } return f; }
  resetPaper(); drawSim();
  const REST = .40, RANGE = 2.2;
  const model = {
    eye, target, fov: 34, fit: 1.0, zoom: () => .90 * zoom.x, duration: 6.6, touchLock: p => stage.pick(p, [hit]) !== null,
    get done() { return mode === 'lift' && lift > 1.75; }, get moving() { return true; },
    down(p) { if (mode !== 'idle' || !stage.pick(p, [hit])) return false; held = true; model.y0 = p.py - pull * p.h * .30; return true; },
    drag(p) { if (!held) return; const raw = clamp((p.py - model.y0) / (p.h * .30), 0, 1.15); pull = raw; angle.to = raw < .8 ? raw * .93 - .10 * Math.sin(raw / .8 * Math.PI) : raw; if (raw > .86) { bound = 1; trip(); angle.to = 1; angle.v += 5; pull = 0; } },
    up(p, moved) { if (!held) return; held = false; if (!moved && mode === 'idle') { model.start(); return; } pull = 0; angle.to = 0; },
    hover(p) { return mode === 'idle' && stage.pick(p, [hit]) ? 'grab' : 'default'; },
    start() { if (mode === 'idle' && !auto) auto = { t: 0 }; },
    step(dt) {
      if (auto) { auto.t += dt; const q = auto.t / .46; angle.to = q < .3 ? -.05 * Math.sin(q / .3 * Math.PI) : Math.pow((q - .3) / .7, 1.7); if (q >= 1) { auto = null; angle.to = 1; angle.v = 5; trip(); } }
      const stiff = held || auto ? 9 : 4.2; angle.f = stiff; angle.z = held || auto ? .9 : mode === 'feed' && t < LEVER_BACK ? .5 : .24;
      if (mode === 'feed' && t > LEVER_BACK) angle.to = 0;
      for (let i = 0; i < 4; i++) { angle.step(dt / 4); if (angle.x > 1.03) { angle.x = 1.03; angle.v *= -.32; } if (angle.x < -.05) { angle.x = -.05; angle.v *= -.35; } dropS.step(dt / 4); }
      lever.rotation.x = REST + RANGE * angle.x; plate.uniforms.drop.value = pitch * dropS.x;
      if (mode === 'feed') { t += dt; const before = fed; fedWas = fed; fed = Math.min(L + .02, feedAt(t) * L / 4.5); if (before === 0 && fed > 0) stage.tick(6); for (const [s] of FEED) if (t >= s && t - dt < s) stage.shake(.0028, 24, 16); simulate(dt); drawSim(); if (t > LIFT_AT) beginLift(); }
      else if (mode === 'lift') drawLift(dt);
      zoom.to = mode === 'lift' ? .96 : 1; zoom.step(dt); if (mode !== 'lift' && !held && !auto && mode === 'idle') sway.v = 0;
    },
    reset() { mode = 'idle'; t = lift = marked = pull = 0; held = false; auto = null; angle.set(0); dropS.set(0); zoom.set(1); sway.set(0); mark.value = 0; resetPaper(); drawSim(); },
    warm() { ribbon.mesh.visible = true; }, dispose() { pen.texture.dispose(); env.dispose(); }
  };
  return model;
}

/* ------------------------------------------------------------------- cookie */
const dishHeight = r => { if (r > 4.42) return 0; const t = clamp((r - 2.55) / 1.75, 0, 1); return .16 + .5 * t * t * (3 - 2 * t); };
const dishNormal = (x, z2, out) => { const r = Math.hypot(x, z2) || 1e-5, s = r > 4.4 ? 0 : (dishHeight(r + .02) - dishHeight(r - .02)) / .04; return out.set(-s * x / r, 1, -s * z2 / r).normalize(); };
async function makeCookie(stage, data) {
  const { scene, renderer } = stage;
  const [plateTexture, atlas, info, raw] = await Promise.all([loadTexture('dish.webp'), loadTexture('cookie-atlas.webp'), fetch(new URL('cookie.json', ASSETS)).then(r => r.json()), fetch(new URL('cookie.bin', ASSETS)).then(r => { if (!r.ok) throw Error('cookie'); return r.arrayBuffer(); })]);
  const eye = v3(0, 9.2, 13), target = v3(0, 1.1, .35), base = plateCamera(eye, target, 36); makePlate(scene, plateTexture, base);
  const env = studioEnvironment(renderer, [[[-6, 11, -3], 3.4, 3.4, 12, '#fff3e0'], [[7, 8, 5], 6, 6, 2.2], [[0, -6, 0], 14, 14, .35, '#2a45c8']], '#9b8a5c'); scene.environment = env.texture; scene.environmentIntensity = .5;
  keyLight(scene, [-6, 11, 1.5], 7, 2.5, 0xfff0da, 4); const fill = new THREE.DirectionalLight(0xfff6e8, 1.0); fill.position.set(5, 7, 10); scene.add(fill); scene.add(new THREE.HemisphereLight(0xfff4d8, 0x4a5bc0, .75));
  // shadow catcher shaped like the dish
  const pts = []; for (let i = 0; i <= 40; i++) { const r = i / 40 * 4.42; pts.push(new THREE.Vector2(r, dishHeight(r) + .012)); }
  const catcher = new THREE.Mesh(new THREE.LatheGeometry(pts, 80), new THREE.ShadowMaterial({ opacity: .5, color: 0x030720, depthWrite: false, side: THREE.DoubleSide })); catcher.receiveShadow = true; catcher.renderOrder = -4; scene.add(catcher);
  const SC = 1.15, skin = new THREE.MeshPhysicalMaterial({ map: atlas, vertexColors: true, roughness: .62, bumpMap: atlas, bumpScale: 1.4, clearcoat: .22, clearcoatRoughness: .5, side: THREE.DoubleSide });
  const root = new THREE.Group(); scene.add(root);
  const halves = [], shards = [];
  for (const p of info.parts) {
    let o = p.o; const g = new THREE.BufferGeometry(), take = (T, c) => { const a = new T(raw.slice(o, o + c * 2)); o += c * 2; return a; };
    const pos = take(Int16Array, p.v * 3), P = new Float32Array(p.v * 3); for (let i = 0; i < P.length; i++) P[i] = pos[i] / 32767 * info.scale * SC;
    const nor = take(Int16Array, p.v * 3), uv = take(Uint16Array, p.v * 2), k = take(Uint16Array, p.v), C = new Float32Array(p.v * 3); for (let i = 0; i < p.v; i++) { const q = k[i] / 255; const inner = q < .8; C[i * 3] = inner ? .84 : q; C[i * 3 + 1] = inner ? .90 : q; C[i * 3 + 2] = inner ? 1.15 : q; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(new THREE.BufferAttribute(take(Uint16Array, p.t * 3), 1));
    const mesh = new THREE.Mesh(g, skin); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; root.add(mesh); const sup = p.sup.map(s => v3(...s).multiplyScalar(SC));
    if (p.id < 2) halves.push({ mesh, sup, sign: p.id ? 1 : -1 }); else { let r = 0; for (const s of sup) r = Math.max(r, s.length()); shards.push({ mesh, sup, r, home: v3(...p.c).multiplyScalar(SC), p: v3(0, 0, 0), q: new THREE.Quaternion(), v: v3(0, 0, 0), w: v3(0, 0, 0), id: p.id }); }
  }
  const rnd = random(23), crumbs = [], crumbGeo = new THREE.IcosahedronGeometry(1, 1); { const a = crumbGeo.attributes.position; for (let i = 0; i < a.count; i++) { const k = 1 + .34 * Math.sin(a.getX(i) * 9.1 + a.getY(i) * 5.3) * Math.cos(a.getZ(i) * 8.2); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k * .8, a.getZ(i) * k); } crumbGeo.computeVertexNormals(); const u = crumbGeo.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, .1 + u.getX(i) * .25, .06 + u.getY(i) * .16); }
  const COUNT = 90, crumbMesh = new THREE.InstancedMesh(crumbGeo, new THREE.MeshStandardMaterial({ map: atlas, roughness: .85 }), COUNT); crumbMesh.castShadow = crumbMesh.receiveShadow = true; crumbMesh.frustumCulled = false; scene.add(crumbMesh);
  for (let i = 0; i < COUNT; i++) { const s = i < 12 ? .055 + rnd() * .05 : i < 40 ? .024 + rnd() * .03 : .008 + rnd() * .013; crumbs.push({ s, sup: [v3(0, 0, 0)], r: s, ball: true, p: v3(0, 0, 0), q: new THREE.Quaternion(), v: v3(0, 0, 0), w: v3(0, 0, 0), e: v3(1, .6 + rnd() * .5, .7 + rnd() * .6).multiplyScalar(s) }); }

  // --- strip
  const LEN = 6.0, WID = .86, N = 61, art = canvasTexture(2048, Math.round(2048 * WID / LEN), (ctx, w, h) => {
    ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, w, h); paperGrain(ctx, w, h, 3); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1d2c9c'; ctx.font = `700 40px ${KR}`; ctx.fillText(data.labels.cookie, w / 2, h * .23);
    ctx.fillStyle = '#12141f'; let s = 104; ctx.font = `800 ${s}px ${KR}`; const m = ctx.measureText(data.cookie).width; s = Math.min(s, s * w * .63 / m); ctx.font = `800 ${s}px ${KR}`; ctx.fillText(data.cookie, w / 2, h * .60);
  });
  const strip = new Ribbon(N, 5, new THREE.MeshStandardMaterial({ map: art.texture, vertexColors: true, side: THREE.DoubleSide, roughness: .9, envMapIntensity: .7 })); scene.add(strip.mesh);
  // PlaneGeometry rows run along v; turn the texture so the text runs along the strip.
  { const u = strip.geometry.attributes.uv; for (let i = 0; i < N; i++) for (let j = 0; j < 5; j++) u.setXY(i * 5 + j, i / (N - 1), j / 4); }

  const TILT = -.42, gap = new Spring(0, 1.55, .52), lean = new Spring(0, 1.7, .33), bow = new Spring(.0, 2.1, .2), zoom = new Spring(1, .62, 1), strain = new Spring(0, 7, .8), liftS = new Spring(0, .8, .8);
  let mode = 'idle', t = 0, held = false, x0 = 0, auto = null, dir = 1, cracked = false, wave = 0, accum = 0; const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e1 = new THREE.Euler(), m4 = new THREE.Matrix4(), tmp = v3(0, 0, 0), tmp2 = v3(0, 0, 0), nn = v3(0, 0, 0), rr = v3(0, 0, 0), imp = v3(0, 0, 0);
  const baseQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(TILT, 0, 0));
  function place(h, dt) { // half shells stay in the hands, then rest on their own lowest points
    const s = h.sign, u = strain.x, g = gap.x, k = mode === 'idle' ? 0 : 1, wob = Math.sin(t * 61 + s) * .006 * u * (mode === 'idle' ? 1 : 0);
    e1.set(-.10 * lean.x * k, -s * (.30 * lean.x), -s * (.035 * u * (1 - k) + .20 * lean.x) + wob, 'YXZ'); q2.setFromEuler(e1); h.mesh.quaternion.copy(baseQ).premultiply(q2);
    h.mesh.position.set(s * (g + .018 * u * (1 - k)) + wob * .4, 0, .15 + .25 * lean.x); let low = Infinity; for (const p of h.sup) { tmp.copy(p).applyQuaternion(h.mesh.quaternion); low = Math.min(low, tmp.y - dishHeight(Math.hypot(tmp.x + h.mesh.position.x, tmp.z + h.mesh.position.z))); }
    h.low = low;
  }
  const homeY = () => (halves[0].mesh.position.y + halves[1].mesh.position.y) / 2;
  function glue() { const hy = homeY(); for (const b of shards) { b.p.copy(b.home).applyQuaternion(baseQ).add(tmp.set(0, hy, .15)); const z0 = b.home.z; b.q.copy(baseQ); if (cracked) { b.p.y += .012 * strain.x; b.p.z += (z0 > 0 ? 1 : -1) * .02 * strain.x; } b.mesh.position.copy(b.p); b.mesh.quaternion.copy(b.q); } }
  function body(b, h, dragK) {
    b.v.y -= 14 * h; b.v.multiplyScalar(dragK); b.w.multiplyScalar(.997); b.p.addScaledVector(b.v, h); const wl = b.w.length(); if (wl > 1e-4) { q1.setFromAxisAngle(tmp.copy(b.w).multiplyScalar(1 / wl), wl * h); b.q.premultiply(q1).normalize(); }
    const iI = 1 / (.32 * b.r * b.r); let touch = 0;
    for (const s of b.sup) {
      rr.copy(s).applyQuaternion(b.q); let px = b.p.x + rr.x, pz = b.p.z + rr.z; const depth = dishHeight(Math.hypot(px, pz)) + .012 - (b.p.y + rr.y - (b.ball ? b.r * .7 : 0)); if (depth <= 0) continue;
      dishNormal(px, pz, nn); if (b.ball) rr.copy(nn).multiplyScalar(-b.r); touch++; b.p.addScaledVector(nn, depth * .32);
      tmp.copy(b.w).cross(rr).add(b.v); const vn = tmp.dot(nn); if (vn >= 0) continue; tmp2.copy(rr).cross(nn); const kn = 1 + iI * tmp2.lengthSq(), rest = vn < -1.1 ? .24 : 0, j = -(1 + rest) * vn / kn;
      tmp.addScaledVector(nn, -vn); const vt = tmp.length(); imp.copy(nn).multiplyScalar(j); if (vt > 1e-5) { tmp.multiplyScalar(1 / vt); tmp2.copy(rr).cross(tmp); imp.addScaledVector(tmp, -Math.min(.55 * j, vt / (1 + iI * tmp2.lengthSq()))); }
      b.v.add(imp); b.w.addScaledVector(tmp2.copy(rr).cross(imp), iI);
    }
    if (touch) { const k = b.ball ? .985 : .994; b.v.multiplyScalar(k); b.w.multiplyScalar(b.ball ? .96 : .985); if (b.v.lengthSq() < .004 && b.w.lengthSq() < .03 && touch > (b.ball ? 0 : 2)) { b.v.multiplyScalar(.7); b.w.multiplyScalar(.7); } }
  }
  function snap() {
    if (mode !== 'idle') return; mode = 'open'; t = 0; held = false; stage.tick([10, 14, 30]); stage.shake(.011, 21, 9); stage.onStart(); gap.set(.03); gap.v = 4.2; gap.to = 2.1; lean.v = 3.4; lean.to = 1; bow.set(.5); bow.v = 4; bow.to = .20; wave = 1; liftS.to = 1;
    const r = random(77), hy = homeY(); for (const b of shards) { const f = b.home.z > 0 ? 1 : -1; b.v.set((b.home.x > .05 ? 1 : -1) * (.5 + r() * 1.5), 1.5 + r() * 2.1, f * (1.0 + r() * 1.2) + .35); b.w.set((r() - .5) * 13, (r() - .5) * 8, (r() - .5) * 12); }
    for (const b of crumbs) { const a = r(); b.p.set(.06 * (r() - .5), (1.9 - 2.0 * a) * 1.0, .9 * r() - .1).applyQuaternion(baseQ).add(tmp.set(0, hy, .2)); const p = .5 + 1.2 * r() * (b.s < .025 ? 1.5 : 1); b.v.set((r() - .5) * 4.2 * p, r() * 2.9 * p, (r() - .25) * 3.0 * p); b.w.set(r() * 20 - 10, r() * 20 - 10, r() * 20 - 10); }
  }
  const A = v3(0, 0, 0), B = v3(0, 0, 0), up = v3(0, 0, 0), look = v3(0, 0, 0), sd = v3(0, 0, 0), ce = v3(0, 0, 0), P0 = v3(0, 0, 0), curve = Array.from({ length: N }, () => v3(0, 0, 0));
  function drawStrip() {
    A.set(-.42, -.02, .12).multiplyScalar(SC).applyMatrix4(halves[0].mesh.matrixWorld); B.set(.42, -.02, .12).multiplyScalar(SC).applyMatrix4(halves[1].mesh.matrixWorld); A.z += .28 * liftS.x; B.z += .28 * liftS.x;
    P0.copy(A).add(B).multiplyScalar(.5); look.copy(eye).sub(P0).normalize(); const chord = Math.max(.15, B.x - A.x), b = bow.x, arc = chord * (1 + b * b * .9), half = arc / 2; up.set(0, 1, 0).addScaledVector(look, -look.y).normalize();
    for (let i = 0; i < N; i++) {
      const s = (i / (N - 1) - .5) * LEN, p = curve[i]; let x, o = 0, tw;
      if (Math.abs(s) <= half) { const u = s / half; x = u * chord / 2; o = b * chord * .34 * (1 - u * u) + wave * .16 * Math.sin(u * 7 - t * 19) * (1 - u * u); tw = 0; p.copy(P0).addScaledVector(look, o + .02).addScaledVector(up, o * .35 + .05); p.x += x; }
      else { const d = Math.abs(s) - half, side2 = Math.sign(s), q = d / .62, f = Math.floor(q), fr = q - f, zig = f % 2 ? 1 - fr : fr; p.copy(side2 < 0 ? A : B); p.x += side2 * zig * .55; p.addScaledVector(look, -.06 - .035 * q); p.addScaledVector(up, .05); } // the unread part is still folded inside the shell
    }
    for (let i = 0; i < N; i++) { const i0 = Math.max(0, i - 1), i1 = Math.min(N - 1, i + 1); sd.copy(curve[i1]).sub(curve[i0]).normalize(); nn.copy(sd).cross(up).normalize(); if (nn.dot(look) < 0) nn.negate(); ce.copy(nn).cross(sd).normalize(); if (ce.dot(up) < 0) ce.negate(); const edge = clamp((chord / 2 + .1 - Math.abs(curve[i].x - P0.x)) / .5, 0, 1); strip.row(i, curve[i], ce, nn, WID, .02, lerp(.62, 1, edge)); }
    strip.commit();
  }
  function layout() { for (const h of halves) place(h); const both = Math.min(halves[0].low, halves[1].low), part = clamp(gap.x / .5, 0, 1); for (const h of halves) { h.mesh.position.y = -lerp(both, h.low, mode === 'idle' ? 0 : part); h.mesh.updateMatrixWorld(); } if (mode === 'idle') glue(); else for (const b of shards) { b.mesh.position.copy(b.p); b.mesh.quaternion.copy(b.q); } crumbMesh.visible = mode !== 'idle' || cracked; for (let i = 0; i < COUNT; i++) { const b = crumbs[i]; m4.compose(b.p, b.q, mode === 'idle' ? tmp.setScalar(0) : b.e); crumbMesh.setMatrixAt(i, m4); } crumbMesh.instanceMatrix.needsUpdate = true; drawStrip(); strip.mesh.visible = mode !== 'idle'; }
  const pickable = () => [halves[0].mesh, halves[1].mesh];
  return {
    eye, target, fov: 36, zoom: () => zoom.x * .93, pan: () => [0, .0], duration: 3.1, get done() { return mode === 'open' && t > 2.35; }, get moving() { return mode !== 'idle' ? t < 7 : held || auto || !strain.still; },
    touchLock: () => false,
    down(p) { if (mode !== 'idle' || !stage.pick(p, pickable())) return false; held = true; x0 = p.px; dir = p.nx >= 0 ? 1 : -1; return true; },
    drag(p) { if (!held) return; const raw = clamp(Math.abs(p.px - x0) / (p.w * .20), 0, 1); strain.to = raw; if (raw > .5 && !cracked) { cracked = true; strain.v += 5; stage.tick(8); stage.shake(.002, 30, 18); } if (raw >= 1) snap(); },
    up(p, moved) { if (!held) return; held = false; if (!moved) this.start(); else { strain.to = 0; cracked = false; } },
    hover(p) { return mode === 'idle' && stage.pick(p, pickable()) ? 'ew-resize' : 'default'; },
    start() { if (mode === 'idle' && !auto) auto = { t: 0 }; },
    step(dt) {
      t += dt; if (auto) { auto.t += dt; const q = auto.t / .62; strain.to = q < .55 ? .5 * smooth(q / .55) : .5 + .5 * smooth((q - .55) / .45); if (q > .55 && !cracked) { cracked = true; strain.v += 5; stage.tick(8); stage.shake(.002, 30, 18); } if (q >= 1) { auto = null; snap(); } }
      for (let i = 0; i < 4; i++) { strain.step(dt / 4); if (mode === 'open') { gap.step(dt / 4); lean.step(dt / 4); bow.step(dt / 4); liftS.step(dt / 4); } }
      if (mode === 'open') { wave *= Math.exp(-dt * 2.6); zoom.to = t > .7 ? .86 : 1; zoom.step(dt); if (t < 5) { accum += dt; const h = 1 / 240; while (accum >= h) { for (const b of shards) body(b, h, .9993); for (const b of crumbs) body(b, h, b.s < .025 ? .995 : .999); accum -= h; } } }
      layout();
    },
    reset() { mode = 'idle'; t = accum = wave = 0; held = cracked = false; auto = null; for (const s of [gap, lean, bow, strain, liftS]) s.set(0); zoom.set(1); layout(); },
    warm() { strip.mesh.visible = crumbMesh.visible = true; }, dispose() { env.dispose(); }
  };
}

/* -------------------------------------------------------------------- tarot */
async function makeTarot(stage, data) {
  const { scene, renderer } = stage; const names = ['tarot-back.webp', 'tarot-back-n.webp', 'tarot-back-orm.webp', ...(data.card ? ['', '-n', '-orm'].map(s => `../tarot/${data.card}${s}.webp`) : ['tarot-front.webp', 'tarot-front-n.webp', 'tarot-front-orm.webp'])];
  const [bm, bn, bo, fm, fn, fo] = await Promise.all(names.map((n, i) => loadTexture(n, i % 3 === 0)));
  const env = studioEnvironment(renderer, [[[-5, 7, 6], 2.2, 5, 15, '#f3f1ff'], [[7, 3, 5], 1.4, 7, 7, '#cdd2ff'], [[0, 9, -2], 10, 2, 5], [[0, -5, 7], 8, 2, 1.6, '#8f9cff']], '#23285c'); scene.environment = env.texture;
  const eye = v3(0, 1.0, 13), target = v3(0, .55, 0), W = 2.04, H = 3.42, R = .13;
  const key = keyLight(scene, [-4, 8, 7], 7, 1.7, 0xf4f1ff, 7); const hemi = new THREE.HemisphereLight(0xcfd5ff, 0x1a1f6a, .9); scene.add(hemi); const glint = new THREE.PointLight(0xffffff, 0, 14, 1.6); scene.add(glint);
  // velvet set with a real-looking spotlight pool
  const set = { spot: { value: .35 }, flare: { value: 0 }, time: { value: 0 }, aspect: { value: 1 } };
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: set, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 p;uniform float spot,flare,time,aspect;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 q=vec2(p.x*aspect,p.y);vec3 c=mix(vec3(.0035,.005,.045),vec3(.008,.011,.115),exp(-dot(q-vec2(0.,.12),q-vec2(0.,.12))*1.1));
      vec2 d=q-vec2(-.62,1.35);float a=atan(d.x,-d.y)-.36,len=length(d);float beam=exp(-a*a*(26.-10.*spot))*exp(-len*.42);float dust=.72+.5*n(q*3.+vec2(time*.07,-time*.05))*n(q*8.-time*.09);
      c+=vec3(.10,.115,.34)*beam*dust*spot;float fl=exp(-pow((q.x-.05)/.85,2.)-pow((q.y+.83)/.16,2.));c+=vec3(.022,.028,.17)*fl*spot;c+=vec3(.30,.34,.85)*flare*exp(-dot(q-vec2(0.,.06),q-vec2(0.,.06))*2.4);
      c+=(h(gl_FragCoord.xy)-.5)*.004;gl_FragColor=vec4(c,1.);}` })); back.frustumCulled = false; back.renderOrder = -10; scene.add(back);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.ShadowMaterial({ opacity: .24, color: 0x01020f, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = -2.25; floor.receiveShadow = true; floor.renderOrder = -5; scene.add(floor);

  // A thin flexible board: faces, and an edge, all bent by the same curvature.
  function outline(yv) { const d = Math.abs(yv) - (H / 2 - R); return d <= 0 ? W / 2 : W / 2 - R + Math.sqrt(Math.max(0, R * R - d * d)); }
  const ys = []; for (let i = 0; i <= 7; i++) ys.push(-H / 2 + R * (1 - Math.cos(i / 7 * Math.PI / 2))); for (let i = 1; i < 22; i++) ys.push(lerp(-H / 2 + R, H / 2 - R, i / 22)); for (let i = 7; i >= 0; i--) ys.push(H / 2 - R * (1 - Math.cos(i / 7 * Math.PI / 2)));
  function faceGeometry(sign) { const cols = 19, P = [], U = [], Nn = [], I = []; ys.forEach((yv, r) => { const w = outline(yv); for (let c = 0; c < cols; c++) { const x = (c / (cols - 1) * 2 - 1) * w; P.push(x, yv, sign * .016); Nn.push(0, 0, sign); U.push(sign > 0 ? x / W + .5 : .5 - x / W, yv / H + .5); if (r && c) { const a = r * cols + c, b = a - 1, d = a - cols, e = d - 1; sign > 0 ? I.push(e, d, b, d, a, b) : I.push(e, b, d, d, b, a); } } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; }
  function edgeGeometry() { const loop = [...ys.map(v => [outline(v), v]), ...[...ys].reverse().map(v => [-outline(v), v])], P = [], Nn = [], I = []; loop.forEach(([x, yv], i) => { const a = loop[(i + loop.length - 1) % loop.length], b = loop[(i + 1) % loop.length], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1; for (const z of [.016, -.016]) { P.push(x, yv, z); Nn.push(dy / q, -dx / q, 0); } const j = i * 2, k = (i + 1) % loop.length * 2; I.push(j, j + 1, k, k, j + 1, k + 1); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setIndex(I); return g; }
  const gBack = faceGeometry(1), gFront = faceGeometry(-1), gEdge = edgeGeometry();
  const bendCode = `#include <begin_vertex>\n{float a=bend.z;vec2 ax=vec2(cos(a),sin(a));float s=dot(position.xy,ax);transformed.z+=bend.x*s*s-bend.x*.5+bend.y*position.x*position.y;}`;
  function flexible(m, u, front) {
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.vertexShader = 'uniform vec3 bend;\n' + sh.vertexShader.replace('#include <begin_vertex>', bendCode).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n{float a=bend.z;vec2 ax=vec2(cos(a),sin(a));float s=dot(position.xy,ax);vec2 g=2.*bend.x*s*ax+bend.y*position.yx;objectNormal=normalize(objectNormal-vec3(g,0.)*sign(objectNormal.z+.0001)*abs(objectNormal.z));}`);
      sh.fragmentShader = 'uniform float shade,ink,glow,time;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `${front ? `float lime=texture2D(roughnessMap,vRoughnessMapUv).r;vec2 q=vMapUv;float star=smoothstep(.60,.68,q.y);float flow=.55+.45*sin(q.y*46.+time*5.+sin(q.x*30.)*1.2);
        outgoingLight+=vec3(.50,1.,.03)*lime*(glow*mix(.22+.40*flow,1.5,star)+ink*3.*star);` : ''}
        vec3 vdir=normalize(vViewPosition);float fz=1.-abs(dot(normal,vdir));float metal=metalnessFactor;vec3 hue=.5+.5*cos(6.2831*(fz*1.9+vMapUv.y*.55+vMapUv.x*.22+vec3(0.,.33,.67)));outgoingLight+=metal*mix(vec3(.55,.5,1.),hue,.55)*pow(fz,1.25)*.42;
        outgoingLight=mix(vec3(.004,.006,.06),outgoingLight,shade);\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'flex' + front; return m;
  }
  const set3 = (map, n, o, metal = .5) => ({ map, normalMap: n, roughnessMap: o, metalnessMap: o, metalness: metal, roughness: 1, envMapIntensity: 1.5, clearcoat: .35, clearcoatRoughness: .28 });
  const cards = []; for (let i = 0; i < 5; i++) {
    const u = { bend: { value: v3(0, 0, 0) }, shade: { value: 1 }, ink: { value: 0 }, glow: { value: 0 }, time: set.time }, g = new THREE.Group();
    const b = new THREE.Mesh(gBack, flexible(new THREE.MeshPhysicalMaterial(set3(bm, bn, bo)), u, false)), f = new THREE.Mesh(gFront, flexible(new THREE.MeshPhysicalMaterial(set3(fm, fn, fo)), u, true));
    const em = new THREE.MeshStandardMaterial({ color: '#cfc9e6', metalness: 1, roughness: .25, envMapIntensity: 1.6 }); em.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.vertexShader = 'uniform vec3 bend;\n' + sh.vertexShader.replace('#include <begin_vertex>', bendCode); sh.fragmentShader = 'uniform float shade;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=shade;\n#include <opaque_fragment>'); }; const e = new THREE.Mesh(gEdge, em);
    for (const m of [b, f, e]) { m.castShadow = m === b; m.receiveShadow = m === b; g.add(m); } scene.add(g); cards.push({ g, u, i, meshes: [b, f, e], lift: new Spring(0, 3.2, .55), tx: new Spring(0, 2.6, .6), ty: new Spring(0, 2.6, .6), deal: 0 });
  }
  const sparkN = 90, sp = new Float32Array(sparkN * 3), sv = [], rs = random(5); const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('seed', new THREE.Float32BufferAttribute(Array.from({ length: sparkN }, () => rs()), 1)); for (let i = 0; i < sparkN; i++) { const a = rs() * 6.283, v = .6 + rs() * 3.3; sv.push([Math.cos(a) * v, Math.sin(a) * v * .9 + .5, .4 + rs() * 1.4, .8 + rs() * 1.5]); }
  const su = { t: { value: -1 }, px: { value: 600 } }, sparks = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: su, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float seed;varying float a;uniform float t,px;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float l=clamp(1.-t/(.9+seed*1.5),0.,1.);a=l*l*(.55+.45*sin(t*(14.+seed*22.)+seed*40.));gl_PointSize=px*(.16+seed*.5)/-m.z*step(0.,t);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float a;void main(){vec2 p=gl_PointCoord*2.-1.;float c=exp(-dot(p,p)*9.)+.5*exp(-abs(p.x)*22.)*exp(-abs(p.y)*3.)+.5*exp(-abs(p.y)*22.)*exp(-abs(p.x)*3.);gl_FragColor=vec4(vec3(.86,1.,.5)*c*a*1.6,c*a);}' })); sparks.frustumCulled = false; sparks.renderOrder = 8; scene.add(sparks);
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTexture(512, 512, (c, w) => { const m = w / 2; const g = c.createRadialGradient(m, m, 0, m, m, m * .5); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.1, 'rgba(225,228,255,.6)'); g.addColorStop(1, 'rgba(150,160,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'lighter'; for (const [r, l, k] of [[0, m, 3.2], [Math.PI / 2, m * .7, 2.4]]) { c.save(); c.translate(m, m); c.rotate(r); const q = c.createLinearGradient(-l, 0, l, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.beginPath(); c.ellipse(0, 0, l, k, 0, 0, 7); c.fill(); c.restore(); } }).texture, blending: THREE.AdditiveBlending, transparent: true, opacity: 0, depthTest: false, depthWrite: false })); flare.renderOrder = 9; scene.add(flare);

  let mode = 'idle', t = 0, time = 0, picked = 2, held = null, hover = -1, burst = -1; const px = new Spring(0, 1.3, .8), py = new Spring(0, 1.3, .8), pull = v3(0, 0, 0), from = { p: v3(0, 0, 0), z: 0 }, zoom = new Spring(1, .8, 1), axis = v3(0, 0, 0), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e1 = new THREE.Euler(), tip = v3(0, 0, 0);
  const home = i => { const k = i - 2; return { x: k * 1.06, y: .42 - k * k * .115, z: -Math.abs(k) * .10 + (k < 0 ? -.015 : 0) - k * .002, r: -k * .145 }; };
  const FLIP0 = 1.12, FLIP1 = 2.02;
  const flipAngle = s => { const u = clamp((s - FLIP0) / (FLIP1 - FLIP0), 0, 1); const e = u < .5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2; return Math.PI * e + .16 * (s > FLIP1 - .14 ? Math.sin((s - FLIP1 + .14) * 9) * Math.exp(-(s - FLIP1 + .14) * 4.2) : 0); };
  function pose(dt) {
    cards.forEach(c => {
      const h = home(c.i), g = c.g, sel = c.i === picked && mode !== 'idle';
      if (!sel) {
        const want = mode === 'idle' && (held === c ? 1 : hover === c.i ? .55 : 0); c.lift.to = want; c.lift.step(dt); const gone = mode === 'idle' ? 0 : seg(t, .10 + Math.abs(c.i - picked) * .05, .95 + Math.abs(c.i - picked) * .06), s = Math.sign(c.i - picked) || 1, idle = Math.sin(time * .9 + c.i * .8) * .012, l = c.lift.x;
        const dealt = settle(time - .05 - c.i * .07, 1.5, 6.5), open = clamp(dealt, 0, 1.2);
        g.position.set(h.x * open + s * gone * 1.9 + (held === c ? pull.x : 0), h.y + idle + l * .34 + (held === c ? pull.y : 0) - gone * .42 - seg(t, .7, 1.75) * (mode === 'idle' ? 0 : 6.2) - (1 - Math.min(1, open)) * .5, h.z + l * .42 - gone * 2.1); g.rotation.set(-.05 * l - gone * .12, l * px.x * .35, h.r * open - s * gone * .16 - l * h.r * .35, 'YXZ');
        c.u.shade.value = lerp(1, .07, gone); c.u.bend.value.set(.012 + .02 * l, 0, Math.PI / 2); c.u.ink.value = c.u.glow.value = 0;
      } else {
        const out = seg(t, .0, .86), dip = -.10 * Math.sin(Math.PI * clamp(t / .2, 0, 1)), hang = seg(t, .55, 1.15), land = seg(t, 1.45, 2.15), sc = lerp(1, 1.0, land);
        g.position.set(lerp(from.p.x, 0, out), lerp(from.p.y, .62, out) + dip + .42 * Math.sin(Math.PI * seg(t, .15, 1.25)) + .34 * Math.sin(Math.PI * clamp((t - FLIP0 + .1) / 1.05, 0, 1)) + Math.sin(time * 1.15) * .035 * land - .10 * land, lerp(from.p.z, 2.6, out) + .75 * Math.sin(Math.PI * clamp((t - FLIP0) / .95, 0, 1)) + .75 * land); g.scale.setScalar(sc);
        const a = flipAngle(t), va = (flipAngle(t + .012) - flipAngle(t - .012)) / .024, aa = (flipAngle(t + .03) - 2 * a + flipAngle(t - .03)) / .0009, tiltA = .42 * Math.sin(Math.PI * clamp((t - FLIP0 + .2) / 1.15, 0, 1));
        axis.set(Math.sin(tiltA), Math.cos(tiltA), 0); q1.setFromAxisAngle(axis, a); const par = seg(t, 2.0, 2.6); e1.set(-.22 * Math.sin(Math.PI * seg(t, .1, 1.1)) - py.x * .30 * par - .02 + Math.sin(time * .9) * .02 * par, px.x * .38 * par + Math.sin(time * .7) * .035 * par, lerp(from.z, 0, out) + .07 * hang * (1 - land), 'YXZ'); q2.setFromEuler(e1); g.quaternion.copy(q2).multiply(q1);
        c.u.bend.value.set(clamp(aa * .0011, -.105, .105) + .012 * (1 - land) + .05 * Math.sin(Math.PI * clamp(t / .7, 0, 1)), clamp(va * .0065, -.06, .06), tiltA); c.u.shade.value = 1; const b = t - 2.08; c.u.glow.value = seg(t, 1.95, 2.5); c.u.ink.value = b < 0 ? 0 : Math.exp(-b * 2.3) * Math.min(1, b * 9);
        const edgeOn = Math.exp(-(((a - Math.PI / 2) / .20) ** 2)) * (t < FLIP1 ? 1 : 0), st = b < 0 ? 0 : Math.exp(-b * 3.4) * Math.min(1, b * 14); g.updateMatrixWorld();
        if (edgeOn > .01) tip.set(.0, H * .40, 0).applyMatrix4(g.matrixWorld); else tip.set(0, H * .318, -.05).applyMatrix4(g.matrixWorld); flare.position.copy(tip); flare.material.opacity = edgeOn * .9 + st * .85; flare.material.color.set(st > edgeOn ? '#e6ff9a' : '#ffffff'); flare.scale.setScalar(edgeOn > .01 ? 4.6 : 2.6 + b * 5.5); flare.material.rotation = -tiltA * .6 + (b > 0 ? b * .25 : 0);
        if (b >= 0 && burst < 0) { burst = 0; for (let i = 0; i < sparkN; i++) { sp[i * 3] = tip.x; sp[i * 3 + 1] = tip.y; sp[i * 3 + 2] = tip.z + .1; } stage.tick([8, 40, 18]); zoom.v -= .22; }
      }
    });
  }
  function step(dt) {
    time += dt; px.step(dt); py.step(dt); if (mode === 'play') t += dt; set.time.value = time; pose(dt);
    const s = mode === 'idle' ? .42 : lerp(.42, 1.25, seg(t, .5, 1.2)) - .45 * seg(t, 2.2, 3.2); set.spot.value = s; set.flare.value = mode === 'idle' ? 0 : .34 * Math.exp(-Math.max(0, t - 2.08) * 2) * (t > 2.08 ? 1 : 0) + .10 * seg(t, 1.9, 2.6); scene.environmentIntensity = mode === 'idle' ? .95 : lerp(.95, .75, seg(t, .4, 1.1)) + .35 * seg(t, 1.8, 2.3);
    glint.position.set(lerp(-5, 5, mode === 'idle' ? .5 + .5 * Math.sin(time * .55) : seg(t, 1.0, 2.5)), 2.8, 6); glint.intensity = 11; hemi.intensity = .9; key.intensity = 1.7;
    if (burst >= 0) { burst += dt; for (let i = 0; i < sparkN; i++) { const v = sv[i], k = Math.exp(-burst * v[3]); sp[i * 3] += v[0] * k * dt; sp[i * 3 + 1] += (v[1] * k - .22 * burst) * dt; sp[i * 3 + 2] += v[2] * k * dt; } sg.attributes.position.needsUpdate = true; } su.t.value = burst; su.px.value = stage.height * 1.1;
    zoom.to = mode === 'idle' ? 1 : lerp(1, Math.min(1, 5.8 / Math.max(5.7, 7.7 / stage.camera.aspect)), seg(t, .2, 1.3)); floor.material.opacity = mode === 'idle' ? .24 : lerp(.24, .05, seg(t, .5, 1.5)); zoom.step(dt); set.aspect.value = stage.camera.aspect;
  }
  const backs = () => cards.map(c => c.meshes[0]), cardAt = p => { const h = stage.pick(p, backs()); return h ? cards.find(c => c.meshes[0] === h.object) : null; };
  let ox = 0, oy = 0;
  return {
    eye, target, fov: 36, bloom: true, contentWidth: 7.7, contentHeight: 5.7, zoom: () => zoom.x, duration: 3.5, get done() { return mode === 'play' && t > 2.75; }, get moving() { return true; },
    touchLock: p => cardAt(p) !== null,
    down(p) { if (mode !== 'idle') return false; held = cardAt(p); if (!held) return false; ox = p.nx; oy = p.ny; pull.set(0, 0, 0); return true; },
    drag(p) { if (!held) return; pull.set((p.nx - ox) * 2.6, Math.max(-.3, (p.ny - oy) * 2.2), 0); if (pull.length() > 1.9) this.release(); },
    release() { const c = held; held = null; if (c) this.start({ index: c.i }); },
    up() { if (held) this.release(); },
    hover(p) { px.to = p.nx; py.to = p.ny; const c = mode === 'idle' ? cardAt(p) : null; hover = c ? c.i : -1; return c ? 'pointer' : 'default'; }, leave() { hover = -1; px.to = py.to = 0; },
    start(o = {}) { if (mode !== 'idle') return; picked = o.index ?? 2; const c = cards[picked]; from.p.copy(c.g.position); from.z = c.g.rotation.z; mode = 'play'; t = 0; stage.tick(10); stage.onStart(picked); },
    step, reset() { mode = 'idle'; t = 0; burst = -1; held = null; hover = -1; time = 0; zoom.set(1); pull.set(0, 0, 0); flare.material.opacity = 0; for (const c of cards) { c.g.scale.setScalar(1); c.lift.set(0); } step(0); }, dispose() { env.dispose(); }
  };
}

/* ------------------------------------------------------------------- bloom */
function makeBloom(renderer) {
  const opt = { type: THREE.HalfFloatType, depthBuffer: false }, main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), chain = [0, 1, 2, 3].map(() => [new THREE.WebGLRenderTarget(4, 4, opt), new THREE.WebGLRenderTarget(4, 4, opt)]);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mat = (uniforms, fs) => new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: fs, depthTest: false, depthWrite: false });
  const blur = mat({ t: { value: null }, d: { value: new THREE.Vector2() }, k: { value: 0 } }, 'varying vec2 u;uniform sampler2D t;uniform vec2 d;uniform float k;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-5;i<=5;i++){float w=exp(-float(i*i)/9.);vec3 x=min(texture2D(t,u+d*float(i)).rgb,vec3(2.6));if(k>0.){float l=max(x.r,max(x.g,x.b));x*=smoothstep(.78,1.5,l);}c+=x*w;s+=w;}gl_FragColor=vec4(c/s,1.);}');
  const out = mat({ t: { value: null }, a: { value: null }, b: { value: null }, c: { value: null }, e: { value: null } }, 'varying vec2 u;uniform sampler2D t,a,b,c,e;void main(){vec3 x=texture2D(t,u).rgb+(texture2D(a,u).rgb*.30+texture2D(b,u).rgb*.30+texture2D(c,u).rgb*.28+texture2D(e,u).rgb*.24);vec2 p=u*2.-1.;x*=1.-.20*dot(p,p)*.5;x=mix(x,1.-exp(-x*1.15),smoothstep(.55,1.2,max(x.r,max(x.g,x.b))));gl_FragColor=vec4(x,1.);\n#include <colorspace_fragment>\n}');
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blur), draw = (m, target) => { quad.material = m; renderer.setRenderTarget(target); renderer.render(quad, cam); };
  return { size(w, h) { main.setSize(w, h); chain.forEach((p, i) => p.forEach(r => r.setSize(Math.max(2, w >> i + 1), Math.max(2, h >> i + 1)))); },
    render(scene, camera) { renderer.setRenderTarget(main); renderer.clear(); renderer.render(scene, camera); let src = main.texture; chain.forEach(([a, b], i) => { blur.uniforms.k.value = i ? 0 : 1; blur.uniforms.t.value = src; blur.uniforms.d.value.set(1 / a.width, 0); draw(blur, a); blur.uniforms.k.value = 0; blur.uniforms.t.value = a.texture; blur.uniforms.d.value.set(0, 1 / a.height); draw(blur, b); src = b.texture; }); const o = out.uniforms; o.t.value = main.texture;[o.a.value, o.b.value, o.c.value, o.e.value] = chain.map(p => p[1].texture); draw(out, null); },
    dispose() { main.dispose(); chain.flat().forEach(r => r.dispose()); blur.dispose(); out.dispose(); quad.geometry.dispose(); } };
}

/* ------------------------------------------------------------------- stage */
export const LIVE_KINDS = ['draw', 'cookie', 'tarot'];
export function createLiveScene(mount, kind, data, { onBegin, onComplete, onFail } = {}) {
  const factory = { draw: makeMachine, cookie: makeCookie, tarot: makeTarot }[kind]; if (!factory) return null;
  let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: kind !== 'tarot', powerPreference: 'high-performance', preserveDrawingBuffer: true }); } catch { return null; }
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const canvas = renderer.domElement; canvas.tabIndex = 0; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', data.labels.canvas); canvas.style.cssText = 'opacity:0;transition:opacity .45s;width:100%;height:100%;display:block'; mount.append(canvas);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, .5, 80), ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let model = null, bloom = null, disposed = false, raf = 0, last = 0, running = false, finished = false, notify = true, queued = null, ratio = Math.min(window.devicePixelRatio || 1, 2), slow = 0, before = 0, adapt = true, shakes = [], clock = 0, wake = 0; const full = ratio;
  const stage = { scene, renderer, camera, height: 1,
    tick(p) { if (notify && !reduced) { try { navigator.vibrate?.(p); } catch { /* unsupported */ } } }, shake(a, f, d) { if (!reduced) shakes.push({ a, f, d, t: 0 }); }, onStart(index) { running = true; if (notify) onBegin?.(index); },
    pick(p, objects) { ndc.set(p.nx, p.ny); ray.setFromCamera(ndc, camera); return ray.intersectObjects(objects, false)[0] || null; } };
  function frameCamera() {
    if (!model) return; const a = camera.aspect, limit = Math.tan(degToRad(model.fov / 2)); let tv;
    if (model.contentWidth) { const dist = model.eye.distanceTo(model.target); tv = Math.max(model.contentHeight / 2 / dist, model.contentWidth / 2 / dist / a) * model.zoom(); } else tv = Math.min(limit, limit / a) * Math.min(1, model.zoom());
    camera.fov = Math.atan(tv) * 360 / Math.PI; camera.position.copy(model.eye); camera.lookAt(model.target); camera.updateProjectionMatrix();
    let sx = 0, sy = 0; for (const s of shakes) { const k = s.a * Math.exp(-s.t * s.d); sx += k * .45 * Math.sin(s.t * s.f * 6.3 + 1); sy += k * Math.sin(s.t * s.f * 6.3); } camera.projectionMatrix.elements[8] += sx; camera.projectionMatrix.elements[9] += sy; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); camera.updateMatrixWorld();
  }
  function render() { frameCamera(); if (bloom) bloom.render(scene, camera); else renderer.render(scene, camera); }
  function advance(dt) { clock += dt; for (const s of shakes) s.t += dt; shakes = shakes.filter(s => s.t * s.d < 7); model.step(dt); if (running && !finished && model.done) { finished = true; running = false; if (notify) queueMicrotask(() => { if (!disposed) onComplete?.(); }); } }
  function loop(now) {
    raf = 0; if (disposed || !model) return; const gap = last ? (now - last) / 1000 : 1 / 60; last = now; let dt = Math.min(gap, 1 / 20) * (reduced && running ? 5 : 1);
    while (dt > 1e-5) { const h = Math.min(dt, 1 / 60); advance(h); dt -= h; } render();
    if (gap < .2 && adapt) { // lower resolution only while it measurably helps (a throttled tab is not a slow GPU)
      slow = slow ? slow * .95 + gap * .05 : gap;
      if (clock - wake > 1.2 && slow > .024) { if (before && slow > before * .88) { ratio = full; adapt = false; } else if (ratio > .9) { before = slow; ratio = Math.max(.9, ratio * .8); } else adapt = false; wake = clock; slow = 0; resize(); }
    }
    if (model.moving || shakes.length || performance.now() < keep) request(); else last = 0;
  }
  let keep = 0; function request() { if (!raf && !disposed && model) raf = requestAnimationFrame(loop); } function poke(ms = 1200) { keep = performance.now() + ms; request(); }
  function resize() { if (disposed) return; const w = Math.max(1, mount.clientWidth), h = Math.max(1, mount.clientHeight); camera.aspect = w / h; stage.height = h * ratio; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); bloom?.size(Math.round(w * ratio), Math.round(h * ratio)); if (model) { render(); poke(); } }
  const point = e => { const r = canvas.getBoundingClientRect(); return { px: e.clientX - r.left, py: e.clientY - r.top, w: r.width, h: r.height, nx: (e.clientX - r.left) / r.width * 2 - 1, ny: 1 - (e.clientY - r.top) / r.height * 2 }; };
  let press = null;
  canvas.addEventListener('touchstart', e => { if (model && !running && !finished && model.touchLock(point(e.touches[0]))) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('pointerdown', e => { if (!model || running || finished || !notify) return; const p = point(e); frameCamera(); if (model.down(p)) { press = { x: e.clientX, y: e.clientY, moved: false }; try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ } canvas.style.cursor = 'grabbing'; poke(); } });
  canvas.addEventListener('pointermove', e => { if (!model) return; const p = point(e); if (press) { if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 7) press.moved = true; model.drag(p); if (running) press = null; } else canvas.style.cursor = model.hover(p) || 'default'; poke(); });
  const release = cancel => e => { if (!press) return; const moved = press.moved || cancel; press = null; model.up(point(e), moved); poke(); };
  canvas.addEventListener('pointerup', release(false)); canvas.addEventListener('pointercancel', release(true)); canvas.addEventListener('pointerleave', () => { if (!press) model?.leave?.(); });
  canvas.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !running && !finished) { e.preventDefault(); run({}, true); } });
  const observer = new ResizeObserver(resize); observer.observe(mount);
  function run(options = {}, tell = true) { if (disposed || running) return false; if (!model) { queued = [options, tell]; return true; } notify = tell; finished = false; model.start(options); poke(6000); return true; }
  function reset() { running = finished = false; notify = true; press = null; shakes = []; if (model) { model.reset(); poke(); } }
  function dispose() { disposed = true; cancelAnimationFrame(raf); observer.disconnect(); model?.dispose(); bloom?.dispose(); const seen = new Set(); scene.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m && !seen.has(m)) { seen.add(m); for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); for (const u of Object.values(m.uniforms || {})) if (u.value?.isTexture) u.value.dispose(); m.dispose(); } }); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); }
  const ready = factory(stage, data).then(async m => { if (disposed) { m.dispose(); return; } model = m; if (m.bloom) bloom = makeBloom(renderer); m.reset(); m.warm?.(); resize(); render(); m.reset(); render(); canvas.style.opacity = 1; poke(); if (queued) { const q = queued; queued = null; run(...q); } }).catch(error => { console.error('live scene', error); if (!disposed) { dispose(); onFail?.(); } });
  return { canvas, run, reset, dispose, ready, select() {}, /** deterministic stepping for tests */ debugStep(dt) { cancelAnimationFrame(raf); raf = 0; keep = 0; advance(dt); render(); }, debugStop() { cancelAnimationFrame(raf); raf = 1; }, stats: () => ({ ratio, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }), get finished() { return finished; }, get running() { return running; }, get duration() { return model?.duration || 3.5; } };
}
