/* ==========================================================================
   Visor dels 4 protagonistes de Mestres d'Aixa · PROVA amb models fets (Quaternius, CC0)
   Cos d'una sola malla amb esquelet (65 ossos), roba de pagès, cabells i animacions
   reals. Hi afegim per codi les ulleres, la trena i la destral. Els .glb van incrustats
   al fitxer (build.js), de manera que l'HTML s'obre amb doble clic i sense connexió.
   ========================================================================== */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSk } from 'three/examples/jsm/utils/SkeletonUtils.js';
import gRoba from './models/roba_pages.glb';
import gCap from './models/cap_home.glb';
import gBarba from './models/hair_beard.glb';
import gLlarg from './models/hair_long.glb';
import gRapat from './models/hair_buzzed.glb';
import gCurt from './models/hair_simpleparted.glb';
import gAnim1 from './models/anim1.glb';
import gAnim2 from './models/anim2.glb';

const PI = Math.PI;
const $ = id => document.getElementById(id);

/* ----- Dades ----- */
const MODELS = {
  A: { nom: 'Calb i ulleres', curt: 'Calb', cabell: null, barba: false, ulleres: 'posades', trena: false },
  B: { nom: 'Trena viking i barba', curt: 'Trena', cabell: 'rapat', barba: true, ulleres: null, trena: true },
  C: { nom: 'Cabell curt', curt: 'Curt', cabell: 'curt', barba: false, ulleres: null, trena: false },
  D: { nom: 'Melena, barba i ulleres de diadema', curt: 'Melena', cabell: 'llarg', barba: true, ulleres: 'diadema', trena: false },
};
// La pell del model és una textura pintada: la tenyim multiplicant-ne el color (BASE = to mitjà de la textura)
const PELL_BASE = '#c68f6a';
const PARTS = [
  ['pell', 'Pell', ['#f0c9a8', '#dcae88', '#c68f6a', '#a8714c', '#7d5034', '#5a3824']],
  ['cabell', 'Cabell i barba', ['#1c1612', '#3b2618', '#6b4425', '#9a5b2e', '#c9a46a', '#8d8a86', '#e4e1dc']],
];
const DEF = {
  A: { pell: '#dcae88', cabell: '#8d8a86', alcada: 1, cos: 1.04 },
  B: { pell: '#f0c9a8', cabell: '#9a5b2e', alcada: 1.03, cos: 1.08 },
  C: { pell: '#a8714c', cabell: '#1c1612', alcada: .98, cos: .97 },
  D: { pell: '#c68f6a', cabell: '#3b2618', alcada: 1, cos: 1 },
};
const POSES = [['quiet', 'Quiet', 'Idle_Loop'], ['caminar', 'Caminar', 'Walk_Loop'], ['destral', 'Destral', 'TreeChopping_Loop'], ['agenollat', 'Reparar', 'Fixing_Kneeling']];
const KEYS = Object.keys(MODELS);

/* ----- Estat desat ----- */
const CLAU = 'md-protagonistes3d-v1';
const clon = o => JSON.parse(JSON.stringify(o));
let S = { sel: 'A', pose: 'quiet', vista: 'un', tema: 'auto', lletra: 'normal', cfg: clon(DEF) };
try { const d = JSON.parse(localStorage.getItem(CLAU)); if (d) { S = { ...S, ...d }; for (const k of KEYS) S.cfg[k] = { ...DEF[k], ...(d.cfg || {})[k] }; } } catch (e) { }
if (!POSES.some(p => p[0] === S.pose)) S.pose = 'quiet';
const desa = () => { try { localStorage.setItem(CLAU, JSON.stringify(S)); } catch (e) { } };

