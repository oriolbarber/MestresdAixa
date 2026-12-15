/* ==========================================================================
   g02 · MOTOR: renderitzador, càmera, llums, cel, lluna, postprocessat, materials
   ========================================================================== */
const ren = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: TEST });
ren.domElement.id = 'gl'; ren.domElement.tabIndex = 0; document.body.prepend(ren.domElement);
ren.outputColorSpace = THREE.SRGBColorSpace; ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.25;
ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
const sc = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(64, innerWidth / innerHeight, .3, 950);
const FOGC = new THREE.Color(0x212b44), FOG_NIGHT = FOGC.clone(), FOG_DAWN = new THREE.Color(0x6e6472);
sc.fog = new THREE.FogExp2(FOGC, .0105); sc.background = FOGC;

/* ===== LLUMS ===== */
const MOON_DIR = new THREE.Vector3(-.24, .42, -.87).normalize();
const SUN_DIR = new THREE.Vector3(.78, .1, .62).normalize();
const hemi = new THREE.HemisphereLight(0x8a9ce0, 0x382c24, 1.55); sc.add(hemi);
const moonL = new THREE.DirectionalLight(0xb9caff, 2.1); moonL.castShadow = true; sc.add(moonL, moonL.target);
Object.assign(moonL.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, near: 1, far: 300 }); moonL.shadow.bias = -.0004; moonL.shadow.normalBias = .05;
const torchL = new THREE.PointLight(0xffa25a, 0, 24, 1.5); sc.add(torchL);
const LPOOL = []; for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xff9a50, 0, 30, 1.5); sc.add(l); LPOOL.push(l); }
const EMIT = []; // focus de llum del món: {x,y,z,c,i,r,f(parpelleig),on}
const emit = (x, y, z, c, i, r, f = 1) => { const e = { x, y, z, c: new THREE.Color(c), i, r, f, on: 1, ph: Math.random() * 9 }; EMIT.push(e); return e; };
function updLights(px, pz, t) {
  const L = EMIT.filter(e => e.on).map(e => [e, (e.x - px) ** 2 + (e.z - pz) ** 2]).sort((a, b) => a[1] - b[1]);
  for (let i = 0; i < LPOOL.length; i++) {
    const l = LPOOL[i], e = L[i] && L[i][1] < 150 * 150 ? L[i][0] : null;
    if (!e) { l.intensity = 0; continue; }
    l.position.set(e.x, e.y, e.z); l.color.copy(e.c); l.distance = e.r;
    l.intensity = e.i * (1 + (Math.sin(t * 11 + e.ph) * .1 + Math.sin(t * 23 + e.ph * 2) * .06) * e.f);
  }
}

