/* ==========================================================================
   g08 · MESTRES D'AIXA: talar amb la destral, arrossegar els troncs a la drassana i replantar (T7)
   - Minijoc d'un gest (disseny §12.3): una agulla va i ve; cal picar quan és a la zona bona. La precisió decideix
     cap on cau l'arbre (lluny del jugador si els cops són nets, de través si no) i la qualitat del tronc.
   - Només es talen els arbres madurs (anella blanca). El tronc s'arrossega amb una corda fins a la pila de la drassana.
   - A cada soca s'hi pot plantar un plançó, que creix mentre es fa feina (cada tronc portat a la pila), sense rellotge.
   Estat desat (P): encarrec · talats {índex: -1 soca | feina en què s'hi va plantar} · troncs [a terra] · arr (arrossegant)
   · fusta [a la drassana: { sp, q, l, v: 1 = verda }] · feina
   ========================================================================== */
hook('newPlayer', p => Object.assign(p, { encarrec: 0, talats: {}, troncs: [], arr: null, fusta: [], feina: 0 }));

const TALA = { on: 0, a: null, x: 0, dir: 1, c: .5, hw: .1, sw: 0, imp: -1, p: 0, ml: 0 }, PLANTA = { t: 0, a: null };
const BOSC = { soques: new Map(), plancons: new Map(), troncs: [], arr: null, caient: [], pila: null };
const IMPACTE = .42; // segons des que comença el cop de l'animació fins que la destral toca el tronc
const PILA = { x: DRP.troncs.x, z: DRP.troncs.z + 3.6 };
// la pila fa nosa només on hi ha troncs: cinc cercles al llarg dels troncs (fan fins a 6 m) i una caixa per al tronc que s'arrossega
const PILA_O = [-2.2, -1.1, 0, 1.1, 2.2].map(dx => { const o = obst(PILA.x + dx, PILA.z + .15, 1.5); o[3] = 1; return o; });
PILA.box = null;

/* ----- Peces 3D: tronc (al llarg de l'eix X), soca i plançó ----- */
const MATF = {}; const matF = c => MATF[c] || (MATF[c] = new THREE.MeshLambertMaterial({ color: c, flatShading: true }));
// fusta verda (T8): el cor del tronc és més pàl·lid i verdós
const corF = (F, verda) => verda ? new THREE.Color(F.cor).lerp(new THREE.Color(0xa8b070), .4).getHex() : F.cor;
function troncMesh(sp, l, verda) {
  const F = FUSTA[sp], g = new THREE.Group(), r = F.r;
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r * .92, r, l, 9), matF(F.escorca)); c.rotation.z = PI / 2; g.add(c);
  for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.CircleGeometry(r * .9, 9), matF(corF(F, verda))); d.position.x = s * (l / 2 + .005); d.rotation.y = s * PI / 2; g.add(d); }
  g.traverse(o => { o.castShadow = o.receiveShadow = true; }); return g;
}
function socaMesh(a) {
  const F = FUSTA[a.sp], r = (a.sp === 'pi' ? .3 : .5) * a.s, g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r * .95, r * 1.1, .4, 9), matF(F.escorca)); c.position.y = .1; g.add(c);
  const d = new THREE.Mesh(new THREE.CircleGeometry(r * .9, 9), matF(F.cor)); d.rotation.x = -PI / 2; d.position.y = .305; g.add(d);
  g.position.set(a.x, H(a.x, a.z), a.z); g.traverse(o => { o.castShadow = o.receiveShadow = true; }); sc.add(g); return g;
}
const GEO_ARBRE = {}; const geoArbre = a => GEO_ARBRE[a.sp + a.v] || (GEO_ARBRE[a.sp + a.v] = arbreGeo(a.sp, a.v));
function arbreMesh(a, k) { const m = new THREE.Mesh(geoArbre(a), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, color: a.it.c })); m.scale.setScalar(a.s * k); m.rotation.y = a.it.ry; m.castShadow = true; return m; }
// un tronc posat entre dos punts (extrems a terra): serveix per als de terra i per al que s'arrossega
const _tv = new THREE.Vector3(), _tx = new THREE.Vector3(1, 0, 0);
function posaTronc(g, ax, ay, az, bx, by, bz) { g.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); g.quaternion.setFromUnitVectors(_tx, _tv.set(bx - ax, by - ay, bz - az).normalize()); }
function trocATerra(t) { const g = troncMesh(t.sp, t.l); posaATerra(g, t); sc.add(g); return g; }
function posaATerra(g, t) {
  const r = FUSTA[t.sp].r, dx = Math.cos(t.a) * t.l / 2, dz = Math.sin(t.a) * t.l / 2;
  posaTronc(g, t.x - dx, H(t.x - dx, t.z - dz) + r, t.z - dz, t.x + dx, H(t.x + dx, t.z + dz) + r, t.z + dz); g.rotateX(t.gir || 0);
}
// pendent del terra (desnivell per metre) en x i en z
const pend = (x, z) => [(H(x + .5, z) - H(x - .5, z)), (H(x, z + .5) - H(x, z - .5))];
// troncs a terra en un vessant: si són de través, rodolen avall (giren sobre el seu eix) fins que el terra és més pla o arriben a l'aigua
function updRodola(dt) {
  P.troncs.forEach((t, i) => {
    const [gx, gz] = pend(t.x, t.z), nx = -Math.sin(t.a), nz = Math.cos(t.a), g = gx * nx + gz * nz; // pendent de través
    const v0 = t.v || 0, sin = Math.abs(g) / Math.sqrt(1 + g * g); // velocitat al llarg del pendent (m/s)
    t.v = Math.abs(g) > PENDENT.rodola || v0 > 0 ? clamp(v0 + (9.8 * sin / 1.5 - PENDENT.frec) * dt, 0, PENDENT.vmax) : 0;
    if (!t.v) { if (v0) { t.so = 0; autosave(); } return; }
    const s = g > 0 ? -1 : 1, h = t.v * dt / Math.sqrt(1 + g * g), x2 = t.x + nx * s * h, z2 = t.z + nz * s * h; // h: avanç en planta
    if (H(x2, z2) < WL + .2 || !walkable(x2, z2)) { t.v = 0; t.so = 0; autosave(); return; }
    t.x = x2; t.z = z2; t.gir = ((t.gir || 0) + s * t.v * dt / FUSTA[t.sp].r) % (PI * 2); // rodar sense lliscar: angle = distància / radi posaATerra(BOSC.troncs[i], t);
    if (Math.random() < dt * 8) spark(t.x, H(t.x, t.z) + .1, t.z, rr(-.3, .3), .4, rr(-.3, .3), 0xa89878, .3, .6, 0, 2);
    if (!t.so && t.v > 1) { t.so = 1; so('terra'); say(tr(['El tronc rodola pel pendent!', '¡El tronco rueda por la pendiente!']), 2); }
  });
}

