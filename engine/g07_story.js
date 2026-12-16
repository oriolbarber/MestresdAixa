/* ==========================================================================
   g07 · MÓN JUGABLE: diàlegs, personatges no jugadors, cofres, interacció, objectius, exploració, desar
   (la història i les missions són del joc: games/<joc>/; mort: modules/combat/g07_death.js)
   El joc ha de definir npcMark(n), objLines() i target() (missions) i SAVE_KEY / SAVE_OLD (claus de desat).
   ========================================================================== */
/* ----- Diàleg amb efecte de màquina d'escriure ----- */
const DLG = { on: 0, lines: [], i: 0, name: '', fn: null, ch: 0 };
function startDlg(lines, name, fn) { Object.assign(DLG, { on: 1, lines, i: 0, name, fn, ch: 0 }); $('dlg').hidden = false; renderDlg(); M.l = 0; }
function advDlg() { const L = tr(DLG.lines[DLG.i]); if (DLG.ch < L.length) { DLG.ch = L.length; renderDlg(); return; } DLG.i++; if (DLG.i >= DLG.lines.length) { DLG.on = 0; $('dlg').hidden = true; const f = DLG.fn; DLG.fn = null; if (f) f(); return; } DLG.ch = 0; renderDlg(); AU.p('page'); }
function updDlg(dt) { if (!DLG.on) return; const L = tr(DLG.lines[DLG.i]); if (DLG.ch < L.length) { const o = DLG.ch | 0; DLG.ch = Math.min(L.length, DLG.ch + dt * 60); if ((DLG.ch | 0) !== o && (o % 3 === 0)) AU.p('blip'); renderDlg(); } }
function renderDlg() { $('dlgN').textContent = tr(DLG.name); $('dlgT').textContent = tr(DLG.lines[DLG.i]).slice(0, DLG.ch | 0); }

/* ----- Personatges no jugadors ----- */
const MARK_G = (() => { const b = new GB(); b.add('g', G.box(.14, .5, .14), 0xffc93a, [0, .32, 0], 0, 1, 2.6); b.add('g', G.box(.15, .15, .15), 0xffc93a, [0, -.08, 0], 0, 1, 2.6); return b.merged('g'); })();
function mkNPC(id, m, x, z, name, talk, o = {}) {
  const I = inst(m); I.root.scale.setScalar(o.s || .9); sc.add(I.root); const y = H(x, z); I.root.position.set(x, y, z); I.root.rotation.y = -(o.a ?? PI / 2) + PI / 2;
  const mk = new THREE.Mesh(MARK_G, MAT.g); mk.visible = false; sc.add(mk);
  const n = { id, I, x, z, y, a: o.a ?? PI / 2, name, talk, o, home: { x, z }, tx: x, tz: z, ph: 0, mv: 0, T: 0, mk, hidden: !!o.hidden };
  if (!o.wander && !o.hidden) obst(x, z, .55); I.root.visible = !n.hidden; NPCS.push(n); return n;
}
const npc = id => NPCS.find(n => n.id === id);
function questBanner(side) { banner(_('questNew'), objLines()[side ? 1 : 0] || '', 3.5); AU.p('quest'); }
function doneBanner() { banner(_('questDone'), '', 3); AU.p('quest'); }
function updNPCs(dt) {
  for (const n of NPCS) {
    if (n.hidden) { n.I.root.visible = false; n.mk.visible = false; continue; }
    const d = hyp(P.x - n.x, P.z - n.z); n.I.root.visible = d < Math.min(FAR_VIS, 100); if (d > 90) { n.mk.visible = false; continue; }
    let mv = 0;
    if (n.o.wander && d > 4) { n.T -= dt; if (n.T <= 0) { n.T = rr(3, 7); const a = rr(0, 6.28), r = rr(0, 12); n.tx = LOC.village.x + Math.cos(a) * r; n.tz = LOC.village.z + Math.sin(a) * r; } const tx = n.tx - n.x, tz = n.tz - n.z, td = hyp(tx, tz); if (td > .6) { n.x += tx / td * 1.4 * dt; n.z += tz / td * 1.4 * dt; n.a = Math.atan2(tz, tx); mv = .35; push(n, .5); } n.y = H(n.x, n.z); }
    if (d < 6) n.a += clamp(angd(Math.atan2(P.z - n.z, P.x - n.x), n.a), -dt * 4, dt * 4);
    n.ph += dt * 5 * mv; n.I.root.position.set(n.x, n.y, n.z); n.I.root.rotation.y = -n.a + PI / 2;
    pose(n.I, { t: time + n.x, mv, ph: n.ph, hunch: getModel(n.I.key).userData.hunch || 0, atk: n.id === 'pip' && d < 6 ? { k: 'wave', p: 0 } : null });
    if (n.id === 'pip' && d < 7 && n.I.pv.armR) n.I.pv.armR.rotation.z = -2.6 - Math.sin(time * 6) * .3;
    const mk = npcMark(n); n.mk.visible = mk; if (mk) { n.mk.position.set(n.x, n.y + (n.id === 'pip' ? 2.4 : 2.9), n.z); n.mk.rotation.y = time * 2; n.mk.position.y += Math.sin(time * 3) * .12; }
  }
}