/* ----- Escena ----- */
const vista = $('vista');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
vista.prepend(renderer.domElement);
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(32, 1, .05, 60);
const ctl = new OrbitControls(cam, renderer.domElement);
ctl.enableDamping = true; ctl.minDistance = .6; ctl.maxDistance = 16; ctl.maxPolarAngle = PI / 2 - .03; ctl.enablePan = false;
scene.add(new THREE.HemisphereLight('#fff6e8', '#6b5a44', 1.3));
const sol = new THREE.DirectionalLight('#fff1dc', 2.4); sol.position.set(2.5, 5, 3.5); sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: .5, far: 15 });
sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; scene.add(sol);
const ompl = new THREE.DirectionalLight('#cfe0ff', .7); ompl.position.set(-3, 2, -2); scene.add(ompl);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...o });
function mesh(geo, m, par, p, r, s) { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s) o.scale.set(...s); par.add(o); return o; }
// terra de sorra amb textura procedural
const tc = document.createElement('canvas'); tc.width = tc.height = 256; const tx = tc.getContext('2d');
tx.fillStyle = '#c9b48f'; tx.fillRect(0, 0, 256, 256);
for (let i = 0; i < 2500; i++) { tx.fillStyle = `rgba(${90 + Math.random() * 80 | 0},${70 + Math.random() * 60 | 0},40,${Math.random() * .18})`; tx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
const ttex = new THREE.CanvasTexture(tc); ttex.wrapS = ttex.wrapT = THREE.RepeatWrapping; ttex.repeat.set(6, 6); ttex.colorSpace = THREE.SRGBColorSpace;
const terra = new THREE.Mesh(new THREE.CircleGeometry(7, 64), new THREE.MeshStandardMaterial({ map: ttex, roughness: 1 }));
terra.rotation.x = -PI / 2; terra.receiveShadow = true; scene.add(terra);
// arbre per a la postura «Destral»
const arbre = new THREE.Group(); scene.add(arbre);
{
  const es = mat('#5b4028', { roughness: 1 });
  mesh(new THREE.CylinderGeometry(.14, .19, 2.6, 16), es, arbre, [0, 1.3, 0]);
  mesh(new THREE.CylinderGeometry(.15, .15, .12, 14, 1, false, PI * .75, PI * .5), mat('#c49a62'), arbre, [0, .9, -.012]);
}
arbre.visible = false; arbre.position.set(.12, 0, 1.3); // on pica la destral de l'animació

/* ----- Càrrega dels models incrustats ----- */
const loader = new GLTFLoader();
const llegeix = u8 => new Promise((ok, ko) => loader.parse(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength), '', ok, ko));
let BASE, CLIPS = {};
const LLINDAR_CAP = .35;
function nomesCap(g) {
  // del cos base només fem servir el cap: traiem els triangles que no depenen del coll o del cap
  g.scene.traverse(o => {
    if (!o.isSkinnedMesh || !/Superhero/.test(o.material.name)) return;
    const G = o.geometry, J = G.attributes.skinIndex, W = G.attributes.skinWeight, I = G.index.array;
    const nomOs = i => o.skeleton.bones[i].name, C = (a, v, k) => [a.getX, a.getY, a.getZ, a.getW][k].call(a, v);
    const cap = v => { let h = 0; for (let k = 0; k < 4; k++) if (/^(Head|neck_01)$/.test(nomOs(C(J, v, k)))) h += C(W, v, k); return h > LLINDAR_CAP; };
    const out = []; for (let i = 0; i < I.length; i += 3) if (cap(I[i]) && cap(I[i + 1]) && cap(I[i + 2])) out.push(I[i], I[i + 1], I[i + 2]);
    G.setIndex(out);
  });
}
const peces = g => { const a = []; g.scene.traverse(o => { if (o.isSkinnedMesh) a.push(o); }); return a; };

