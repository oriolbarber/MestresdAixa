/* ==========================================================================
   g05 · MESTRES D'AIXA: protagonistes i mestre d'aixa amb models de Quaternius (CC0)
   Una sola malla amb esquelet (roba de pagès), el cap d'un altre model, cabells i animacions reals.
   Hi afegim per codi les ulleres, la trena, la barba llarga, la faixa, els barrets i les eines.
   Ve del visor aprovat per l'Oriol (prototips/protagonistes-3d/visor.js); els .glb són a models/ i
   el vendor del joc (vendor.js) els incrusta a l'HTML com a bytes (window.GLB).
   ========================================================================== */
const { GLTFLoader, cloneSk } = window.TX;
const QT = { B: null, CLIPS: {}, PUNY: null };
const QT_ANIM = { quiet: 'Idle_Loop', caminar: 'Walk_Loop', corre: 'Jog_Fwd_Loop', parla: 'Idle_Talking_Loop', bracos: 'Idle_FoldArms_Loop', esprint: 'Sprint_Loop', destral: 'TreeChopping_Loop', agenollat: 'Fixing_Kneeling', planta: 'Farm_PlantSeed' };
const PELL_BASE = '#c68f6a'; // to mitjà de la textura de la pell (la tenyim multiplicant-ne el color)
const qmat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...o });
function qmesh(geo, m, par, p, r, s) { const o = new THREE.Mesh(geo, m); o.castShadow = true; o.receiveShadow = true; if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s) o.scale.set(...s); par.add(o); return o; }
const qpeces = g => { const a = []; g.scene.traverse(o => { if (o.isSkinnedMesh) a.push(o); }); return a; };

/* ----- Tenyir la roba: la textura és pintada; la separem per zones i lluminositat (es conserva l'ombrejat) ----- */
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
// Peça nova feta a partir d'una peça existent (mateixos triangles i pesos), desplaçada cap enfora: s'adapta al cos i es mou amb ell
function closca(src, filtre, gruix) {
  const Gm = src.geometry, Pp = Gm.attributes.position, N = Gm.attributes.normal, I = Gm.index.array, V = new THREE.Vector3(), ok = new Uint8Array(Pp.count);
  for (let i = 0; i < Pp.count; i++) { src.getVertexPosition(i, V); V.applyMatrix4(src.matrixWorld); ok[i] = filtre(V) ? 1 : 0; }
  const g = new THREE.BufferGeometry();
  for (const k of ['skinIndex', 'skinWeight', 'normal']) g.setAttribute(k, Gm.attributes[k]);
  const pos = new Float32Array(Pp.count * 3); for (let i = 0; i < Pp.count; i++) { pos[i * 3] = Pp.getX(i) + N.getX(i) * gruix; pos[i * 3 + 1] = Pp.getY(i) + N.getY(i) * gruix; pos[i * 3 + 2] = Pp.getZ(i) + N.getZ(i) * gruix; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const out = []; for (let i = 0; i < I.length; i += 3) if (ok[I[i]] && ok[I[i + 1]] && ok[I[i + 2]]) out.push(I[i], I[i + 1], I[i + 2]);
  g.setIndex(out); g.computeBoundingSphere(); return g;
}

/* ----- Eines: peces a banda amb el punt d'agafada a l'origen, mànec al llarg de +Y i tall cap a +X -----
   El puny (centre i orientació) es calcula un sol cop dels ossos dels dits: qualsevol eina queda ben agafada. */
const EINES = {
  destral() {
    const g = new THREE.Group(), fusta = qmat('#8a5a32', { roughness: .8 }), fe = qmat('#8f8f8f', { roughness: .3, metalness: .9 });
    qmesh(new THREE.CylinderGeometry(.016, .019, .72, 10), fusta, g, [0, .26, 0]); qmesh(new THREE.SphereGeometry(.022, 10, 8), fusta, g, [0, -.1, 0], null, [1, .7, 1]);
    qmesh(new THREE.BoxGeometry(.06, .07, .05), fe, g, [-.005, .58, 0]);
    const fulla = new THREE.Shape([[0, -.035], [.1, -.06], [.115, 0], [.1, .06], [0, .035]].map(a => new THREE.Vector2(...a)));
    qmesh(new THREE.ExtrudeGeometry(fulla, { depth: .012, bevelEnabled: false }), fe, g, [.02, .58, -.006]); return g;
  },
};
function calculaPuny(root, sk, clip) {
  const mx = new THREE.AnimationMixer(root); mx.clipAction(clip).play(); mx.update(.18); root.updateMatrixWorld(true);
  const os = n => sk.bones.find(b => b.name === n), w = n => os(n).getWorldPosition(new THREE.Vector3());
  const inv = new THREE.Matrix4().copy(os('hand_r').matrixWorld).invert(), loc = v => v.clone().applyMatrix4(inv);
  const c = new THREE.Vector3(); for (const d of ['index', 'middle', 'ring']) c.add(loc(w(d + '_01_r'))).add(loc(w(d + '_03_r')));
  c.multiplyScalar(1 / 6);
  const y = loc(w('index_01_r')).sub(loc(w('pinky_01_r'))).normalize(), x = loc(w('middle_02_r')).sub(c); x.addScaledVector(y, -x.dot(y)).normalize();
  QT.PUNY = { c, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y))) };
  mx.stopAllAction(); mx.uncacheRoot(root);
}
function agafa(nom, os) { const g = EINES[nom](); g.position.copy(QT.PUNY.c); g.quaternion.copy(QT.PUNY.q); os.add(g); return g; }

