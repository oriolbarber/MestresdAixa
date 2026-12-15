/* ==========================================================================
   g03 · MÓN: terreny amb biomes, camins, aigua, vegetació, herba amb vent i llocs
   ========================================================================== */
const W = 320, CELL = 2.5, GN = 256, GV = GN + 1, WL = -1.0;
const LOC = { camp: { x: 0, z: 0 }, village: { x: 95, z: 45 }, ruins: { x: -115, z: -60 }, den: { x: 122, z: -128 }, swamp: { x: -128, z: 128 }, lake: { x: 138, z: 138 }, castle: { x: 0, z: -245 } };
const ZONES = [
  { k: 'camp', r: 30, n: ['El Campament', 'El Campamento'], s: ['On crema l\'última foguera', 'Donde arde la última hoguera'] },
  { k: 'village', r: 48, n: ['Aldea de Bromavall', 'Aldea de Brumaval'], s: ['Gent humil que resisteix la nit', 'Gente humilde que resiste la noche'] },
  { k: 'ruins', r: 36, n: ['Ruïnes d\'Ithar', 'Ruinas de Ithar'], s: ['Un temple oblidat', 'Un templo olvidado'] },
  { k: 'den', r: 46, n: ['Cau d\'Ullal Gris', 'Guarida de Colmillo Gris'], s: ['Aquí no hi entra ningú', 'Aquí no entra nadie'] },
  { k: 'swamp', r: 92, n: ['Pantà de Morgana', 'Pantano de Morgana'], s: ['L\'aigua xiuxiueja', 'El agua susurra'] },
  { k: 'lake', r: 66, n: ['Llac de la Lluna', 'Lago de la Luna'], s: ['La lluna s\'hi mira cada nit', 'La luna se mira en él cada noche'] },
  { k: 'castle', r: 70, n: ['Castell de Vhal-Morn', 'Castillo de Vhal-Morn'], s: ['La corona brilla massa', 'La corona brilla demasiado'] },
];
ZONES.forEach(z => Object.assign(z, LOC[z.k]));
const ZONE_FOREST = { k: 'forest', n: ['Bosc Fosc', 'Bosque Oscuro'], s: ['Els llops t\'oloren', 'Los lobos te huelen'] }, ZONE_MOUNT = { k: 'mount', n: ['Muntanyes Grises', 'Montañas Grises'], s: ['El límit del regne', 'El límite del reino'] };
const PATHS = [
  [[0, 4], [22, 13], [52, 26], [88, 44]],
  [[0, -4], [6, -50], [-8, -100], [6, -150], [0, -190], [0, -214]],
  [[-4, -2], [-45, -20], [-85, -45], [-106, -56]],
  [[-3, 4], [-35, 45], [-78, 88], [-100, 104], [-118, 120], [-130, 132]],
  [[100, 52], [108, 70], [112, 84]],
  [[104, 36], [126, -20], [128, -75], [122, -108]],
];
const SEGS = []; for (const p of PATHS) for (let i = 0; i < p.length - 1; i++) SEGS.push([p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]]);
function pathDist(x, z) { let b = 1e9; for (const s of SEGS) { const dx = s[2] - s[0], dz = s[3] - s[1], l = dx * dx + dz * dz, t = clamp(((x - s[0]) * dx + (z - s[1]) * dz) / l, 0, 1), d = hyp(x - s[0] - dx * t, z - s[1] - dz * t); if (d < b) b = d; } return b; }

