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
import gRoba from '../../games/mestres-daixa/models/roba_pages.glb';
import gCap from '../../games/mestres-daixa/models/cap_home.glb';
import gBarba from '../../games/mestres-daixa/models/hair_beard.glb';
import gLlarg from '../../games/mestres-daixa/models/hair_long.glb';
import gRapat from '../../games/mestres-daixa/models/hair_buzzed.glb';
import gCurt from '../../games/mestres-daixa/models/hair_simpleparted.glb';
import gAnim1 from '../../games/mestres-daixa/models/anim1.glb';
import gAnim2 from '../../games/mestres-daixa/models/anim2.glb';

const PI = Math.PI;
const $ = id => document.getElementById(id);

/* ----- Dades ----- */
const MODELS = {
  A: { nom: 'Calb i ulleres', curt: 'Calb', cabell: null, barba: false, ulleres: 'posades', trena: false },
  B: { nom: 'Laterals rapats, trena viking i barba llarga', curt: 'Trena', cabell: 'rapat', cresta: true, barba: 'llarga', ulleres: null, trena: true },
  C: { nom: 'Cabell curt', curt: 'Curt', cabell: 'curt', barba: false, ulleres: null, trena: false },
  D: { nom: 'Melena, barba i ulleres de diadema', curt: 'Melena', cabell: 'llarg', barba: true, ulleres: 'diadema', trena: false },
};
// La pell del model és una textura pintada: la tenyim multiplicant-ne el color (BASE = to mitjà de la textura)
const PELL_BASE = '#c68f6a';
// null = «sense» (la primera mostra de les parts opcionals)
const PARTS = [
  ['pell', 'Pell', ['#f0c9a8', '#dcae88', '#c68f6a', '#a8714c', '#7d5034', '#5a3824']],
  ['cabell', 'Cabell i barba', ['#1c1612', '#3b2618', '#6b4425', '#9a5b2e', '#c9a46a', '#8d8a86', '#e4e1dc']],
  ['camisa', 'Camisa', ['#f1ece0', '#d9c7a0', '#b9c7cf', '#5d7896', '#8a8f6a', '#a0583c']],
  ['ratlles', 'Ratlles de la camisa', [null, '#2c4a7a', '#a8282a', '#1f1d1c']],
  ['armilla', 'Armilla', [null, '#24201d', '#4a3626', '#5b5f63', '#2f4635', '#26324a']],
  ['faixa', 'Faixa', ['#a8282a', '#1f1d1c', '#2c4a7a', '#5b2e55', '#7a6a2a']],
  ['pantalons', 'Pantalons', ['#4a3626', '#7a5a3a', '#26324a', '#3a3d42', '#1f1d1c', '#a8957a']],
];
const BARRETS = [['cap', 'Cap'], ['barretina', 'Barretina'], ['gorra', 'Gorra']];
// valors triats per l'Oriol al visor (exportats el 2026-12-16)
const DEF = {
  A: { pell: '#c68f6a', cabell: '#1c1612', camisa: '#f1ece0', ratlles: null, armilla: '#4a3626', faixa: '#1f1d1c', pantalons: '#4a3626', barret: 'cap', cuir: 0.55, alcada: 1, cos: 0.99 },
  B: { pell: '#c68f6a', cabell: '#3b2618', camisa: '#5d7896', ratlles: null, armilla: null, faixa: '#2c4a7a', pantalons: '#3a3d42', barret: 'cap', cuir: 0.85, alcada: 1.03, cos: 1.08 },
  C: { pell: '#a8714c', cabell: '#1c1612', camisa: '#d9c7a0', ratlles: '#a8282a', armilla: null, faixa: '#a8282a', pantalons: '#1f1d1c', barret: 'gorra', cuir: 1.15, alcada: 0.92, cos: 0.97 },
  D: { pell: '#c68f6a', cabell: '#3b2618', camisa: '#d9c7a0', ratlles: '#1f1d1c', armilla: null, faixa: '#1f1d1c', pantalons: '#a8957a', barret: 'cap', cuir: 0.75, alcada: 0.96, cos: 0.9 },
};
const POSES = [['quiet', 'Quiet', 'Idle_Loop'], ['caminar', 'Caminar', 'Walk_Loop'], ['destral', 'Destral', 'TreeChopping_Loop'], ['agenollat', 'Reparar', 'Fixing_Kneeling']];
const KEYS = Object.keys(MODELS);