/* ----- Cofres ----- */
function mkChest(x, z, b, leg, y) { const I = inst(leg ? 'chestL' : 'chest'); const yy = y ?? H(x, z); I.root.position.set(x, yy, z); I.root.rotation.y = Math.atan2(-x, -z); sc.add(I.root); obst(x, z, .85); CH.push({ x, z, y: yy, b, leg, I, open: 0, anim: 0 }); }
function openChest(c, quiet) {
  c.open = 1; const i = CH.indexOf(c); if (!P.chests.includes(i)) P.chests.push(i); if (quiet) { c.anim = 1; c.I.pv.lid.rotation.x = -1.9; return; }
  c.anim = .001; AU.p('chest'); const n = 2 + (c.b > 40 ? 2 : c.b > 15 ? 1 : 0);
  for (let k = 0; k < n; k++) setTimeout(() => drop(c.x + rr(-.6, .6), c.z + rr(-.6, .6), c.leg && k === 0 ? pick(['hoja_lunar', 'arco_espectral', 'armadura_lunar', 'llama_eterna']) : roll(c.b), { pop: 1 }), 250 + k * 140);
  dropGold(c.x, c.z, Math.round(12 + c.b * 2.2)); burst(c.x, c.y + 1, c.z, c.leg ? 0x9fd0ff : 0xffd34d, 40, 5, .45, .8, 5); if (c.leg) beamFX(c.x, c.z, 0x9fd0ff, 20, 1.5);
}
function updChests(dt) { for (const c of CH) { const d = hyp(c.x - P.x, c.z - P.z); c.I.root.visible = !c.hidden && d < Math.min(FAR_VIS, 100); if (c.anim > 0 && c.anim < 1) { c.anim = Math.min(1, c.anim + dt * 2.5); c.I.pv.lid.rotation.x = -1.9 * ease(c.anim); } } }

/* ----- Interacció (E) ----- */
function nearInteract() {
  if (DLG.on || !P) return null;
  for (const n of NPCS) if (!n.hidden && hyp(n.x - P.x, n.z - P.z) < 3.3) return { k: 'npc', o: n, l: _('talk') + ' · ' + tr(n.name) };
  for (const b of BONF) if (hyp(b.x - P.x, b.z - P.z) < 3.2) return { k: b.lit ? 'rest' : 'light', o: b, l: b.lit ? _('rest') : _('light') };
  for (const c of CH) if (!c.open && !c.hidden && hyp(c.x - P.x, c.z - P.z) < 2.6) return { k: 'chest', o: c, l: _('open') };
  for (const o of LORES) if (hyp(o.x - P.x, o.z - P.z) < 2.6) return { k: 'lore', o, l: _('read') + ' · ' + tr(o.L.t) };
  if (!P.gate && hyp(P.x - LOC.castle.x, P.z - (LOC.castle.z + 31)) < 7) return { k: 'gate', l: _('gate') };
  return null;
}
function interact() {
  if (DLG.on) return advDlg(); const it = nearInteract(); if (!it) return;
  if (it.k === 'npc') it.o.talk.call(it.o); else if (it.k === 'light') { lightBonfire(it.o.id); P.last = it.o.id; autosave(); } else if (it.k === 'rest') rest(it.o); else if (it.k === 'chest') openChest(it.o); else if (it.k === 'lore') readLore(it.o);
  else if (it.k === 'gate') { if (P.frag.every(Boolean)) openGate(); else { say(_('gateClosed'), 3.5); AU.p('deny'); } }
}

/* ----- Desar i carregar ----- */
const EXPN = 64, EXP = new Uint8Array(EXPN * EXPN);
function markExplored() { const cx = Math.floor((P.x + W) / 10), cz = Math.floor((P.z + W) / 10); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j <= 18) { const x = cx + i, z = cz + j; if (x >= 0 && z >= 0 && x < EXPN && z < EXPN) EXP[z * EXPN + x] = 1; } }
function autosave() {
  if (!P || mode === 'title' || mode === 'load') return;
  const s = {}; for (const k of ['cls', 'skin', 'lvl', 'xp', 'gold', 'tp', 'tal', 'inv', 'eq', 'fuel', 'upg', 'frag', 'bonf', 'last', 'bossDead', 'gate', 'dawn', 'kills', 'playT', 'chests', 'lore', 'seen', 'killsBy']) s[k] = P[k];
  s.x = Math.round(P.x * 10) / 10; s.z = Math.round(P.z * 10) / 10; s.hp = Math.round(P.hp); s.Q = Q; s.exp = Array.from(EXP).join(''); s.v = 3; s.date = Date.now(); store.set(SAVE_KEY, s); return s;
}
const loadSave = () => migrateSave(store.get(SAVE_KEY, null)) || migrateSave(store.get(SAVE_OLD, null));