/* ----- Soroll simplex 2D ----- */
const SIMPLEX = (() => {
  const p = new Uint8Array(512), perm = [...Array(256).keys()], rn = mulberry(42);
  for (let i = 255; i > 0; i--) { const j = Math.floor(rn() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  const Gr = [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]], F2 = .5 * (Math.sqrt(3) - 1), G2 = (3 - Math.sqrt(3)) / 6;
  return (x, y) => {
    const s = (x + y) * F2, i = Math.floor(x + s), j = Math.floor(y + s), t = (i + j) * G2, x0 = x - (i - t), y0 = y - (j - t), i1 = x0 > y0 ? 1 : 0, j1 = 1 - i1;
    const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2, x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2, ii = i & 255, jj = j & 255; let n = 0;
    let t0 = .5 - x0 * x0 - y0 * y0; if (t0 > 0) { const g = Gr[p[ii + p[jj]] & 7]; t0 *= t0; n += t0 * t0 * (g[0] * x0 + g[1] * y0); }
    let t1 = .5 - x1 * x1 - y1 * y1; if (t1 > 0) { const g = Gr[p[ii + i1 + p[jj + j1]] & 7]; t1 *= t1; n += t1 * t1 * (g[0] * x1 + g[1] * y1); }
    let t2 = .5 - x2 * x2 - y2 * y2; if (t2 > 0) { const g = Gr[p[ii + 1 + p[jj + 1]] & 7]; t2 *= t2; n += t2 * t2 * (g[0] * x2 + g[1] * y2); }
    return 70 * n;
  };
})();
const fbm = (x, z, o = 4) => { let a = 0, f = 1, amp = 1, s = 0; for (let i = 0; i < o; i++) { a += SIMPLEX(x * f, z * f) * amp; s += amp; f *= 2.03; amp *= .5; } return a / s; };

/* ----- Alçada procedural amb zones ----- */
const baseH = (x, z) => fbm(x * .0055, z * .0055, 5) * 15;
const VH = baseH(LOC.village.x, LOC.village.z) * .4 + .5, RH = baseH(LOC.ruins.x, LOC.ruins.z) * .5 + 1;
const edgeE = (x, z) => Math.max(Math.abs(x), Math.abs(z)) * .65 + hyp(x, z) * .35;
function rawH(x, z) {
  const pd = pathDist(x, z), pf = smooth(8, 2.5, pd);
  let h = baseH(x, z) + fbm(x * .022 + 31, z * .022 - 17, 3) * 3.2 * (1 - pf * .85);
  let d = hyp(x - LOC.camp.x, z - LOC.camp.z); h = lerp(h, h * .15 + .3, smooth(32, 12, d));
  d = hyp(x - LOC.village.x, z - LOC.village.z); h = lerp(h, VH + fbm(x * .05, z * .05, 2) * .3, smooth(54, 36, d));
  d = hyp(x - LOC.ruins.x, z - LOC.ruins.z); h = lerp(h, RH, smooth(34, 18, d));
  d = hyp(x - LOC.swamp.x, z - LOC.swamp.z); h = lerp(h, -1.25 + fbm(x * .06, z * .06, 3) * 1.7, smooth(98, 62, d)); if (d < 98) h = Math.max(h, lerp(h, -.45, pf)); h = lerp(h, -.5, smooth(18, 10, hyp(x + 134, z - 136)));
  d = hyp(x - LOC.lake.x, z - LOC.lake.z); h = lerp(h, -7, smooth(64, 26, d));
  d = hyp(x - LOC.den.x, z - LOC.den.z); h += smooth(60, 24, d) * (5 + fbm(x * .04, z * .04, 3) * 7); h = lerp(h, baseH(LOC.den.x, LOC.den.z) + 5, smooth(20, 12, d));
  h += smooth(238, 305, edgeE(x, z)) * (42 + fbm(x * .013, z * .013, 4) * 34);
  d = hyp(x - ASH.x, z - ASH.z); h = lerp(h, 2 + fbm(x * .05, z * .05, 3) * 2.5, smooth(64, 38, d));
  d = hyp(x - LOC.castle.x, z - LOC.castle.z); h = lerp(h, 16, smooth(92, 46, d));
  return h;
}
const HG = new Float32Array(GV * GV), BIO = new Uint8Array(GV * GV);
// Biomes: 0 bosc · 1 prat · 2 camí · 3 pantà · 4 sorra · 5 roca · 6 neu · 7 castell · 8 ruïnes · 9 cau · 10 fons del llac
function H(x, z) {
  const gx = clamp((x + W) / CELL, 0, GN - .0001), gz = clamp((z + W) / CELL, 0, GN - .0001), i = gx | 0, j = gz | 0, fx = gx - i, fz = gz - j, o = j * GV + i;
  const h00 = HG[o], h10 = HG[o + 1], h01 = HG[o + GV], h11 = HG[o + GV + 1];
  return fx + fz <= 1 ? h00 + (h10 - h00) * fx + (h01 - h00) * fz : h11 + (h01 - h11) * (1 - fx) + (h10 - h11) * (1 - fz);
}
const inWater = (x, z) => hyp(x - LOC.lake.x, z - LOC.lake.z) < 70 || hyp(x - LOC.swamp.x, z - LOC.swamp.z) < 100;
const GY = (x, z) => { const h = H(x, z); return h < WL && inWater(x, z) ? WL : h; }, wet = (x, z) => H(x, z) < WL + .1 && inWater(x, z);
const bioAt = (x, z) => BIO[clamp(Math.round((z + W) / CELL), 0, GN) * GV + clamp(Math.round((x + W) / CELL), 0, GN)];
function zoneAt(x, z) { for (const Z of ZONES) if (hyp(x - Z.x, z - Z.z) < Z.r) return Z; return edgeE(x, z) > 240 ? ZONE_MOUNT : ZONE_FOREST; }

/* ----- Obstacles (graella espacial) ----- */
const TG = new Map(), OBS_ALL = [];
function obst(x, z, r, tag) { const k = (Math.floor(x / 16) + 40) * 100 + Math.floor(z / 16) + 40, o = [x, z, r, 0, tag]; (TG.get(k) || TG.set(k, []).get(k)).push(o); OBS_ALL.push(o); return o; }
function push(o, r) {
  const cx = Math.floor(o.x / 16), cz = Math.floor(o.z / 16);
  for (let a = cx - 1; a <= cx + 1; a++) for (let b = cz - 1; b <= cz + 1; b++) { const c = TG.get((a + 40) * 100 + b + 40); if (c) for (const t of c) { if (t[3]) continue; const dx = o.x - t[0], dz = o.z - t[1], d = hyp(dx, dz), m = t[2] + r; if (d < m && d > 1e-4) { o.x += dx / d * (m - d); o.z += dz / d * (m - d); } } }
  const lim = W - 22; o.x = clamp(o.x, -lim, lim); o.z = clamp(o.z, -lim, lim);
}
const blocked = (x, z, r) => { const cx = Math.floor(x / 16), cz = Math.floor(z / 16); for (let a = cx - 1; a <= cx + 1; a++) for (let b = cz - 1; b <= cz + 1; b++) { const c = TG.get((a + 40) * 100 + b + 40); if (c) for (const t of c) if (!t[3] && hyp(x - t[0], z - t[1]) < t[2] + r) return true; } return false; };

/* ----- Generació de l'alçada i biomes ----- */
function genHeight() {
  for (let j = 0; j < GV; j++) for (let i = 0; i < GV; i++) {
    const x = -W + i * CELL, z = -W + j * CELL, h = rawH(x, z), o = j * GV + i; HG[o] = h;
    const pd = pathDist(x, z), dc = hyp(x - LOC.castle.x, z - LOC.castle.z), dl = hyp(x - LOC.lake.x, z - LOC.lake.z), ds = hyp(x - LOC.swamp.x, z - LOC.swamp.z);
    let b = 0;
    if (h > 33) b = 6; else if (edgeE(x, z) > 262) b = 5;
    else if (dc < 46) b = 7; else if (dl < 66 && h < WL - .6) b = 10; else if (dl < 66 && h < WL + 1.2) b = 4;
    else if (hyp(x - ASH.x, z - ASH.z) < 56) b = 11; else if (ds < 80) b = 3; else if (pd < 3.2) b = 2; else if (hyp(x - LOC.ruins.x, z - LOC.ruins.z) < 24) b = 8; else if (hyp(x - LOC.den.x, z - LOC.den.z) < 44) b = 9;
    else if (hyp(x, z) < 34 || hyp(x - LOC.village.x, z - LOC.village.z) < 52) b = 1;
    BIO[o] = b;
  }
}
const BCOL = [[0x2a3d24, 0x33472a, 0x3b3424], [0x3a5530, 0x46643a, 0x40552f], [0x5a4834, 0x6a563c, 0x4f3f2d], [0x26301f, 0x323e26, 0x2b2a1e], [0x6b6248, 0x7a7052, 0x5d5640], [0x4b4c55, 0x575962, 0x41424a], [0xc9d2e2, 0xdde4f0, 0xb7c1d4], [0x4a4a50, 0x55555c, 0x3e3e44], [0x48523e, 0x5a5a52, 0x3d4a36], [0x4a4236, 0x564b3c, 0x3e372c], [0x1f2a2c, 0x263234, 0x1a2224]];
const VISCH = []; // objectes que s'amaguen per distància {o, x, z, r}
function buildTerrain() {
  const vc = new Float32Array(GV * GV * 3), tmp = new THREE.Color(), cc = new THREE.Color();
  for (let o = 0; o < GV * GV; o++) {
    const i = o % GV, j = o / GV | 0, x = -W + i * CELL, z = -W + j * CELL, b = BIO[o], n = fbm(x * .08, z * .08, 2), c = BCOL[b];
    tmp.set(c[0]).lerp(cc.set(n > 0 ? c[1] : c[2]), Math.min(1, Math.abs(n) * 1.6));
    // pendent: roca
    if (b !== 6 && b !== 10 && i > 0 && j > 0 && i < GN && j < GN) { const s = Math.max(Math.abs(HG[o + 1] - HG[o - 1]), Math.abs(HG[o + GV] - HG[o - GV])) / (2 * CELL); if (s > .55) tmp.lerp(cc.set(0x4e4f58), smooth(.55, .9, s)); }
    if (b === 0 && fbm(x * .02 + 9, z * .02, 2) > .25) tmp.lerp(cc.set(0x3a3020), .5); // clapes de fullaraca
    vc[o * 3] = tmp.r; vc[o * 3 + 1] = tmp.g; vc[o * 3 + 2] = tmp.b;
  }
  const CH = 32, NC = GN / CH, rnd = mulberry(5);
  for (let cj = 0; cj < NC; cj++) for (let ci = 0; ci < NC; ci++) {
    const pos = new Float32Array(CH * CH * 18), col = new Float32Array(CH * CH * 18); let k = 0;
    const V = (i, j) => { const o = j * GV + i; pos[k] = -W + i * CELL; pos[k + 1] = HG[o]; pos[k + 2] = -W + j * CELL; k += 3; return o; };
    for (let j = cj * CH; j < (cj + 1) * CH; j++) for (let i = ci * CH; i < (ci + 1) * CH; i++) {
      for (const tri of [[[i, j], [i, j + 1], [i + 1, j]], [[i, j + 1], [i + 1, j + 1], [i + 1, j]]]) {
        const k0 = k; let r = 0, g = 0, b = 0; for (const [a, c] of tri) { const o = V(a, c); r += vc[o * 3]; g += vc[o * 3 + 1]; b += vc[o * 3 + 2]; }
        const jt = 1 + (rnd() - .5) * .12; for (let q = 0; q < 3; q++) { col[k0 + q * 3] = r / 3 * jt; col[k0 + q * 3 + 1] = g / 3 * jt; col[k0 + q * 3 + 2] = b / 3 * jt; }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, MAT.L); m.receiveShadow = true; sc.add(m);
    VISCH.push({ o: m, x: g.boundingSphere.center.x, z: g.boundingSphere.center.z, r: g.boundingSphere.radius, t: 1 });
  }
}

/* ----- Aigua (reflex de lluna i cel, fresnel, onades) ----- */
const WATER = [];
function waterMat(deep, murk) {
  const m = new THREE.ShaderMaterial({
    fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uDeep: { value: new THREE.Color(deep) }, uMoon: { value: MOON_DIR }, uSun: { value: SUN_DIR }, uMurk: { value: murk }, uDawn: { value: 0 } }]),
    vertexShader: `#include <fog_pars_vertex>
varying vec3 vW;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 mvPosition=viewMatrix*w; gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `#include <fog_pars_fragment>
uniform float uTime,uMurk,uDawn; uniform vec3 uDeep,uMoon,uSun; varying vec3 vW;
float wv(vec2 p,float t){ return sin(p.x*.9+t*1.3)*.5+sin(p.y*1.3-t*1.1)*.5+sin((p.x+p.y)*2.1+t*2.)*.25+sin((p.x-p.y)*3.7-t*2.6)*.14+sin(p.x*6.1+p.y*4.3+t*3.3)*.06; }
void main(){
  vec2 p=vW.xz; float e=.12, t=uTime, h0=wv(p,t), hx=wv(p+vec2(e,0.),t), hz=wv(p+vec2(0.,e),t);
  vec3 n=normalize(vec3(-(hx-h0)/e*.07,1.,-(hz-h0)/e*.07)), v=normalize(cameraPosition-vW);
  float fr=.03+.97*pow(1.-max(dot(n,v),0.),5.);
  vec3 r=reflect(-v,n);
  vec3 sk=mix(vec3(.03,.045,.09),vec3(.004,.007,.02),clamp(r.y,0.,1.));
  sk=mix(sk,mix(vec3(.95,.6,.45),vec3(.35,.5,.85),clamp(r.y,0.,1.)),uDawn);
  float md=max(dot(r,uMoon),0.), mg=pow(md,350.)*16.+pow(md,40.)*.4, sg=pow(max(dot(r,uSun),0.),300.)*22.*uDawn;
  vec3 col=mix(uDeep,sk,fr*(1.-uMurk*.55))+vec3(.75,.82,1.)*mg*(1.-uDawn)*(1.-uMurk*.75)+vec3(1.,.8,.5)*sg;
  col+=uDeep*.6*(.5+.5*sin(p.x*.3+t*.5)*sin(p.y*.27))*uMurk;
  gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`
  });
  WATER.push(m); return m;
}
function buildWater() {
  const lake = new THREE.Mesh(new THREE.CircleGeometry(70, 64), waterMat(0x081830, 0)); lake.rotation.x = -Math.PI / 2; lake.position.set(LOC.lake.x, WL, LOC.lake.z); sc.add(lake);
  const sw = new THREE.Mesh(new THREE.CircleGeometry(100, 64), waterMat(0x14281a, .5)); sw.rotation.x = -Math.PI / 2; sw.position.set(LOC.swamp.x, WL + .05, LOC.swamp.z); sc.add(sw);
}

/* ----- Materials amb vent (arbres i herba) ----- */
const WIND = { uTime: { value: 0 }, uPl: { value: new THREE.Vector3() } };
function swayMat(amt) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = WIND.uTime; sh.uniforms.uSway = { value: amt };
    sh.vertexShader = 'uniform float uTime; uniform float uSway;\n' + sh.vertexShader.replace('#include <project_vertex>', `vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
float sw=max(position.y-1.4,0.)*uSway; mvPosition.x+=sin(uTime*1.3+mvPosition.x*.05+mvPosition.z*.04)*sw; mvPosition.z+=cos(uTime*1.07+mvPosition.x*.04)*sw*.6;
mvPosition=modelViewMatrix*mvPosition; gl_Position=projectionMatrix*mvPosition;`);
    sh.fragmentShader = 'float bay2(vec2 a){ a=floor(a); return fract(dot(a,vec2(.5,a.y*.75))); }\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
{ float cd=length(vViewPosition); if(cd<7.5){ float th=smoothstep(2.,7.5,cd); float b=bay2(.5*gl_FragCoord.xy)*.25+bay2(gl_FragCoord.xy); if(b>th) discard; } }`);
  };
  return m;
}
const grassMat = new THREE.MeshLambertMaterial({ vertexColors: true });
grassMat.onBeforeCompile = sh => {
  sh.uniforms.uTime = WIND.uTime; sh.uniforms.uPl = WIND.uPl;
  sh.vertexShader = 'uniform float uTime; uniform vec3 uPl;\n' + sh.vertexShader.replace('#include <project_vertex>', `vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
float hh=position.y*position.y; float w=sin(uTime*1.8+mvPosition.x*.35+mvPosition.z*.22)*.5+sin(uTime*3.1+mvPosition.x*.9)*.15;
vec2 aw=mvPosition.xz-uPl.xz; float dd=length(aw); float pu=smoothstep(1.8,0.,dd);
mvPosition.xz+=(vec2(w*.28,w*.12)+aw/max(dd,.01)*pu*.7)*hh; mvPosition.y-=pu*hh*.35;
mvPosition=modelViewMatrix*mvPosition; gl_Position=projectionMatrix*mvPosition;`);
};

