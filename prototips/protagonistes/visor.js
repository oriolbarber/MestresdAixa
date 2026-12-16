/* ==========================================================================
   Visor dels 4 protagonistes de Mestres d'Aixa (prototip independent del motor)
   Models procedurals amb Three.js: cos articulat (grups per articulació), roba d'època
   tradicional (camisa arremangada, armilla, faixa, pantalons, espardenyes) i els 4 caps
   definits per l'Oriol (disseny/mestres-daixa.md §11.1).
   ========================================================================== */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const PI = Math.PI;
const $ = id => document.getElementById(id);

/* ----- Dades: models, parts amb mostres de color i valors inicials ----- */
const MODELS = {
  A: { nom: 'Calb i ulleres', curt: 'Calb', cap: 'calb', ulleres: 'posades', barba: null },
  B: { nom: 'Trena i barba', curt: 'Trena', cap: 'trena', ulleres: null, barba: 'llarga' },
  C: { nom: 'Cabell curt', curt: 'Curt', cap: 'curt', ulleres: null, barba: null },
  D: { nom: 'Melena, barba i ulleres de diadema', curt: 'Melena', cap: 'melena', ulleres: 'diadema', barba: 'curta' },
};
const PARTS = [
  ['pell', 'Pell', ['#f2d3b8', '#e0b48f', '#c98f66', '#a86b45', '#7d4a2c', '#55321e']],
  ['cabell', 'Cabell i barba', ['#1c1612', '#3b2618', '#6b4425', '#9a5b2e', '#c9a46a', '#8d8a86', '#e4e1dc']],
  ['camisa', 'Camisa', ['#eee7d6', '#d9cdb2', '#b8c9d6', '#c9b8a0', '#9fb0a0']],
  ['armilla', 'Armilla', ['#24201d', '#4a3626', '#5b5f63', '#2f4635', '#26324a']],
  ['pantalons', 'Pantalons', ['#5a4330', '#2b3346', '#55565a', '#1f1d1c', '#a8957a']],
  ['faixa', 'Faixa', ['#a8282a', '#1f1d1c', '#2c4a7a', '#5b2e55', '#7a6a2a']],
  ['espardenyes', 'Espardenyes', ['#1f1d1c', '#2c3f66', '#a8282a', '#e9e2d0']],
];
const DEF = {
  A: { pell: '#e0b48f', cabell: '#8d8a86', camisa: '#eee7d6', armilla: '#24201d', pantalons: '#5a4330', faixa: '#a8282a', espardenyes: '#1f1d1c', alcada: 1, cos: 1.06, armillaOn: true },
  B: { pell: '#f2d3b8', cabell: '#9a5b2e', camisa: '#d9cdb2', armilla: '#4a3626', pantalons: '#2b3346', faixa: '#1f1d1c', espardenyes: '#2c3f66', alcada: 1.04, cos: 1.14, armillaOn: false },
  C: { pell: '#c98f66', cabell: '#1c1612', camisa: '#b8c9d6', armilla: '#5b5f63', pantalons: '#55565a', faixa: '#2c4a7a', espardenyes: '#1f1d1c', alcada: .98, cos: .95, armillaOn: false },
  D: { pell: '#e0b48f', cabell: '#3b2618', camisa: '#eee7d6', armilla: '#2f4635', pantalons: '#a8957a', faixa: '#a8282a', espardenyes: '#a8282a', alcada: 1, cos: 1, armillaOn: true },
};
const POSES = [['quiet', 'Quiet'], ['caminar', 'Caminar'], ['aixa', 'Aixa']];
const KEYS = Object.keys(MODELS);

/* ----- Estat desat (localStorage) ----- */
const CLAU = 'md-protagonistes-v1';
const clon = o => JSON.parse(JSON.stringify(o));
let S = { sel: 'A', pose: 'quiet', vista: 'un', tema: 'auto', lletra: 'normal', cfg: clon(DEF) };
try { const d = JSON.parse(localStorage.getItem(CLAU)); if (d) { S = { ...S, ...d }; for (const k of KEYS) S.cfg[k] = { ...DEF[k], ...(d.cfg || {})[k] }; } } catch (e) { }
const desa = () => { try { localStorage.setItem(CLAU, JSON.stringify(S)); } catch (e) { } };