/* ----- Construcció d'un protagonista ----- */
function construeix(key, c) {
  const M = MODELS[key];
  const root = cloneSk(BASE.roba.scene);
  let sk; root.traverse(o => { if (o.isSkinnedMesh) { sk = o.skeleton; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
  const os = n => sk.bones.find(b => b.name === n);
  const mats = { pell: [], cabell: [] };
  // materials propis (per tenyir cada protagonista)
  root.traverse(o => { if (o.isSkinnedMesh) { o.material = o.material.clone(); if (/Regular_Male/.test(o.material.name)) mats.pell.push(o.material); } });
  const afegeix = (g, tipus) => {
    for (const m of peces(g)) {
      const n = new THREE.SkinnedMesh(m.geometry, m.material.clone()); n.name = m.name; n.castShadow = n.receiveShadow = true; n.frustumCulled = false;
      root.add(n); n.bind(new THREE.Skeleton(sk.bones, m.skeleton.boneInverses), m.bindMatrix);
      if (tipus === 'cap') { if (/Hair/.test(n.material.name)) mats.cabell.push(n.material); else if (/Superhero/.test(n.material.name)) mats.pell.push(n.material); }
      else mats.cabell.push(n.material);
    }
  };
  afegeix(BASE.cap, 'cap');
  if (M.cabell) afegeix(BASE[M.cabell]);
  if (M.barba) afegeix(BASE.barba);
  const pb = new THREE.Color(PELL_BASE), pell = new THREE.Color(c.pell); pell.setRGB(pell.r / pb.r, pell.g / pb.g, pell.b / pb.b);
  for (const m of mats.pell) m.color.copy(pell);
  for (const m of mats.cabell) { m.color.set(c.cabell); if (m.map) m.color.multiplyScalar(1.15); }
  // accessoris en coordenades del món en postura de repòs, i després lligats a l'os del cap / de la mà
  root.updateMatrixWorld(true);
  const cap = os('Head'), ma = os('hand_r');
  const H = BASE.capBox; // caixa del cap en repòs (calculada un cop)
  const metall = mat('#4a4038', { roughness: .35, metalness: .8 });
  const fesUlleres = (y, z, rx) => {
    const g = new THREE.Group();
    for (const s of [-1, 1]) { mesh(new THREE.TorusGeometry(.0195, .0026, 8, 24), metall, g, [s * .032, 0, 0]); mesh(new THREE.BoxGeometry(.003, .003, .1), metall, g, [s * .056, .003, -.05]); }
    mesh(new THREE.TorusGeometry(.009, .0025, 6, 12, PI), metall, g, [0, .002, 0]);
    g.position.set(H.cx, y, z); g.rotation.x = rx; root.add(g); cap.attach(g);
  };
  if (M.ulleres === 'posades') fesUlleres(H.ulls + .005, H.front + .007, 0);
  if (M.ulleres === 'diadema') fesUlleres(H.top + .012, H.cz + .045, -.95);
  if (M.trena) {
    const mc = mat(c.cabell, { roughness: .9 });
    const g = new THREE.Group();
    // camí de la trena: neix a la coroneta, ressegueix el clatell i baixa per l'esquena (y respecte del cim, z)
    const cami = new THREE.CatmullRomCurve3([[-.06, H.cz - .085], [-.1, H.back + .018], [-.14, H.back - .004], [-.2, H.back + .02], [-.27, H.back + .02], [-.36, H.back - .01], [-.44, H.back - .04]]
      .map(([y, z]) => new THREE.Vector3(H.cx, H.top + y, z)));
    // un cordó de base i, a sobre, les baules inclinades a banda i banda (com una trena de tres)
    mesh(new THREE.TubeGeometry(cami, 40, .012, 8), mc, g);
    const N = 24, tg = new THREE.Vector3(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), p = cami.getPointAt(t), r = .021 - t * .007, s = i % 2 ? 1 : -1;
      cami.getTangentAt(t, tg); q.setFromUnitVectors(up, tg.negate());
      const b = mesh(new THREE.SphereGeometry(r, 12, 8), mc, g, [p.x + s * r * .45, p.y, p.z]);
      b.quaternion.copy(q); b.rotateZ(s * .6); b.scale.set(.85, 1.9, .75);
    }
    const fi = cami.getPointAt(1);
    mesh(new THREE.CylinderGeometry(.01, .01, .016, 10), mat('#5a3a22'), g, [fi.x, fi.y - .02, fi.z]);
    mesh(new THREE.ConeGeometry(.014, .055, 10), mc, g, [fi.x, fi.y - .055, fi.z], [PI, 0, 0]);
    root.add(g); cap.attach(g);
  }
  // destral (només a la postura «Destral»)
  const ax = new THREE.Group();
  mesh(new THREE.CylinderGeometry(.016, .02, .75, 10), mat('#8a5a32'), ax, [0, .25, 0]);
  const fe = mat('#8f8f8f', { roughness: .3, metalness: .9 });
  mesh(new THREE.BoxGeometry(.05, .06, .045), fe, ax, [0, .6, 0]);
  mesh(new THREE.BoxGeometry(.13, .1, .012), fe, ax, [.08, .6, 0]);
  ax.visible = false; ma.add(ax); ax.position.set(0, 0, 0); ax.userData.eina = 1;
  root.scale.set(c.alcada * c.cos, c.alcada, c.alcada * c.cos);
  const mixer = new THREE.AnimationMixer(root), acc = {};
  for (const [p, , clip] of POSES) acc[p] = mixer.clipAction(CLIPS[clip]);
  return { root, mixer, acc, ax, actual: null };
}

/* ----- Personatges a l'escena ----- */
const PJ = {};
function refes(k) {
  if (PJ[k]) { scene.remove(PJ[k].root); PJ[k].mixer.stopAllAction(); PJ[k].root.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) o.geometry.dispose(); }); }
  PJ[k] = construeix(k, S.cfg[k]); PJ[k].root.userData.key = k; scene.add(PJ[k].root); colloca(); posa(k, true);
}
const XS = { A: -1.65, B: -.55, C: .55, D: 1.65 };
function colloca() {
  for (const k of KEYS) {
    const p = PJ[k]; if (!p) continue;
    const tots = S.vista === 'tots';
    p.root.visible = tots || k === S.sel;
    p.root.position.set(tots ? XS[k] : 0, 0, 0);
  }
  arbre.visible = S.pose === 'destral' && S.vista === 'un';
  for (const k of KEYS) if (PJ[k]) posa(k);
}
function posa(k, ara) {
  const p = PJ[k], a = p.acc[S.pose]; if (p.actual === a) return;
  a.reset().play(); if (p.actual && !ara) p.actual.crossFadeTo(a, .35, false); else if (p.actual) p.actual.stop();
  a.time = S.vista === 'tots' ? (KEYS.indexOf(k) * .37) % a.getClip().duration : 0;
  p.actual = a; p.ax.visible = S.pose === 'destral';
}
function enquadra() {
  if (S.vista === 'tots') { const d = Math.max(6, 2.3 / (Math.tan(16 * PI / 180) * cam.aspect)); ctl.target.set(0, .95, 0); cam.position.set(0, 1.2 + d * .08, d); }
  else if (S.pose === 'destral') { ctl.target.set(0, .95, .6); cam.position.set(3.6, 1.5, 2.4); }
  else { ctl.target.set(0, 1.05, 0); cam.position.set(1.3, 1.6, 3.6); }
  ctl.update();
}