/* ===== TEXTURES PROCEDURALS ===== */
function canvasTex(w, h, fn, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
const GLOW = canvasTex(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const MOONTEX = canvasTex(256, 256, (g) => {
  g.fillStyle = '#e8edf7'; g.fillRect(0, 0, 256, 256); const r = mulberry(7);
  for (let i = 0; i < 90; i++) { const x = r() * 256, y = r() * 256, s = 3 + r() ** 3 * 38, gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, `rgba(120,130,150,${.18 + r() * .25})`); gr.addColorStop(.8, 'rgba(150,160,180,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
  for (let i = 0; i < 4; i++) { const x = r() * 256, y = 60 + r() * 140, s = 40 + r() * 50; g.fillStyle = 'rgba(110,120,140,.18)'; g.beginPath(); g.ellipse(x, y, s, s * .6, r() * 3, 0, 7); g.fill(); }
});

/* ===== CEL: degradat, estels que titil·len, Via Làctia, aurora maleïda, alba ===== */
const skyU = { uTime: { value: 0 }, uDawn: { value: 0 }, uCurse: { value: 1 }, uMoon: { value: MOON_DIR }, uSun: { value: SUN_DIR }, uHor: { value: FOGC } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(820, 48, 24), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float uTime,uDawn,uCurse; uniform vec3 uMoon,uSun,uHor; varying vec3 vD;
  float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  float fb(vec2 p){ return n2(p)*.5+n2(p*2.1)*.25+n2(p*4.3)*.125; }
  void main(){
    vec3 d=normalize(vD); float y=d.y;
    vec3 top=vec3(.0025,.0045,.016), bot=uHor*.45;
    vec3 col = y>0. ? mix(uHor, top, pow(clamp(y,0.,1.),.5)) : mix(uHor,bot,clamp(-y*3.,0.,1.));
    float md=max(dot(d,uMoon),0.);
    col += vec3(.12,.16,.3)*pow(md,12.)*.6 + vec3(.25,.3,.5)*pow(md,90.)*.8;
    float star=0.;
    if(y>-.02){
      vec3 p=d*170.; vec3 c=floor(p); float r=h3(c);
      if(r>.955){ vec3 sp=c+.5+(vec3(h3(c+1.3),h3(c+2.7),h3(c+4.1))-.5)*.7; float dd=length(p-sp);
        float tw=.55+.45*sin(uTime*(1.2+r*4.)+r*60.); star=smoothstep(.2,0.,dd)*tw*((r-.955)/.045*2.2+.3); }
      vec3 mw=normalize(vec3(.35,.6,.72)); float band=exp(-pow(dot(d,mw)*5.,2.));
      float mwn=fb(vec2(atan(d.z,d.x)*7.,y*14.));
      col+=vec3(.05,.045,.08)*band*mwn*1.3*smoothstep(-.05,.3,y);
      star*=1.+band*1.5;
    }
    col+=vec3(.85,.9,1.)*star*smoothstep(-.02,.2,y)*(1.-uDawn);
    // aurora porpra sobre el castell (nord = -z)
    float az=atan(d.x,-d.z);
    float curt=fb(vec2(az*5.+uTime*.04,uTime*.05))*1.2;
    float aur=smoothstep(.04,.16,y)*smoothstep(.62,.22,y)*smoothstep(1.25,.25,abs(az))*(.5+.5*sin(az*11.+uTime*.25+curt*6.));
    aur*=smoothstep(.2,.7,fb(vec2(az*3.,y*4.-uTime*.08)));
    col+=mix(vec3(.25,.05,.45),vec3(.05,.35,.3),smoothstep(.1,.5,y))*aur*.35*uCurse*(1.-uDawn);
    // alba
    vec3 dawnC = y>0. ? mix(vec3(.62,.36,.26), vec3(.16,.28,.55), pow(clamp(y,0.,1.),.45)) : vec3(.3,.26,.28);
    float sd=max(dot(d,uSun),0.);
    dawnC+=vec3(1.,.55,.25)*pow(sd,8.)*.45+vec3(1.,.85,.6)*pow(sd,900.)*9.;
    col=mix(col,dawnC,uDawn);
    gl_FragColor=vec4(col,1.);
  }`
}));
sky.renderOrder = -10; sky.frustumCulled = false; sc.add(sky);
const moonM = new THREE.Mesh(new THREE.SphereGeometry(22, 32, 16), new THREE.MeshBasicMaterial({ map: MOONTEX, fog: false, color: new THREE.Color(2.4, 2.5, 2.8) }));
const moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: new THREE.Color(.35, .45, .9), blending: THREE.AdditiveBlending, fog: false, depthWrite: false, transparent: true }));
moonHalo.scale.setScalar(260); moonM.renderOrder = moonHalo.renderOrder = -9; sc.add(moonM, moonHalo);

/* ===== POSTPROCESSAT: bloom + gradació (vinyeta, ferida, aberració) ===== */
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uVig: { value: 1 }, uHurt: { value: 0 }, uCA: { value: 0 }, uTime: { value: 0 }, uSat: { value: 1.08 }, uBri: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uVig,uHurt,uCA,uTime,uSat,uBri; varying vec2 vUv;
  void main(){ vec2 c=vUv-.5; float d=length(c*vec2(1.2,1.));
    vec3 col; if(uCA>.001){ vec2 o=c*uCA*.03; col=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b); } else col=texture2D(tDiffuse,vUv).rgb;
    col*=uBri; float l=dot(col,vec3(.2126,.7152,.0722)); col=mix(vec3(l),col,uSat);
    col+=vec3(.002,.003,.008)*(1.-smoothstep(0.,.05,l));
    col*=mix(1.,smoothstep(.95,.28,d),uVig*.85);
    col=mix(col,col*vec3(1.5,.35,.3)+vec3(.03,0.,0.),uHurt*smoothstep(.15,.75,d));
    float n=fract(sin(dot(vUv*vec2(12.9898,78.233)+fract(uTime),vec2(1.)))*43758.5453); col+=(n-.5)*.006;
    gl_FragColor=vec4(max(col,0.),1.); }`
};
let composer = null, bloomP = null, gradeP = null;
function setupRender() {
  const q = OPT.q, pr = [.7, 1, Math.min(devicePixelRatio, 1.6)][q] * (OPT.res || 1);
  ren.setPixelRatio(pr); ren.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight; cam.fov = OPT.fov; cam.updateProjectionMatrix();
  if (composer) { composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); composer = null; }
  if (q > 0) {
    const rt = new THREE.WebGLRenderTarget(innerWidth * pr, innerHeight * pr, { type: THREE.HalfFloatType, samples: q === 2 ? 4 : 0 });
    composer = new EffectComposer(ren, rt); composer.addPass(new RenderPass(VIEW.s, VIEW.c));
    bloomP = new UnrealBloomPass(new THREE.Vector2(innerWidth * pr, innerHeight * pr), .72, .5, .8); composer.addPass(bloomP); bloomP.enabled = !!OPT.bloom;
    gradeP = new ShaderPass(GradeShader); composer.addPass(gradeP); composer.addPass(new OutputPass());
  }
  const sh = q > 0 && !!OPT.shd;
  if (ren.shadowMap.enabled !== sh || (moonL.shadow.mapSize.x !== (q === 2 ? 2048 : 1024))) {
    ren.shadowMap.enabled = sh; moonL.castShadow = sh; moonL.shadow.mapSize.set(q === 2 ? 2048 : 1024, q === 2 ? 2048 : 1024);
    if (moonL.shadow.map) { moonL.shadow.map.dispose(); moonL.shadow.map = null; }
    sc.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); });
  }
  setFog();
}
// densitat de boira: qualitat · distància de dibuix · alba · atmosfera de la zona
const ATM = { k: 1 };
function setFog() { sc.fog.density = [.0125, .0105, .0092][OPT.q] * (1 - DAWN.v * .55) / (OPT.dist || 1) * ATM.k; FAR_VIS = Math.sqrt(-Math.log(.015)) / sc.fog.density; }
const VIEW = { s: sc, c: cam };
function setView(s, c) { VIEW.s = s; VIEW.c = c; if (composer) { composer.passes[0].scene = s; composer.passes[0].camera = c; } }
let FAR_VIS = 200;
const DAWN = { v: 0 };
function renderFrame() {
  if (composer) { gradeP.uniforms.uTime.value = time; gradeP.uniforms.uBri.value = OPT.bri; composer.render(); }
  else { ren.toneMappingExposure = 1.25 * OPT.bri; ren.render(VIEW.s, VIEW.c); }
}