/* ----- Arbres de la instància: amagar-los (talats) o tornar-los a posar (han crescut) ----- */
const _td = new THREE.Object3D(), _tm0 = new THREE.Matrix4().makeScale(0, 0, 0), _tm1 = new THREE.Matrix4();
function posaArbre(a, vis, wob = 0) {
  const it = a.it; if (!it.m) return;
  if (vis) { _td.position.set(it.x, it.y, it.z); _td.rotation.set(wob, it.ry, wob * .6); _td.scale.setScalar(it.s); _td.updateMatrix(); it.m.setMatrixAt(it.i, _td.matrix); }
  else it.m.setMatrixAt(it.i, _tm0);
  it.m.instanceMatrix.needsUpdate = true;
  if (a.mk && a.mk.m && !wob) { a.mk.m.setMatrixAt(a.mk.i, vis ? _tm1.compose(_tv.set(a.mk.x, a.mk.y, a.mk.z), a.mk.q, new THREE.Vector3(a.mk.s, 1, a.mk.s)) : _tm0); a.mk.m.instanceMatrix.needsUpdate = true; }
  a.o[2] = vis ? a.or : .4; // la soca encara fa nosa, però menys
  a.fet = vis ? 0 : 1;
}

/* ----- Estat del bosc segons la partida (en començar o carregar) ----- */
function netejaBosc() {
  for (const m of [...BOSC.soques.values(), ...BOSC.plancons.values(), ...BOSC.troncs, ...BOSC.caient.map(c => c.g)]) sc.remove(m);
  if (BOSC.arr) { sc.remove(BOSC.arr.g); sc.remove(BOSC.arr.corda); }
  BOSC.soques.clear(); BOSC.plancons.clear(); BOSC.troncs = []; BOSC.caient = []; BOSC.arr = null;
  for (const a of ARBRES) { if (a.fet) posaArbre(a, true); a.cops = 0; a.qs = []; }
  aturaTala(); PLANTA.t = 0;
}
function aplicaBosc() {
  netejaBosc(); if (!P) return;
  P.talats = P.talats || {}; P.troncs = P.troncs || []; P.fusta = P.fusta || [];
  for (const k in P.talats) { const a = ARBRES[k]; if (!a) { delete P.talats[k]; continue; } posaArbre(a, false); BOSC.soques.set(a, socaMesh(a)); }
  creixBosc(true);
  BOSC.troncs = P.troncs.map(trocATerra);
  if (P.arr) agafaTronc(P.arr, P.x - Math.cos(P.a) * (1 + P.arr.l / 2), P.z - Math.sin(P.a) * (1 + P.arr.l / 2), P.a);
  fesPila(); aplicaBanc(); // T8: la peça dels cavallets, les peces fetes i la fusta que ja és seca
}
hook('reset', netejaBosc);