/* ----- Etiquetes de la vista «Tots 4» ----- */
const ETQ = {};
for (const k of KEYS) { const d = document.createElement('div'); d.className = 'etiq'; d.textContent = k + ' · ' + MODELS[k].curt; vista.append(d); ETQ[k] = d; }
const v3 = new THREE.Vector3();
function etiquetes() {
  const tots = S.vista === 'tots', W = vista.clientWidth, H = vista.clientHeight;
  for (const k of KEYS) {
    const d = ETQ[k]; d.style.display = tots ? '' : 'none'; if (!tots) continue;
    v3.set(XS[k], 2.02 * S.cfg[k].alcada, 0).project(cam);
    d.style.left = (v3.x * .5 + .5) * W + 'px'; d.style.top = (-v3.y * .5 + .5) * H + 'px'; d.classList.toggle('sel', k === S.sel);
  }
}

/* ----- Triar tocant (vista «Tots 4»): el més proper al punt tocat ----- */
let baix = null;
renderer.domElement.addEventListener('pointerdown', e => baix = [e.clientX, e.clientY]);
renderer.domElement.addEventListener('pointerup', e => {
  if (!baix || S.vista !== 'tots' || Math.hypot(e.clientX - baix[0], e.clientY - baix[1]) > 6) return;
  const r = renderer.domElement.getBoundingClientRect(); let mill = null, dm = 1e9;
  for (const k of KEYS) { v3.set(XS[k], 1, 0).project(cam); const x = (v3.x * .5 + .5) * r.width + r.left, d = Math.abs(x - e.clientX); if (d < dm) { dm = d; mill = k; } }
  if (mill && dm < r.width / 8) tria(mill);
});