/* ===== MATERIALS COMPARTITS ===== */
const MAT = {
  m: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .86, metalness: 0 }),
  k: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .42, metalness: .5 }),
  g: new THREE.MeshBasicMaterial({ vertexColors: true }),
  h: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .5, depthWrite: false }),
  L: new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  flash: new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.6, 3.2) }),
};
for (const k in MAT) MAT[k].shared = true; MAT.m.envMapIntensity = .5; MAT.k.envMapIntensity = .7;
// Entorn per a reflexos metàl·lics (cel nocturn amb lluna)
function makeEnv(dawn) {
  const es = new THREE.Scene(); const g = new THREE.SphereGeometry(10, 24, 12);
  const cols = []; const p = g.attributes.position; const top = new THREE.Color(dawn ? 0x7aa0e0 : 0x0c1630), hor = new THREE.Color(dawn ? 0xffb38a : 0x2a3858), bot = new THREE.Color(dawn ? 0x4a4040 : 0x0a0a10);
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, c = y > 0 ? hor.clone().lerp(top, Math.sqrt(y)) : hor.clone().lerp(bot, Math.min(1, -y * 3)); cols.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  es.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const m = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 8), new THREE.MeshBasicMaterial({ color: dawn ? new THREE.Color(5, 4, 3) : new THREE.Color(1.1, 1.25, 1.6) }));
  m.position.copy(dawn ? SUN_DIR : MOON_DIR).multiplyScalar(8); es.add(m);
  const pm = new THREE.PMREMGenerator(ren); const rt = pm.fromScene(es, .02); pm.dispose();
  if (sc.environment) sc.environment.dispose(); sc.environment = rt.texture;
}

