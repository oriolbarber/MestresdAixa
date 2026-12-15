/* ==========================================================================
   g06 · JOC: jugador, enemics, IA, caps finals, combat, projectils i efectes
   ========================================================================== */
let mode = 'load', time = 0, P = null, Q = null, PM = null;
let E = [], PR = [], LOOT = [], CH = [], FXL = [], TELE = [], SPAWNS = [], NPCS = [];
let cyaw = -Math.PI / 2, cpitch = .32, czoom = 8, shake = 0, hitStop = 0, slowMo = 0, lockT = null, msgT = 0, combatT = 0;
const K = {}, M = { l: 0, r: 0 }, TOUCH = { mx: 0, mz: 0 };
const say = (t, s = 3) => { $('msg').textContent = t; msgT = s; };

/* ===== EFECTES 3D (talls, ones, telegrafies) ===== */
function fxMat(col, op = 1, k = 2.2) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), transparent: true, opacity: op, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false }); }
function addFX(mesh, life, upd) { sc.add(mesh); FXL.push({ m: mesh, l: life, L: life, upd }); return mesh; }
function slashFX(x, y, z, yaw, tilt, r, arc, col) {
  const g = new THREE.RingGeometry(r * .55, r, 20, 1, -PI / 2 - arc / 2, arc), m = new THREE.Mesh(g, fxMat(col, .75, 1.5)); g.rotateX(-PI / 2);
  m.position.set(x, y, z); m.rotation.set(0, yaw, 0, 'YXZ'); m.rotateZ(tilt);
  addFX(m, .2, (f, k) => { f.m.material.opacity = k * .9; f.m.scale.setScalar(1 + (1 - k) * .25); });
}
function ringFX(x, z, r, col, life = .5, y) {
  const m = new THREE.Mesh(new THREE.RingGeometry(.85, 1, 48), fxMat(col, .9)); m.rotation.x = -PI / 2; m.position.set(x, (y ?? H(x, z)) + .25, z);
  addFX(m, life, (f, k) => { f.m.scale.setScalar(.5 + r * (1 - k * k)); f.m.material.opacity = k; });
}
function beamFX(x, z, col, h = 14, life = 1) { const m = new THREE.Mesh(G.cyl(.5, .9, h, 12), fxMat(col, .5)); m.geometry.translate(0, h / 2, 0); m.position.set(x, H(x, z), z); addFX(m, life, (f, k) => { f.m.material.opacity = k * .5; f.m.scale.set(k, 1, k); }); }
// Telegrafia: disc vermell sobre el terreny que s'omple; en acabar crida fn
function drape(geo, x, z, lift = .15) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const wx = x + p.getX(i), wz = z + p.getZ(i); p.setY(i, GY(wx, wz) + lift); } p.needsUpdate = true; return geo; }
function tele(x, z, r, T, fn, col = 0xff3020) {
  const og = new THREE.RingGeometry(r - .12, r, 40); og.rotateX(-PI / 2); drape(og, x, z, .18);
  const ig = new THREE.CircleGeometry(r, 40); ig.rotateX(-PI / 2); drape(ig, x, z, .14);
  const mo = new THREE.Mesh(og, fxMat(col, .9, 1.6)), mi = new THREE.Mesh(ig, fxMat(col, .15, .9)); mo.position.set(x, 0, z); mi.position.set(x, 0, z); sc.add(mo, mi);
  const t = { x, z, r, T, L: T, fn, mo, mi }; TELE.push(t); return t;
}
function teleRect(x, z, ang, len, w, T, fn, col = 0xff3020) {
  const g = new THREE.PlaneGeometry(w, len, 1, 12); g.rotateX(-PI / 2); g.translate(0, 0, len / 2); g.rotateY(-ang + PI / 2); drape(g, x, z, .16);
  const m = new THREE.Mesh(g, fxMat(col, .2, .8)); m.position.set(x, 0, z); sc.add(m);
  const t = { x, z, r: 0, T, L: T, fn, mo: m, mi: null, rect: 1 }; TELE.push(t); return t;
}
function updFX(dt) {
  for (let i = FXL.length - 1; i >= 0; i--) { const f = FXL[i]; f.l -= dt; const k = Math.max(0, f.l / f.L); if (f.upd) f.upd(f, k, dt); if (f.l <= 0) { sc.remove(f.m); f.m.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.dispose && !o.material.shared) o.material.dispose(); } }); FXL.splice(i, 1); } }
  for (let i = TELE.length - 1; i >= 0; i--) {
    const t = TELE[i]; t.T -= dt; const p = 1 - Math.max(0, t.T / t.L);
    if (t.mi) { t.mi.material.opacity = .1 + p * .28; } else t.mo.material.opacity = .1 + p * .25 + Math.sin(time * 30) * .04;
    t.mo.material.opacity = Math.min(1, t.mo.material.opacity); if (t.mi) t.mo.material.opacity = .6 + .4 * Math.sin(time * 20);
    if (t.T <= 0) { sc.remove(t.mo); t.mo.geometry.dispose(); t.mo.material.dispose(); if (t.mi) { sc.remove(t.mi); t.mi.geometry.dispose(); t.mi.material.dispose(); } TELE.splice(i, 1); if (t.fn) t.fn(t); }
  }
}
const clearTele = () => { for (const t of TELE) { sc.remove(t.mo); if (t.mi) sc.remove(t.mi); } TELE = []; };

/* ===== JUGADOR ===== */
const TAL = [
  { k: 'vigor', b: 0, n: ['Vigor', 'Vigor'], d: ['+12% vida màxima', '+12% vida máxima'], max: 3 }, { k: 'bruto', b: 0, n: ['Brutalitat', 'Brutalidad'], d: ['+8% dany', '+8% daño'], max: 3 },
  { k: 'piel', b: 0, n: ['Pell de ferro', 'Piel de hierro'], d: ['+3 de defensa', '+3 de defensa'], max: 2 }, { k: 'sismo', b: 0, n: ['Cop sísmic', 'Golpe sísmico'], d: ['Els cops forts fan una ona de xoc', 'Los golpes fuertes hacen una onda de choque'], max: 1 },
  { k: 'aguante', b: 1, n: ['Resistència', 'Resistencia'], d: ['+15% energia i recuperació', '+15% energía y recuperación'], max: 3 }, { k: 'prec', b: 1, n: ['Precisió', 'Precisión'], d: ['+5% de crític', '+5% de crítico'], max: 3 },
  { k: 'danza', b: 1, n: ['Dansa', 'Danza'], d: ['Esquivar gasta menys i protegeix més', 'Esquivar gasta menos y protege más'], max: 1 }, { k: 'vamp', b: 1, n: ['Vampirisme', 'Vampirismo'], d: ['Recuperes un 2% del dany que fas', 'Recuperas un 2% del daño que haces'], max: 2 },
  { k: 'mente', b: 2, n: ['Ment', 'Mente'], d: ['+15% de manà', '+15% de maná'], max: 3 }, { k: 'arcano', b: 2, n: ['Poder arcà', 'Poder arcano'], d: ['+15% de dany d\'habilitats', '+15% de daño de habilidades'], max: 3 },
  { k: 'enfoque', b: 2, n: ['Concentració', 'Concentración'], d: ['-12% de recàrrega', '-12% de recarga'], max: 2 }, { k: 'fuente', b: 2, n: ['Font de manà', 'Fuente de maná'], d: ['El manà es recupera més ràpid', 'El maná se recupera más rápido'], max: 2 },
];
const BRANCH = [{ n: ['Força', 'Fuerza'], c: '#ff6a5a' }, { n: ['Agilitat', 'Agilidad'], c: '#7fe07a' }, { n: ['Arcà', 'Arcano'], c: '#8ab0ff' }];
const tl = k => P.tal[k] || 0, CLS = () => CL[P.cls];
const upg = id => P.upg[id] || 0;
function mx(k) { const C = CLS(), l = P.lvl - 1; return k === 'hp' ? Math.round((C.hp + 14 * l) * (1 + .12 * tl('vigor') + ACC('hp'))) : k === 'mp' ? Math.round((C.mp + 6 * l) * (1 + .15 * tl('mente') + ACC('mp'))) : Math.round((C.sp + 4 * l) * (1 + .15 * tl('aguante'))); }
const need = l => Math.round(40 * Math.pow(l, 1.55));
function dmgBase() { const w = IT[P.eq.w]; return (w ? w.d * (1 + .12 * upg(P.eq.w)) : 3) * CLS().dm * (1 + .1 * (P.lvl - 1)) * (1 + .08 * tl('bruto') + ACC('dm')) * (P.fury > 0 ? 1.6 : 1); }
const defense = () => (P.eq.a ? IT[P.eq.a].df * (1 + .15 * upg(P.eq.a)) : 0) + 3 * tl('piel') + ACC('df');
const critCh = () => (CLS().crit || .05) + .05 * tl('prec') + (P.eq.w === 'garra' ? .2 : 0) + (P.eq.w === 'colmillo' ? .25 : 0) + ACC('cr');
const speed = () => CLS().v * (P.eq.a ? IT[P.eq.a].sp : 1) * (P.blk ? .5 : 1) * (P.fury > 0 ? 1.25 : 1);
const cdMul = () => (1 - .12 * tl('enfoque')) * (1 - ACC('cd')), skMul = () => 1 + .15 * tl('arcano');
const hasShield = () => PM && PM.pv.shield && PM.pv.shield.visible;

function newPlayer(cls) {
  const C = CL[cls]; const p = { cls, skin: SEL.skin, x: 0, z: 10, lvl: 1, xp: 0, gold: 25, tp: 0, tal: {}, inv: { pan: 2, manzana: 2, antorcha: 2 }, eq: { w: C.w, a: C.a || null, t: null, am: null, an: null }, fuel: 0, upg: {}, frag: [0, 0, 0], bonf: ['camp'], last: 'camp', bossDead: {}, gate: 0, dawn: 0, kills: 0, playT: 0, chests: [], lore: [], seen: {}, killsBy: {} };
  p.inv[C.w] = 1; if (C.a) p.inv[C.a] = 1; return p;
}
function rt(p) { Object.assign(p, { a: -PI / 2, y: 0, atk: 0, atkDur: 0, atkK: '', combo: 0, queue: 0, hitDone: 1, comboT: 0, dodge: 0, dx: 0, dz: 0, iv: 0, skcd: 0, ulcd: 0, blk: 0, blkT: 0, spR: 0, mv: 0, ph: 0, hurtT: 0, fury: 0, aegis: 0, shadow: null, cast: 0, hp: 1, mp: 0, sp: 0 }); return p; }