/* ----- Tema ----- */
function colorsEscena() {
  const fosc = S.tema === 'fosc' || (S.tema === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches);
  const bg = new THREE.Color(fosc ? '#1d2630' : '#cfe3ee'); scene.background = bg; scene.fog = new THREE.Fog(bg, 7, 16);
}

/* ----- Interfície ----- */
function toast(t) { const d = $('toast'); d.textContent = t; d.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => d.classList.remove('on'), 1800); }
const L = [];
function seg(id, ops, get, set) {
  const el = $(id); el.innerHTML = '';
  for (const [v, t] of ops) { const b = document.createElement('button'); b.textContent = t; b.dataset.v = v; b.onclick = () => { set(v); pinta(); desa(); }; el.append(b); }
  L.push(() => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === get())));
}
for (const k of KEYS) {
  const b = document.createElement('button'); b.className = 'mod'; b.dataset.k = k; b.innerHTML = `<b>${k}</b><span>${MODELS[k].curt}</span>`;
  b.title = MODELS[k].nom; b.onclick = () => tria(k); $('models').append(b);
}
function tria(k) { S.sel = k; colloca(); pinta(); desa(); }
seg('postura', POSES, () => S.pose, v => { const abans = S.pose; S.pose = v; colloca(); if ((abans === 'destral') !== (v === 'destral')) enquadra(); });
seg('vistaSel', [['un', 'Un'], ['tots', 'Tots 4']], () => S.vista, v => { S.vista = v; for (const k of KEYS) if (PJ[k]) PJ[k].actual = null; colloca(); enquadra(); });
seg('tema', [['auto', 'Automàtic'], ['clar', 'Clar'], ['fosc', 'Fosc']], () => S.tema, v => { S.tema = v; });
seg('lletra', [['normal', 'Normal'], ['gran', 'Gran']], () => S.lletra, v => { S.lletra = v; });
const vora = h => { const c = new THREE.Color(h); return c.r * .3 + c.g * .59 + c.b * .11 > .55 ? '#241c14' : '#fff'; };
let refesT = 0;
function canvi(k, camp, v) { S.cfg[k][camp] = v; clearTimeout(refesT); refesT = setTimeout(() => { if (BASE) refes(k); desa(); }, 40); pinta(); }
for (const [camp, nom, mos] of PARTS) {
  const f = document.createElement('div'); f.className = 'fila';
  f.innerHTML = `<label>${nom}</label><div class="mostres"></div>`;
  const ms = f.querySelector('.mostres');
  for (const h of mos) { const b = document.createElement('button'); b.className = 'mo'; b.style.background = h; b.style.color = vora(h); b.dataset.h = h; b.title = h; b.setAttribute('aria-label', nom + ' ' + h); b.onclick = () => canvi(S.sel, camp, h); ms.append(b); }
  const ll = document.createElement('label'); ll.className = 'mo lliure'; ll.title = 'Color lliure'; ll.innerHTML = '<input type="color" aria-label="Color lliure">';
  const inp = ll.querySelector('input'); inp.oninput = () => canvi(S.sel, camp, inp.value); ms.append(ll);
  $('colors').append(f);
  L.push(() => {
    const v = S.cfg[S.sel][camp]; let trobat = false;
    ms.querySelectorAll('button').forEach(b => { const on = b.dataset.h === v; trobat ||= on; b.setAttribute('aria-pressed', on); b.textContent = on ? '✓' : ''; });
    ll.setAttribute('aria-pressed', !trobat); ll.style.background = trobat ? '' : v; ll.style.color = vora(v);
    if (ll.firstChild.nodeType === 3) ll.firstChild.remove(); if (!trobat) ll.prepend('✓'); inp.value = v;
  });
}
for (const [id, camp, vid] of [['rAlc', 'alcada', 'vAlc'], ['rCos', 'cos', 'vCos']]) {
  $(id).oninput = e => canvi(S.sel, camp, +e.target.value);
  L.push(() => { $(id).value = S.cfg[S.sel][camp]; $(vid).textContent = Math.round(S.cfg[S.sel][camp] * 100) + '%'; });
}
const sl = $('slRes');
sl.oninput = () => { if (+sl.value >= 98) { S.cfg[S.sel] = clon(DEF[S.sel]); if (BASE) refes(S.sel); desa(); pinta(); sl.value = 0; toast('Model ' + S.sel + ' restablert'); } };
sl.onchange = () => { sl.value = 0; };
function pinta() {
  document.querySelectorAll('.mod').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.sel));
  $('nomSel').textContent = S.sel; $('txRes').textContent = 'Llisca per restablir el model ' + S.sel;
  document.documentElement.dataset.tema = S.tema; document.documentElement.dataset.lletra = S.lletra;
  L.forEach(f => f()); colorsEscena();
}
$('bMenu').onclick = () => $('pMenu').classList.add('on');
document.querySelectorAll('[data-obre]').forEach(b => b.onclick = () => $(b.dataset.obre).classList.add('on'));
document.querySelectorAll('[data-tanca]').forEach(b => b.onclick = () => b.closest('.pag').classList.remove('on'));
$('bExp').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ joc: "Mestres d'Aixa", tipus: 'protagonistes-3d', versio: 1, models: S.cfg }, null, 2)], { type: 'application/json' }));
  a.download = 'protagonistes-3d-mestres-daixa.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Fitxer exportat');
};
$('bImp').onclick = () => $('fImp').click();
$('fImp').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const d = JSON.parse(await f.text()), ms = d.models || d; let n = 0;
    for (const k of KEYS) if (ms[k]) { S.cfg[k] = { ...DEF[k], ...ms[k] }; if (BASE) refes(k); n++; }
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
mida(); enquadra(); pinta();
const rell = new THREE.Clock();
function pas(dt) {
  if (BASE) for (const k of KEYS) if (PJ[k].root.visible) PJ[k].mixer.update(dt);
  ctl.update(); renderer.render(scene, cam); etiquetes();
}
renderer.setAnimationLoop(() => pas(Math.min(rell.getDelta(), .05)));
window.__visor = { pas, S, PJ, cam, ctl, tria };