/* ----- Plançons: creixen amb la feina feta; quan són madurs, l'arbre torna a ser-hi (i es pot tornar a talar) ----- */
const plancoPos = a => [a.x + .7, a.z + .4];
function creixBosc(callat) {
  for (const k in P.talats) {
    const a = ARBRES[k], f = P.talats[k] < 0 ? -1 : P.feina - P.talats[k];
    if (f < 0) continue;
    if (f >= CREIX.madur) {
      delete P.talats[k]; posaArbre(a, true); a.cops = 0; a.qs = [];
      for (const M of [BOSC.soques, BOSC.plancons]) if (M.has(a)) { sc.remove(M.get(a)); M.delete(a); }
      if (!callat) banner(tr(['El bosc creix', 'El bosque crece']), tr(['Un plançó de ' + tr(FUSTA[a.sp].n).toLowerCase() + ' ja és un arbre madur', 'Un plantón de ' + tr(FUSTA[a.sp].n).toLowerCase() + ' ya es un árbol maduro']), 3);
      continue;
    }
    let m = BOSC.plancons.get(a); if (!m) { m = arbreMesh(a, 1); const [x, z] = plancoPos(a); m.position.set(x, H(x, z) - .1, z); sc.add(m); BOSC.plancons.set(a, m); }
    m.scale.setScalar(a.s * lerp(.12, .75, f / CREIX.madur));
  }
}
const madursQueden = sp => ARBRES.filter(a => a.madur && !a.fet && a.sp === sp).length;

/* ----- Minijoc de la destral ----- */
// ajust «gest net = complement» (disseny §13): la zona bona pot ser més ampla o més estreta
setOpt('game', ['mini', ['Precisió dels minijocs', 'Precisión de los minijuegos'], 's', [['Fàcil', 'Fácil'], ['Normal', 'Normal'], ['Exigent', 'Exigente']]], 'lang');
if (OPT.mini == null) OPT.mini = 1;
const tUIel = document.createElement('div'); tUIel.id = 'tala'; tUIel.hidden = true;
tUIel.innerHTML = '<div class="tt"></div><div class="bar"><i></i><b></b></div><div class="ts"></div>';
document.body.appendChild(tUIel);
const talaCss = document.createElement('style');
talaCss.textContent = `#tala{position:fixed;left:50%;bottom:27%;transform:translateX(-50%);z-index:5;width:calc(380px*var(--ui));padding:12px 16px 10px;background:#1a140ecc;border:1px solid #c8a35a88;border-radius:10px;text-align:center;pointer-events:none;font-family:var(--fb);color:#f1e6cc}
#tala .tt{font:700 calc(15px*var(--ui)) var(--fh);letter-spacing:.12em;color:#f4e3b8;margin-bottom:8px}
#tala .bar{position:relative;height:calc(22px*var(--ui));background:linear-gradient(90deg,#5a3a24,#7a5634 50%,#5a3a24);border-radius:5px;overflow:hidden;box-shadow:inset 0 0 6px #000}
#tala .bar i{position:absolute;top:0;bottom:0;background:#8fc46aaa;border-left:2px solid #d9f2b8;border-right:2px solid #d9f2b8}
#tala .bar b{position:absolute;top:-2px;bottom:-2px;width:4px;margin-left:-2px;background:#fff;box-shadow:0 0 6px #fff}
#tala .ts{font-size:calc(14px*var(--ui));margin-top:7px;color:#e0d2b0;min-height:1.3em}#tala .ts.bo{color:#b8ec8a}#tala .ts.mal{color:#f0a070}`;
document.head.appendChild(talaCss);
const tUI = { tt: tUIel.querySelector('.tt'), zona: tUIel.querySelector('i'), ag: tUIel.querySelector('b'), ts: tUIel.querySelector('.ts') };
function textTala(msg, cls) {
  const a = TALA.a, F = FUSTA[a.sp];
  tUI.tt.textContent = (tr(['Talar un ', 'Talar un ']) + tr(F.n).toLowerCase() + ' · ' + a.cops + ' / ' + F.cops).toUpperCase();
  tUI.ts.textContent = msg || (OPT.touch ? tr(['Toca el botó d\'acció quan l\'agulla sigui a la zona verda', 'Toca el botón de acción cuando la aguja esté en la zona verde'])
    : tr(['Prem E, espai o clic quan l\'agulla sigui a la zona verda · moure\'s per plegar', 'Pulsa E, espacio o clic cuando la aguja esté en la zona verde · moverse para parar']));
  tUI.ts.className = 'ts ' + (cls || '');
}
function novaZona() { const F = FUSTA[TALA.a.sp]; TALA.hw = F.zona * MINI_ZONA[OPT.mini ?? 1] * millora('destral') / 2; // destral nova (botiga, T9)
  TALA.c = rr(.18 + TALA.hw, .82 - TALA.hw); tUI.zona.style.left = (TALA.c - TALA.hw) * 100 + '%'; tUI.zona.style.width = TALA.hw * 200 + '%'; }