function buildPlayerModel() {
  if (PM) sc.remove(PM.root);
  const k = P.skin && P.skin !== 'clase' && MB[P.skin] ? P.skin : P.cls; PM = inst(k); sc.add(PM.root); PM.root.scale.setScalar(k === 'troll' ? .85 : k === 'duende' ? 1.15 : .9);
  setGear();
}
function setGear() {
  if (!PM) return; const w = IT[P.eq.w], bow = w && (w.k === 'bow' || w.k === 'tome');
  for (const h of ['hR', 'hL']) { const pv = PM.pv[h]; if (!pv) continue; for (const c of [...pv.children]) if (c.userData.weap) pv.remove(c); }
  if (w) { const g = weapon(P.eq.w); (bow ? PM.pv.hL : PM.pv.hR).add(g); g.position.set(0, 0, 0); }
  if (PM.pv.shield) PM.pv.shield.visible = !bow && !(w && (w.k === 'great' || w.k === 'hammer' || w.k === 'staff' || w.k === 'spear'));
  if (PM.pv.off) PM.pv.off.visible = !bow && w && w.k === 'dagger';
  if (PM.armor) PM.armor.parent.remove(PM.armor); PM.armor = null;
  if (P.eq.a && PM.pv.torso && PM.kind === 'bi' && !['troll', 'duende', 'bruja', 'caballero_ardiente'].includes(PM.key)) { PM.armor = armorPiece(P.eq.a); if (PM.armor) PM.pv.torso.add(PM.armor); }
  PM.torch = PM.torch || (() => { const g = new THREE.Group(); const b = new GB(); b.add('m', G.cyl(.04, .05, .7, 5), 0x5a3a1a, [0, .1, 0]); b.toScene(g, false); const f = flame(0, .45, 0, .28, g); g.position.set(0, 0, .05); return g; })();
  (bow ? PM.pv.hR : PM.pv.hL).add(PM.torch); PM.torch.visible = !!P.eq.t && !(PM.pv.shield && PM.pv.shield.visible && !bow);
  if (PM.torch.visible && PM.pv.shield && PM.pv.shield.visible) PM.torch.visible = false;
}

/* ===== ANIMACIÓ PROCEDURAL ===== */
const ease = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
function base(pv) { for (const k in pv) { const o = pv[k]; if (o.userData.y0 === undefined) { o.userData.y0 = o.position.y; o.userData.rx0 = o.rotation.x; o.userData.rz0 = o.rotation.z; } } }
function poseBi(I, s) {
  const pv = I.pv, t = s.t, mv = s.mv || 0, ph = s.ph || 0; if (!pv.hip) return; base(pv);
  const sw = Math.sin(ph) * .8 * mv, idle = (1 - mv) * Math.sin(t * 1.6) * .03, fl = I.kind === 'float' || I.kind === 'ghost';
  if (pv.legR) { pv.legR.rotation.set(fl ? .2 : sw, 0, 0); pv.legL.rotation.set(fl ? .1 : -sw, 0, 0); }
  pv.hip.position.y = pv.hip.userData.y0 + (fl ? Math.sin(t * 2) * .15 + .25 : Math.abs(Math.sin(ph)) * .07 * mv) - (s.crouch || 0);
  pv.hip.rotation.set(0, 0, 0);
  pv.torso.rotation.set(.1 * mv + (s.hunch || 0) + idle, Math.sin(ph) * .12 * mv, 0);
  pv.armR.rotation.set(-sw * .7 - .12 + idle, 0, -.1); pv.armL.rotation.set(sw * .7 - .12 - idle, 0, .1);
  if (pv.hR) pv.hR.rotation.set(s.melee ? -.5 : 0, 0, 0); if (pv.hL) pv.hL.rotation.set(0, 0, 0);
  if (pv.head) pv.head.rotation.set(-(s.hunch || 0) * .6, Math.sin(t * .7) * .12 * (1 - mv), 0);
  if (pv.cape) pv.cape.rotation.set(.15 + mv * .55 + Math.sin(t * 3 + ph) * .06, 0, 0);
  if (pv.scarf) pv.scarf.rotation.set(.3 + mv * .8 + Math.sin(t * 5) * .1, 0, .2);
  if (pv.halo) { pv.halo.rotation.z = t * .7; pv.halo.position.y = pv.halo.userData.y0 + Math.sin(t * 1.4) * .04; }
  if (pv.fl) { pv.fl.scale.set(1 + Math.cos(t * 11) * .12, 1 + Math.sin(t * 14) * .25, 1); }
  const a = s.atk;
  if (a) { const p = a.p;
    if (a.k === 'l1' || a.k === 'e1') { const r = p < .35 ? lerp(-.3, -3.1, ease(p / .35)) : p < .55 ? lerp(-3.1, -.4, (p - .35) / .2) : -.4; pv.armR.rotation.x = r; pv.torso.rotation.x += p < .35 ? -.15 : p < .6 ? .3 : .15; pv.torso.rotation.y = p < .35 ? .3 : -.25; }
    else if (a.k === 'l2') { const y = p < .3 ? lerp(0, 1.1, ease(p / .3)) : p < .55 ? lerp(1.1, -1.1, (p - .3) / .25) : -1.1 + (p - .55) * 1.5; pv.torso.rotation.y = y; pv.armR.rotation.x = -1.45; pv.armR.rotation.z = -.5; }
    else if (a.k === 'l3') { pv.hip.rotation.y = -ease(clamp((p - .15) / .6, 0, 1)) * PI * 2; pv.armR.rotation.x = -1.5; pv.armR.rotation.z = -1.1; pv.armL.rotation.z = 1; }
    else if (a.k === 'h') { const r = p < .45 ? lerp(-.3, -3.4, ease(p / .45)) : p < .62 ? lerp(-3.4, -.2, (p - .45) / .17) : -.2; pv.armR.rotation.x = r; pv.armL.rotation.x = r * .8; pv.torso.rotation.x = p < .45 ? -.3 * ease(p / .45) : .45; pv.hip.position.y += p < .45 ? .1 * ease(p / .45) : p < .7 ? -.25 : -.1; }
    else if (a.k === 'bow') { pv.armL.rotation.set(-1.5, 0, .15); if (pv.hL) pv.hL.rotation.set(1.5, 0, 0); pv.armR.rotation.set(-1.45, 0, p < .5 ? -.3 - p : .2); pv.torso.rotation.y = -.35; }
    else if (a.k === 'cast') { pv.armR.rotation.x = p < .4 ? lerp(-.3, -2.4, ease(p / .4)) : lerp(-2.4, -1.4, Math.min(1, (p - .4) * 4)); pv.armL.rotation.x = -1.1; pv.torso.rotation.x = p > .4 ? .2 : -.1; }
    else if (a.k === 'slam') { const r = p < .5 ? -3 * ease(p / .5) : -.3; pv.armR.rotation.x = r; pv.armL.rotation.x = r; pv.torso.rotation.x = p < .5 ? -.35 : .5; pv.hip.position.y -= p > .5 ? .2 : 0; }
    else if (a.k === 'wind') { pv.armR.rotation.x = -2.4 - Math.sin(t * 20) * .1; pv.armL.rotation.x = -1; pv.torso.rotation.x = -.2; }
    else if (a.k === 'stab') { pv.armR.rotation.x = p < .4 ? lerp(-.3, .5, p / .4) : -1.6; pv.torso.rotation.x = p < .4 ? -.1 : .35; }
    else if (a.k === 'raise') { pv.armR.rotation.set(-2.9, 0, -.3); pv.armL.rotation.set(-2.9, 0, .3); pv.torso.rotation.x = -.25; }
  }
  if (s.blk) { if (s.shield) { pv.armL.rotation.set(-1.35, -.2, .1); if (pv.hL) pv.hL.rotation.set(1.35, 0, 0); } else { pv.armR.rotation.set(-1.3, 0, .9); pv.armL.rotation.set(-1.2, 0, -.6); } pv.torso.rotation.x = .1; }
  if (s.dodge > 0) { const p = 1 - s.dodge / .42; pv.hip.rotation.x = p * PI * 2; pv.hip.position.y = pv.hip.userData.y0 * .65; pv.legR.rotation.x = pv.legL.rotation.x = -1.3; pv.armR.rotation.x = pv.armL.rotation.x = -1; }
  if (s.hurt > 0) { pv.torso.rotation.x -= s.hurt * 1.4; pv.head.rotation.x -= s.hurt; }
}
function poseQuad(I, s) {
  const pv = I.pv, t = s.t, mv = s.mv || 0, ph = s.ph || 0; base(pv);
  const sw = Math.sin(ph) * .75 * mv; pv.lf.rotation.x = sw; pv.rb.rotation.x = sw * .9; pv.rf.rotation.x = -sw; pv.lb.rotation.x = -sw * .9;
  pv.body.position.y = pv.body.userData.y0 + Math.abs(Math.cos(ph)) * .08 * mv - (s.crouch || 0); pv.body.rotation.set(Math.sin(ph * 2) * .04 * mv, 0, 0);
  pv.head.rotation.set(Math.sin(t * 1.3) * .06 * (1 - mv) + (s.crouch ? .3 : 0), Math.sin(t * .6) * .25 * (1 - mv), 0); pv.jaw.rotation.x = s.bite ? .7 : .05 + Math.sin(t * 3) * .03;
  pv.tail.rotation.set(-.2 + mv * .5, Math.sin(t * (mv ? 12 : 3)) * .35, 0);
  if (s.atk && s.atk.k === 'lunge') { pv.body.rotation.x = -.25; pv.lf.rotation.x = pv.rf.rotation.x = -1.1; pv.lb.rotation.x = pv.rb.rotation.x = .9; pv.jaw.rotation.x = .8; pv.head.rotation.x = -.3; }
  if (s.atk && s.atk.k === 'howl') { pv.head.rotation.x = -1.1; pv.jaw.rotation.x = .6; pv.body.rotation.x = -.35; }
  if (s.hurt > 0) pv.body.rotation.z = Math.sin(t * 40) * .1 * s.hurt;
}
function poseSpider(I, s) {
  const pv = I.pv, t = s.t, mv = s.mv || 0, ph = s.ph || 0; base(pv);
  for (let i = 0; i < 4; i++) for (const [sd, k] of [[1, 'L'], [-1, 'R']]) { const l = pv['l' + i + k], o = (i + (k === 'L' ? 0 : 1)) % 2 ? 1 : -1; l.rotation.set(0, Math.sin(ph * 1.4) * .35 * mv * o, (Math.max(0, Math.sin(ph * 1.4 + (o > 0 ? 0 : PI))) * .35 * mv) * sd); }
  pv.body.position.y = pv.body.userData.y0 + Math.sin(t * 2) * .03 - (s.crouch || 0) + (s.jump || 0);
  if (s.atk) { pv.l0L.rotation.z = .9; pv.l0R.rotation.z = -.9; pv.body.rotation.x = -.25; } else pv.body.rotation.x = 0;
}
function pose(I, s) { (POSEX[I.kind] || (I.kind === 'quad' ? poseQuad : I.kind === 'spider' ? poseSpider : I.kind === 'chest' ? () => {} : poseBi))(I, s); }
function flash(I, on) { for (const m of I.meshes) m.material = on ? MAT.flash : MAT[m.userData.mk]; }