/* ----- Models de vegetació (geometria fusionada) ----- */
function vegGeo(kind, rnd) {
  const b = new GB(), a = (...x) => b.add('m', ...x);
  if (kind === 'pine') {
    a(G.cyl(.2, .32, 2.6, 6), 0x3b2a1e, [0, 1.3, 0]);
    [[2.3, 2.9, 2.5, 0x1b382a], [1.85, 2.6, 3.8, 0x214332], [1.35, 2.3, 4.9, 0x274b37], [.8, 1.8, 5.9, 0x2d543c]].forEach(([r, h, y, c]) => a(G.cone(r, h, 7), c, [0, y, 0], [0, rnd() * 3, 0], 1, 1, .18));
  } else if (kind === 'oak') {
    a(G.cyl(.28, .45, 3.2, 7), 0x3d2b1f, [0, 1.6, 0]); a(G.cyl(.1, .18, 1.8, 5), 0x3d2b1f, [.6, 2.9, 0], [0, 0, -.8]); a(G.cyl(.1, .18, 1.6, 5), 0x3d2b1f, [-.5, 3, .2], [0, 0, .7]);
    [[1.9, 0, 4.3, 0], [1.5, 1.2, 3.8, .4], [1.4, -1.1, 3.9, -.5], [1.3, .2, 5.3, -.3], [1.1, .5, 4.4, 1.1]].forEach(([r, x, y, z], i) => a(G.ico(r, 1), [0x27451f, 0x2f5326, 0x2a4a22][i % 3], [x, y, z], 0, [1, .85, 1], 1, .2));
  } else if (kind === 'dead') {
    a(G.cyl(.16, .36, 4.6, 6), 0x3e3832, [0, 2.3, 0], [0, 0, .05]);
    for (let i = 0; i < 4; i++) { const ang = i * 1.7 + rnd(), y = 2.4 + i * .6, l = 1.6 - i * .2; a(G.cyl(.04, .1, l, 5), 0x3e3832, [Math.cos(ang) * l * .4, y + l * .3, Math.sin(ang) * l * .4], [Math.sin(ang) * .9, 0, -Math.cos(ang) * .9]); }
  } else if (kind === 'willow') {
    a(G.cyl(.3, .6, 3.4, 7), 0x33291f, [0, 1.6, 0], [.1, 0, .12]);
    a(G.ico(2.6, 1), 0x2f3a24, [0, 4, 0], 0, [1, .5, 1], 1, .2); a(G.ico(1.8, 1), 0x37432a, [.6, 4.6, .3], 0, [1, .5, 1], 1, .2);
    for (let i = 0; i < 12; i++) { const ang = i / 12 * 6.283, r = 2 + rnd() * .5; a(G.cone(.14, 1.8 + rnd(), 4), 0x4b5a33, [Math.cos(ang) * r, 3.1, Math.sin(ang) * r], [Math.PI, 0, 0]); }
  } else if (kind === 'rock') {
    const g = G.dod(1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const s = .75 + rnd() * .5; p.setXYZ(i, p.getX(i) * s, p.getY(i) * s * .8, p.getZ(i) * s); }
    a(g, 0x5c5f68, [0, .4, 0], 0, 1, 1, .25);
  } else if (kind === 'bush') {
    a(G.ico(.9, 0), 0x2b4a26, [0, .5, 0], 0, [1, .7, 1], 1, .25); a(G.ico(.6, 0), 0x335a2c, [.5, .6, .2], 0, [1, .7, 1], 1, .25);
  } else if (kind === 'fern') {
    for (let i = 0; i < 6; i++) { const ang = i / 6 * 6.283; a(G.cone(.18, 1.2, 3), 0x2f5a2a, [Math.cos(ang) * .35, .35, Math.sin(ang) * .35], [Math.sin(ang) * 1.1, 0, -Math.cos(ang) * 1.1]); }
  } else if (kind === 'reed') {
    for (let i = 0; i < 7; i++) a(G.cyl(.02, .04, 1.6 + rnd(), 3), 0x56653a, [(rnd() - .5) * .8, .8, (rnd() - .5) * .8], [(rnd() - .5) * .3, 0, (rnd() - .5) * .3]);
    a(G.cyl(.06, .06, .35, 5), 0x4a2e1c, [.1, 1.7, 0]);
  } else if (kind === 'stem') { a(G.cyl(.05, .08, .4, 5), 0xd8d0b8, [0, .2, 0]); }
  else if (kind === 'cap') { b.add('g', G.hsph(.22, 7, 3), 0xffffff, [0, .38, 0], 0, [1, .6, 1]); }
  else if (kind === 'lily') { a(G.cyl(.6, .6, .04, 9), 0x2e5a2a, [0, 0, 0]); }
  const k = b.b.m ? 'm' : 'g'; return b.merged(k);
}
// Instàncies agrupades per trossos de 80 m per poder-les amagar per distància
function instChunks(geo, mat, list, shadow, recv = true) {
  const by = new Map();
  for (const it of list) { const k = (Math.floor((it.x + W) / 80)) * 10 + Math.floor((it.z + W) / 80); (by.get(k) || by.set(k, []).get(k)).push(it); }
  const meshes = [];
  for (const [, arr] of by) {
    const m = new THREE.InstancedMesh(geo, mat, arr.length), d = new THREE.Object3D(); let cx = 0, cz = 0;
    arr.forEach((it, i) => { d.position.set(it.x, it.y, it.z); d.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0); d.scale.set(it.sx || it.s, it.sy || it.s, it.sz || it.s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); if (it.c) m.setColorAt(i, it.c); cx += it.x; cz += it.z; });
    m.castShadow = shadow; m.receiveShadow = recv; m.computeBoundingSphere(); sc.add(m); meshes.push(m);
    VISCH.push({ o: m, x: m.boundingSphere.center.x, z: m.boundingSphere.center.z, r: m.boundingSphere.radius });
  }
  return meshes;
}
const CLEAR = [[0, 0, 24], [LOC.village.x, LOC.village.z, 44], [LOC.ruins.x, LOC.ruins.z, 26], [LOC.castle.x, LOC.castle.z, 50], [LOC.den.x, LOC.den.z, 26], [-140, 140, 9], [LOC.lake.x, LOC.lake.z, 64]];
const isClear = (x, z) => !CLEAR.some(c => hyp(x - c[0], z - c[1]) < c[2]);
let TREE_N = 0;
function buildVegetation() {
  const rnd = mulberry(99), L = { pine: [], oak: [], dead: [], willow: [], rock: [], bush: [], fern: [], reed: [], stem: [], cap: [], lily: [] }, col = (h, s, l) => new THREE.Color().setHSL(h, s, l);
  const S = 5.2;
  for (let gz = -W + 10; gz < W - 10; gz += S) for (let gx = -W + 10; gx < W - 10; gx += S) {
    const x = gx + (rnd() - .5) * S * .9, z = gz + (rnd() - .5) * S * .9, b = bioAt(x, z), h = H(x, z), pd = pathDist(x, z), r = rnd();
    if (pd < 5 || !isClear(x, z)) continue;
    const forestN = fbm(x * .012 + 5, z * .012, 3);
    let kind = null;
    if (b === 0) { if (r < .62 + forestN * .5) kind = rnd() < .66 ? 'pine' : rnd() < .8 ? 'oak' : 'dead'; }
    else if (b === 1) { if (r < .07) kind = rnd() < .5 ? 'oak' : 'pine'; }
    else if (b === 3) { if (h > WL + .25 && r < .32) kind = rnd() < .55 ? 'willow' : 'dead'; }
    else if (b === 5) { if (r < .22 && h < 40) kind = 'pine'; }
    else if (b === 7) { if (r < .05 && hyp(x - LOC.castle.x, z - LOC.castle.z) > 46) kind = 'dead'; }
    else if (b === 11) { if (r < .05) kind = 'dead'; }
    else if (b === 9 || b === 8) { if (r < .14) kind = rnd() < .5 ? 'dead' : 'pine'; }
    if (kind) {
      const s = kind === 'pine' ? .8 + rnd() * .8 : .75 + rnd() * .6;
      L[kind].push({ x, y: h - .15, z, s, ry: rnd() * 6.3, c: col(kind === 'dead' ? .08 : .3 + rnd() * .08, .2, .4 + rnd() * .25).multiplyScalar(1.8) });
      obst(x, z, (kind === 'willow' ? .6 : .45) * s + .25, 't'); continue;
    }
    // sotabosc
    const r2 = rnd();
    if ((b === 0 || b === 5 || b === 9 || b === 8 || b === 7 || b === 11) && r2 < .09) { const s = .5 + rnd() ** 2 * 2.2; L.rock.push({ x, y: h - .2, z, s, ry: rnd() * 6, c: col(.6, .05, .45 + rnd() * .3).multiplyScalar(1.6) }); if (s > 1.1) obst(x, z, s * .85, 'r'); }
    else if ((b === 0 || b === 1) && r2 < .3) L[rnd() < .5 ? 'bush' : 'fern'].push({ x, y: h, z, s: .6 + rnd() * .7, ry: rnd() * 6, c: col(.28 + rnd() * .08, .3, .45 + rnd() * .2).multiplyScalar(1.6) });
    else if (b === 3 && h < WL + .4 && h > WL - 1.2 && r2 < .45) L.reed.push({ x, y: h, z, s: .8 + rnd() * .5, ry: rnd() * 6 });
    else if (b === 3 && h < WL - .3 && r2 < .55) L.lily.push({ x, y: WL + .07, z, s: .5 + rnd() * .8, ry: rnd() * 6 });
    if ((b === 0 || b === 3) && rnd() < (b === 3 ? .12 : .035)) { const n = 1 + ri(4); for (let i = 0; i < n; i++) { const mx = x + (rnd() - .5) * 2, mz = z + (rnd() - .5) * 2, my = H(mx, mz); if (wet(mx, mz)) continue; const s = .6 + rnd() * .9, hue = pick([.5, .55, .75, .8]); L.stem.push({ x: mx, y: my, z: mz, s }); L.cap.push({ x: mx, y: my, z: mz, s, c: new THREE.Color().setHSL(hue, .9, .55).multiplyScalar(2.6) }); } }
  }
  // roques grans del cau
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, rd = 20 + rnd() * 6; if (Math.abs(angd(a, 1.6)) < .45) continue; const x = LOC.den.x + Math.cos(a) * rd, z = LOC.den.z + Math.sin(a) * rd, s = 3 + rnd() * 3.5; L.rock.push({ x, y: H(x, z) - .6, z, s, ry: rnd() * 6, c: col(.6, .05, .5).multiplyScalar(1.5) }); obst(x, z, s * .8); }
  const sway = { pine: .02, oak: .03, dead: .008, willow: .035 };
  for (const k of ['pine', 'oak', 'dead', 'willow']) { instChunks(vegGeo(k, rnd), swayMat(sway[k]), L[k], true); TREE_N += L[k].length; }
  instChunks(vegGeo('rock', rnd), MAT.L, L.rock, true);
  for (const k of ['bush', 'fern', 'reed', 'lily']) instChunks(vegGeo(k, rnd), k === 'lily' ? MAT.L : swayMat(.05), L[k], false);
  instChunks(vegGeo('stem', rnd), MAT.L, L.stem, false); instChunks(vegGeo('cap', rnd), new THREE.MeshBasicMaterial({ vertexColors: true }), L.cap, false, false);
  MUSH = L.cap;
}
let MUSH = [];