(async () => {
  const [roba, cap, barba, llarg, rapat, curt, a1, a2] = await Promise.all([gRoba, gCap, gBarba, gLlarg, gRapat, gCurt, gAnim1, gAnim2].map(llegeix));
  nomesCap(cap);
  for (const cl of [...a1.animations, ...a2.animations]) CLIPS[cl.name] = cl;
  // caixa del cap en repòs (en coordenades del personatge), per col·locar ulleres i trena
  const tmp = cloneSk(roba.scene); let sk; tmp.traverse(o => { if (o.isSkinnedMesh) sk = o.skeleton; });
  const caixa = new THREE.Box3(), ulls = new THREE.Box3();
  for (const m of peces(cap)) {
    const n = new THREE.SkinnedMesh(m.geometry, m.material); tmp.add(n); n.bind(new THREE.Skeleton(sk.bones, m.skeleton.boneInverses), m.bindMatrix);
    tmp.updateMatrixWorld(true); n.computeBoundingBox(); const b = n.boundingBox.clone().applyMatrix4(n.matrixWorld);
    if (/Eyes/i.test(m.material.name)) ulls.union(b); else if (/Superhero/.test(m.material.name)) caixa.union(b);
  }
  const capBox = { cx: (caixa.min.x + caixa.max.x) / 2, cz: (caixa.min.z + caixa.max.z) / 2, top: caixa.max.y, back: caixa.min.z, front: ulls.max.z, ulls: (ulls.min.y + ulls.max.y) / 2 };
  BASE = { roba, cap, barba, llarg, rapat, curt, capBox };
  window.__visor.capBox = capBox;
  $('carrega').remove();
  for (const k of KEYS) refes(k);
  window.__visor.llest = true;
})().catch(e => { $('carrega').textContent = 'No s\'han pogut carregar els models: ' + e.message; console.error(e); });