/* ----- Ajudes de construcció ----- */
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, metalness: 0, ...o });
function mesh(geo, m, par, p, r, s) {
  const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true;
  if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s) o.scale.set(...s); par.add(o); return o;
}
function grp(par, p) { const g = new THREE.Group(); if (p) g.position.set(...p); par.add(g); return g; }
const caps = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 12);
const esf = (r, a = 18, b = 12) => new THREE.SphereGeometry(r, a, b);

/* ----- Ulleres (cèrcols rodons de filferro) ----- */
function ulleres(par, p, rx, m) {
  const g = grp(par, p); g.rotation.x = rx;
  for (const s of [-1, 1]) {
    mesh(new THREE.TorusGeometry(.024, .0035, 6, 20), m, g, [s * .037, 0, 0]);
    mesh(new THREE.BoxGeometry(.004, .004, .11), m, g, [s * .062, .004, -.055]);
  }
  mesh(new THREE.TorusGeometry(.009, .003, 4, 10, PI), m, g, [0, .002, 0]);
  return g;
}

/* ----- Construcció d'un protagonista ----- */
function construeix(key, c) {
  const M = MODELS[key], w = c.cos;
  const m = {
    pell: mat(c.pell), cabell: mat(c.cabell, { roughness: .95, side: THREE.DoubleSide }), camisa: mat(c.camisa),
    armilla: mat(c.armilla, { side: THREE.DoubleSide }), pant: mat(c.pantalons), faixa: mat(c.faixa), esp: mat(c.espardenyes),
    sola: mat('#c8a974', { roughness: 1 }), ull: mat('#1a1410'), blanc: mat('#f4f1ea'), llavi: mat('#a4584a'),
    metall: mat('#5c5148', { roughness: .35, metalness: .85 }), fusta: mat('#8a5a32'), ferro: mat('#9a9a9a', { roughness: .3, metalness: .9 }),
  };
  const root = new THREE.Group(), J = {};
  /* Maluc, pantalons i faixa */
  const hip = J.hip = grp(root, [0, .9, 0]);
  mesh(new THREE.CylinderGeometry(.19 * w, .2 * w, .2, 14), m.pant, hip, [0, -.03, 0], null, [1, 1, .74]);
  mesh(new THREE.CylinderGeometry(.2 * w, .206 * w, .11, 18), m.faixa, hip, [0, .1, 0], null, [1, 1, .78]);
  mesh(new THREE.BoxGeometry(.06, .2, .015), m.faixa, hip, [.18 * w, -.02, .07], [0, .5, .12]);
  /* Tors: camisa, espatlles, armilla, coll */
  const torso = J.torso = grp(hip, [0, .1, 0]);
  mesh(new THREE.CylinderGeometry(.24 * w, .2 * w, .46, 16), m.camisa, torso, [0, .23, 0], null, [1, 1, .74]);
  mesh(caps(.085 * w, .32 * w), m.camisa, torso, [0, .41, 0], [0, 0, PI / 2], [1, 1, .9]);
  if (c.armillaOn) {
    mesh(new THREE.CylinderGeometry(.25 * w, .212 * w, .4, 20, 1, true, .32, 2 * PI - .64), m.armilla, torso, [0, .22, 0], null, [1, 1, .77]);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.012, .012, .012), m.metall, torso, [s * .05, .3, .235 * w * .77 + .006]);
  }
  mesh(new THREE.CylinderGeometry(.062, .08, .05, 14, 1, true), m.camisa, torso, [0, .48, 0]);
  mesh(new THREE.CylinderGeometry(.06, .066, .09, 12), m.pell, torso, [0, .5, 0]);
  /* Cap */
  const head = J.head = grp(torso, [0, .53, 0]); head.scale.setScalar(1.1);
  mesh(esf(.105, 28, 20), m.pell, head, [0, .11, 0], null, [.92, 1.08, 1]);
  mesh(esf(.085, 20, 14), m.pell, head, [0, .05, .02], null, [.95, .9, 1]);
  for (const s of [-1, 1]) {
    mesh(esf(.025, 10, 8), m.pell, head, [s * .097, .105, 0], null, [.5, 1, .8]);
    mesh(esf(.016, 12, 10), m.blanc, head, [s * .037, .125, .09]);
    mesh(esf(.009, 10, 8), m.ull, head, [s * .037, .125, .103]);
    mesh(new THREE.BoxGeometry(.04, .009, .012), m.cabell, head, [s * .038, .149, .096], [0, 0, s * -.1]);
  }
  mesh(esf(.02, 12, 10), m.pell, head, [0, .098, .1], null, [.8, 1.3, 1]);
  mesh(new THREE.BoxGeometry(.035, .007, .01), m.llavi, head, [0, .06, .102]);
  /* Cabell segons el model */
  const casquet = (th, tilt, r = .112) => mesh(new THREE.SphereGeometry(r, 28, 16, 0, 2 * PI, 0, th), m.cabell, head, [0, .115, -.006], [tilt, 0, 0], [.95, 1.08, 1.04]);
  if (M.cap === 'calb') {
    // corona de cabell curt pels costats i el clatell
    // barreja de cabell i pell: es llegeix com a cabell molt curt, no com una cinta
    const ras = mat(new THREE.Color(c.cabell).lerp(new THREE.Color(c.pell), .45), { roughness: 1 });
    mesh(new THREE.SphereGeometry(.1062, 28, 8, PI - .35, PI + .7, 1.45, .8), ras, head, [0, .11, -.002], null, [.93, 1.08, 1.01]);
  }
  if (M.cap === 'curt') {
    casquet(1.72, -.67);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.012, .05, .025), m.cabell, head, [s * .098, .1, .025]);
  }
  if (M.cap === 'melena') {
    casquet(1.95, -.8);
    mesh(new THREE.CylinderGeometry(.118, .138, .2, 24, 1, true, PI * .27, PI * 1.46), m.cabell, head, [0, .03, -.01]);
  }
  if (M.cap === 'trena') {
    casquet(1.8, -.75, .11);
    // trena estil viking: baules que baixen per l'esquena, lligada al final
    for (let i = 0; i < 11; i++) {
      const r = .03 - i * .0013;
      mesh(esf(r, 12, 10), m.cabell, head, [(i % 2 ? .007 : -.007), .07 - i * .045, -.105 - i * .005], [0, 0, i % 2 ? .5 : -.5], [1.15, 1.25, .85]);
    }
    mesh(new THREE.CylinderGeometry(.014, .014, .02, 10), mat('#5a3a22'), head, [0, .07 - 11 * .045 + .02, -.16]);
    mesh(new THREE.ConeGeometry(.02, .07, 10), m.cabell, head, [0, .07 - 11 * .045 - .02, -.16], [PI, 0, 0]);
  }
  /* Barba */
  if (M.barba) {
    mesh(new THREE.SphereGeometry(.108, 24, 10, 0, PI, PI * .57, PI * .43), m.cabell, head, [0, .1, .002], null, [.97, 1.05, 1.08]);
    mesh(new THREE.BoxGeometry(.075, .016, .022), m.cabell, head, [0, .073, .104], [0, 0, 0]);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.014, .06, .03), m.cabell, head, [s * .094, .085, .035]);
    if (M.barba === 'llarga') mesh(new THREE.ConeGeometry(.072, .17, 12), m.cabell, head, [0, -.03, .055], [PI + .25, 0, 0], [1, 1, .7]);
    else mesh(esf(.055, 14, 10), m.cabell, head, [0, .005, .055], null, [1, .8, .8]);
  }
  /* Ulleres */
  if (M.ulleres === 'posades') ulleres(head, [0, .125, .112], 0, m.metall);
  if (M.ulleres === 'diadema') ulleres(head, [0, .205, .078], -.35, m.metall);
  /* Braços (s=-1 dret, s=1 esquerre; el personatge mira cap a +Z) */
  for (const [s, n] of [[-1, 'R'], [1, 'L']]) {
    const sh = J['sh' + n] = grp(torso, [s * .265 * w, .41, 0]);
    mesh(esf(.075 * w), m.camisa, sh, [0, 0, 0]);
    mesh(caps(.064 * w, .18), m.camisa, sh, [0, -.13, 0]);
    const el = J['el' + n] = grp(sh, [0, -.27, 0]);
    mesh(new THREE.CylinderGeometry(.064 * w, .06 * w, .055, 14), m.camisa, el, [0, -.005, 0]);
    mesh(caps(.052 * w, .17), m.pell, el, [0, -.12, 0]);
    const h = J['h' + n] = grp(el, [0, -.255, 0]);
    mesh(esf(.05, 14, 10), m.pell, h, [0, -.03, 0], null, [.85, 1.2, .6]);
    mesh(caps(.013, .035), m.pell, h, [-s * .03, -.02, .02], [.4, 0, -s * .5]);
  }
  /* Cames i espardenyes */
  for (const [s, n] of [[-1, 'R'], [1, 'L']]) {
    const lg = J['leg' + n] = grp(hip, [s * .105 * w, -.08, 0]);
    mesh(caps(.09 * w, .24), m.pant, lg, [0, -.18, 0]);
    const kn = J['kn' + n] = grp(lg, [0, -.37, 0]);
    mesh(caps(.072 * w, .25), m.pant, kn, [0, -.18, 0]);
    const an = J['an' + n] = grp(kn, [0, -.37, 0]);
    mesh(caps(.055, .13), m.esp, an, [0, -.045, .045], [PI / 2, 0, 0], [1.05, 1, .62]);
    mesh(caps(.058, .12), m.sola, an, [0, -.073, .045], [PI / 2, 0, 0], [1.02, 1, .22]);
    mesh(new THREE.TorusGeometry(.058, .006, 6, 18), m.esp, an, [0, .03, 0], [PI / 2, 0, 0]);
    mesh(new THREE.TorusGeometry(.064, .006, 6, 18), m.esp, an, [0, .07, 0], [PI / 2 + .25, 0, 0]);
  }
  /* Aixa a la mà dreta (només a la postura «Aixa»): mànec i fulla perpendicular */
  const ax = J.aixa = grp(J.hR, [0, -.035, 0]);
  mesh(new THREE.CylinderGeometry(.014, .017, .5, 10), m.fusta, ax, [0, 0, .2], [PI / 2, 0, 0]);
  mesh(new THREE.BoxGeometry(.045, .05, .05), m.ferro, ax, [0, 0, .45]);
  mesh(new THREE.BoxGeometry(.085, .13, .012), m.ferro, ax, [0, -.075, .465], [-.25, 0, 0]);
  ax.visible = false;
  root.scale.setScalar(c.alcada);
  J.hipY = .9;
  return { root, J };
}