function comencaTala(a) {
  // el jugador es posa de cara a l'arbre, a l'abast de la destral
  const d = (a.sp === 'pi' ? .3 : .5) * a.s + .62, ang = Math.atan2(P.z - a.z, P.x - a.x);
  P.x = a.x + Math.cos(ang) * d; P.z = a.z + Math.sin(ang) * d; P.a = ang + PI + .35; // la destral entra pel costat dret
  Object.assign(TALA, { on: 1, a, x: rr(0, 1), dir: 1, sw: 0, imp: -1, ml: M.l });
  a.cops = a.cops || 0; a.qs = a.qs || [];
  if (!P.vistos.includes(a.sp)) P.vistos.push(a.sp);
  novaZona(); textTala(); tUIel.hidden = false; PM.act = 'quiet'; if (PM.Q) PM.Q.ax.visible = true; AU.p('equip');
}
function aturaTala() { TALA.on = 0; tUIel.hidden = true; if (PM && PM.Q && !TALA.cau) PM.Q.ax.visible = false; if (PM && PM.act === 'destral') PM.act = null; }
function cop() {
  if (!TALA.on || TALA.sw > 0) return;
  const d = Math.abs(TALA.x - TALA.c), bo = d <= TALA.hw;
  TALA.p = bo ? 1 - .5 * d / TALA.hw : 0; TALA.sw = QT.CLIPS.TreeChopping_Loop ? QT.CLIPS.TreeChopping_Loop.duration * .9 : .9; TALA.imp = IMPACTE;
  PM.act = 'destral'; PM.cop = 1; AU.p('swing');
  textTala(bo ? (TALA.p > .9 ? tr(['Cop net!', '¡Golpe limpio!']) : tr(['Bon cop', 'Buen golpe'])) : tr(['Cop desviat: la destral rellisca', 'Golpe desviado: el hacha resbala']), bo ? 'bo' : 'mal');
}
// sons de fusta (sintetitzats, com tots els del joc)
function so(k) {
  if (!AU.c || AU.mute) return; const t = AU.c.currentTime;
  if (k === 'cop') { AU.tone(170, 'sine', t, .002, .14, .5, { f2: 80 }); AU.noise(t, .1, .35, 'bandpass', 900, { q: 1.5 }); }
  else if (k === 'rellisca') { AU.tone(520, 'triangle', t, .001, .08, .12, { f2: 380 }); AU.noise(t, .06, .15, 'highpass', 2500); }
  else if (k === 'cruix') { for (let i = 0; i < 6; i++) AU.noise(t + i * .07 + Math.random() * .04, .05, .25, 'bandpass', 1400 + Math.random() * 1500, { q: 3 }); }
  else if (k === 'cau') { AU.tone(70, 'sine', t, .005, .7, .7, { f2: 35 }); AU.noise(t, .6, .5, 'lowpass', 700, { f2: 150 }); AU.noise(t, .9, .25, 'bandpass', 2500, { f2: 600 }); }
  else if (k === 'terra') { AU.noise(t, .35, .3, 'lowpass', 500); }
  else if (k === 'rasca') { AU.noise(t, .14, .18, 'bandpass', 3200, { f2: 2200, q: 1.2 }); } // raspar un buc (T9)
}
function impacte() {
  const a = TALA.a, F = FUSTA[a.sp], h = H(a.x, a.z) + .9, ang = Math.atan2(P.z - a.z, P.x - a.x);
  a.qs.push(TALA.p);
  if (TALA.p > 0) {
    a.cops++; so('cop'); a.wob = .3;
    for (let i = 0; i < 7; i++) { const b = ang + rr(-.8, .8); spark(a.x + Math.cos(ang) * .35, h, a.z + Math.sin(ang) * .35, Math.cos(b) * rr(1, 2.5), rr(1, 3), Math.sin(b) * rr(1, 2.5), F.cor, rr(.05, .1), rr(.5, .9), 9, .5); }
  } else { so('rellisca'); a.wob = .1; }
  if (a.cops >= F.cops) tomba(a); else { novaZona(); textTala(); }
}
// l'arbre cau: lluny del jugador si els cops han estat nets; de través com més imprecisos
function tomba(a) {
  const q = Math.round(a.qs.reduce((s, x) => s + x, 0) / a.qs.length * 100), err = (1 - q / 100) * 1.3 * (Math.random() < .5 ? -1 : 1);
  const ang = Math.atan2(a.z - P.z, a.x - P.x) + err;
  posaArbre(a, false); P.talats[a.k] = -1; BOSC.soques.set(a, socaMesh(a));
  const g = new THREE.Group(), m = arbreMesh(a, 1); g.add(m); g.position.set(a.x, a.it.y, a.z); sc.add(g);
  BOSC.caient.push({ a, g, ang, q, th: .02, w: 0, t: 0 }); TALA.cau = 1; so('cruix');
  tUIel.hidden = true; TALA.on = 0;
  say(tr(['Compte, que cau!', '¡Cuidado, que cae!']), 2);
}
function updCaient(dt) {
  for (const c of BOSC.caient.slice()) {
    const ax = new THREE.Vector3(Math.sin(c.ang), 0, -Math.cos(c.ang));
    if (c.th < PI / 2 - .06) { c.w += Math.sin(c.th + .05) * 3.2 * dt; c.th = Math.min(PI / 2 - .06, c.th + c.w * dt); if (c.th >= PI / 2 - .06) { so('cau'); c.t = .01;
      for (let i = 0; i < 30; i++) { const d = rr(1, 7 * c.a.s); spark(c.a.x + Math.cos(c.ang) * d + rr(-1, 1), H(c.a.x, c.a.z) + .3, c.a.z + Math.sin(c.ang) * d + rr(-1, 1), rr(-1, 1), rr(.5, 1.5), rr(-1, 1), 0xb8a888, rr(.25, .45), rr(.8, 1.4), 1, 2); } } }
    else c.t += dt;
    c.g.quaternion.setFromAxisAngle(ax, -c.th + (c.t > 0 && c.t < .3 ? Math.sin(c.t * 30) * .03 * (1 - c.t / .3) : 0));
    if (c.t > .9) { // desbrancat: queda el tronc a terra, a partir d'un metre de la soca
      sc.remove(c.g); BOSC.caient.splice(BOSC.caient.indexOf(c), 1);
      const l = Math.round(FUSTA[c.a.sp].llarg * c.a.s * 10) / 10, dd = 1 + l / 2, t = { sp: c.a.sp, q: c.q, l, x: c.a.x + Math.cos(c.ang) * dd, z: c.a.z + Math.sin(c.ang) * dd, a: c.ang };
      P.troncs.push(t); BOSC.troncs.push(trocATerra(t)); so('terra');
      const deg = Math.abs(err(c)) * 57.3;
      say(tr(FUSTA[c.a.sp].tronc).toUpperCase() + ' · ' + tr(['qualitat ', 'calidad ']) + c.q + ' · ' + (deg < 15 ? tr(['ha caigut just on volies', 'ha caído justo donde querías']) : deg < 40 ? tr(['ha caigut una mica de través', 'ha caído un poco de través']) : tr(['ha caigut de través i el tronc s\'ha esquerdat', 'ha caído de través y el tronco se ha agrietado'])), 6);
      if (!BOSC.caient.length) { TALA.cau = 0; if (PM.Q && !TALA.on) PM.Q.ax.visible = false; }
      autosave();
    }
  }
}
const err = c => angd(c.ang, Math.atan2(c.a.z - P.z, c.a.x - P.x));

