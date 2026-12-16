/* ==========================================================================
   g06 · MOTOR: estat global, efectes genèrics, jugador base, animació, XP i objectes a terra
   (el combat és a modules/combat/g06_combat.js i els talents i punts d'aparició a games/grymbel/g06_game.js)
   ========================================================================== */
let mode = 'load', time = 0, P = null, Q = null, PM = null;
let E = [], PR = [], LOOT = [], CH = [], FXL = [], TELE = [], SPAWNS = [], NPCS = [];
let cyaw = -Math.PI / 2, cpitch = .32, czoom = 8, shake = 0, hitStop = 0, slowMo = 0, lockT = null, msgT = 0, combatT = 0;
const K = {}, M = { l: 0, r: 0 }, TOUCH = { mx: 0, mz: 0 };
const say = (t, s = 3) => { $('msg').textContent = t; msgT = s; };

/* ===== EFECTES 3D (talls, ones, telegrafies) ===== */
function fxMat(col, op = 1, k = 2.2) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), transparent: true, opacity: op, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false }); }
function addFX(mesh, life, upd) { sc.add(mesh); FXL.push({ m: mesh, l: life, L: life, upd }); return mesh; }
function ringFX(x, z, r, col, life = .5, y) {
  const m = new THREE.Mesh(new THREE.RingGeometry(.85, 1, 48), fxMat(col, .9)); m.rotation.x = -PI / 2; m.position.set(x, (y ?? H(x, z)) + .25, z);
  addFX(m, life, (f, k) => { f.m.scale.setScalar(.5 + r * (1 - k * k)); f.m.material.opacity = k; });
}
function beamFX(x, z, col, h = 14, life = 1) { const m = new THREE.Mesh(G.cyl(.5, .9, h, 12), fxMat(col, .5)); m.geometry.translate(0, h / 2, 0); m.position.set(x, H(x, z), z); addFX(m, life, (f, k) => { f.m.material.opacity = k * .5; f.m.scale.set(k, 1, k); }); }
// Telegrafia: disc vermell sobre el terreny que s'omple; en acabar crida fn
function drape(geo, x, z, lift = .15) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const wx = x + p.getX(i), wz = z + p.getZ(i); p.setY(i, GY(wx, wz) + lift); } p.needsUpdate = true; return geo; }
function updFX(dt) {
  for (let i = FXL.length - 1; i >= 0; i--) { const f = FXL[i]; f.l -= dt; const k = Math.max(0, f.l / f.L); if (f.upd) f.upd(f, k, dt); if (f.l <= 0) { sc.remove(f.m); f.m.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.dispose && !o.material.shared) o.material.dispose(); } }); FXL.splice(i, 1); } }
  for (let i = TELE.length - 1; i >= 0; i--) {
    const t = TELE[i]; t.T -= dt; const p = 1 - Math.max(0, t.T / t.L);
    if (t.mi) { t.mi.material.opacity = .1 + p * .28; } else t.mo.material.opacity = .1 + p * .25 + Math.sin(time * 30) * .04;
    t.mo.material.opacity = Math.min(1, t.mo.material.opacity); if (t.mi) t.mo.material.opacity = .6 + .4 * Math.sin(time * 20);
    if (t.T <= 0) { sc.remove(t.mo); t.mo.geometry.dispose(); t.mo.material.dispose(); if (t.mi) { sc.remove(t.mi); t.mi.geometry.dispose(); t.mi.material.dispose(); } TELE.splice(i, 1); if (t.fn) t.fn(t); }
  }
}
/* ===== JUGADOR ===== */
const tl = k => P.tal[k] || 0, CLS = () => CL[P.cls];
function mx(k) { const C = CLS(), l = P.lvl - 1; return k === 'hp' ? Math.round((C.hp + 14 * l) * (1 + .12 * tl('vigor') + ACC('hp'))) : k === 'mp' ? Math.round((C.mp + 6 * l) * (1 + .15 * tl('mente') + ACC('mp'))) : Math.round((C.sp + 4 * l) * (1 + .15 * tl('aguante'))); }
const need = l => Math.round(40 * Math.pow(l, 1.55));
const speed = () => CLS().v * (P.eq.a ? IT[P.eq.a].sp : 1) * (P.blk ? .5 : 1) * (P.fury > 0 ? 1.25 : 1);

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