/* ----- Escena ----- */
const vista = $('vista');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
vista.prepend(renderer.domElement);
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(32, 1, .05, 60);
const ctl = new OrbitControls(cam, renderer.domElement);
ctl.enableDamping = true; ctl.minDistance = .8; ctl.maxDistance = 16; ctl.maxPolarAngle = PI / 2 - .03; ctl.enablePan = false;
scene.add(new THREE.HemisphereLight('#fff6e8', '#6b5a44', 1.1));
const sol = new THREE.DirectionalLight('#fff1dc', 2.2); sol.position.set(2.5, 5, 3.5); sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: .5, far: 15 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .02;
scene.add(sol);
const ompl = new THREE.DirectionalLight('#cfe0ff', .6); ompl.position.set(-3, 2, -2); scene.add(ompl);
// terra de sorra de drassana amb una textura procedural (sense fitxers externs)
const tc = document.createElement('canvas'); tc.width = tc.height = 256; const tx = tc.getContext('2d');
tx.fillStyle = '#c9b48f'; tx.fillRect(0, 0, 256, 256);
for (let i = 0; i < 2500; i++) { tx.fillStyle = `rgba(${90 + Math.random() * 80 | 0},${70 + Math.random() * 60 | 0},40,${Math.random() * .18})`; tx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
const ttex = new THREE.CanvasTexture(tc); ttex.wrapS = ttex.wrapT = THREE.RepeatWrapping; ttex.repeat.set(6, 6); ttex.colorSpace = THREE.SRGBColorSpace;
const terra = new THREE.Mesh(new THREE.CircleGeometry(7, 64), new THREE.MeshStandardMaterial({ map: ttex, roughness: 1 }));
terra.rotation.x = -PI / 2; terra.receiveShadow = true; scene.add(terra);
// tronc sobre dos tascons per a la postura «Aixa»
const tronc = new THREE.Group(); scene.add(tronc);
{
  const fu = mat('#9a6a3c'), es = mat('#5b4028', { roughness: 1 });
  const t = mesh(new THREE.CylinderGeometry(.13, .14, 1.6, 18), es, tronc, [0, .42, 0], [0, 0, PI / 2]);
  mesh(new THREE.CylinderGeometry(.12, .12, .02, 18), fu, tronc, [.8, .42, 0], [0, 0, PI / 2]);
  mesh(new THREE.CylinderGeometry(.13, .13, .02, 18), fu, tronc, [-.8, .42, 0], [0, 0, PI / 2]);
  mesh(new THREE.BoxGeometry(.6, .06, .24), fu, tronc, [0, .52, 0]); // cara ja desbastada
  for (const x of [-.55, .55]) mesh(new THREE.BoxGeometry(.18, .3, .4), mat('#6e5034'), tronc, [x, .15, 0]);
  t.userData.tronc = 1;
}
tronc.position.set(0, 0, .62); tronc.visible = false;

/* ----- Personatges a l'escena ----- */
const PJ = {};
function refes(k) {
  if (PJ[k]) { scene.remove(PJ[k].root); PJ[k].root.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
  PJ[k] = construeix(k, S.cfg[k]); PJ[k].root.userData.key = k; scene.add(PJ[k].root); colloca();
}
const XS = { A: -1.65, B: -.55, C: .55, D: 1.65 };
function colloca() {
  for (const k of KEYS) {
    const p = PJ[k]; if (!p) continue;
    const tots = S.vista === 'tots';
    p.root.visible = tots || k === S.sel;
    p.root.position.set(tots ? XS[k] : 0, 0, 0);
  }
  tronc.visible = S.pose === 'aixa' && S.vista === 'un';
}
function enquadra() {
  if (S.vista === 'tots') { const d = Math.max(6, 2.3 / (Math.tan(16 * PI / 180) * cam.aspect)); ctl.target.set(0, .95, 0); cam.position.set(0, 1.2 + d * .08, d); }
  else { ctl.target.set(0, 1.05, 0); cam.position.set(1.3, 1.6, 3.4); }
  ctl.update();
}

/* ----- Postures (s'interpolen per fer transicions suaus) ----- */
const ease = x => x * x * (3 - 2 * x);
function objectiu(pose, t, fase) {
  const T = { hip: [0, 0, 0], torso: [0, 0, 0], head: [0, 0, 0], shR: [0, 0, -.1], shL: [0, 0, .1], elR: [-.15, 0, 0], elL: [-.15, 0, 0],
    legR: [0, 0, 0], legL: [0, 0, 0], knR: [0, 0, 0], knL: [0, 0, 0], anR: [0, 0, 0], anL: [0, 0, 0], y: 0 };
  t += fase;
  if (pose === 'quiet') {
    T.torso[0] = .02 * Math.sin(t * 1.6); T.head[1] = .35 * Math.sin(t * .45); T.head[0] = .05 * Math.sin(t * .7);
    T.shR[2] = -.1 - .02 * Math.sin(t * 1.6); T.shL[2] = .1 + .02 * Math.sin(t * 1.6);
  } else if (pose === 'caminar') {
    const ph = t * 5.2, s = Math.sin(ph), c = Math.cos(ph);
    T.legR[0] = -.5 * s; T.legL[0] = .5 * s;
    T.knR[0] = .12 + .75 * Math.max(0, c); T.knL[0] = .12 + .75 * Math.max(0, -c);
    T.anR[0] = -.2 * Math.max(0, c); T.anL[0] = -.2 * Math.max(0, -c);
    T.shR[0] = .45 * s; T.shL[0] = -.45 * s; T.elR[0] = -.35; T.elL[0] = -.35;
    T.torso[1] = .1 * s; T.torso[0] = .05; T.hip[1] = -.08 * s; T.y = .025 * Math.abs(c) - .02;
  } else if (pose === 'aixa') {
    const p = (t % 1.5) / 1.5, a = p < .62 ? ease(p / .62) : p < .76 ? 1 - ease((p - .62) / .14) : 0;
    T.shR = [-.45 - 1.95 * a, 0, -.05]; T.elR = [-.25 - .95 * a, 0, 0];
    T.shL = [-.55, 0, .15]; T.elL = [-.7, 0, 0];
    T.torso[0] = .38 - .2 * a; T.head[0] = .2 - .1 * a;
    T.legR[0] = -.35; T.legL[0] = .25; T.knR[0] = .45; T.knL[0] = .3; T.anR[0] = -.1; T.anL[0] = -.25; T.y = -.05;
  }
  return T;
}
function anima(p, pose, t, dt, fase) {
  const T = objectiu(pose, t, fase), k = 1 - Math.exp(-dt * 12), J = p.J;
  for (const n in T) {
    if (n === 'y') { J.hip.position.y += (J.hipY + T.y - J.hip.position.y) * k; continue; }
    const r = J[n].rotation; r.x += (T[n][0] - r.x) * k; r.y += (T[n][1] - r.y) * k; r.z += (T[n][2] - r.z) * k;
  }
  J.aixa.visible = pose === 'aixa';
}

/* ----- Etiquetes de la vista «Tots 4» ----- */
const ETQ = {};
for (const k of KEYS) { const d = document.createElement('div'); d.className = 'etiq'; d.textContent = k + ' · ' + MODELS[k].curt; vista.append(d); ETQ[k] = d; }
const v3 = new THREE.Vector3();
function etiquetes() {
  const tots = S.vista === 'tots', W = vista.clientWidth, H = vista.clientHeight;
  for (const k of KEYS) {
    const d = ETQ[k]; d.style.display = tots ? '' : 'none'; if (!tots) continue;
    v3.set(XS[k], 1.97 * S.cfg[k].alcada, 0).project(cam);
    d.style.left = (v3.x * .5 + .5) * W + 'px'; d.style.top = (-v3.y * .5 + .5) * H + 'px'; d.classList.toggle('sel', k === S.sel);
  }
}

/* ----- Triar un personatge tocant-lo (vista «Tots 4») ----- */
const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let baix = null;
renderer.domElement.addEventListener('pointerdown', e => baix = [e.clientX, e.clientY]);
renderer.domElement.addEventListener('pointerup', e => {
  if (!baix || S.vista !== 'tots' || Math.hypot(e.clientX - baix[0], e.clientY - baix[1]) > 6) return;
  const r = renderer.domElement.getBoundingClientRect();
  pt.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(pt, cam);
  const hit = ray.intersectObjects(KEYS.map(k => PJ[k].root), true)[0];
  if (hit) { let o = hit.object; while (o && !o.userData.key) o = o.parent; if (o) tria(o.userData.key); }
});

/* ----- Tema de l'escena ----- */
function colorsEscena() {
  const fosc = S.tema === 'fosc' || (S.tema === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches);
  const bg = new THREE.Color(fosc ? '#1d2630' : '#cfe3ee');
  scene.background = bg; scene.fog = new THREE.Fog(bg, 7, 16);
}

/* ----- Interfície ----- */
function toast(t) { const d = $('toast'); d.textContent = t; d.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => d.classList.remove('on'), 1800); }
function seg(id, ops, get, set) {
  const el = $(id); el.innerHTML = '';
  for (const [v, t] of ops) { const b = document.createElement('button'); b.textContent = t; b.dataset.v = v; b.onclick = () => { set(v); pinta(); desa(); }; el.append(b); }
  seg.L.push(() => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === get())));
}
seg.L = [];
// botons de model
for (const k of KEYS) {
  const b = document.createElement('button'); b.className = 'mod'; b.dataset.k = k; b.innerHTML = `<b>${k}</b><span>${MODELS[k].curt}</span>`;
  b.title = MODELS[k].nom; b.onclick = () => tria(k); $('models').append(b);
}
function tria(k) { S.sel = k; colloca(); pinta(); desa(); }
seg('postura', POSES, () => S.pose, v => { S.pose = v; colloca(); });
seg('vistaSel', [['un', 'Un'], ['tots', 'Tots 4']], () => S.vista, v => { S.vista = v; colloca(); enquadra(); });
seg('tema', [['auto', 'Automàtic'], ['clar', 'Clar'], ['fosc', 'Fosc']], () => S.tema, v => { S.tema = v; });
seg('lletra', [['normal', 'Normal'], ['gran', 'Gran']], () => S.lletra, v => { S.lletra = v; });
// colors: una fila per part, amb mostres i un color lliure
const vora = h => { const c = new THREE.Color(h); return c.r * .3 + c.g * .59 + c.b * .11 > .55 ? '#241c14' : '#fff'; };
let refesT = 0;
function canvi(k, camp, v) { S.cfg[k][camp] = v; clearTimeout(refesT); refesT = setTimeout(() => { refes(k); desa(); }, 30); pinta(); }
for (const [camp, nom, mos] of PARTS) {
  const f = document.createElement('div'); f.className = 'fila';
  f.innerHTML = `<label>${nom}</label><div class="mostres"></div>`;
  const ms = f.querySelector('.mostres');
  for (const h of mos) { const b = document.createElement('button'); b.className = 'mo'; b.style.background = h; b.style.color = vora(h); b.dataset.h = h; b.title = h; b.setAttribute('aria-label', nom + ' ' + h); b.onclick = () => canvi(S.sel, camp, h); ms.append(b); }
  const ll = document.createElement('label'); ll.className = 'mo lliure'; ll.title = 'Color lliure'; ll.innerHTML = '<input type="color" aria-label="Color lliure">';
  const inp = ll.querySelector('input'); inp.oninput = () => canvi(S.sel, camp, inp.value); ms.append(ll);
  $('colors').append(f);
  seg.L.push(() => {
    const v = S.cfg[S.sel][camp]; let trobat = false;
    ms.querySelectorAll('button').forEach(b => { const on = b.dataset.h === v; trobat ||= on; b.setAttribute('aria-pressed', on); b.textContent = on ? '✓' : ''; });
    ll.setAttribute('aria-pressed', !trobat); ll.style.background = trobat ? '' : v; ll.style.color = vora(v);
    ll.firstChild.nodeType === 3 && ll.firstChild.remove(); if (!trobat) ll.prepend('✓'); inp.value = v;
  });
}
// cos i armilla
for (const [id, camp, vid] of [['rAlc', 'alcada', 'vAlc'], ['rCos', 'cos', 'vCos']]) {
  $(id).oninput = e => canvi(S.sel, camp, +e.target.value);
  seg.L.push(() => { $(id).value = S.cfg[S.sel][camp]; $(vid).textContent = Math.round(S.cfg[S.sel][camp] * 100) + '%'; });
}
$('swArm').onclick = () => canvi(S.sel, 'armillaOn', !S.cfg[S.sel].armillaOn);
seg.L.push(() => $('swArm').setAttribute('aria-checked', S.cfg[S.sel].armillaOn));
// restablir amb confirmació lliscant
const sl = $('slRes');
sl.oninput = () => { if (+sl.value >= 98) { S.cfg[S.sel] = clon(DEF[S.sel]); refes(S.sel); desa(); pinta(); sl.value = 0; toast('Model ' + S.sel + ' restablert'); } };
sl.onchange = () => { sl.value = 0; };
function pinta() {
  document.querySelectorAll('.mod').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.sel));
  $('nomSel').textContent = S.sel; $('txRes').textContent = 'Llisca per restablir el model ' + S.sel;
  document.documentElement.dataset.tema = S.tema; document.documentElement.dataset.lletra = S.lletra;
  seg.L.forEach(f => f()); colorsEscena();
}
// menú ⋮ i subpàgines
$('bMenu').onclick = () => $('pMenu').classList.add('on');
document.querySelectorAll('[data-obre]').forEach(b => b.onclick = () => $(b.dataset.obre).classList.add('on'));
document.querySelectorAll('[data-tanca]').forEach(b => b.onclick = () => b.closest('.pag').classList.remove('on'));
// exportar / importar
$('bExp').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ joc: "Mestres d'Aixa", tipus: 'protagonistes', versio: 1, models: S.cfg }, null, 2)], { type: 'application/json' }));
  a.download = 'protagonistes-mestres-daixa.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Fitxer exportat');
};
$('bImp').onclick = () => $('fImp').click();
$('fImp').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const d = JSON.parse(await f.text()), ms = d.models || d;
    let n = 0; for (const k of KEYS) if (ms[k]) { S.cfg[k] = { ...DEF[k], ...ms[k] }; refes(k); n++; }
    if (!n) throw 0; desa(); pinta(); toast(n + ' models importats');
  } catch (er) { toast('Aquest fitxer no és vàlid'); }
};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', colorsEscena);

/* ----- Bucle ----- */
let aspecte0 = 0;
function mida() {
  const W = vista.clientWidth, H = vista.clientHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
  if (Math.abs(cam.aspect - aspecte0) > .15) { aspecte0 = cam.aspect; if (S.vista === 'tots') enquadra(); }
}
new ResizeObserver(mida).observe(vista);
for (const k of KEYS) refes(k);
mida(); enquadra(); pinta();
const rell = new THREE.Clock(); let temps = 0;
const FASE = { A: 0, B: .37, C: .81, D: 1.23 };
function pas(dt) {
  temps += dt;
  for (const k of KEYS) if (PJ[k].root.visible) anima(PJ[k], S.pose, temps, dt, S.vista === 'tots' ? FASE[k] : 0);
  ctl.update(); renderer.render(scene, cam); etiquetes();
}
renderer.setAnimationLoop(() => pas(Math.min(rell.getDelta(), .05)));
window.__visor = { pas, S, PJ, cam, ctl, tria };