/* ===== ENEMICS ===== */
function spawnE(t, x, z, tier = 1, sp = null) {
  for (let k = 0; k < 30 && H(x, z) < WL - .6 && inWater(x, z) && t !== 'morgana'; k++) { x += rr(-6, 6); z += rr(-6, 6); }
  const d = EN[t], I = inst(d.mk); const s = (d.sc || 1) * (SCALE_X[d.mk] || { wolf: .85, orc: 1.45, alpha: 2.3, aldric: 1.55, morgana: 2.1, king: 2.5, spider: 1.25 }[d.mk] || 1) * (1 + (tier - 1) * .05);
  I.root.scale.setScalar(s); sc.add(I.root);
  const hp = Math.round(d.hp * (1 + .45 * (tier - 1)) * (d.boss ? [.75, 1, 1.25][OPT.dif] : 1));
  const e = { t, d, I, x, z, y: H(x, z), a: rr(-PI, PI), hp, mx: hp, dm: d.dm * (1 + .3 * (tier - 1)), tier, sp, s, st: 'idle', T: rr(0, 2), cd: rr(.5, d.cd), kx: 0, kz: 0, fl: 0, stun: 0, root: 0, burn: 0, burnD: 0, slow: 0, poison: 0, dying: 0, ph: Math.random() * 9, mv: 0, aggro: 0, home: { x, z }, tx: x, tz: z, hurt: 0, off: rr(-1, 1), dir: Math.random() < .5 ? 1 : -1, phase: 0, ev: {} };
  if (d.boss) e.aggro = 0;
  E.push(e); return e;
}
function genSpawns() {
  const add = (x, z, t, n, tier = 1, boss = 0) => SPAWNS.push({ x, z, t, n, tier, boss, ents: [], cd: 0, on: 0 });
  add(40, 24, 'lobo', 3); add(-34, 46, 'lobo', 3); add(16, -44, 'lobo', 3); add(-50, -2, 'lobo', 2);
  add(LOC.ruins.x + 10, LOC.ruins.z + 14, 'esqueleto', 3, 1.2); add(LOC.ruins.x - 18, LOC.ruins.z - 8, 'esqueleto', 2, 1.2);
  add(LOC.den.x - 10, LOC.den.z + 22, 'lobo', 4, 1.5); add(LOC.den.x + 16, LOC.den.z + 2, 'arana', 2, 1.5); add(LOC.den.x - 22, LOC.den.z - 4, 'lobo', 3, 1.5);
  add(-108, 146, 'bruja', 2, 1.6); add(-152, 112, 'espectro', 2, 1.6); add(-132, 168, 'arana', 2, 1.6); add(-162, 152, 'bruja', 1, 1.7); add(-90, 128, 'espectro', 1, 1.6);
  add(-24, -166, 'esqueleto', 3, 1.6); add(-18, -158, 'espectro', 1, 1.7);
  add(-26, -198, 'orco', 2, 2); add(28, -192, 'troll', 1, 2); add(34, -212, 'caballero_ardiente', 1, 2); add(-42, -222, 'esqueleto', 3, 2);
  add(62, 72, 'duende', 4); add(132, 12, 'duende', 3, 1.2); add(68, -12, 'duende', 3); add(150, 80, 'duende', 3, 1.3);
  add(170, 150, 'arana', 2, 1.6); add(110, 175, 'lobo', 3, 1.5);
  const rn = mulberry(321); let n = 0;
  while (n < 26) { const a = rn() * 6.283, r = 45 + rn() * 215, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!isClear(x, z) || wet(x, z) || edgeE(x, z) > 255 || pathDist(x, z) < 8) continue;
    const t = r < 95 ? pick(['lobo', 'lobo', 'duende', 'arana']) : r < 170 ? pick(['lobo', 'duende', 'esqueleto', 'arana', 'orco']) : pick(['orco', 'troll', 'caballero_ardiente', 'esqueleto', 'arana', 'espectro']);
    add(x, z, t, ['orco', 'troll', 'caballero_ardiente'].includes(t) ? 1 + (rn() < .4 ? 1 : 0) : 2 + (rn() * 3 | 0), 1 + r / 190); n++; }
  // GRYMBEL: enemics nous
  add(ASH.x + 20, ASH.z - 18, 'golem', 1, 2); add(ASH.x - 22, ASH.z + 16, 'golem', 1, 2); add(ASH.x + 26, ASH.z + 22, 'murcielago', 3, 2); add(ASH.x - 30, ASH.z - 24, 'asesino', 2, 2);
  add(LOC.ruins.x + 18, LOC.ruins.z - 14, 'golem', 1, 1.4); add(LOC.ruins.x - 6, LOC.ruins.z + 22, 'esqueleto_escudo', 3, 1.3);
  add(LOC.den.x - 30, LOC.den.z - 20, 'murcielago', 4, 1.4); add(-40, -150, 'murcielago', 3, 1.6); add(60, -80, 'asesino', 2, 1.4); add(-70, 60, 'asesino', 1, 1.3); add(40, -205, 'asesino', 2, 2);
  add(-36, -182, 'nigromante', 1, 1.7); add(-150, 95, 'nigromante', 1, 1.7); add(-14, -158, 'esqueleto_escudo', 3, 1.7); add(-30, -205, 'esqueleto_escudo', 3, 2);
  add(ASH.x, ASH.z, 'ignarok', 1, 1, 1); add(CRYPT.x - 2, CRYPT.z - 6, 'vesper', 1, 1, 1);
  add(LOC.ruins.x, LOC.ruins.z + 3, 'aldric', 1, 1, 1); add(LOC.den.x, LOC.den.z - 8, 'alfa', 1, 1, 1); add(-134, 136, 'morgana', 1, 1, 1); add(0, -240, 'rey', 1, 1, 1);
}
function updSpawns(dt) {
  for (const s of SPAWNS) {
    const d = hyp(P.x - s.x, P.z - s.z);
    if (s.boss && P.bossDead[s.t]) continue;
    if (s.t === 'rey' && !P.gate) continue;
    s.ents = s.ents.filter(e => !e.gone);
    if (!s.on) { if (s.cd > 0) s.cd -= dt; if (d < 115 && s.cd <= 0) { s.on = 1; for (let i = 0; i < s.n; i++) s.ents.push(spawnE(s.t, s.x + (s.n > 1 ? rr(-4, 4) : 0), s.z + (s.n > 1 ? rr(-4, 4) : 0), s.tier, s)); } }
    else if (!s.ents.length) { s.on = 0; s.cd = s.boss ? 1e9 : 150; }
    else if (d > 175 && !s.ents.some(e => e.aggro)) { s.ents.forEach(e => { sc.remove(e.I.root); e.gone = 1; }); E = E.filter(e => !e.gone); s.ents = []; s.on = 0; s.cd = 0; }
  }
}
function killE(e) {
  if (e.dying) return; e.dying = .9; e.hp = 0; flash(e.I, false); P.kills++; P.killsBy[e.t] = (P.killsBy[e.t] || 0) + 1; if (EDIE[e.t]) EDIE[e.t](e);
  if (e.d.mat && Math.random() < e.d.matP * (1 + .3 * tl('sort'))) drop(e.x + rr(-1, 1), e.z + rr(-1, 1), e.d.mat, { pop: 1 }); if (e.d.boss && e.t !== 'rey') drop(e.x + rr(-1, 1), e.z + rr(-1, 1), 'essencia', { pop: 1 });
  gainXP(Math.round(e.d.xp * e.tier)); const [g0, g1] = e.d.g; dropGold(e.x, e.z, Math.round(rr(g0, g1) * e.tier));
  burst(e.x, e.y + 1.2, e.z, e.d.boss ? 0xffd27a : 0x9a6aff, e.d.boss ? 80 : 22, e.d.boss ? 9 : 4, .4, 1, -1.5);
  if (!e.summoned && Math.random() < .38 + (e.d.lb ? .2 : 0) + .08 * tl('sort')) drop(e.x + rr(-1, 1), e.z + rr(-1, 1), roll(hyp(e.x, e.z) / 14 + (e.d.lb || 0) + 6 * tl('sort')));
  if (Math.random() < .15) drop(e.x + rr(-1, 1), e.z + rr(-1, 1), roll(0, ['f']));
  if (e.t === 'lobo' && Q.m === 1) { Q.k++; if (Q.k <= 4) say((OPT.lang === 'es' ? 'Lobos: ' : 'Llops: ') + Math.min(4, Q.k) + '/4'); }
  if (e.t === 'duende' && Q.s.runa === 1) Q.gob++;
  if (e.t === 'troll' && Q.s.bruno === 1) Q.troll++;
  if (e.d.boss) bossDown(e);
  if (lockT === e) lockT = null;
  AU.p('die');
}
function hitE(e, dm, o = {}) {
  if (e.dying || e.hp <= 0) return;
  if (e.immune) { ft(e.x, e.y + 2.5 * e.s, e.z, _('immune'), '#9ab'); return; }
  let cr = Math.random() < critCh() + (o.crit || 0); if (e.stun > 0 && !o.ranged) { cr = true; dm *= 1.5; }
  if (cr) dm *= 2; if (P.eq.w === 'espada_bosque' && (e.t === 'lobo' || e.t === 'duende')) dm *= 1.15;
  dm = Math.max(1, Math.round(dm * rr(.92, 1.08) * heroDmgMod(e, o, cr)));
  e.hp -= dm; heroOnHit(e, dm, o); e.fl = .09; flash(e.I, true); e.hurt = .25; e.aggro = 1; combatT = 6;
  const a = Math.atan2(e.z - P.z, e.x - P.x), kb = (o.kb ?? 5) / (e.d.boss ? 4 : 1); e.kx += Math.cos(a) * kb; e.kz += Math.sin(a) * kb;
  if (!e.d.boss && e.st === 'wind' && (o.heavy || cr) && e.t !== 'troll') { e.st = 'rec'; e.T = .5; if (e.tg) { e.tg.fn = null; e.tg.T = Math.min(e.tg.T, .05); } } // interromp
  ft(e.x, e.y + 2.2 * e.s, e.z, dm, cr ? '#ffd34d' : o.fire ? '#ff9a4a' : '#fff', cr);
  const w = IT[P.eq.w]; burst(e.x, e.y + 1.1 * e.s, e.z, o.col ?? (w && w.fire ? 0xff7a1a : 0xff3a2a), cr ? 16 : 9, 5, .3, .4, 9);
  hitStop = Math.max(hitStop, o.heavy ? .085 : cr ? .06 : .035); if (o.heavy || cr) shake = Math.max(shake, .35);
  AU.p(cr ? 'crit' : 'hit');
  if ((w && w.fire && !o.ranged) || o.fire) { e.burn = 3; e.burnD = dm * .12; }
  if (P.eq.w === 'cetro' && o.ranged) { e.poison = 4; e.burnD = dm * .1; }
  const ls = (w && w.ls || 0) + ACC('ls') + .02 * tl('vamp') + (P.fury > 0 ? .05 : 0); if (ls) P.hp = Math.min(mx('hp'), P.hp + dm * ls);
  if (e.hp <= 0) killE(e);
}