/* ----- Arrossegar troncs amb una corda ----- */
const materialCorda = new THREE.LineBasicMaterial({ color: 0xc8b48a });
function agafaTronc(t, cx, cz, a) {
  const g = troncMesh(t.sp, t.l), corda = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), materialCorda);
  sc.add(g); sc.add(corda); corda.frustumCulled = false;
  // F: l'extrem lligat (a prop del jugador) · R: l'altre extrem
  const dx = Math.cos(a) * t.l / 2, dz = Math.sin(a) * t.l / 2, d1 = hyp(cx + dx - P.x, cz + dz - P.z), d2 = hyp(cx - dx - P.x, cz - dz - P.z), s = d1 < d2 ? 1 : -1;
  BOSC.arr = { g, corda, fx: cx + dx * s, fz: cz + dz * s, rx: cx - dx * s, rz: cz - dz * s };
  P.arr = { sp: t.sp, q: t.q, l: t.l }; PM.lent = 1;
}
function arrossega(t) {
  const i = P.troncs.indexOf(t); P.troncs.splice(i, 1); sc.remove(BOSC.troncs[i]); BOSC.troncs.splice(i, 1);
  agafaTronc(t, t.x, t.z, t.a); AU.p('pick');
  say(tr(['Lligues el tronc amb la corda i l\'arrossegues. Porta\'l a la pila de la drassana.', 'Atas el tronco con la cuerda y lo arrastras. Llévalo a la pila del astillero.']), 4);
}
function updArr(dt) {
  const A = BOSC.arr; if (!A) return; const r = FUSTA[P.arr.sp].r, l = P.arr.l;
  let dx = A.fx - P.x, dz = A.fz - P.z, d = hyp(dx, dz) || 1; A.fx = P.x + dx / d * 1; A.fz = P.z + dz / d * 1;
  dx = A.rx - A.fx; dz = A.rz - A.fz; d = hyp(dx, dz) || 1; A.rx = A.fx + dx / d * l; A.rz = A.fz + dz / d * l;
  // en un vessant, la cua tira cap avall i el tronc rodola una mica sobre el seu eix
  { const mx = (A.fx + A.rx) / 2, mz = (A.fz + A.rz) / 2, [gx, gz] = pend(mx, mz), nx = -dz / d, nz = dx / d, g = gx * nx + gz * nz, s = g > 0 ? -1 : 1;
    if (Math.abs(g) > .08) { const m = Math.min(Math.abs(g), .6) * PENDENT.deriva * dt; A.rx += nx * s * m; A.rz += nz * s * m; A.gir = (A.gir || 0) + s * m / r;
      dx = A.rx - A.fx; dz = A.rz - A.fz; d = hyp(dx, dz) || 1; A.rx = A.fx + dx / d * l; A.rz = A.fz + dz / d * l; } }
  // el tronc no travessa la pila: si algun punt hi entra, la cua es desplaça cap a fora (pel costat més proper) i es torna a ajustar
  const B = PILA.box; if (B) for (let it = 0; it < 3; it++) {
    let mx = 0, mz = 0, mk = 0;
    for (const k of [.25, .5, .75, 1]) { const x = lerp(A.fx, A.rx, k), z = lerp(A.fz, A.rz, k); if (x < B.x0 - r || x > B.x1 + r || z < B.z0 - r || z > B.z1 + r) continue;
      const e = [[B.x0 - r - x, 0], [B.x1 + r - x, 0], [0, B.z0 - r - z], [0, B.z1 + r - z]].sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]))[0];
      if (Math.abs(e[0] + e[1]) / k > Math.abs(mx + mz)) { mx = e[0] / k; mz = e[1] / k; mk = 1; } }
    if (!mk) break; A.rx += mx * 1.05; A.rz += mz * 1.05;
    dx = A.rx - A.fx; dz = A.rz - A.fz; d = hyp(dx, dz) || 1; A.rx = A.fx + dx / d * l; A.rz = A.fz + dz / d * l;
  }
  const fy = H(A.fx, A.fz) + r + .25, ry = Math.max(H(A.rx, A.rz), WL - .5) + r; posaTronc(A.g, A.fx, fy, A.fz, A.rx, ry, A.rz); A.g.rotateX(A.gir || 0);
  const p = A.corda.geometry.attributes.position; if (PM.Q) PM.Q.ax.getWorldPosition(_tv); else _tv.set(P.x, P.y + 1, P.z);
  p.setXYZ(0, _tv.x, _tv.y, _tv.z); p.setXYZ(1, A.fx, fy, A.fz); p.needsUpdate = true;
  if (P.mv && Math.random() < .25) spark(A.rx, H(A.rx, A.rz) + .1, A.rz, rr(-.3, .3), .4, rr(-.3, .3), 0xa89878, .3, .7, 0, 2); // pols del tronc que frega
}
function deixaTronc(aPila) {
  const A = BOSC.arr, t = P.arr; sc.remove(A.corda); BOSC.arr = null; P.arr = null; PM.lent = 0;
  if (aPila) {
    sc.remove(A.g); P.fusta.push({ sp: t.sp, q: t.q, l: t.l, v: 1, f: P.feina + 1 }); P.feina++; asseca(); fesPila(); creixBosc(); AU.p('pick');
    const c = comptaFusta(), ja = c.pi >= RAI_FUSTA.pi && c.roure >= RAI_FUSTA.roure;
    if (ja && P.encarrec === 1) { banner(tr(['Fusta per al rai', 'Madera para la balsa']), tr(['Ja n\'hi ha prou: digues-ho al mestre', 'Ya hay suficiente: díselo al maestro']), 4); AU.p('quest'); }
    else banner(tr(['Tronc a la pila', 'Tronco en la pila']), tr(['Pi ', 'Pino ']) + Math.min(c.pi, RAI_FUSTA.pi) + '/' + RAI_FUSTA.pi + ' · ' + tr(['Roure ', 'Roble ']) + Math.min(c.roure, RAI_FUSTA.roure) + '/' + RAI_FUSTA.roure, 3);
  } else {
    const t2 = { ...t, x: (A.fx + A.rx) / 2, z: (A.fz + A.rz) / 2, a: Math.atan2(A.fz - A.rz, A.fx - A.rx) };
    sc.remove(A.g); P.troncs.push(t2); BOSC.troncs.push(trocATerra(t2)); so('terra');
  }
  autosave();
}
// fusta del rai: troncs de la pila i peces que ja se n'han fet (T8)
const comptaFusta = () => { const c = { pi: 0, roure: 0 }; for (const f of [...((P && P.fusta) || []), ...((P && P.peces) || [])]) c[f.sp] = (c[f.sp] || 0) + 1; return c; };
const raiFet = () => { const c = comptaFusta(); return c.pi >= RAI_FUSTA.pi && c.roure >= RAI_FUSTA.roure; };
// la pila de la drassana: troncs ajaguts de cinc en cinc, cada filera una mica més amunt
function fesPila() {
  if (BOSC.pila) sc.remove(BOSC.pila); BOSC.pila = new THREE.Group(); sc.add(BOSC.pila);
  const y0 = H(PILA.x, PILA.z); (P.fusta || []).forEach((f, i) => {
    const fil = Math.floor(i / 5), j = i % 5, r = FUSTA[f.sp].r, g = troncMesh(f.sp, f.l, f.v);
    g.position.set(PILA.x + ((i * 7) % 3 - 1) * .15, y0 + .28 + fil * .46, PILA.z + (j - 2 + (fil % 2) * .5) * .58); BOSC.pila.add(g);
  });
  const l = Math.max(0, ...(P.fusta || []).map(f => f.l)), n = (P.fusta || []).length;
  PILA.box = n ? { x0: PILA.x - l / 2 - .2, x1: PILA.x + l / 2 + .2, z0: PILA.z - 1.2 - .3, z1: PILA.z + 1.45 + .3 } : null;
  for (const o of PILA_O) o[3] = n && Math.abs(o[0] - PILA.x) < l / 2 ? 0 : 1;
}