/* ----- Estat desat ----- */
const CLAU = 'md-protagonistes3d-v3';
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
/* ----- Tenyir la roba: la textura és pintada, però la separem per zones i lluminositat -----
   camisa: parts clares de la peça del cos (les fosques són cuir i vores); pantalons: tota la peça;
   cuir: botes i braçals. Es conserva l'ombrejat de la textura (lluminositat relativa). */
function tenyeix(m, tipus, c) {
  const U = { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uR: { value: 0 }, uRC: { value: new THREE.Color() }, uV: { value: 0 }, uVC: { value: new THREE.Color() } };
  if (tipus === 'camisa') { U.uA.value.set(c.camisa); U.uB.value.setScalar(c.cuir); U.uR.value = c.ratlles ? 1 : 0; if (c.ratlles) U.uRC.value.set(c.ratlles); U.uV.value = c.armilla ? 1 : 0; if (c.armilla) U.uVC.value.set(c.armilla); }
  if (tipus === 'pantalons') U.uA.value.set(c.pantalons);
  if (tipus === 'cuir') U.uB.value.setScalar(c.cuir);
  const codi = {
    camisa: 'float k=smoothstep(.05,.12,l); vec3 cam=uA*(l/.3); if(uR>.5){ float r=step(.55,fract(vMapUv.x*70.)); cam=mix(cam,uRC*(l/.3),r);} diffuseColor.rgb=mix(t*uB,cam,k); if(uV>.5){ vec3 q=vRep; float obert=(q.z>0.)?smoothstep(.006,0.,abs(q.x)-(.012+max(q.y-1.08,0.)*.12)):0.; float v=smoothstep(.985,.995,q.y)*smoothstep(1.505,1.495,q.y)*smoothstep(.225,.215,abs(q.x))*(1.-obert); diffuseColor.rgb=mix(diffuseColor.rgb,uVC*mix(.7,1.2,smoothstep(0.,.4,l)),v);}',
    pantalons: 'diffuseColor.rgb=uA*clamp(l/.009,.4,2.);',
    cuir: 'diffuseColor.rgb=t*uB;',
  }[tipus];
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    if (tipus === 'camisa') sh.vertexShader = 'attribute vec3 repos; varying vec3 vRep;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRep = repos;');
    sh.fragmentShader = 'uniform vec3 uA; uniform vec3 uB; uniform float uR; uniform vec3 uRC; uniform float uV; uniform vec3 uVC;\n' + (tipus === 'camisa' ? 'varying vec3 vRep;\n' : '') + sh.fragmentShader.replace('#include <map_fragment>',
      `#include <map_fragment>\n{ vec3 t=diffuseColor.rgb; float l=dot(t,vec3(.2126,.7152,.0722)); ${codi} }`);
  };
  m.customProgramCacheKey = () => 'tenyit-' + tipus;
}
// Peça nova feta a partir d'una peça existent: mateixos triangles i pesos dels ossos, desplaçada cap enfora.
// filtre(posició en repòs) diu quins vèrtexs en formen part. Així s'adapta al cos i es mou amb les animacions.
function closca(src, filtre, gruix) {
  const G = src.geometry, P = G.attributes.position, N = G.attributes.normal, I = G.index.array, V = new THREE.Vector3(), ok = new Uint8Array(P.count);
  for (let i = 0; i < P.count; i++) { src.getVertexPosition(i, V); V.applyMatrix4(src.matrixWorld); ok[i] = filtre(V) ? 1 : 0; }
  const g = new THREE.BufferGeometry();
  for (const k of ['skinIndex', 'skinWeight', 'normal']) g.setAttribute(k, G.attributes[k]);
  const pos = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { pos[i * 3] = P.getX(i) + N.getX(i) * gruix; pos[i * 3 + 1] = P.getY(i) + N.getY(i) * gruix; pos[i * 3 + 2] = P.getZ(i) + N.getZ(i) * gruix; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const out = []; for (let i = 0; i < I.length; i += 3) if (ok[I[i]] && ok[I[i + 1]] && ok[I[i + 2]]) out.push(I[i], I[i + 1], I[i + 2]);
  g.setIndex(out); g.computeBoundingSphere(); return g;
}
const peces = g => { const a = []; g.scene.traverse(o => { if (o.isSkinnedMesh) a.push(o); }); return a; };

/* ----- Eines: cada eina és una peça a banda, amb el seu punt d'agafada -----
   Totes es modelen igual: el mànec al llarg de +Y, el punt on la mà l'agafa a l'origen i el tall o la cara
   de cop cap a +X. El puny (centre, eix i cap on miren els artells) es calcula un sol cop a partir dels ossos
   dels dits; així qualsevol eina nova queda ben agafada sense ajustar-la a mà. */
const EINES = {
  destral: {
    fes() {
      const g = new THREE.Group(), fusta = mat('#8a5a32', { roughness: .8 }), fe = mat('#8f8f8f', { roughness: .3, metalness: .9 });
      mesh(new THREE.CylinderGeometry(.016, .019, .72, 10), fusta, g, [0, .26, 0]);           // mànec (agafat a prop del cap de baix)
      mesh(new THREE.SphereGeometry(.022, 10, 8), fusta, g, [0, -.1, 0], null, [1, .7, 1]);    // pom
      mesh(new THREE.BoxGeometry(.06, .07, .05), fe, g, [-.005, .58, 0]);                      // ull del ferro
      const fulla = new THREE.Shape([[0, -.035], [.1, -.06], [.115, 0], [.1, .06], [0, .035]].map(a => new THREE.Vector2(...a)));
      mesh(new THREE.ExtrudeGeometry(fulla, { depth: .012, bevelEnabled: false }), fe, g, [.02, .58, -.006]);
      return g;
    },
  },
};
let PUNY = null; // { c: centre, q: orientació } en coordenades de l'os de la mà dreta
function calculaPuny(root, sk, clip) {
  const mx = new THREE.AnimationMixer(root); mx.clipAction(clip).play(); mx.update(.18); root.updateMatrixWorld(true);
  const os = n => sk.bones.find(b => b.name === n), w = n => os(n).getWorldPosition(new THREE.Vector3());
  const ma = os('hand_r'), inv = new THREE.Matrix4().copy(ma.matrixWorld).invert();
  const loc = v => v.clone().applyMatrix4(inv);
  // centre del forat del puny: entre els artells i les puntes dels dits doblegats
  const c = new THREE.Vector3(); for (const d of ['index', 'middle', 'ring']) c.add(loc(w(d + '_01_r'))).add(loc(w(d + '_03_r')));
  c.multiplyScalar(1 / 6);
  const y = loc(w('index_01_r')).sub(loc(w('pinky_01_r'))).normalize();              // el mànec travessa el puny del dit petit a l'índex
  const x = loc(w('middle_02_r')).sub(c); x.addScaledVector(y, -x.dot(y)).normalize(); // cap on miren els artells
  const z = new THREE.Vector3().crossVectors(x, y);
  PUNY = { c, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)) };
  mx.stopAllAction(); mx.uncacheRoot(root);
}
function agafa(nom, os) {
  const g = EINES[nom].fes(); g.position.copy(PUNY.c); g.quaternion.copy(PUNY.q); os.add(g);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}