/* ===== ATAC DEL JUGADOR ===== */
function softTarget(range) {
  if (lockT && !lockT.dying && hyp(lockT.x - P.x, lockT.z - P.z) < range) return lockT;
  let b = null, bd = range; for (const e of E) { if (e.dying) continue; const d = hyp(e.x - P.x, e.z - P.z); if (d < bd && Math.abs(angd(Math.atan2(e.z - P.z, e.x - P.x), cyaw)) < .75) { bd = d; b = e; } } return b;
}
function attack(heavy) {
  if (mode !== 'play' || DLG.on || P.dodge > 0 || P.shadow) return;
  const w = IT[P.eq.w] || { d: 3, s: .6, r: 2.4, k: 'claw' };
  if (P.atk > 0) { if (!heavy && P.atk < P.atkDur * .5 && !w.rg) P.queue = 1; return; }
  let k = heavy ? 'h' : ['l1', 'l2', 'l3'][P.combo % 3];
  const cost = heavy ? 20 : k === 'l3' ? 12 : 8; if (P.sp < cost) { say(OPT.lang === 'es' ? 'Sin energía' : 'Sense energia', 1); return; }
  P.sp -= cost; P.spR = .7;
  const t = softTarget(w.rg ? 32 : 10); P.a = t ? Math.atan2(t.z - P.z, t.x - P.x) : cyaw;
  if (w.rg) k = w.k === 'bow' ? 'bow' : 'cast';
  P.atkK = k; P.atkDur = .5 * w.s * (k === 'l3' ? 1.3 : heavy ? 1.5 : 1) * (P.fury > 0 ? .85 : 1); P.atk = P.atkDur; P.hitDone = 0; P.heavy = heavy; P.atkN = 1;
  AU.p(heavy ? 'swingH' : 'swing');
}
function attackHit() {
  const w = IT[P.eq.w] || { d: 3, s: .6, r: 2.4, k: 'claw', c: 0xcccccc }, k = P.atkK, cm = P.heavy ? (P.chgMul || 1) : 1, full = P.heavy && P.fullChg, dm = dmgBase() * ({ l1: 1, l2: 1.1, l3: 1.6, h: 2.2, bow: 1, cast: 1 }[k] || 1) * (P.heavy && w.rg ? 1.8 : 1) * cm * (1 + .05 * tl('mestria'));
  P.chgMul = 1; P.fullChg = 0; if (HERO_ATK[P.cls] && HERO_ATK[P.cls](w, k, dm, full)) return;
  const px = P.x, pz = P.z, py = P.y, col = w.c ?? 0xcccccc;
  if (w.rg) {
    const sx = px + Math.cos(P.a) * .8, sz = pz + Math.sin(P.a) * .8, tg = softTarget(34), at = tg ? { x: tg.x, z: tg.z, y: tg.y + 1.1 * tg.s } : null;
    if (w.k === 'bow') { const n = P.heavy ? 3 : 1; for (let i = 0; i < n; i++) shoot(sx, py + 1.5, sz, P.a + (i - (n - 1) / 2) * .12, dm, 'arrow', { col, pierce: w.pierce, speed: 42, at }); }
    else shoot(sx, py + 1.6, sz, P.a, dm, P.heavy ? 'big' : 'orb', { col, aoe: P.heavy ? 3.5 : 0, speed: P.heavy ? 22 : 28, at });
    return;
  }
  const r = w.r * (k === 'h' ? 1.15 : 1) + (k === 'l3' ? .4 : 0), arc = k === 'l3' ? 7 : k === 'l2' ? 1.35 : k === 'h' ? 1.25 : 1.05; let hit = 0;
  for (const e of E) { if (e.dying) continue; const dx = e.x - px, dz = e.z - pz, d = hyp(dx, dz); if (d < r + e.d.r * e.s * .6 && Math.abs(angd(Math.atan2(dz, dx), P.a)) < arc) { hitE(e, dm, { heavy: k === 'h' || k === 'l3', kb: k === 'h' ? 9 : 5 }); hit++; } }
  const yaw = -P.a + PI / 2, sy = py + (k === 'l3' ? 1.1 : 1.3);
  if (k === 'l1') slashFX(px, sy, pz, yaw, 1.35, r, 2.2, col); else if (k === 'l2') slashFX(px, sy, pz, yaw, .15, r, 2.6, col); else if (k === 'l3') slashFX(px, sy, pz, yaw, 0, r, 6.28, col); else slashFX(px, sy, pz, yaw, 1.5, r * 1.1, 2.4, col);
  if (k === 'h' && (full || tl('sismo') || w.k === 'hammer' || P.eq.w === 'mandoble')) { const fx = px + Math.cos(P.a) * 2, fz = pz + Math.sin(P.a) * 2; ringFX(fx, fz, 5, w.fire ? 0xff7a1a : 0xc8d8ff, .45); burst(fx, H(fx, fz) + .3, fz, 0x9a8a70, 18, 6, .5, .6, 10); for (const e of E) if (!e.dying && hyp(e.x - fx, e.z - fz) < 4.5) hitE(e, dm * .6, { kb: 10 }); shake = .5; AU.p('boom'); }
  if (!hit) AU.p('whoosh');
}
function shoot(x, y, z, a, dm, kind, o = {}) {
  const col = o.col ?? 0xffffff; let m;
  if (kind === 'arrow' || kind === 'earrow' || kind === 'moon') { const s = kind === 'moon' ? 3 : 1; m = new THREE.Group(); const b = new GB(); b.add('m', G.cyl(.02 * s, .02 * s, .9 * s, 4), kind === 'earrow' ? 0x9a9080 : 0x8a6a4a, [0, 0, 0], [PI / 2, 0, 0]); b.add('g', G.cone(.05 * s, .18 * s, 4), col, [0, 0, .5 * s], [PI / 2, 0, 0], 1, 2.5); b.add('m', G.box(.12 * s, .02, .16 * s), 0xe8e0d0, [0, 0, -.38 * s]); b.toScene(m, false); }
  else { const r = kind === 'big' || kind === 'meteor' ? .38 : kind === 'web' ? .25 : .2; m = new THREE.Mesh(G.ico(r, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(3) })); }
  m.position.set(x, y, z); sc.add(m);
  const sp = o.speed ?? 26, aim = o.at ? clamp(((o.at.y ?? y) - y) / Math.max(.05, hyp(o.at.x - x, o.at.z - z) / sp), -18, 18) : 0, p = { m, x, y, z, vx: Math.cos(a) * sp, vy: o.vy ?? aim, vz: Math.sin(a) * sp, l: o.life ?? 1.6, dm, kind, from: o.from ?? 'p', col, pierce: o.pierce, aoe: o.aoe || 0, hit: new Set(), src: o.src, grav: o.grav || 0, slow: o.slow, home: o.home };
  m.lookAt(x + p.vx, y + p.vy, z + p.vz); PR.push(p); return p;
}
function explode(x, z, r, dm, col, from) {
  ringFX(x, z, r, col, .5); burst(x, H(x, z) + .5, z, col, 30, 7, .5, .7, 6); AU.p('boom');
  if (from === 'p') { for (const e of E) if (!e.dying && hyp(e.x - x, e.z - z) < r + e.d.r) hitE(e, dm, { ranged: 1, kb: 8, col }); shake = Math.max(shake, .3); }
  else if (hyp(P.x - x, P.z - z) < r) hurt(dm, x, z);
}
function updProj(dt) {
  for (let i = PR.length - 1; i >= 0; i--) {
    const p = PR[i]; if (p.home && p.from === 'e') { const a = Math.atan2(P.z - p.z, P.x - p.x), ca = Math.atan2(p.vz, p.vx), sp = hyp(p.vx, p.vz), na = ca + clamp(angd(a, ca), -1.2 * dt, 1.2 * dt); p.vx = Math.cos(na) * sp; p.vz = Math.sin(na) * sp; }
    if (p.from === 'p' && p.home) { if (!p.tg || p.tg.dying) { let b = null, bd = 22; for (const e of E) { if (e.dying) continue; const d = hyp(e.x - p.x, e.z - p.z); if (d < bd) { bd = d; b = e; } } p.tg = b; } if (p.tg) { const a = Math.atan2(p.tg.z - p.z, p.tg.x - p.x), ca = Math.atan2(p.vz, p.vx), sp = hyp(p.vx, p.vz), na = ca + clamp(angd(a, ca), -4 * dt, 4 * dt); p.vx = Math.cos(na) * sp; p.vz = Math.sin(na) * sp; p.vy += clamp((p.tg.y + 1.2 * p.tg.s - p.y) * 3, -8, 8) * dt; } }
    p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.l -= dt; let rm = p.l <= 0;
    const gy = H(p.x, p.z); if (p.y < gy - .2 && p.kind !== 'moon') rm = true; if (p.from === 'e' && projBlock(p)) rm = true;
    if (!rm) {
      if (p.from === 'p') { for (const e of E) { if (e.dying || p.hit.has(e)) continue; if (hyp(e.x - p.x, e.z - p.z) < e.d.r * e.s * .7 + .5 && Math.abs(p.y - (e.y + 1.2 * e.s)) < 1.6 * e.s) { p.hit.add(e); if (p.aoe) { rm = true; break; } hitE(e, p.dm, { ranged: 1, kb: 3, col: p.col }); if (!p.pierce) { rm = true; break; } } } }
      else if (hyp(P.x - p.x, P.z - p.z) < .9 && Math.abs(p.y - (P.y + 1.2)) < 1.4) { hurt(p.dm, p.x - p.vx * .1, p.z - p.vz * .1, { proj: 1, fire: p.kind === 'fire' }); if (p.slow) P.slow = 2.5; rm = true; }
    }
    if (p.kind !== 'arrow' && p.kind !== 'earrow' && Math.random() < .8) spark(p.x, p.y, p.z, rr(-.5, .5), rr(-.5, .5), rr(-.5, .5), p.col, p.kind === 'big' || p.kind === 'meteor' || p.kind === 'moon' ? .9 : .5, .35);
    p.m.position.set(p.x, p.y, p.z); if (p.kind === 'arrow' || p.kind === 'earrow' || p.kind === 'moon') p.m.lookAt(p.x + p.vx, p.y + p.vy, p.z + p.vz);
    if (rm) { if (p.aoe) explode(p.x, p.z, p.aoe, p.dm, p.col, p.from); else if (p.kind !== 'arrow' && p.kind !== 'earrow') burst(p.x, p.y, p.z, p.col, 8, 3, .4, .3, 2); sc.remove(p.m); PR.splice(i, 1); }
  }
}