/* ----- Herba que segueix el jugador (rajoles de 12 m), amb vent i trepitjada ----- */
const GRASS = { T: 12, R: 4, per: 230, mesh: null, keys: [] };
function buildGrass() {
  const g = new THREE.BufferGeometry(), w = .065;
  g.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, -w * .6, .5, 0, w * .6, .5, 0, 0, 1, 0], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute([.45, .45, .45, .45, .45, .45, .85, .85, .85, .85, .85, .85, 1.3, 1.3, 1.3], 3));
  g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 0, 2, 1, 1, 2, 3, 2, 4, 3]);
  const N = (2 * GRASS.R + 1) ** 2; GRASS.mesh = new THREE.InstancedMesh(g, grassMat, N * GRASS.per); GRASS.mesh.frustumCulled = false; GRASS.mesh.receiveShadow = true;
  GRASS.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * GRASS.per * 3), 3);
  GRASS.keys = new Array(N).fill(null); sc.add(GRASS.mesh);
}
const GDENS = [.75, 1, 0, .35, 0, .08, 0, .05, .55, .25, 0], GTINT = [0x5d7a3e, 0x6f8f45, 0, 0x6a7240, 0, 0x5d6e48, 0, 0x55603e, 0x6a7a48, 0x6a6a40, 0];
function updGrass(px, pz) {
  if (!GRASS.mesh) return; const T = GRASS.T, Rr = GRASS.R, N = 2 * Rr + 1, tx = Math.floor(px / T), tz = Math.floor(pz / T), d = new THREE.Object3D(), c = new THREE.Color(); let ch = false;
  const per = OPT.q === 2 ? GRASS.per : OPT.q === 1 ? GRASS.per * .6 | 0 : 0;
  GRASS.mesh.visible = per > 0;
  for (let dz = -Rr; dz <= Rr; dz++) for (let dx = -Rr; dx <= Rr; dx++) {
    const ix = tx + dx, iz = tz + dz, slot = ((ix % N) + N) % N + (((iz % N) + N) % N) * N, key = ix + ',' + iz + ',' + per;
    if (GRASS.keys[slot] === key) continue; GRASS.keys[slot] = key; ch = true;
    const rn = mulberry((ix * 73856093) ^ (iz * 19349663));
    for (let i = 0; i < GRASS.per; i++) {
      const x = ix * T + rn() * T, z = iz * T + rn() * T, b = bioAt(x, z), y = H(x, z), r = rn(), o = slot * GRASS.per + i;
      let dens = GDENS[b] * (.55 + fbm(x * .05, z * .05, 2) * .9); if (wet(x, z) || pathDist(x, z) < 2.2) dens = 0;
      if (i >= per || r > dens) { d.scale.setScalar(0); d.position.set(x, -50, z); }
      else { d.position.set(x, y - .03, z); d.rotation.set(0, rn() * 6.3, 0); const h = (.22 + rn() * .36) * (b === 1 ? 1.15 : 1); d.scale.set(1 + rn(), h, 1); c.set(GTINT[b]).multiplyScalar(1.3 + rn() * .5); GRASS.mesh.setColorAt(o, c); }
      d.updateMatrix(); GRASS.mesh.setMatrixAt(o, d.matrix);
    }
  }
  if (ch) { GRASS.mesh.instanceMatrix.needsUpdate = true; GRASS.mesh.instanceColor.needsUpdate = true; }
}