/* ----- Plantar ----- */
function planta(a) {
  PLANTA.t = QT.CLIPS.Farm_PlantSeed ? QT.CLIPS.Farm_PlantSeed.duration : 2.5; PLANTA.a = a;
  const [x, z] = plancoPos(a), ang = Math.atan2(z - P.z, x - P.x); P.x = x - Math.cos(ang) * .8; P.z = z - Math.sin(ang) * .8; P.a = ang;
  PM.act = 'planta'; PM.cop = 1;
}
function acabaPlanta() {
  const a = PLANTA.a; PLANTA.t = 0; PM.act = null; P.talats[a.k] = P.feina; creixBosc(); AU.p('pick');
  say(tr(['Has plantat un ', 'Has plantado un ']) + tr(FUSTA[a.sp].planco) + tr(['. Creixerà mentre fas feina.', '. Crecerá mientras trabajas.']), 4);
  autosave();
}

/* ----- Control: mentre es tala o es planta, el jugador no camina ----- */
hook('player', dt => {
  if (!TALA.on && !PLANTA.t) return false;
  const mou = !DLG.on && (K.KeyW || K.KeyA || K.KeyS || K.KeyD || K.ArrowUp || K.ArrowDown || Math.abs(TOUCH.mx) + Math.abs(TOUCH.mz) > .3);
  if (TALA.on && mou && TALA.sw <= 0) { aturaTala(); return false; }
  if (TALA.on) {
    const F = FUSTA[TALA.a.sp]; TALA.x += TALA.dir * F.vel * dt; if (TALA.x > 1) { TALA.x = 2 - TALA.x; TALA.dir = -1; } if (TALA.x < 0) { TALA.x = -TALA.x; TALA.dir = 1; }
    tUI.ag.style.left = TALA.x * 100 + '%';
    if (M.l && !TALA.ml && !DLG.on) cop(); TALA.ml = M.l;
  }
  if (PLANTA.t) { PLANTA.t -= dt; if (PLANTA.t <= 0) acabaPlanta(); }
  P.mv = 0; P.ph += dt * 2; PM.root.position.set(P.x, P.y = H(P.x, P.z), P.z); PM.root.rotation.y = -P.a + PI / 2; pose(PM, { t: time, mv: 0, ph: P.ph });
  return true;
});
hook('key', c => { if (TALA.on && c === 'Space') cop(); });
// arrossegant: pesa segons l'espècie, i costa més pujar que baixar
hook('speed', () => {
  if (!P || !P.arr) return 1; const [gx, gz] = pend(P.x, P.z), g = gx * Math.cos(P.a) + gz * Math.sin(P.a); // pendent cap on vas
  return FUSTA[P.arr.sp].pes * clamp(1 - g * PENDENT.puja, PENDENT.minim, PENDENT.baixa);
});
hook('playLate', dt => {
  if (TALA.sw > 0) { TALA.sw -= dt; if (TALA.imp > 0) { TALA.imp -= dt; if (TALA.imp <= 0 && TALA.a) impacte(); } }
  for (const a of ARBRES) if (a.wob > 0) { a.wob = a.fet ? 0 : Math.max(0, a.wob - dt); if (!a.fet) posaArbre(a, true, Math.sin(a.wob * 45) * a.wob * .05 || 0); } // l'arbre tremola amb cada cop
  updCaient(dt); updArr(dt); updRodola(dt);
});