/* ===== DANY AL JUGADOR ===== */
function hurt(dm, sx, sz, o = {}) {
  if (mode !== 'play' || P.iv > 0 || P.dodge > 0 || P.aegis > 0 || P.shadow) return false;
  const fr = Math.abs(angd(Math.atan2(sz - P.z, sx - P.x), P.a)) < 1.4;
  if (P.blk && fr && !o.unblock) {
    if (P.blkT < .22) { ft(P.x, P.y + 2.8, P.z, _('parry'), '#8cf', true); AU.p('parry'); slowMo = .35; shake = .35; P.iv = .3; burst(P.x + Math.cos(P.a), P.y + 1.4, P.z + Math.sin(P.a), 0xbfe4ff, 24, 6, .35, .4, 8);
      for (const e of E) if (!e.dying && hyp(e.x - P.x, e.z - P.z) < 6 && !o.proj) { e.stun = e.d.boss ? .9 : 1.8; e.st = 'rec'; e.T = e.stun; ft(e.x, e.y + 2.6 * e.s, e.z, _('stunned'), '#ffd34d'); } P.sp = Math.min(mx('sp'), P.sp + 15); return false; }
    dm *= hasShield() ? .15 : .3; P.sp -= 14; P.spR = .8; AU.p('block'); burst(P.x + Math.cos(P.a) * .7, P.y + 1.3, P.z + Math.sin(P.a) * .7, 0xffe3a0, 10, 4, .25, .3, 6);
    if (P.sp <= 0) { P.blk = 0; P.stagger = .6; say(OPT.lang === 'es' ? '¡Guardia rota!' : 'Guàrdia trencada!', 1.2); }
  }
  dm = Math.max(1, dm * [.6, 1, 1.45][OPT.dif] * 100 / (100 + defense() * 8) * takenMul(o));
  if (o.fire && P.eq.a === 'armadura_ardiente') dm *= .6;
  dm = Math.round(dm); P.hp -= dm; P.iv = .5; P.hurtT = .25; shake = Math.max(shake, .45); AU.p('hurt'); combatT = 6;
  ft(P.x, P.y + 2.6, P.z, dm, '#ff5a4a'); burst(P.x, P.y + 1.2, P.z, 0xaa1111, 12, 4, .3, .4, 8); HURTV = 1;
  if (P.hp <= 0 && tl('segona') && !(P.secT > 0)) { P.secT = 180; P.hp = Math.round(mx('hp') * .35); P.iv = 2; banner(OPT.lang === 'es' ? 'SEGUNDA OPORTUNIDAD' : 'SEGONA OPORTUNITAT', '', 2); beamFX(P.x, P.z, 0xffd27a, 18, 1.2); AU.p('lvl'); flashScreen(.4); }
  if (P.hp <= 0) die();
  return true;
}
let HURTV = 0;

/* ===== HABILITATS ===== */
function skill() {
  const C = CLS(), s = C.sk; if (mode !== 'play' || DLG.on || P.skcd > 0 || P.shadow) return; if (P.mp < s.mp) { say(OPT.lang === 'es' ? 'Sin maná' : 'Sense manà', 1); return; }
  P.mp -= s.mp; P.skcd = s.cd * cdMul(); AU.p(C.snd ? C.snd + 'Q' : 'magic'); const t = softTarget(30); P.a = t ? Math.atan2(t.z - P.z, t.x - P.x) : cyaw; const dm = dmgBase() * s.m * skMul(), col = C.c;
  if (HSK[s.t]) { HSK[s.t](s, dm, t, col); return; }
  if (s.t === 'b') {
    if (P.cls === 'caballero') { P.dodge = .3; P.dx = Math.cos(P.a); P.dz = Math.sin(P.a); P.dsh = dm * .5; P.dn = (P.dn || 0) + 1; P.dodgeSp = 20; setTimeout(() => { if (!P) return; ringFX(P.x, P.z, s.r, col); for (const e of E) if (!e.dying && hyp(e.x - P.x, e.z - P.z) < s.r) hitE(e, dm, { kb: 12, heavy: 1 }); shake = .5; AU.p('boom'); }, 300); }
    else { ringFX(P.x, P.z, s.r, col, .55); burst(P.x, P.y + 1, P.z, col, 50, 9, .5, .7, 2); shake = .5; AU.p('boom'); for (const e of E) if (!e.dying && hyp(e.x - P.x, e.z - P.z) < s.r) { hitE(e, dm, { kb: 12, heavy: 1, col }); if (P.cls === 'guerrero') e.stun = 1.2; } }
    P.atkK = 'raise'; P.atk = P.atkDur = .35; P.hitDone = 1;
  } else if (s.t === 'v') { const at = t ? { x: t.x, z: t.z, y: t.y + 1.1 * t.s } : null; for (let i = -3; i <= 3; i++) shoot(P.x, P.y + 1.5, P.z, P.a + i * .11, dm, 'arrow', { col, speed: 40, at }); P.atkK = 'bow'; P.atk = P.atkDur = .3; P.hitDone = 1; }
  else if (s.t === 'h') { const h = mx('hp') * s.m * skMul(); P.hp = Math.min(mx('hp'), P.hp + h); P.regen = 5; ft(P.x, P.y + 2.8, P.z, '+' + Math.round(h), '#7fffb0', true); burst(P.x, P.y + 1, P.z, 0x7fffb0, 40, 4, .45, 1.2, -2); ringFX(P.x, P.z, 4, 0x7fffb0); P.atkK = 'raise'; P.atk = P.atkDur = .5; P.hitDone = 1; }
  else { P.dodge = .32; P.dx = Math.cos(P.a); P.dz = Math.sin(P.a); P.iv = .5; P.dsh = dm; P.dn = (P.dn || 0) + 1; P.dodgeSp = 26; burst(P.x, P.y + 1, P.z, 0xd6c24e, 20, 3, .4, .5, 0); }
}
function ultimate() {
  const C = CLS(), u = C.ul; if (mode !== 'play' || DLG.on || P.shadow) return;
  if (P.lvl < 5) { say(_('ultLock'), 1.5); return; } if (P.ulcd > 0) return; if (P.mp < u.mp) { say(OPT.lang === 'es' ? 'Sin maná' : 'Sense manà', 1); return; }
  P.mp -= u.mp; P.ulcd = u.cd * cdMul() * (1 - .15 * tl('ultim')); AU.p(C.snd ? C.snd + 'U' : 'ult'); const dm = dmgBase() * skMul(); const t = softTarget(30); if (t) P.a = Math.atan2(t.z - P.z, t.x - P.x); else P.a = cyaw;
  banner(tr(u.n), '', 1.6); flashScreen(.25);
  if (HUL[u.t]) { HUL[u.t](u, dm, t); return; }
  if (u.t === 'aegis') { P.aegis = 4.5; const b = new THREE.Mesh(G.ico(1.9, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(.6, 1.2, 2.6), transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false })); addFX(b, 4.5, (f, k) => { f.m.position.set(P.x, P.y + 1.1, P.z); f.m.material.opacity = .25 + Math.sin(time * 8) * .08; f.m.rotation.y += .02; }); for (const e of E) if (!e.dying && hyp(e.x - P.x, e.z - P.z) < 6) hitE(e, dm * 1.5, { kb: 16 }); ringFX(P.x, P.z, 7, 0x9fc4ff); }
  else if (u.t === 'fury') { P.fury = 10; ringFX(P.x, P.z, 6, 0xff3a1a); burst(P.x, P.y + 1, P.z, 0xff3a1a, 60, 6, .5, .8, -2); }
  else if (u.t === 'moonarrow') { shoot(P.x, P.y + 1.5, P.z, P.a, dm * 6, 'moon', { col: 0x8fe8ff, pierce: 1, speed: 46, life: 1.4, at: t ? { x: t.x, z: t.z, y: t.y + 1.1 * t.s } : null }); P.atkK = 'bow'; P.atk = P.atkDur = .4; P.hitDone = 1; }
  else if (u.t === 'meteor') { const d = t ? hyp(t.x - P.x, t.z - P.z) : 12, x = P.x + Math.cos(P.a) * d, z = P.z + Math.sin(P.a) * d; P.atkK = 'cast'; P.atk = P.atkDur = .6; P.hitDone = 1;
    tele(x, z, 7, 1.15, () => { explode(x, z, 7.5, dm * 7, 0xff7a1a, 'p'); for (const e of E) if (!e.dying && hyp(e.x - x, e.z - z) < 7.5) { e.burn = 4; e.burnD = dm * .3; } shake = 1; flashScreen(.2); }, 0xff9a3a);
    const m = new THREE.Mesh(G.ico(1.4, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2, .5) })); addFX(m, 1.15, (f, k) => { f.m.position.set(x + k * 25, H(x, z) + k * 45, z - k * 15); spark(f.m.position.x, f.m.position.y, f.m.position.z, rr(-2, 2), rr(0, 3), rr(-2, 2), 0xff8a2a, 1.6, .6); }); }
  else if (u.t === 'shadow') { const tg = E.filter(e => !e.dying && hyp(e.x - P.x, e.z - P.z) < 17).sort((a, b) => hyp(a.x - P.x, a.z - P.z) - hyp(b.x - P.x, b.z - P.z)).slice(0, 6); if (!tg.length) { P.ulcd = 1; P.mp += u.mp; return; } P.shadow = { list: tg, i: 0, T: 0, ox: P.x, oz: P.z, dm: dm * 3 }; }
  else if (u.t === 'roots') { let n = 0; for (const e of E) if (!e.dying && hyp(e.x - P.x, e.z - P.z) < 13) { e.root = 4; e.rootD = dm * .7; n++; vines(e); } ringFX(P.x, P.z, 13, 0x4fd6a0, .8); burst(P.x, P.y + .5, P.z, 0x4fd6a0, 60, 10, .5, .8, 3); }
}
function vines(e) { const g = new THREE.Group(), b = new GB(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; b.add('m', G.cone(.12, 1.6, 4), 0x2f6a2a, [Math.cos(a) * .7, .6, Math.sin(a) * .7], [Math.sin(a) * -.35, 0, Math.cos(a) * .35]); } b.add('g', G.tor(.8, .05, 4, 14), 0x4fd6a0, [0, .2, 0], [PI / 2, 0, 0], 1, 2); b.toScene(g, false); addFX(g, 4, (f, k) => { f.m.position.set(e.x, e.y, e.z); f.m.scale.setScalar(e.s * Math.min(1, (1 - k) * 8)); }); }
function dodge() {
  if (mode !== 'play' || DLG.on || P.dodge > 0 || P.shadow) return; const c = tl('danza') ? 17 : 25; if (P.sp < c) return;
  P.sp -= c; P.spR = .6; let x = (K.KeyW ? 1 : 0) - (K.KeyS ? 1 : 0) + TOUCH.mz, z = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0) + TOUCH.mx, a = P.a;
  if (Math.abs(x) + Math.abs(z) > .2) a = Math.atan2(Math.sin(cyaw) * x + Math.cos(cyaw) * z, Math.cos(cyaw) * x - Math.sin(cyaw) * z);
  P.a = a; P.dx = Math.cos(a); P.dz = Math.sin(a); P.dodge = .42; P.iv = tl('danza') ? .5 : .38; P.dsh = 0; P.dodgeSp = 13; P.atk = 0; P.queue = 0; P.dodN = 1; AU.p('dodge');
}