/* ===== CONSTRUCTOR DE GEOMETRIA (fusiona peces pintades amb colors de vèrtex) ===== */
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
const G = {
  box: (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl: (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), sph: (r, w = 10, h = 7) => new THREE.SphereGeometry(r, w, h),
  cone: (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), ico: (r, d = 0) => new THREE.IcosahedronGeometry(r, d), dod: r => new THREE.DodecahedronGeometry(r), oct: r => new THREE.OctahedronGeometry(r),
  tor: (r, t, rs = 5, ts = 12, arc = 6.2832) => new THREE.TorusGeometry(r, t, rs, ts, arc), tet: r => new THREE.TetrahedronGeometry(r),
  hsph: (r, w = 10, h = 5) => new THREE.SphereGeometry(r, w, h, 0, 6.2832, 0, Math.PI / 2),
  prism: (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; },
};
function prep(geo, hex, mul = 1, jit = 0, rnd = R) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(); geo.dispose();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  const n = g.attributes.position.count, c = new Float32Array(n * 3); _c.set(hex);
  for (let i = 0; i < n; i += 3) { const k = mul * (jit ? 1 + (rnd() - .5) * jit : 1); for (let j = 0; j < 3 && i + j < n; j++) { const o = (i + j) * 3; c[o] = _c.r * k; c[o + 1] = _c.g * k; c[o + 2] = _c.b * k; } }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
function xf(g, p, r, s) { _m4.compose(_v.set(p ? p[0] : 0, p ? p[1] : 0, p ? p[2] : 0), _q.setFromEuler(_e.set(r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0, 'YXZ')), typeof s === 'number' ? _s.setScalar(s) : _s.set(s ? s[0] : 1, s ? s[1] : 1, s ? s[2] : 1)); g.applyMatrix4(_m4); return g; }
class GB {
  constructor() { this.b = {}; }
  add(key, geo, hex, p, r, s, mul, jit) { const g = xf(prep(geo, hex, mul, jit), p, r, s); (this.b[key] || (this.b[key] = [])).push(g); return this; }
  merged(key) { const a = this.b[key]; if (!a || !a.length) return null; const m = mergeGeometries(a, false); a.forEach(g => g.dispose()); this.b[key] = []; m.computeBoundingSphere(); return m; }
  // afegeix a l'escena les malles fusionades (L mat, k metall, g brillant)
  toScene(parent = sc, shadow = true) {
    const out = [];
    for (const k of Object.keys(this.b)) { const geo = this.merged(k); if (!geo) continue; const m = new THREE.Mesh(geo, k === 'm' ? MAT.L : MAT[k]); m.castShadow = shadow && k !== 'g' && k !== 'h'; m.receiveShadow = k !== 'g' && k !== 'h'; parent.add(m); out.push(m); }
    return out;
  }
}

/* ===== PARTÍCULES (GPU, additives, amb boira) ===== */
const PN = 2400, PART = { pos: new Float32Array(PN * 3), col: new Float32Array(PN * 3), size: new Float32Array(PN), alpha: new Float32Array(PN), v: new Float32Array(PN * 3), life: new Float32Array(PN), max: new Float32Array(PN), grav: new Float32Array(PN), drag: new Float32Array(PN), s0: new Float32Array(PN), i: 0 };
const partG = new THREE.BufferGeometry();
partG.setAttribute('position', new THREE.BufferAttribute(PART.pos, 3)); partG.setAttribute('pcol', new THREE.BufferAttribute(PART.col, 3));
partG.setAttribute('psize', new THREE.BufferAttribute(PART.size, 1)); partG.setAttribute('palpha', new THREE.BufferAttribute(PART.alpha, 1));
const partU = { uFog: { value: .01 }, uScale: { value: 300 } };
const partM = new THREE.ShaderMaterial({
  uniforms: partU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute vec3 pcol; attribute float psize,palpha; uniform float uFog,uScale; varying vec3 vC; varying float vA;
  void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); float d=-mv.z; vC=pcol; vA=palpha*exp(-pow(d*uFog,2.)); gl_PointSize=psize*uScale/max(d,.5); gl_Position=projectionMatrix*mv; if(palpha<=0.) gl_Position.w=-1.; }`,
  fragmentShader: `varying vec3 vC; varying float vA; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.0,d); a*=a; gl_FragColor=vec4(vC,a*vA); }`
});
const partP = new THREE.Points(partG, partM); partP.frustumCulled = false; partP.renderOrder = 5; sc.add(partP);
function spark(x, y, z, vx, vy, vz, col, size, life, grav = 0, drag = 0) {
  const i = PART.i++ % PN, o = i * 3; PART.pos[o] = x; PART.pos[o + 1] = y; PART.pos[o + 2] = z; PART.v[o] = vx; PART.v[o + 1] = vy; PART.v[o + 2] = vz;
  _c.set(col); PART.col[o] = _c.r * 2.2; PART.col[o + 1] = _c.g * 2.2; PART.col[o + 2] = _c.b * 2.2;
  PART.size[i] = PART.s0[i] = size; PART.life[i] = PART.max[i] = life; PART.grav[i] = grav; PART.drag[i] = drag; PART.alpha[i] = 1;
}
function burst(x, y, z, col, n, sp = 5, size = .35, life = .6, grav = 6) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, b = Math.random() * 2 - 1, s = sp * (.3 + Math.random() * .7), cb = Math.sqrt(1 - b * b); spark(x, y, z, Math.cos(a) * cb * s, Math.abs(b) * s * .8 + sp * .25, Math.sin(a) * cb * s, col, size * (.6 + Math.random() * .8), life * (.6 + Math.random() * .8), grav, 1.5); } }
function updParts(dt) {
  for (let i = 0; i < PN; i++) {
    if (PART.life[i] <= 0) { if (PART.alpha[i] > 0) PART.alpha[i] = 0; continue; }
    const o = i * 3, l = PART.life[i] -= dt, k = 1 - PART.drag[i] * dt;
    PART.v[o + 1] -= PART.grav[i] * dt; PART.v[o] *= k; PART.v[o + 1] *= k; PART.v[o + 2] *= k;
    PART.pos[o] += PART.v[o] * dt; PART.pos[o + 1] += PART.v[o + 1] * dt; PART.pos[o + 2] += PART.v[o + 2] * dt;
    const f = Math.max(0, l / PART.max[i]); PART.alpha[i] = Math.min(1, f * 2.5); PART.size[i] = PART.s0[i] * (.4 + .6 * f);
  }
  partG.attributes.position.needsUpdate = partG.attributes.pcol.needsUpdate = partG.attributes.psize.needsUpdate = partG.attributes.palpha.needsUpdate = true;
  partU.uFog.value = sc.fog.density; partU.uScale.value = innerHeight * ren.getPixelRatio() / (2 * Math.tan(cam.fov * Math.PI / 360)) * .5;
}