/* ----- Cuques de llum i boira del pantà ----- */
const FF_N = 140, ffPos = new Float32Array(FF_N * 3), ffCol = new Float32Array(FF_N * 3), ffSz = new Float32Array(FF_N), ffA = new Float32Array(FF_N), ffPh = [];
const ffG = new THREE.BufferGeometry(); ffG.setAttribute('position', new THREE.BufferAttribute(ffPos, 3)); ffG.setAttribute('pcol', new THREE.BufferAttribute(ffCol, 3)); ffG.setAttribute('psize', new THREE.BufferAttribute(ffSz, 1)); ffG.setAttribute('palpha', new THREE.BufferAttribute(ffA, 1));
for (let i = 0; i < FF_N; i++) { ffPh.push(Math.random() * 99); ffPos[i * 3 + 1] = -99; }
const ffP = new THREE.Points(ffG, partM); ffP.frustumCulled = false; sc.add(ffP);
function updFireflies(px, pz, t) {
  for (let i = 0; i < FF_N; i++) {
    let x = ffPos[i * 3], z = ffPos[i * 3 + 2];
    if (Math.abs(x - px) > 45 || Math.abs(z - pz) > 45 || ffPos[i * 3 + 1] < -50) { x = px + rr(-44, 44); z = pz + rr(-44, 44); const b = bioAt(x, z); const sw = b === 3; _c.set(sw ? 0x9dff6a : i % 5 ? 0xd8ff70 : 0x8fd8ff); ffCol[i * 3] = _c.r * 2.4; ffCol[i * 3 + 1] = _c.g * 2.4; ffCol[i * 3 + 2] = _c.b * 2.4; ffSz[i] = .16 + Math.random() * .12; }
    const ph = ffPh[i]; x += Math.sin(t * .6 + ph) * .02; z += Math.cos(t * .5 + ph) * .02;
    ffPos[i * 3] = x; ffPos[i * 3 + 2] = z; ffPos[i * 3 + 1] = GY(x, z) + 1 + Math.sin(t * .9 + ph) * .7 + (ph % 3);
    ffA[i] = (.5 + .5 * Math.sin(t * 2.3 + ph * 3)) * (1 - DAWN.v);
  }
  ffG.attributes.position.needsUpdate = ffG.attributes.palpha.needsUpdate = ffG.attributes.pcol.needsUpdate = ffG.attributes.psize.needsUpdate = true;
}
const MIST = [];
function buildMist() {
  const mat = new THREE.SpriteMaterial({ map: GLOW, color: 0x6f8a6a, transparent: true, opacity: .1, depthWrite: false, fog: true });
  for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(mat), a = Math.random() * 6.28, r = Math.random() * 80; s.position.set(LOC.swamp.x + Math.cos(a) * r, WL + 1.5 + Math.random() * 2, LOC.swamp.z + Math.sin(a) * r); s.scale.set(26, 9, 1); sc.add(s); MIST.push({ s, ph: Math.random() * 9, x: s.position.x, z: s.position.z }); }
  const mat2 = new THREE.SpriteMaterial({ map: GLOW, color: 0x4a5878, transparent: true, opacity: .07, depthWrite: false, fog: true });
  for (let i = 0; i < 30; i++) { const s = new THREE.Sprite(mat2), x = rr(-250, 250), z = rr(-250, 250); s.position.set(x, H(x, z) + 2, z); s.scale.set(40, 8, 1); sc.add(s); MIST.push({ s, ph: Math.random() * 9, x, z }); }
}