/* ===== XP, OR I BOTÍ ===== */
function gainXP(n) {
  P.xp += n; ft(P.x, P.y + 3.2, P.z, '+' + n + ' XP', '#e6c86a');
  while (P.xp >= need(P.lvl)) { P.xp -= need(P.lvl); P.lvl++; P.tp++; P.hp = mx('hp'); P.mp = mx('mp'); P.sp = mx('sp');
    banner(_('lvlUp') + ' ' + P.lvl, P.lvl === 5 ? tr(CLS().ul.n) + ' · R' : _('newTal'), 3); ringFX(P.x, P.z, 6, 0xffe27a, .8); burst(P.x, P.y + 1, P.z, 0xffe27a, 60, 6, .5, 1.2, -1); beamFX(P.x, P.z, 0xffe27a, 18, 1.4); AU.p('lvl'); }
}
const COIN_G = new THREE.CylinderGeometry(.13, .13, .04, 8), COIN_M = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.9, .4) }); COIN_M.shared = true;
function dropGold(x, z, n) {
  if (n <= 0) return; const k = Math.min(8, 2 + n / 6 | 0);
  for (let i = 0; i < k; i++) { const m = new THREE.Mesh(COIN_G, COIN_M); const y = H(x, z) + 1; m.position.set(x, y, z); sc.add(m); LOOT.push({ m, gold: Math.ceil(n / k), x, z, y, vx: rr(-3, 3), vy: rr(4, 7), vz: rr(-3, 3), t: 0 }); }
}
function drop(x, z, id, o = {}) {
  const it = IT[id], g = new THREE.Group(), col = new THREE.Color(rcol(it.q)).multiplyScalar(it.q ? 2.4 : 1.3);
  const m = new THREE.Mesh(G.oct(.32), new THREE.MeshBasicMaterial({ color: col })); m.position.y = .9; g.add(m);
  if (it.q >= 2) { const b = new THREE.Mesh(G.cyl(.06, .12, 7, 6), new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(.5), transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false })); b.position.y = 3.5; g.add(b); }
  const y = GY(x, z); g.position.set(x, y, z); sc.add(g); const L = { m: g, id, x, z, y, t: 0, vy: o.pop ? rr(4, 6) : 0, vx: o.pop ? rr(-2, 2) : 0, vz: o.pop ? rr(-2, 2) : 0, oy: y }; LOOT.push(L); return L;
}
function dropFrag(x, z, i) {
  const g = new THREE.Group(); g.add(new THREE.Mesh(G.tor(.5, .13, 6, 18, PI * 1.25), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.8, 4) })));
  const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: new THREE.Color(.5, .7, 1.4), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); h.scale.setScalar(3.5); g.add(h);
  const b = new THREE.Mesh(G.cyl(.15, .3, 30, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, .7, 1.5), transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false })); b.position.y = 15; g.add(b);
  const y = H(x, z) + 1.5; g.position.set(x, y, z); sc.add(g); LOOT.push({ m: g, frag: i + 1, x, z, y, oy: y - 1.5, t: 0, vy: 0, vx: 0, vz: 0 });
}
function give(id, n = 1, quiet) { P.inv[id] = (P.inv[id] || 0) + n; const i = IT[id]; if (!quiet) { say('+ ' + tr(i.n) + (n > 1 ? ' ×' + n : '') + '  (' + tr(RAR[i.q][0]) + ')', 2.5); AU.p(i.q >= 3 ? 'epic' : 'pick'); } }
function updLoot(dt) {
  for (let i = LOOT.length - 1; i >= 0; i--) {
    const L = LOOT[i]; L.t += dt; const d = hyp(L.x - P.x, L.z - P.z); L.m.visible = d < (L.frag ? 400 : 70);
    if (L.gold) { if (L.t < 1.2) { L.vy -= 18 * dt; L.x += L.vx * dt; L.z += L.vz * dt; L.y += L.vy * dt; const gy = H(L.x, L.z) + .1; if (L.y < gy) { L.y = gy; L.vy *= -.4; L.vx *= .6; L.vz *= .6; } } else if (d < 7) { const k = Math.min(1, dt * 9); L.x += (P.x - L.x) * k; L.z += (P.z - L.z) * k; L.y += (P.y + 1 - L.y) * k; }
      L.m.position.set(L.x, L.y, L.z); L.m.rotation.set(time * 3, time * 5, 0); if (d < .9 && L.t > .5) { P.gold += L.gold; AU.p('coin'); sc.remove(L.m); LOOT.splice(i, 1); } continue; }
    if (L.vy || L.vx) { L.vy -= 18 * dt; L.x += L.vx * dt; L.z += L.vz * dt; L.y += L.vy * dt; const gy = GY(L.x, L.z); if (L.y < gy) { L.y = gy; L.vy = 0; L.vx = L.vz = 0; } L.m.position.set(L.x, L.y, L.z); }
    if (L.m.children[0]) { L.m.children[0].rotation.y += dt * 2; L.m.children[0].position.y = (L.frag ? 0 : .9) + Math.sin(time * 3 + L.x) * .15; }
    if (d < (L.frag ? 2 : 1.7) && L.t > .4) {
      if (L.frag) { P.frag[L.frag - 1] = 1; banner(_('fragGot'), (OPT.lang === 'es' ? 'Fragmentos: ' : 'Fragments: ') + P.frag.filter(Boolean).length + '/3', 4); AU.p('frag'); flashScreen(.4); beamFX(L.x, L.z, 0x9fd0ff, 30, 2); if (P.frag.every(Boolean) && Q.m < 5) { Q.m = 5; setTimeout(() => banner(_('questNew'), OPT.lang === 'es' ? 'Lleva los fragmentos a la puerta del castillo' : 'Porta els fragments a la porta del castell', 4), 4200); } autosave(); }
      else give(L.id);
      sc.remove(L.m); LOOT.splice(i, 1);
    }
  }
}
function flashScreen(v) { if (OPT.noflash) v *= .2; const f = $('flash'); f.style.transition = 'none'; f.style.opacity = v; requestAnimationFrame(() => { f.style.transition = 'opacity .6s'; f.style.opacity = 0; }); }