/* ----- Construcció d'un protagonista ----- */
function construeix(key, c) {
  const M = MODELS[key];
  const root = cloneSk(BASE.roba.scene);
  let sk; root.traverse(o => { if (o.isSkinnedMesh) { sk = o.skeleton; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
  const os = n => sk.bones.find(b => b.name === n);
  const mats = { pell: [], cabell: [] };
  // materials propis (per tenyir cada protagonista)
  root.traverse(o => {
    if (!o.isSkinnedMesh) return; o.material = o.material.clone();
    if (/Regular_Male/.test(o.material.name)) mats.pell.push(o.material);
    else tenyeix(o.material, /Body/.test(o.name) ? 'camisa' : /Legs/.test(o.name) ? 'pantalons' : 'cuir', c);
  });
  // faixa i armilla: closques fetes a partir de la peça del cos (vegeu closca())
  const roba = (geo, color, rug = .95) => { const n = new THREE.SkinnedMesh(geo, mat(color, { roughness: rug, side: THREE.DoubleSide })); n.castShadow = n.receiveShadow = true; n.frustumCulled = false; root.add(n); n.bind(new THREE.Skeleton(sk.bones, BASE.cos.skeleton.boneInverses), BASE.cos.bindMatrix); return n; };
  roba(BASE.geoFaixa, c.faixa);
  const afegeix = (g, tipus) => {
    for (const m of peces(g)) {
      const n = new THREE.SkinnedMesh(m.geometry, m.material.clone()); n.name = m.name; if (g === BASE.rapat) n.userData.rasat = 1; n.castShadow = n.receiveShadow = true; n.frustumCulled = false;
      root.add(n); n.bind(new THREE.Skeleton(sk.bones, m.skeleton.boneInverses), m.bindMatrix);
      if (tipus === 'cap') { if (/Hair/.test(n.material.name)) mats.cabell.push(n.material); else if (/Superhero/.test(n.material.name)) mats.pell.push(n.material); }
      else mats.cabell.push(n.material);
    }
  };
  afegeix(BASE.cap, 'cap');
  if (M.cabell && c.barret === 'cap') afegeix(BASE[M.cabell]); // amb barret, el cabell queda amagat a sota
  // laterals rapats: el cabell curt es tenyeix mig color pell; a dalt, una franja de cabell llarg pentinat enrere
  if (M.cresta) { 
    if (c.barret === 'cap') { const mc = mat(c.cabell, { roughness: .9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); mats.cabell.push(mc);
      const n = new THREE.SkinnedMesh(BASE.geoCresta, mc); n.castShadow = true; n.frustumCulled = false; root.add(n);
      n.bind(new THREE.Skeleton(sk.bones, BASE.crani.skeleton.boneInverses), BASE.crani.bindMatrix); }
    }
  if (M.barba) afegeix(BASE.barba);
  const pb = new THREE.Color(PELL_BASE), pell = new THREE.Color(c.pell); pell.setRGB(pell.r / pb.r, pell.g / pb.g, pell.b / pb.b);
  for (const m of mats.pell) m.color.copy(pell);
  for (const m of mats.cabell) { m.color.set(c.cabell); if (m.map) m.color.multiplyScalar(1.15); if (m.userData.to) m.color.multiplyScalar(m.userData.to); }
  if (M.cresta) root.traverse(o => { if (o.isSkinnedMesh && o.userData.rasat) o.material.color.copy(new THREE.Color(c.cabell).lerp(new THREE.Color(c.pell), .55)); });
  // accessoris en coordenades del món en postura de repòs, i després lligats a l'os del cap / de la mà
  root.updateMatrixWorld(true);
  const cap = os('Head'), ma = os('hand_r');
  const H = BASE.capBox; // caixa del cap en repòs (calculada un cop)
  const metall = mat('#4a4038', { roughness: .35, metalness: .8 });
  // vidre: rectangle de cantons arrodonits (ample × alt, radi del cantó); r = 0 dona les rodones
  const montura = (am, al, rc) => {
    const pts = [], n = 10, hx = am / 2 - rc, hy = al / 2 - rc;
    for (const [cx, cy, a0] of [[hx, hy, 0], [-hx, hy, PI / 2], [-hx, -hy, PI], [hx, -hy, 3 * PI / 2]])
      for (let i = 0; i <= n; i++) { const a = a0 + i / n * PI / 2; pts.push(new THREE.Vector3(cx + Math.cos(a) * rc, cy + Math.sin(a) * rc, 0)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, .0028, 6, true);
  };
  const fesUlleres = (y, z, rx, grans) => {
    const g = new THREE.Group(), sep = grans ? .036 : .032;
    for (const s of [-1, 1]) {
      mesh(grans ? montura(.047, .037, .015) : new THREE.TorusGeometry(.0195, .0026, 8, 24), metall, g, [s * sep, 0, 0], grans ? [0, 0, s * .04] : null);
      mesh(new THREE.BoxGeometry(.003, .003, .1), metall, g, [s * (sep + (grans ? .026 : .024)), .003, -.05]);
    }
    mesh(new THREE.TorusGeometry(.009, .0025, 6, 12, PI), metall, g, [0, .002, 0]);
    g.position.set(H.cx, y, z); g.rotation.x = rx; root.add(g); cap.attach(g);
  };
  if (M.ulleres === 'posades') fesUlleres(H.ulls + .004, H.front + .009, 0, true);
  if (M.ulleres === 'diadema') fesUlleres(H.top + .012, H.cz + .045, -.95);
  if (M.trena) {
    const mc = mat(c.cabell, { roughness: .9 });
    const g = new THREE.Group();
    // camí de la trena: neix a la coroneta, ressegueix el clatell i baixa per l'esquena (y respecte del cim, z)
    // (z de l'esquena del crani i del cos a cada alçada, menys el gruix de la trena: queda enganxada)
    const cami = new THREE.CatmullRomCurve3([-.11, -.14, -.17, -.21, -.25, -.31, -.38, -.45]
      .map((y, i) => new THREE.Vector3(H.cx, H.top + y, H.perfil(H.top + y) - (i ? .01 : .002))));
    // un cordó de base i, a sobre, les baules inclinades a banda i banda (com una trena de tres)
    mesh(new THREE.TubeGeometry(cami, 40, .007, 8), mc, g);
    const N = 30, tg = new THREE.Vector3(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), p = cami.getPointAt(t), r = (.0135 - t * .004) * Math.min(1, .55 + t * 6), s = i % 2 ? 1 : -1;
      cami.getTangentAt(t, tg); q.setFromUnitVectors(up, tg.negate());
      const b = mesh(new THREE.SphereGeometry(r, 12, 8), mc, g, [p.x + s * r * .45, p.y, p.z]);
      b.quaternion.copy(q); b.rotateZ(s * .6); b.scale.set(.85, 1.9, .75);
    }
    const fi = cami.getPointAt(1);
    mesh(new THREE.CylinderGeometry(.0075, .0075, .014, 10), mat('#5a3a22'), g, [fi.x, fi.y - .012, fi.z]);
    mesh(new THREE.ConeGeometry(.01, .045, 10), mc, g, [fi.x, fi.y - .04, fi.z], [PI, 0, 0]);
    root.add(g); cap.attach(g);
  }
  // barba llarga (~20 cm): sota la barba del paquet, flocs que neixen de la mandíbula i la barbeta i
  // baixen fins al pit, cada un amb el seu gruix, llargada i una mica de gir (volum i textura de pèl)
  if (M.barba === 'llarga') {
    const g = new THREE.Group(), base = new THREE.Color(c.cabell);
    const flocs = [[-.062, .14, .025, 1.0], [-.042, .19, .028, 1.1], [-.02, .215, .03, .95], [0, .2, .032, 1.05], [.022, .22, .03, .9], [.043, .18, .028, 1.08], [.063, .13, .024, .97],
      [-.03, .16, .026, 1.03], [.03, .165, .026, .93], [0, .14, .03, 1.12]];
    flocs.forEach(([x0, llarg, r0, to], i) => {
      const y0 = 1.6 - Math.abs(x0) * .5, z0 = .062 + (i > 6 ? .012 : 0) - Math.abs(x0) * .35;
      const cami = new THREE.CatmullRomCurve3([new THREE.Vector3(x0, y0 + .02, z0 - .01), new THREE.Vector3(x0 * .9, y0 - .03, z0 + .02),
        new THREE.Vector3(x0 * .6, y0 - llarg * .55, z0 + .05), new THREE.Vector3(x0 * .25 + (i % 3 - 1) * .006, y0 - llarg, z0 + .06)]);
      const tub = new THREE.TubeGeometry(cami, 24, 1, 8), pp = tub.attributes.position, q = new THREE.Vector3(), d = new THREE.Vector3();
      for (let k = 0; k < pp.count; k++) { const t = Math.floor(k / 9) / 24, cc = cami.getPointAt(t); d.fromBufferAttribute(pp, k).sub(cc).normalize();
        const r = r0 * (t < .15 ? .7 + 2 * t : 1 - .85 * ((t - .15) / .85) ** 1.3); q.copy(cc).addScaledVector(d, r); pp.setXYZ(k, q.x, q.y, q.z * 1 - d.z * r * .35); }
      tub.computeVertexNormals();
      const m = mat(base.clone().multiplyScalar(to), { roughness: .95 }); mats.cabell.push(m); m.userData.to = to;
      mesh(tub, m, g);
    });
    root.add(g); cap.attach(g);
  }
  // cues de la faixa, penjant al costat esquerre
  { const g = new THREE.Group(), mf = mat(c.faixa, { roughness: .95 });
    mesh(new THREE.BoxGeometry(.07, .2, .012), mf, g, [0, -.1, 0], [0, 0, .06]); mesh(new THREE.BoxGeometry(.06, .16, .012), mf, g, [.03, -.08, -.01], [0, .2, -.08]);
    g.position.set(.17, 1.02, .02); g.rotation.y = .9; root.add(g); os('pelvis').attach(g); }
  // barrets
  if (c.barret === 'barretina') {
    const g = new THREE.Group(), mb = mat('#a8282a', { roughness: 1 });
    mesh(new THREE.CylinderGeometry(.108, .106, .05, 24, 1, true), mb, g, [0, -.01, 0], null, [1.06, 1, 1.14]);
    // casquet que tapa el cap i, a sobre, la bossa que cau de costat
    mesh(new THREE.SphereGeometry(.108, 24, 12, 0, 2 * PI, 0, PI / 2), mb, g, [0, .0, 0], null, [1.06, 1.25, 1.14]);
    const cami = new THREE.CatmullRomCurve3([[0, .07, 0], [.01, .13, 0], [.05, .165, 0], [.1, .155, 0], [.135, .11, 0], [.15, .06, 0]].map(a => new THREE.Vector3(...a)));
    const tub = new THREE.TubeGeometry(cami, 30, 1, 14), pp = tub.attributes.position, c0 = new THREE.Vector3();
    for (let i = 0; i < pp.count; i++) { const t = Math.floor(i / 15) / 30, q = cami.getPointAt(t); c0.fromBufferAttribute(pp, i).sub(q).normalize().multiplyScalar(.072 - .035 * t).add(q); pp.setXYZ(i, c0.x, c0.y, c0.z); }
    tub.computeVertexNormals(); mesh(tub, mb, g, [0, 0, 0]);
    mesh(new THREE.SphereGeometry(.037, 12, 10), mb, g, cami.getPointAt(1).toArray());
    mesh(new THREE.TorusGeometry(.107, .01, 6, 28), mat('#7a1a1c'), g, [0, -.03, 0], [PI / 2, 0, 0], [1.06, 1.14, 1]);
    g.position.set(H.cx, H.top - .1, H.cz + .012); g.rotation.set(-.1, -.7, 0); g.scale.set(1, .85, 1); root.add(g); cap.attach(g);
  }
  if (c.barret === 'gorra') {
    const g = new THREE.Group(), mg = mat('#4a4038', { roughness: 1 });
    mesh(new THREE.SphereGeometry(.112, 24, 12, 0, 2 * PI, 0, PI / 2), mg, g, [0, 0, 0], null, [1, .5, 1.08]);
    mesh(new THREE.CylinderGeometry(.103, .103, .03, 24, 1, true), mg, g, [0, -.01, 0]);
    mesh(new THREE.CylinderGeometry(.075, .075, .01, 20, 1, false, -PI / 2, PI), mg, g, [0, -.02, .09], [.15, 0, 0], [1, 1, .8]);
    g.position.set(H.cx, H.top - .05, H.cz + .005); g.rotation.x = -.08; root.add(g); cap.attach(g);
  }
  // destral (només a la postura «Destral»)
  const ax = agafa('destral', ma); ax.visible = false;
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
  for (const h of mos) {
    const b = document.createElement('button'); b.className = 'mo' + (h ? '' : ' sense'); b.dataset.h = h ?? ''; b.title = h ?? 'Sense';
    if (h) { b.style.background = h; b.style.color = vora(h); } b.setAttribute('aria-label', nom + ' ' + (h ?? 'sense')); b.onclick = () => canvi(S.sel, camp, h); ms.append(b);
  }
  const ll = document.createElement('label'); ll.className = 'mo lliure'; ll.title = 'Color lliure'; ll.innerHTML = '<input type="color" aria-label="Color lliure">';
  const inp = ll.querySelector('input'); inp.oninput = () => canvi(S.sel, camp, inp.value); ms.append(ll);
  $('colors').append(f);
  L.push(() => {
    const v = S.cfg[S.sel][camp]; let trobat = false;
    ms.querySelectorAll('button').forEach(b => { const on = b.dataset.h === (v ?? ''); trobat ||= on; b.setAttribute('aria-pressed', on); b.textContent = on ? '✓' : (b.dataset.h ? '' : '∅'); });
    ll.setAttribute('aria-pressed', !trobat); ll.style.background = trobat ? '' : v; ll.style.color = vora(v || '#fff');
    if (ll.firstChild.nodeType === 3) ll.firstChild.remove(); if (!trobat) ll.prepend('✓'); inp.value = v || '#ffffff';
  });
}
seg('barret', BARRETS, () => S.cfg[S.sel].barret, v => canvi(S.sel, 'barret', v));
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
  let cos; roba.scene.updateMatrixWorld(true); roba.scene.traverse(o => { if (o.isSkinnedMesh && /Body/.test(o.name)) cos = o; });
  // mides en repòs (T): cinturó a y≈1.07, espatlles a y≈1.5, mànigues més enllà de |x|≈0.21
  const geoFaixa = closca(cos, v => v.y > .995 && v.y < 1.135, .011);
  // armilla pintada sobre la camisa: un valor per vèrtex (1 = dins l'armilla), sense obertura al davant
  // (es guarda la posició de repòs de cada vèrtex i el tall es decideix píxel a píxel al shader)
  { const G = cos.geometry, P = G.attributes.position, V = new THREE.Vector3(), a = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) { cos.getVertexPosition(i, V); V.applyMatrix4(cos.matrixWorld); V.toArray(a, i * 3); }
    G.setAttribute('repos', new THREE.BufferAttribute(a, 3)); }
  // franja de dalt per al model B: closca del crani, del front fins on neix la trena, pentinada enrere
  let crani; cap.scene.updateMatrixWorld(true); cap.scene.traverse(o => { if (o.isSkinnedMesh && /Superhero/.test(o.material.name)) crani = o; });
  const geoCresta = closca(crani, v => Math.abs(v.x) < .042 - Math.max(0, capBox.cz - v.z) * .1 && (v.y > capBox.top - .065 || (v.z < capBox.cz - .03 && v.y > capBox.top - .15)), .006);
  // perfil de l'esquena (crani i cos) a la línia del mig: z mínima per franges d'alçada
  { const fr = {}, V = new THREE.Vector3(), pas = .02;
    for (const m of [crani, cos]) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { m.getVertexPosition(i, V); V.applyMatrix4(m.matrixWorld);
      if (Math.abs(V.x) > .06) continue; const k = Math.round(V.y / pas); fr[k] = Math.min(fr[k] ?? 9, V.z); } }
    capBox.perfil = y => { const k = Math.round(y / pas); for (let d = 0; d < 4; d++) { const v = Math.min(fr[k - d] ?? 9, fr[k + d] ?? 9); if (v < 9) return v; } return capBox.back; }; }
  BASE = { crani, geoCresta, roba, cap, barba, llarg, rapat, curt, capBox, cos, geoFaixa };
  { const r = cloneSk(roba.scene); let s2; r.traverse(o => { if (o.isSkinnedMesh) s2 = o.skeleton; }); calculaPuny(r, s2, CLIPS.TreeChopping_Loop); }
  window.__visor.capBox = capBox; window.__visor.BASE = BASE;
  $('carrega').remove();
  for (const k of KEYS) refes(k);
  window.__visor.llest = true;
})().catch(e => { $('carrega').textContent = 'No s\'han pogut carregar els models: ' + e.message; console.error(e); });