/* ----- Construcció d'un personatge: M = aspecte (PROTA[k] o MESTRE_LOOK), c = colors i mides ----- */
function construeix(M, c) {
  const B = QT.B, root = cloneSk(B.roba.scene);
  let sk; root.traverse(o => { if (o.isSkinnedMesh) { sk = o.skeleton; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
  const os = n => sk.bones.find(b => b.name === n), mats = { pell: [], cabell: [] };
  root.traverse(o => {
    if (!o.isSkinnedMesh) return; o.material = o.material.clone();
    if (/Regular_Male/.test(o.material.name)) mats.pell.push(o.material);
    else tenyeix(o.material, /Body/.test(o.name) ? 'camisa' : /Legs/.test(o.name) ? 'pantalons' : 'cuir', c);
  });
  const lliga = (n, src) => { n.castShadow = n.receiveShadow = true; n.frustumCulled = false; root.add(n); n.bind(new THREE.Skeleton(sk.bones, src.skeleton.boneInverses), src.bindMatrix); return n; };
  lliga(new THREE.SkinnedMesh(B.geoFaixa, qmat(c.faixa, { roughness: .95, side: THREE.DoubleSide })), B.cos);
  const afegeix = (g, tipus) => {
    for (const m of qpeces(g)) {
      const n = lliga(new THREE.SkinnedMesh(m.geometry, m.material.clone()), m); n.name = m.name; if (g === B.rapat) n.userData.rasat = 1;
      if (tipus === 'cap') { if (/Hair/.test(n.material.name)) mats.cabell.push(n.material); else if (/Superhero/.test(n.material.name)) mats.pell.push(n.material); }
      else mats.cabell.push(n.material);
    }
  };
  afegeix(B.cap, 'cap');
  if (M.cabell && c.barret === 'cap') afegeix(B[M.cabell]); // amb barret, el cabell queda amagat a sota
  if (M.cresta && c.barret === 'cap') { // laterals rapats: a dalt, una franja de cabell pentinat enrere
    const mc = qmat(c.cabell, { roughness: .9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); mats.cabell.push(mc);
    lliga(new THREE.SkinnedMesh(B.geoCresta, mc), B.crani).receiveShadow = false;
  }
  if (M.barba) afegeix(B.barba);
  const pb = new THREE.Color(PELL_BASE), pell = new THREE.Color(c.pell); pell.setRGB(pell.r / pb.r, pell.g / pb.g, pell.b / pb.b);
  for (const m of mats.pell) m.color.copy(pell);
  for (const m of mats.cabell) { m.color.set(c.cabell); if (m.map) m.color.multiplyScalar(1.15); }
  if (M.cresta) root.traverse(o => { if (o.isSkinnedMesh && o.userData.rasat) o.material.color.copy(new THREE.Color(c.cabell).lerp(new THREE.Color(c.pell), .55)); });
  // accessoris: es col·loquen en la postura de repòs i després es lliguen a l'os del cap
  root.updateMatrixWorld(true);
  const cap = os('Head'), Hc = B.capBox, metall = qmat('#4a4038', { roughness: .35, metalness: .8 });
  const montura = (am, al, rc) => {
    const pts = [], n = 10, hx = am / 2 - rc, hy = al / 2 - rc;
    for (const [cx, cy, a0] of [[hx, hy, 0], [-hx, hy, PI / 2], [-hx, -hy, PI], [hx, -hy, 3 * PI / 2]])
      for (let i = 0; i <= n; i++) { const a = a0 + i / n * PI / 2; pts.push(new THREE.Vector3(cx + Math.cos(a) * rc, cy + Math.sin(a) * rc, 0)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, .0028, 6, true);
  };
  const fesUlleres = (y, z, rx, grans) => {
    const g = new THREE.Group(), sep = grans ? .036 : .032;
    for (const s of [-1, 1]) {
      qmesh(grans ? montura(.047, .037, .015) : new THREE.TorusGeometry(.0195, .0026, 8, 24), metall, g, [s * sep, 0, 0], grans ? [0, 0, s * .04] : null);
      qmesh(new THREE.BoxGeometry(.003, .003, .1), metall, g, [s * (sep + (grans ? .026 : .024)), .003, -.05]);
    }
    qmesh(new THREE.TorusGeometry(.009, .0025, 6, 12, PI), metall, g, [0, .002, 0]);
    g.position.set(Hc.cx, y, z); g.rotation.x = rx; root.add(g); cap.attach(g);
  };
  if (M.ulleres === 'posades') fesUlleres(Hc.ulls + .004, Hc.front + .009, 0, true);
  if (M.ulleres === 'diadema') fesUlleres(Hc.top + .012, Hc.cz + .045, -.95);
  if (M.trena) { // neix a la coroneta, ressegueix el clatell i baixa per l'esquena, enganxada al perfil
    const mc = qmat(c.cabell, { roughness: .9 }), g = new THREE.Group();
    const cami = new THREE.CatmullRomCurve3([-.11, -.14, -.17, -.21, -.25, -.31, -.38, -.45].map((y, i) => new THREE.Vector3(Hc.cx, Hc.top + y, Hc.perfil(Hc.top + y) - (i ? .01 : .002))));
    qmesh(new THREE.TubeGeometry(cami, 40, .007, 8), mc, g);
    const N = 30, tg = new THREE.Vector3(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), p = cami.getPointAt(t), r = (.0135 - t * .004) * Math.min(1, .55 + t * 6), s = i % 2 ? 1 : -1;
      cami.getTangentAt(t, tg); q.setFromUnitVectors(up, tg.negate());
      const b = qmesh(new THREE.SphereGeometry(r, 12, 8), mc, g, [p.x + s * r * .45, p.y, p.z]); b.quaternion.copy(q); b.rotateZ(s * .6); b.scale.set(.85, 1.9, .75);
    }
    const fi = cami.getPointAt(1);
    qmesh(new THREE.CylinderGeometry(.0075, .0075, .014, 10), qmat('#5a3a22'), g, [fi.x, fi.y - .012, fi.z]); qmesh(new THREE.ConeGeometry(.01, .045, 10), mc, g, [fi.x, fi.y - .04, fi.z], [PI, 0, 0]);
    root.add(g); cap.attach(g);
  }
  if (M.barba === 'llarga') { // ~20 cm: flocs que neixen de la mandíbula i la barbeta i baixen fins al pit
    const g = new THREE.Group(), base = new THREE.Color(c.cabell);
    [[-.062, .14, .025, 1.0], [-.042, .19, .028, 1.1], [-.02, .215, .03, .95], [0, .2, .032, 1.05], [.022, .22, .03, .9], [.043, .18, .028, 1.08], [.063, .13, .024, .97], [-.03, .16, .026, 1.03], [.03, .165, .026, .93], [0, .14, .03, 1.12]].forEach(([x0, llarg, r0, to], i) => {
      const y0 = 1.6 - Math.abs(x0) * .5, z0 = .062 + (i > 6 ? .012 : 0) - Math.abs(x0) * .35;
      const cami = new THREE.CatmullRomCurve3([new THREE.Vector3(x0, y0 + .02, z0 - .01), new THREE.Vector3(x0 * .9, y0 - .03, z0 + .02), new THREE.Vector3(x0 * .6, y0 - llarg * .55, z0 + .05), new THREE.Vector3(x0 * .25 + (i % 3 - 1) * .006, y0 - llarg, z0 + .06)]);
      const tub = new THREE.TubeGeometry(cami, 24, 1, 8), pp = tub.attributes.position, q = new THREE.Vector3(), d = new THREE.Vector3();
      for (let k = 0; k < pp.count; k++) { const t = Math.floor(k / 9) / 24, cc = cami.getPointAt(t); d.fromBufferAttribute(pp, k).sub(cc).normalize();
        const r = r0 * (t < .15 ? .7 + 2 * t : 1 - .85 * ((t - .15) / .85) ** 1.3); q.copy(cc).addScaledVector(d, r); pp.setXYZ(k, q.x, q.y, q.z - d.z * r * .35); }
      tub.computeVertexNormals(); qmesh(tub, qmat(base.clone().multiplyScalar(to), { roughness: .95 }), g);
    });
    root.add(g); cap.attach(g);
  }
  { const g = new THREE.Group(), mf = qmat(c.faixa, { roughness: .95 }); // cues de la faixa, al costat esquerre
    qmesh(new THREE.BoxGeometry(.07, .2, .012), mf, g, [0, -.1, 0], [0, 0, .06]); qmesh(new THREE.BoxGeometry(.06, .16, .012), mf, g, [.03, -.08, -.01], [0, .2, -.08]);
    g.position.set(.17, 1.02, .02); g.rotation.y = .9; root.add(g); os('pelvis').attach(g); }
  if (c.barret === 'barretina') {
    const g = new THREE.Group(), mb = qmat('#a8282a', { roughness: 1 });
    qmesh(new THREE.CylinderGeometry(.108, .106, .05, 24, 1, true), mb, g, [0, -.01, 0], null, [1.06, 1, 1.14]);
    qmesh(new THREE.SphereGeometry(.108, 24, 12, 0, 2 * PI, 0, PI / 2), mb, g, [0, 0, 0], null, [1.06, 1.25, 1.14]);
    const cami = new THREE.CatmullRomCurve3([[0, .07, 0], [.01, .13, 0], [.05, .165, 0], [.1, .155, 0], [.135, .11, 0], [.15, .06, 0]].map(a => new THREE.Vector3(...a)));
    const tub = new THREE.TubeGeometry(cami, 30, 1, 14), pp = tub.attributes.position, c0 = new THREE.Vector3();
    for (let i = 0; i < pp.count; i++) { const t = Math.floor(i / 15) / 30, q = cami.getPointAt(t); c0.fromBufferAttribute(pp, i).sub(q).normalize().multiplyScalar(.072 - .035 * t).add(q); pp.setXYZ(i, c0.x, c0.y, c0.z); }
    tub.computeVertexNormals(); qmesh(tub, mb, g);
    qmesh(new THREE.SphereGeometry(.037, 12, 10), mb, g, cami.getPointAt(1).toArray());
    qmesh(new THREE.TorusGeometry(.107, .01, 6, 28), qmat('#7a1a1c'), g, [0, -.03, 0], [PI / 2, 0, 0], [1.06, 1.14, 1]);
    g.position.set(Hc.cx, Hc.top - .1, Hc.cz + .012); g.rotation.set(-.1, -.7, 0); g.scale.set(1, .85, 1); root.add(g); cap.attach(g);
  }
  if (c.barret === 'gorra') {
    const g = new THREE.Group(), mg = qmat('#4a4038', { roughness: 1 });
    qmesh(new THREE.SphereGeometry(.112, 24, 12, 0, 2 * PI, 0, PI / 2), mg, g, [0, 0, 0], null, [1, .5, 1.08]);
    qmesh(new THREE.CylinderGeometry(.103, .103, .03, 24, 1, true), mg, g, [0, -.01, 0]);
    qmesh(new THREE.CylinderGeometry(.075, .075, .01, 20, 1, false, -PI / 2, PI), mg, g, [0, -.02, .09], [.15, 0, 0], [1, 1, .8]);
    g.position.set(Hc.cx, Hc.top - .05, Hc.cz + .005); g.rotation.x = -.08; root.add(g); cap.attach(g);
  }
  const ax = agafa('destral', os('hand_r')); ax.visible = false; // la destral: es veu mentre es tala (g07_tala.js)
  root.scale.set(c.alcada * c.cos, c.alcada, c.alcada * c.cos);
  const mixer = new THREE.AnimationMixer(root), acc = {};
  for (const k in QT_ANIM) acc[k] = mixer.clipAction(QT.CLIPS[QT_ANIM[k]]);
  for (const k of ['destral', 'planta']) { acc[k].setLoop(THREE.LoopOnce); acc[k].clampWhenFinished = true; } // un cop de destral o una plantada per vegada (I.cop)
  return { root, mixer, acc, ax, cur: null };
}

/* ----- Càrrega dels .glb incrustats (asíncrona: comença en carregar la pàgina) ----- */
QT.ready = (async () => {
  const loader = new GLTFLoader();
  const llegeix = u8 => new Promise((ok, ko) => loader.parse(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength), '', ok, ko));
  const K = ['roba', 'cap', 'barba', 'llarg', 'rapat', 'curt', 'anim1', 'anim2'], L = await Promise.all(K.map(k => llegeix(window.GLB[k]))), B = {};
  K.forEach((k, i) => B[k] = L[i]);
  for (const cl of [...B.anim1.animations, ...B.anim2.animations]) QT.CLIPS[cl.name] = cl;
  // del cos del model de cap només en fem servir el cap: fora els triangles que no depenen del coll o del cap
  B.cap.scene.traverse(o => {
    if (!o.isSkinnedMesh || !/Superhero/.test(o.material.name)) return;
    const Gm = o.geometry, J = Gm.attributes.skinIndex, Wt = Gm.attributes.skinWeight, I = Gm.index.array;
    const C = (a, v, k) => [a.getX, a.getY, a.getZ, a.getW][k].call(a, v), esCap = v => { let h = 0; for (let k = 0; k < 4; k++) if (/^(Head|neck_01)$/.test(o.skeleton.bones[C(J, v, k)].name)) h += C(Wt, v, k); return h > .35; };
    const out = []; for (let i = 0; i < I.length; i += 3) if (esCap(I[i]) && esCap(I[i + 1]) && esCap(I[i + 2])) out.push(I[i], I[i + 1], I[i + 2]);
    Gm.setIndex(out);
  });
  // caixa del cap en repòs (en coordenades del personatge), per col·locar ulleres, trena i barrets
  const tmp = cloneSk(B.roba.scene); let sk; tmp.traverse(o => { if (o.isSkinnedMesh) sk = o.skeleton; });
  const caixa = new THREE.Box3(), ulls = new THREE.Box3();
  for (const m of qpeces(B.cap)) {
    const n = new THREE.SkinnedMesh(m.geometry, m.material); tmp.add(n); n.bind(new THREE.Skeleton(sk.bones, m.skeleton.boneInverses), m.bindMatrix);
    tmp.updateMatrixWorld(true); n.computeBoundingBox(); const b = n.boundingBox.clone().applyMatrix4(n.matrixWorld);
    if (/Eyes/i.test(m.material.name)) ulls.union(b); else if (/Superhero/.test(m.material.name)) caixa.union(b);
  }
  const capBox = { cx: (caixa.min.x + caixa.max.x) / 2, cz: (caixa.min.z + caixa.max.z) / 2, top: caixa.max.y, back: caixa.min.z, front: ulls.max.z, ulls: (ulls.min.y + ulls.max.y) / 2 };
  let cos; B.roba.scene.updateMatrixWorld(true); B.roba.scene.traverse(o => { if (o.isSkinnedMesh && /Body/.test(o.name)) cos = o; });
  const geoFaixa = closca(cos, v => v.y > .995 && v.y < 1.135, .011);
  // armilla pintada sobre la camisa: es guarda la posició de repòs de cada vèrtex i el tall es decideix al shader
  { const Gm = cos.geometry, Pp = Gm.attributes.position, V = new THREE.Vector3(), a = new Float32Array(Pp.count * 3);
    for (let i = 0; i < Pp.count; i++) { cos.getVertexPosition(i, V); V.applyMatrix4(cos.matrixWorld); V.toArray(a, i * 3); }
    Gm.setAttribute('repos', new THREE.BufferAttribute(a, 3)); }
  let crani; B.cap.scene.updateMatrixWorld(true); B.cap.scene.traverse(o => { if (o.isSkinnedMesh && /Superhero/.test(o.material.name)) crani = o; });
  const geoCresta = closca(crani, v => Math.abs(v.x) < .042 - Math.max(0, capBox.cz - v.z) * .1 && (v.y > capBox.top - .065 || (v.z < capBox.cz - .03 && v.y > capBox.top - .15)), .006);
  { const fr = {}, V = new THREE.Vector3(), pas = .02; // perfil de l'esquena (crani i cos) a la línia del mig
    for (const m of [crani, cos]) { const Pp = m.geometry.attributes.position; for (let i = 0; i < Pp.count; i++) { m.getVertexPosition(i, V); V.applyMatrix4(m.matrixWorld);
      if (Math.abs(V.x) > .06) continue; const k = Math.round(V.y / pas); fr[k] = Math.min(fr[k] ?? 9, V.z); } }
    capBox.perfil = y => { const k = Math.round(y / pas); for (let d = 0; d < 4; d++) { const v = Math.min(fr[k - d] ?? 9, fr[k + d] ?? 9); if (v < 9) return v; } return capBox.back; }; }
  Object.assign(B, { capBox, cos, crani, geoFaixa, geoCresta }); QT.B = B;
  { const r = cloneSk(B.roba.scene); let s2; r.traverse(o => { if (o.isSkinnedMesh) s2 = o.skeleton; }); calculaPuny(r, s2, QT.CLIPS.TreeChopping_Loop); }
  return true;
})();
QT.ready.catch(e => console.error('Models dels personatges:', e));

/* ----- Integració amb el motor: un model buit de tipus 'qt' que porta el personatge a dins (I.Q) ----- */
MB.aprenent = () => { const g = new THREE.Group(); g.userData.kind = 'qt'; return g; };
MB.mestre = MB.aprenent;
function vesteix(I, M, c) { if (I.Q) I.root.remove(I.Q.root); I.Q = construeix(M, c); I.root.add(I.Q.root); I.lt = null; return I.Q; }