/* ===== IA DELS ENEMICS ===== */
function updEnemy(e, dt) {
  const dx = P.x - e.x, dz = P.z - e.z, d = hyp(dx, dz) || 1, ux = dx / d, uz = dz / d, D = e.d;
  if (e.dying) { e.dying -= dt; e.I.root.rotation.z = Math.min(PI / 2, (0.9 - e.dying) * 4) * (e.ph > 4.5 ? 1 : -1); e.y -= dt * (e.dying < .4 ? 1.5 : 0); e.I.root.position.set(e.x, e.y, e.z); if (e.dying <= 0) { sc.remove(e.I.root); e.gone = 1; } return; }
  const vis = d < Math.min(FAR_VIS + 10, 105); e.I.root.visible = vis; if (d > 95 && !e.aggro) return;
  e.cd -= dt; e.hurt = Math.max(0, e.hurt - dt * 2);
  if (e.fl > 0 && (e.fl -= dt) <= 0) flash(e.I, false);
  if (e.burn > 0) { e.burn -= dt; if (Math.random() < dt * 30) spark(e.x + rr(-.4, .4), e.y + rr(.5, 1.8) * e.s, e.z + rr(-.4, .4), 0, 2, 0, 0xff7a1a, .5, .5); if ((e.bT = (e.bT || 0) + dt) > .5) { e.bT = 0; e.hp -= e.burnD; ft(e.x, e.y + 2 * e.s, e.z, Math.round(e.burnD), '#ff9a4a'); if (e.hp <= 0) return killE(e); } }
  if (e.poison > 0) { e.poison -= dt; if (Math.random() < dt * 20) spark(e.x, e.y + 1.4 * e.s, e.z, 0, 1.5, 0, 0x66ff66, .4, .5); if ((e.pT = (e.pT || 0) + dt) > .5) { e.pT = 0; e.hp -= e.burnD; if (e.hp <= 0) return killE(e); } }
  if (e.root > 0) { e.root -= dt; if ((e.rT = (e.rT || 0) + dt) > 1) { e.rT = 0; hitE(e, e.rootD, { kb: 0 }); if (e.dying) return; } }
  if (e.kx || e.kz) { e.x += e.kx * dt; e.z += e.kz * dt; e.kx *= .86; e.kz *= .86; if (Math.abs(e.kx) + Math.abs(e.kz) < .2) e.kx = e.kz = 0; }
  const sight = (P.eq.t ? 24 : 15) * (D.boss ? 1.4 : 1) * (e.t === 'espectro' ? 1.3 : 1);
  if (!e.aggro && d < sight && mode === 'play') { e.aggro = 1; e.st = 'chase'; P.seen[e.t] = 1; if (D.boss) bossIntro(e); else AU.p('alert'); ft(e.x, e.y + 2.6 * e.s, e.z, '!', '#ff5a4a'); }
  if (e.aggro && !D.boss && hyp(e.x - e.home.x, e.z - e.home.z) > 60 && d > 25) { e.aggro = 0; e.st = 'idle'; }
  if (D.boss && e.aggro && d > 70) { e.aggro = 0; e.st = 'idle'; e.hp = e.mx; if (BOSS.e === e) { BOSS.e = null; $('boss').hidden = true; AU.music('calm'); } }
  let vx = 0, vz = 0, an = null; const sp = D.v * (e.slow > 0 ? .5 : 1);
  if (e.stun > 0) { e.stun -= dt; if (Math.random() < dt * 6) spark(e.x + rr(-.3, .3), e.y + 2.3 * e.s, e.z + rr(-.3, .3), 0, 1, 0, 0xffe14a, .4, .4); }
  else if (e.root > 0) { e.a = Math.atan2(dz, dx); if (d < 3 && e.cd <= 0) { e.cd = D.cd; e.st = 'wind'; e.T = .4; e.ak = 'melee'; } }
  else if (!e.aggro) {
    e.T -= dt; if (e.T <= 0) { e.T = rr(2, 5); const a = rr(0, 6.28), r = rr(0, 8); e.tx = e.home.x + Math.cos(a) * r; e.tz = e.home.z + Math.sin(a) * r; }
    const tx = e.tx - e.x, tz = e.tz - e.z, td = hyp(tx, tz); if (td > .8) { vx = tx / td * sp * .35; vz = tz / td * sp * .35; e.a = Math.atan2(vz, vx); }
  } else if (D.boss) { [vx, vz, an] = bossAI(e, dt, d, ux, uz); }
  else {
    const ai = D.ai;
    if (e.st === 'wind') { e.T -= dt; e.a += clamp(angd(Math.atan2(dz, dx), e.a), -dt * 3, dt * 3); an = { k: EAN[e.ak] || (ai === 'pack' || ai === 'spider' ? 'lunge' : ai === 'archer' ? 'bow' : ai === 'caster' ? 'cast' : ai === 'brute' ? 'slam' : 'wind'), p: 1 - e.T / (e.TW || .5) };
      if (e.T <= 0) eAct(e, d, ux, uz); }
    else if (e.st === 'act') { e.T -= dt; vx = e.lx * sp * 3.4; vz = e.lz * sp * 3.4; an = { k: e.ak === 'leap' || e.ak === 'lunge' ? 'lunge' : 'stab', p: .7 }; if (e.ak === 'leap') e.jump = Math.sin((1 - e.T / .45) * PI) * 1.4;
      if (!e.hitP && d < D.r * e.s + 1.2) { e.hitP = 1; if (hurt(e.dm, e.x, e.z) && e.t === 'espectro') { e.hp = Math.min(e.mx, e.hp + e.dm); } }
      if (e.T <= 0) { e.st = 'rec'; e.T = rr(.4, .8); e.jump = 0; } }
    else if (e.st === 'rec') { e.T -= dt; if (e.T <= 0) e.st = 'chase'; }
    else {
      e.a = Math.atan2(dz, dx);
      if (EAI[ai]) [vx, vz] = EAI[ai](e, dt, d, ux, uz, sp);
      else if (ai === 'pack') { const a = e.a + (d > 8 ? e.off : 0); vx = Math.cos(a) * sp; vz = Math.sin(a) * sp; if (d < 7.5 && e.cd <= 0) wind(e, .45, 'lunge'); }
      else if (ai === 'skirm') { const t = d > 8 ? 1 : d < 5 ? -.5 : 0; vx = ux * sp * t - uz * e.dir * sp * .8; vz = uz * sp * t + ux * e.dir * sp * .8; if (e.cd <= 0 && d < 9) { wind(e, .32, 'lunge'); e.dir *= -1; } }
      else if (ai === 'spider') { vx = ux * sp; vz = uz * sp; if (d < 8 && e.cd <= 0) wind(e, .4, 'leap'); else if (d > 11 && d < 18 && e.cd <= 0 && Math.random() < .01) wind(e, .5, 'web'); }
      else if (ai === 'archer') { const t = d < 10 ? -1 : d > 18 ? 1 : 0; vx = ux * sp * t; vz = uz * sp * t; if (e.cd <= 0 && d < 26) wind(e, .75, 'shoot'); }
      else if (ai === 'caster') { const t = d < 9 ? -1 : d > 16 ? 1 : 0; vx = ux * sp * t - uz * e.dir * sp * .4; vz = uz * sp * t + ux * e.dir * sp * .4; if (d < 4.5 && e.cd <= 0 && Math.random() < .03) blink(e); else if (e.cd <= 0 && d < 24) wind(e, .65, 'bolt'); }
      else if (ai === 'brute') { vx = ux * sp; vz = uz * sp; if (d < 3.8 && e.cd <= 0) { wind(e, .85, 'slam'); const fx = e.x + ux * 1.8 * e.s / 1.4, fz = e.z + uz * 1.8 * e.s / 1.4; e.tg = tele(fx, fz, 2.8, .85); e.fx = fx; e.fz = fz; } }
      else if (ai === 'knight') { vx = ux * sp; vz = uz * sp; if (d < 3.6 && e.cd <= 0) { wind(e, .55, 'combo'); e.combo = 2; } }
      else if (ai === 'ghost') { vx = ux * sp; vz = uz * sp; if (d < 6 && e.cd <= 0) wind(e, .55, 'lunge'); }
      if (d < 1.6 && ai !== 'ghost' && ai !== 'flyer') { vx -= ux * sp; vz -= uz * sp; }
    }
  }
  if (EPOST[D.ai]) EPOST[D.ai](e, dt, d);
  e.mv = Math.min(1, hyp(vx, vz) / Math.max(1, D.v)); e.ph += dt * (4 + hyp(vx, vz) * 1.6);
  e.x += vx * dt; e.z += vz * dt;
  if (e.t !== 'espectro') { for (const o of E) if (o !== e && !o.dying) { const ox = e.x - o.x, oz = e.z - o.z, od = ox * ox + oz * oz, rr2 = (D.r * e.s * .6 + o.d.r * o.s * .6); if (od < rr2 * rr2 && od > 1e-4) { const q = Math.sqrt(od); e.x += ox / q * 2 * dt; e.z += oz / q * 2 * dt; } } push(e, D.r * .7); }
  const gy = H(e.x, e.z); e.y = (e.t === 'espectro' || D.mk === 'morgana' ? GY(e.x, e.z) : gy < WL && inWater(e.x, e.z) ? Math.max(gy, WL - .6) : gy) + (e.jump || 0);
  e.I.root.position.set(e.x, e.y, e.z); e.I.root.rotation.y = -e.a + PI / 2;
  if (vis && d < 70) pose(e.I, { t: time + e.ph, mv: e.mv, ph: e.ph, atk: an, hurt: e.hurt, crouch: e.st === 'wind' && (D.ai === 'pack' || D.ai === 'spider') ? .25 : 0, melee: 1 });
}
function wind(e, T, k) { e.st = 'wind'; e.T = e.TW = T; e.ak = k; e.cd = e.d.cd + rr(0, .8); }
function eAct(e, d, ux, uz) {
  const k = e.ak; e.hitP = 0;
  if (EACT[k]) { if (!EACT[k](e, d, ux, uz)) { e.st = 'rec'; e.T = .6; } return; }
  if (k === 'lunge' || k === 'leap') { e.st = 'act'; e.T = k === 'leap' ? .45 : .3; e.lx = Math.cos(e.a); e.lz = Math.sin(e.a); AU.p('bite'); return; }
  if (k === 'shoot') { const lead = .35; shoot(e.x, e.y + 1.5, e.z, Math.atan2(P.z + (P.vz || 0) * lead - e.z, P.x + (P.vx || 0) * lead - e.x), e.dm, 'earrow', { from: 'e', speed: 26, col: 0x9af0ff, at: { x: P.x, z: P.z, y: P.y + 1.2 } }); AU.p('bow'); }
  else if (k === 'web') { shoot(e.x, e.y + .9, e.z, Math.atan2(P.z - e.z, P.x - e.x), e.dm * .5, 'web', { from: 'e', speed: 16, col: 0xc8c8d8, slow: 1, at: { x: P.x, z: P.z, y: P.y + 1 } }); }
  else if (k === 'bolt') { for (let i = -1; i <= 1; i++) shoot(e.x, e.y + 1.8, e.z, Math.atan2(P.z - e.z, P.x - e.x) + i * .18, e.dm, 'bolt', { from: 'e', speed: 15, col: 0x66ff66, life: 2.4, at: { x: P.x, z: P.z, y: P.y + 1.2 } }); AU.p('magic2'); }
  else if (k === 'slam') { if (hyp(P.x - e.fx, P.z - e.fz) < 2.9) hurt(e.dm * 1.3, e.x, e.z, { unblock: e.t === 'troll' }); ringFX(e.fx, e.fz, 3, 0xc8a880, .4); burst(e.fx, H(e.fx, e.fz) + .3, e.fz, 0x8a7a60, 16, 5, .5, .5, 10); if (d < 12) shake = Math.max(shake, .4); AU.p('boom'); }
  else if (k === 'combo' || k === 'melee') { if (d < e.d.r * e.s + 2.6 && Math.abs(angd(Math.atan2(P.z - e.z, P.x - e.x), e.a)) < 1.3) hurt(e.dm, e.x, e.z); slashFX(e.x, e.y + 1.4 * e.s, e.z, -e.a + PI / 2, 1.3, 3.2, 2, e.t === 'caballero_ardiente' ? 0xff7a1a : 0xc8c8d0); AU.p('swing');
    if (e.combo > 1) { e.combo--; e.st = 'wind'; e.T = e.TW = .38; return; } }
  e.st = 'rec'; e.T = k === 'slam' ? 1 : .5;
}
function blink(e) { burst(e.x, e.y + 1, e.z, 0x66ff66, 20, 3, .5, .6, -1); const a = rr(0, 6.28); e.x += Math.cos(a) * 8; e.z += Math.sin(a) * 8; push(e, 1); burst(e.x, H(e.x, e.z) + 1, e.z, 0x66ff66, 20, 3, .5, .6, -1); e.cd = .8; AU.p('magic2'); }