/* ----- Què es pot fer a prop (E): té prioritat sobre «mirar» ----- */
const prop = (o, r) => hyp(o.x - P.x, o.z - P.z) < r;
const distSeg = (t, px, pz) => { const dx = Math.cos(t.a) * t.l / 2, dz = Math.sin(t.a) * t.l / 2, k = clamp(((px - t.x) * dx + (pz - t.z) * dz) / (dx * dx + dz * dz), -1, 1); return hyp(t.x + dx * k - px, t.z + dz * k - pz); };
NEAR.push(() => {
  if (!P || PLANTA.t || BOSC.caient.length) return null;
  if (TALA.on) return { k: 'tala', o: TALA.a, l: tr(['Cop de destral', 'Hachazo']), fn: cop };
  if (P.arr) { const B = PILA.box, pila = B ? hyp(Math.max(B.x0 - P.x, 0, P.x - B.x1), Math.max(B.z0 - P.z, 0, P.z - B.z1)) < 2.6 : prop(PILA, 5); /* a tocar de la pila */ return { k: 'deixa', o: null, l: pila ? tr(['Deixar el tronc a la pila', 'Dejar el tronco en la pila']) : tr(['Deixar anar el tronc', 'Soltar el tronco']), fn: () => deixaTronc(pila) }; }
  for (const t of P.troncs) if (distSeg(t, P.x, P.z) < 1.5) return { k: 'tronc', o: t, l: tr(['Arrossegar', 'Arrastrar']) + ' · ' + tr(FUSTA[t.sp].tronc) + ' (' + t.q + ')', fn: () => arrossega(t) };
  for (const [a] of BOSC.soques) {
    if (!prop(a, 1.9)) continue;
    const f = P.talats[a.k];
    if (f < 0) return { k: 'soca', o: a, l: tr(['Plantar un ', 'Plantar un ']) + tr(FUSTA[a.sp].planco), fn: () => planta(a) };
    const falta = CREIX.madur - (P.feina - f), jove = P.feina - f >= CREIX.jove;
    return { k: 'planco', o: a, l: tr(['Mirar', 'Mirar']) + ' · ' + (jove ? tr(['Arbre jove', 'Árbol joven']) : tr(['Plançó', 'Plantón'])),
      fn: () => mirar(jove ? ['Arbre jove', 'Árbol joven'] : ['Plançó', 'Plantón'], [`Un ${tr(FUSTA[a.sp].planco)} que creix. Li falten ${falta} feines per ser un arbre madur.`, `Un ${tr(FUSTA[a.sp].planco)} que crece. Le faltan ${falta} trabajos para ser un árbol maduro.`]) };
  }
  if (P.encarrec >= 1) { let best = null, bd = 2.6; for (const a of ARBRES) if (a.madur && !a.fet) { const d = hyp(a.x - P.x, a.z - P.z); if (d < bd) { bd = d; best = a; } }
    if (best) return { k: 'talar', o: best, l: tr(['Talar', 'Talar']) + ' · ' + tr(FUSTA[best.sp].n), fn: () => comencaTala(best) }; }
  return null;
});
// arbres per al guia: el tronc a terra o l'arbre marcat més a prop
function mesAProp(l) { let b = null, bd = 1e9; for (const o of l) { const d = hyp(o.x - P.x, o.z - P.z); if (d < bd) { bd = d; b = o; } } return b; }