/* ===== CAPS FINALS ===== */
const BOSS = { e: null };
function bossIntro(e) {
  BOSS.e = e; e.phase = 1; $('boss').hidden = false; AU.music('boss');
  banner(tr(e.d.n), tr(BOSS_SUB[e.t]), 3.5);
  if (e.t === 'rey') startDlg(STORY.king1, ['El Rei de Cendra', 'El Rey de Ceniza']);
  if (e.t === 'alfa') AU.p('howl');
  e.cd = 1.5;
}
function bossAI(e, dt, d, ux, uz) {
  const D = e.d, ev = e.ev, low = e.hp < e.mx * .5; let vx = 0, vz = 0, an = null;
  if (low && e.phase === 1) { e.phase = 2; banner(tr(D.n), OPT.lang === 'es' ? '¡Se enfurece!' : 'S\'enfureix!', 2.5); AU.p('roar'); shake = .8; ringFX(e.x, e.z, 10, e.t === 'morgana' ? 0x66ff66 : e.t === 'vesper' ? 0x9a5aff : 0xff5a1a, .8);
    if (e.t === 'rey') { startDlg(STORY.king2, ['El Rei de Cendra', 'El Rey de Ceniza']); for (let i = 0; i < 3; i++) spawnE('esqueleto', e.x + rr(-8, 8), e.z + rr(-4, 8), 2.2).aggro = 1; } }
  if (!(e.st === 'wind' && e.ak === 'charge')) e.a += clamp(angd(Math.atan2(uz, ux), e.a), -dt * (e.st === 'wind' ? 2 : 6), dt * (e.st === 'wind' ? 2 : 6));
  const spd = D.v * (e.phase === 2 ? 1.2 : 1);
  if (e.st === 'act') { e.T -= dt; vx = e.lx * spd * (e.ak === 'charge' ? 4 : 3.3); vz = e.lz * spd * (e.ak === 'charge' ? 4 : 3.3); an = { k: e.t === 'alfa' ? 'lunge' : 'stab', p: .7 };
    if (!e.hitP && d < D.r * e.s * .6 + 1.6) { e.hitP = 1; hurt(e.dm * 1.2, e.x, e.z); }
    if (e.T <= 0) { if (e.chain > 0) { e.chain--; e.st = 'wind'; e.T = e.TW = .32; e.ak = 'lunge'; } else { e.st = 'rec'; e.T = .7; } } return [vx, vz, an]; }
  if (e.st === 'wind') { e.T -= dt; an = { k: e.t === 'alfa' ? (e.ak === 'howl' ? 'howl' : 'lunge') : e.ak === 'volley' || e.ak === 'pools' ? 'raise' : e.ak === 'ring' || e.ak === 'wave' ? 'raise' : 'wind', p: 1 - e.T / e.TW };
    if (e.ak === 'howl' || e.ak === 'ring' || e.ak === 'wave') if (Math.random() < .5) spark(e.x + rr(-1, 1), e.y + rr(1, 3), e.z + rr(-1, 1), 0, 3, 0, e.t === 'rey' || e.t === 'aldric' ? 0xff7a1a : 0xaaaaff, .7, .5);
    if (e.T <= 0) bossAct(e, d, ux, uz); return [0, 0, an]; }
  if (e.st === 'rec') { e.T -= dt; if (e.T <= 0) e.st = 'chase'; return [0, 0, null]; }
  // persecució i elecció d'atac
  if (BOSSX[e.t]) return BOSSX[e.t](e, dt, d, ux, uz, spd);
  if (e.t === 'alfa') { const want = d > 10 ? 1 : d < 6 ? -.4 : 0; vx = ux * spd * want - uz * e.dir * spd * .9; vz = uz * spd * want + ux * e.dir * spd * .9;
    if (!ev.h1 && e.hp < e.mx * .66) { ev.h1 = 1; wind(e, 1.1, 'howl'); } else if (!ev.h2 && e.hp < e.mx * .33) { ev.h2 = 1; wind(e, 1.1, 'howl'); }
    else if (e.cd <= 0 && d < 14) { wind(e, .55, 'lunge'); e.chain = e.phase === 2 ? 3 : 2; e.dir *= -1; } }
  else if (e.t === 'aldric') { vx = ux * spd; vz = uz * spd; if (d < 2.4) vx = vz = 0;
    if (e.cd <= 0) { if (d < 4) { wind(e, .5, 'combo'); e.combo = e.phase === 2 ? 3 : 2; } else if (Math.random() < .5 || d > 10) { wind(e, .9, 'charge'); e.tg = teleRect(e.x, e.z, e.a, 16, 2.6, .9); } else { wind(e, 1.2, 'ring'); tele(e.x, e.z, 6.5, 1.2); } } }
  else if (e.t === 'morgana') { const want = d < 9 ? -1 : d > 15 ? 1 : 0; vx = ux * spd * want - uz * e.dir * spd * .5; vz = uz * spd * want + ux * e.dir * spd * .5;
    if (!ev.s1 && e.hp < e.mx * .6) { ev.s1 = 1; wind(e, 1, 'summon'); } else if (!ev.s2 && e.hp < e.mx * .3) { ev.s2 = 1; wind(e, 1, 'summon'); }
    else if (d < 5 && e.cd <= 0) { blink(e); e.cd = .6; }
    else if (e.cd <= 0) { if (Math.random() < .55) wind(e, .75, 'volley'); else { wind(e, .6, 'pools'); for (let i = 0; i < (e.phase === 2 ? 4 : 3); i++) { const x = P.x + rr(-4, 4), z = P.z + rr(-4, 4); tele(x, z, 2.6, 1.3, () => { burst(x, H(x, z) + .3, z, 0x66ff44, 26, 5, .5, .6, 4); if (hyp(P.x - x, P.z - z) < 2.6) hurt(e.dm, x, z, { unblock: 1 }); poolFX(x, z); }, 0x66ff44); } } } }
  else if (e.t === 'rey') { vx = ux * spd; vz = uz * spd; if (d < 3) vx = vz = 0;
    if (e.phase === 2 && (ev.met = (ev.met || 0) - dt) <= 0) { ev.met = 3.2; for (let i = 0; i < 5; i++) { const x = P.x + rr(-6, 6), z = P.z + rr(-6, 6); setTimeout(() => { if (!BOSS.e) return; tele(x, z, 2.4, 1.1, () => { explode(x, z, 2.4, e.dm * .8, 0xff6a1a, 'e'); }, 0xff6a1a); }, i * 220); } }
    if (e.cd <= 0) { const r = Math.random(); if (d < 4.5 && r < .5) { wind(e, .85, 'smash'); e.fx = e.x + ux * 3; e.fz = e.z + uz * 3; tele(e.fx, e.fz, 3.6, .85); } else if (d < 5 && r < .75) { wind(e, .8, 'ring'); tele(e.x, e.z, 5.2, .8); } else if (r < .88 || d > 12) { wind(e, .8, 'charge'); teleRect(e.x, e.z, e.a, 18, 3, .8); } else wind(e, 1, 'wave'); } }
  if (e.t !== 'morgana' && d < 2) { vx -= ux * spd; vz -= uz * spd; }
  return [vx, vz, an];
}
function bossAct(e, d, ux, uz) {
  const k = e.ak; e.hitP = 0; e.st = 'rec'; e.T = .8; e.cd = e.d.cd * (e.phase >= 2 ? .7 : 1) * (e.phase === 3 ? .8 : 1) + rr(0, .6);
  if (BACT[k]) { BACT[k](e, d, ux, uz); return; }
  if (k === 'lunge' || k === 'charge') { e.st = 'act'; e.T = k === 'charge' ? .42 : .3; e.lx = Math.cos(e.a); e.lz = Math.sin(e.a); AU.p(e.t === 'alfa' ? 'bite' : 'swingH'); }
  else if (k === 'howl') { AU.p('howl'); ringFX(e.x, e.z, 12, 0xaaaaff, .9); for (let i = 0; i < 2; i++) spawnE('lobo', e.x + rr(-6, 6), e.z + rr(-6, 6), 1.6).aggro = 1; }
  else if (k === 'combo') { if (d < 5 && Math.abs(angd(Math.atan2(P.z - e.z, P.x - e.x), e.a)) < 1.4) hurt(e.dm, e.x, e.z, { fire: 1 }); slashFX(e.x, e.y + 2, e.z, -e.a + PI / 2, 1.2, 4.6, 2.2, 0xff6a1a); AU.p('swingH'); if (e.combo > 1) { e.combo--; e.st = 'wind'; e.T = e.TW = .4; e.ak = 'combo'; } }
  else if (k === 'ring') { explode(e.x, e.z, e.t === 'rey' ? 5.2 : 6.5, e.dm * 1.2, 0xff6a1a, 'e'); burst(e.x, e.y + 1, e.z, 0xff7a1a, 60, 10, .6, .8, 2); shake = .7; }
  else if (k === 'smash') { if (hyp(P.x - e.fx, P.z - e.fz) < 3.7) hurt(e.dm * 1.5, e.x, e.z, { unblock: 1, fire: 1 }); ringFX(e.fx, e.fz, 4, 0xff7a1a); burst(e.fx, H(e.fx, e.fz) + .3, e.fz, 0xff7a1a, 40, 7, .5, .7, 8); shake = .9; AU.p('boom'); }
  else if (k === 'wave') { waveFX(e); }
  else if (k === 'volley') { const n = e.phase === 2 ? 7 : 5; for (let i = 0; i < n; i++) shoot(e.x, e.y + 3, e.z, Math.atan2(P.z - e.z, P.x - e.x) + (i - (n - 1) / 2) * .16, e.dm * .8, 'bolt', { from: 'e', speed: 17, col: 0x66ff44, life: 2.6, home: e.phase === 2 && i % 2, at: { x: P.x, z: P.z, y: P.y + 1.2 } }); AU.p('magic2'); }
  else if (k === 'summon') { for (let i = 0; i < 2; i++) spawnE('espectro', e.x + rr(-6, 6), e.z + rr(-6, 6), 1.8).aggro = 1; ringFX(e.x, e.z, 8, 0x66ff44); AU.p('magic2'); }
  else if (k === 'pools') { e.T = .4; }
}
function waveFX(e) {
  const x = e.x, z = e.z, m = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 64), fxMat(0xff5a10, .9)); m.rotation.x = -PI / 2; m.position.set(x, e.y + .4, z); let hit = 0;
  addFX(m, 1.7, (f, k) => { const r = 1 + (1 - k) * 24; f.m.scale.setScalar(r); const dp = hyp(P.x - x, P.z - z); if (!hit && Math.abs(dp - r) < 1 && P.y - H(P.x, P.z) < 1) { if (hurt(e.dm * 1.1, x, z, { unblock: 1, fire: 1 })) hit = 1; } if (Math.random() < .9) { const a = rr(0, 6.28); spark(x + Math.cos(a) * r, e.y + .5, z + Math.sin(a) * r, 0, 3, 0, 0xff6a1a, 1, .4); } });
  shake = .6; AU.p('boom');
}
function poolFX(x, z) { const g = new THREE.CircleGeometry(2.4, 24); g.rotateX(-PI / 2); drape(g, x, z, .1); const m = new THREE.Mesh(g, fxMat(0x44ff44, .18, 1)); m.position.set(x, 0, z); let t = 0; addFX(m, 4, (f, k, dt) => { f.m.material.opacity = .18 * k; t += dt; if (t > .5) { t = 0; if (hyp(P.x - x, P.z - z) < 2.4) hurt(4, x, z, { unblock: 1 }); } if (Math.random() < .3) spark(x + rr(-2, 2), H(x, z) + .2, z + rr(-2, 2), 0, 1.5, 0, 0x66ff44, .4, .6); }); }
function bossDown(e) {
  P.bossDead[e.t] = 1; BOSS.e = null; $('boss').hidden = true; AU.music('calm'); slowMo = 1.2; flashScreen(.5);
  banner(OPT.lang === 'es' ? 'ENEMIGO DERROTADO' : 'ENEMIC DERROTAT', tr(e.d.n), 4); beamFX(e.x, e.z, 0xffd27a, 30, 2.5);
  for (const t of TELE) t.fn = null;
  if (e.d.frag !== undefined) setTimeout(() => dropFrag(e.x, e.z, e.d.frag), 900);
  if (e.d.loot) setTimeout(() => drop(e.x + 1.5, e.z, e.d.loot, { pop: 1 }), 600);
  if (e.d.loot2) setTimeout(() => drop(e.x - 1.5, e.z, e.d.loot2, { pop: 1 }), 800);
  for (let i = 0; i < 3; i++) drop(e.x + rr(-2, 2), e.z + rr(-2, 2), roll(60), { pop: 1 });
  if (e.t === 'rey') kingDown(e);
  autosave();
}