/* ----- Inventari: eines i fusta (substitueix el del motor, que és d'objectes de combat) ----- */
PANELS.inv.r = B => {
  const c = comptaFusta(), es = OPT.lang === 'es', fila = sp => {
    const l = P.fusta.filter(f => f.sp === sp), q = l.length ? Math.round(l.reduce((s, f) => s + f.q, 0) / l.length) : 0, v = l.filter(f => f.v).length;
    return `<tr><td><b>${tr(FUSTA[sp].n)}</b></td><td>${l.length}</td><td>${v} ${es ? 'verdes' : 'verds'} · ${l.length - v} ${es ? 'secos' : 'secs'}</td><td>${l.length ? q : '—'}</td><td>${Math.min(c[sp] || 0, RAI_FUSTA[sp])} / ${RAI_FUSTA[sp]}</td></tr>`;
  };
  const plancons = Object.values(P.talats).filter(f => f >= 0).length, soques = Object.values(P.talats).filter(f => f < 0).length;
  B.innerHTML = `<div class="help" style="line-height:1.6">
  <b>${es ? 'Herramientas' : 'Eines'}</b><br>${P.encarrec >= 1 ? ['destral', 'serra_dos', 'aixa'].filter(k => obert(CX_EINES[k].obre)).map(k => tr(CX_EINES[k].n) + ' (manual): ' + tr(CX_EINES[k].us).toLowerCase()).join('<br>') : (es ? 'Todavía ninguna: el maestro te las dará.' : 'Encara cap: el mestre te les donarà.')}<br><br>
  <b>${es ? 'Madera en el astillero' : 'Fusta a la drassana'}</b>
  <table style="width:100%;border-collapse:collapse;margin:4px 0 2px;text-align:left"><tr style="opacity:.7"><td>${es ? 'Especie' : 'Espècie'}</td><td>${es ? 'Troncos' : 'Troncs'}</td><td>${es ? 'Estado' : 'Estat'}</td><td>${es ? 'Calidad' : 'Qualitat'}</td><td>${es ? 'Balsa' : 'Rai'}</td></tr>${fila('pi')}${fila('roure')}</table>
  <small>${es ? 'La madera recién talada está verde: se tiene que secar antes de serrarla.' : 'La fusta acabada de talar és verda: s\'ha d\'assecar abans de serrar-la.'}</small><br><br>
  ${P.arr ? `<b>${es ? 'Arrastrando' : 'Arrossegant'}</b><br>${tr(FUSTA[P.arr.sp].tronc)} · ${P.arr.l} m · ${es ? 'calidad' : 'qualitat'} ${P.arr.q}<br><br>` : ''}
  ${P.troncs.length ? `<b>${es ? 'Troncos en el suelo' : 'Troncs a terra'}</b><br>${P.troncs.map(t => tr(FUSTA[t.sp].n) + ' (' + t.q + ')').join(' · ')}<br><br>` : ''}
  <b>${es ? 'Bosque de Sant Biel' : 'Bosc de Sant Biel'}</b><br>${es ? 'Árboles marcados que quedan' : 'Arbres marcats que queden'}: ${es ? 'pino' : 'pi'} ${madursQueden('pi')} · ${es ? 'roble' : 'roure'} ${madursQueden('roure')}<br>
  ${es ? 'Tocones sin replantar' : 'Soques sense replantar'}: ${soques} · ${es ? 'Plantones creciendo' : 'Plançons creixent'}: ${plancons}</div>`;
};
