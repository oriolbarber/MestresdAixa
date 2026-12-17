/* ==========================================================================
   g10 · BUCLE PRINCIPAL, CONTROLS, CÀMERA I ARRENCADA
   (fixar objectiu: modules/combat/g10_lock.js; tutorial, títol i començar partida: games/<joc>/g10_main.js)
   ========================================================================== */
let camSnap = 1, tut = 99, tutY = 0, zoneCur = null, zoneT = 0, saveT = 0, expT = 0, mmT = 0, spT = 0;
// ganxo 'floor' (x, z) → alçada d'un terra per sobre de l'aigua (embarcadors, ponts…) o null
const walkable = (x, z) => !(H(x, z) < WL - .7 && inWater(x, z)) || askHook('floor', x, z) != null;

/* ===== JUGADOR =====
   Control bàsic: caminar, girar i trepitjar el terra. Un joc amb un control propi (combat, eines…)
   el dona amb el ganxo 'player' (dt): si torna cert, el motor no fa res més. */
function updPlayer(dt) {
  if (askHook('player', dt)) return;
  P.playT += dt; const ox = P.x, oz = P.z; P.mv = 0;
  if (!DLG.on) {
    let f = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0) + TOUCH.mz, s = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0) + TOUCH.mx; const l = Math.min(1, hyp(f, s));
    if (l > .1) { const n = hyp(f, s), sp = speed(); f /= n; s /= n; const vx = (Math.cos(cyaw) * f - Math.sin(cyaw) * s) * l, vz = (Math.sin(cyaw) * f + Math.cos(cyaw) * s) * l;
      P.x += vx * sp * dt; P.z += vz * sp * dt; P.mv = l; P.a += angd(Math.atan2(vz, vx), P.a) * Math.min(1, dt * 14); }
  }
  push(P, .5); if (!walkable(P.x, P.z)) { P.x = ox; P.z = oz; }
  const gy = H(P.x, P.z), fl = askHook('floor', P.x, P.z); P.y = fl != null ? Math.max(gy, fl) : gy;
  if (gy < WL && P.mv && inWater(P.x, P.z) && Math.random() < dt * 12) { const a = rr(0, 6.28); spark(P.x + Math.cos(a) * .5, WL + .05, P.z + Math.sin(a) * .5, Math.cos(a), .2, Math.sin(a), 0x9fb8d8, .35, .5); }
  P.ph += P.mv ? dt * (6 + speed() * 1.1 * P.mv) : dt * 2;
  PM.root.position.set(P.x, P.y, P.z); PM.root.rotation.y = -P.a + PI / 2; pose(PM, { t: time, mv: P.mv, ph: P.ph });
}

/* ===== CÀMERA ===== */
const _ct = new THREE.Vector3(); let camD = 8;
// la càmera no es fica dins dels arbres: escurça la distància si hi ha una copa pel mig
function camBlock(px, pz, cx, cz) {
  let best = 1;
  for (let i = 3; i <= 10; i++) { const t = i / 10, x = px + (cx - px) * t, z = pz + (cz - pz) * t, gx = Math.floor(x / 16), gz = Math.floor(z / 16);
    for (let a = gx - 1; a <= gx + 1; a++) for (let b = gz - 1; b <= gz + 1; b++) { const c = TG.get((a + 40) * 100 + b + 40); if (c) for (const o of c) { if (o[3] || o[4] === 't') continue; const r = o[2] + .25; if ((x - o[0]) ** 2 + (z - o[1]) ** 2 < r * r) { best = Math.min(best, t - .12); } } }
    if (best < 1) break; }
  return Math.max(.28, best);
}
function updCamera(dt) {
  if (lockT && !lockT.dying) cyaw += angd(Math.atan2(lockT.z - P.z, lockT.x - P.x), cyaw) * Math.min(1, dt * 5);
  if (K.ArrowLeft) cyaw -= dt * 2.2; if (K.ArrowRight) cyaw += dt * 2.2;
  const want = czoom * mulHook('camZoom'), rx = -Math.sin(cyaw) * 1.05, rz = Math.cos(cyaw) * 1.05;
  const k = camBlock(P.x + rx, P.z + rz, P.x + rx - Math.cos(cyaw) * want, P.z + rz - Math.sin(cyaw) * want); camD += (want * k - camD) * Math.min(1, dt * (want * k < camD ? 10 : 2.5)); if (camSnap) camD = want * k;
  const dist = camD, cp = Math.cos(cpitch) * dist;
  let cx = P.x + rx - Math.cos(cyaw) * cp, cz = P.z + rz - Math.sin(cyaw) * cp, cy = P.y + 2.1 + Math.sin(cpitch) * dist; cy = Math.max(cy, GY(cx, cz) + 1);
  const sk = shake * OPT.shake; _ct.set(cx + rr(-1, 1) * sk * .5, cy + rr(-1, 1) * sk * .3, cz + rr(-1, 1) * sk * .5);
  if (camSnap) { cam.position.copy(_ct); camSnap = 0; } else cam.position.lerp(_ct, Math.min(1, dt * 12));
  cam.lookAt(P.x + rx, P.y + 1.75, P.z + rz); shake = Math.max(0, shake - dt * 1.8);
}
function updWorldVis(dt) {
  sky.position.copy(cam.position); moonM.position.copy(cam.position).addScaledVector(MOON_DIR, 620); moonHalo.position.copy(moonM.position);
  const fv = FAR_VIS + 30; for (const c of VISCH) c.o.visible = hyp(cam.position.x - c.x, cam.position.z - c.z) - c.r < fv;
  const lx = P ? P.x : cam.position.x, lz = P ? P.z : cam.position.z, ly = P ? P.y : 0; _v.copy(MOON_DIR).lerp(SUN_DIR, DAWN.v).normalize();
  moonL.position.set(lx + _v.x * 120, ly + _v.y * 120, lz + _v.z * 120); moonL.target.position.set(lx, ly, lz);
  for (const f of FLAMES) { const fd = f.loc ? 0 : hyp(f.x - cam.position.x, f.z - cam.position.z); if (!f.loc) f.g.visible = f.g.userData.on !== false && fd < 150; if (!f.g.visible || fd > 120) continue; const s = f.s; f.g.scale.set(s * (1 + Math.sin(time * 13 + f.ph) * .1), s * (1 + Math.sin(time * 17 + f.ph * 2) * .18 + Math.sin(time * 7) * .08), s * (1 + Math.cos(time * 11 + f.ph) * .1)); f.g.rotation.y += dt * .8;
    if (s > .5 && Math.random() < dt * 5 * s) { const p = f.g.getWorldPosition(_v); spark(p.x + rr(-.3, .3), p.y + .8 * s, p.z + rr(-.3, .3), rr(-.3, .3), rr(1.5, 3), rr(-.3, .3), 0xff8a2a, .22, rr(.8, 1.6), -.4, .3); } }
  for (const m of MIST) { m.s.position.x = m.x + Math.sin(time * .05 + m.ph) * 6; m.s.position.z = m.z + Math.cos(time * .04 + m.ph) * 6; m.s.material.opacity = (m.s.material.color.g > .4 ? .1 : .07) * (1 - DAWN.v * .7); }
  runHook('worldVis', dt, lx, lz); // animacions del decorat del joc
  updLights(lx, lz, time); updParts(dt); updGrass(lx, lz); WIND.uPl.value.set(lx, ly, lz);
}
let last = 0, fpsEl = null, fpsN = 0, fpsT = 0;
function frame(t) { requestAnimationFrame(frame); const rdt = (t - last) / 1000 || 0, dt = Math.min(.05, rdt); last = t; tick(dt); perfTick(rdt); if (OPT.fps) { fpsN++; fpsT += dt; if (fpsT > .5) { if (!fpsEl) { fpsEl = document.createElement('div'); fpsEl.style.cssText = 'position:fixed;left:50%;top:2px;z-index:50;font:12px monospace;color:#8f8;transform:translateX(-50%)'; document.body.appendChild(fpsEl); } fpsEl.textContent = Math.round(fpsN / fpsT) + ' fps'; fpsN = fpsT = 0; } } else if (fpsEl) { fpsEl.remove(); fpsEl = null; } }
function tick(dt) {
  time += dt; WIND.uTime.value = time; skyU.uTime.value = time; for (const m of WATER) m.uniforms.uTime.value = time;
  if (banT > 0 && (banT -= dt) <= 0) $('banner').classList.remove('on'); if (msgT > 0 && (msgT -= dt) <= 0) $('msg').textContent = '';
  if (mode === 'load') return;
  if (mode === 'title') {
    titleCam(dt); updNPCsTitle(dt); runHook('titleTick', dt); updWorldVis(dt); renderFrame(); return;
  }
  if (MODES[mode]) { MODES[mode](dt); renderFrame(); return; } // pantalles pròpies del joc (p. ex. selecció)
  if (!P) return;
  let sdt = dt; if (hitStop > 0) { hitStop -= dt; sdt = dt * .08; } if (slowMo > 0) { slowMo -= dt; sdt *= .35; }
  if (mode === 'play') {
    updPlayer(sdt); updDlg(dt); runHook('play', dt, sdt); // combat: enemics i projectils
    updLoot(sdt); updNPCs(sdt); updChests(sdt); updFX(sdt); runHook('playLate', dt, sdt); // contingut del joc (clima, guia…)
    if ((spT -= dt) <= 0) { spT = .5; runHook('slow', .5); const z = zoneAt(P.x, P.z); if (z !== zoneCur) { if (zoneCur && (zoneT <= 0)) { banner(tr(z.n).toUpperCase(), tr(z.s), 3.2); } zoneCur = z; zoneT = 6; } zoneT -= .5; }
    if ((expT -= dt) <= 0) { expT = 1; markExplored(); }
    if ((saveT -= dt) <= 0) { saveT = 25; if (!askHook('noSave')) autosave(); } // ganxo 'noSave': no desar ara (en combat…)
    hud(); overlays(); if ((mmT ^= 1)) minimap();
    if (hint > 0 && (hint -= dt) <= 0) $('hint').hidden = true;
  }
  if (mode !== 'title') updCamera(dt);
  updWorldVis(dt); renderFrame();
}
let hint = 0; const MODES = {}; // MODES[mode](dt): bucle d'una pantalla pròpia del joc
function updNPCsTitle(dt) { for (const n of NPCS) { if (n.hidden) continue; n.I.root.position.set(n.x, n.y, n.z); n.I.root.rotation.y = -n.a + PI / 2; pose(n.I, { t: time + n.x, mv: 0, ph: 0, hunch: getModel(n.I.key).userData.hunch || 0 }); } }

/* ===== CONTROLS ===== */
const locked = () => document.pointerLockElement === ren.domElement;
let wantLock = 0;
function lockMouse() { if (OPT.touch || TEST) return; wantLock = 1; try { const r = ren.domElement.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (x) {} }
function unlockMouse() { wantLock = 0; if (locked()) document.exitPointerLock(); }
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  const code = keyFromPhys(e.code); if (!code) return; K[code] = 1; if (code === 'ShiftLeft') K.ShiftLeft = 1;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code) || ['Space', 'Tab'].includes(code)) e.preventDefault(); if (e.repeat) return; AU.init();
  if (e.code === 'Escape') { if (mode === 'title' && PNL) return closePanel(); if (mode === 'play' || mode === 'pause' || mode === 'panel') pause(); return; }
  const pk = Object.keys(PANELS).find(k => PANELS[k].key === code);
  if (pk) { if (mode === 'panel' && PNL && PNL.k === pk) return closePanel(); if (mode === 'play' && !DLG.on) { if (pk === 'inv') P.invOpen = 1; return openPanel(pk); } }
  if (mode !== 'play') return;
  if (DLG.on) { if (['KeyE', 'Space', 'Enter'].includes(code)) advDlg(); return; }
  if (code === 'KeyE') interact(); else runHook('key', code); // tecles del joc i dels mòduls
});
addEventListener('keyup', e => { const c = keyFromPhys(e.code); if (c) K[c] = 0; if (e.code !== c) K[e.code] = 0; }); addEventListener('blur', () => { for (const k in K) K[k] = 0; M.l = M.r = 0; });
ren.domElement.addEventListener('mousedown', e => { AU.init(); if (mode !== 'play') return; if (!locked() && !OPT.touch && e.button === 0) lockMouse(); if (DLG.on) { if (e.button === 0) advDlg(); return; } if (e.button === 0) M.l = 1; else if (e.button === 2 && locked()) M.r = 1; else if (e.button === 1) { e.preventDefault(); runHook('key', 'Mouse1'); } });
addEventListener('mouseup', e => { if (e.button === 0) M.l = 0; if (e.button === 2) M.r = 0; });
ren.domElement.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', e => { if (mode !== 'play') return; const lk = locked(); if (lk || (e.buttons & 2)) { cyaw += e.movementX * (lk ? .0025 : .005) * OPT.sens; cpitch = clamp(cpitch + e.movementY * .0025 * OPT.sens * (OPT.inv ? -1 : 1), -.3, 1.15); } });
addEventListener('wheel', e => { if (mode === 'play') czoom = clamp(czoom + e.deltaY * .006, 4, 13); }, { passive: true });
document.addEventListener('pointerlockchange', () => { if (!locked() && wantLock && mode === 'play') pause(); });
$('dlg').onclick = () => advDlg(); $('mmw').onclick = () => { if (mode === 'play') openPanel('map'); };
let rzT = 0; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(setupRender, 150); });
// ----- tàctil -----
(() => {
  const joy = $('joy'), kn = $('joyK'); let jid = null, jx = 0, jy = 0;
  joy.addEventListener('pointerdown', e => { jid = e.pointerId; joy.setPointerCapture(jid); const r = joy.getBoundingClientRect(); jx = r.left + r.width / 2; jy = r.top + r.height / 2; mv(e); AU.init(); });
  const mv = e => { if (e.pointerId !== jid) return; let dx = e.clientX - jx, dy = e.clientY - jy; const l = Math.hypot(dx, dy), m = 60; if (l > m) { dx *= m / l; dy *= m / l; } kn.style.transform = `translate(${dx}px,${dy}px)`; TOUCH.mx = dx / m; TOUCH.mz = -dy / m; };
  joy.addEventListener('pointermove', mv); const up = e => { if (e.pointerId !== jid) return; jid = null; kn.style.transform = ''; TOUCH.mx = TOUCH.mz = 0; }; joy.addEventListener('pointerup', up); joy.addEventListener('pointercancel', up);
  $('touch').addEventListener('pointerdown', e => { const b = e.target.closest('[data-t]'); if (!b) return; e.preventDefault(); AU.init(); const t = b.dataset.t;
    if (mode === 'play' && DLG.on && t !== 'pause') { advDlg(); return; }
    if (t === 'use') { if (mode === 'play') interact(); } else if (t !== 'inv' && t !== 'map' && t !== 'pause') runHook('touch', t); // botons del joc i dels mòduls
    if (t === 'inv') { if (PNL && PNL.k === 'inv') closePanel(); else if (mode === 'play') { P.invOpen = 1; openPanel('inv'); } } else if (t === 'map') { if (PNL && PNL.k === 'map') closePanel(); else if (mode === 'play') openPanel('map'); } else if (t === 'pause') pause(); });
  const rel = e => { const b = e.target.closest && e.target.closest('[data-t]'); if (!b) { TOUCH.atk = TOUCH.blk = TOUCH.hvy = 0; return; } if (b.dataset.t === 'atk') TOUCH.atk = 0; if (b.dataset.t === 'blk') TOUCH.blk = 0; if (b.dataset.t === 'hvy') TOUCH.hvy = 0; };
  $('touch').addEventListener('pointerup', rel); $('touch').addEventListener('pointercancel', () => { TOUCH.atk = TOUCH.blk = TOUCH.hvy = 0; });
  let cid = null, cx = 0, cy = 0;
  ren.domElement.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || mode !== 'play') return; if (DLG.on) { advDlg(); return; } cid = e.pointerId; cx = e.clientX; cy = e.clientY; });
  ren.domElement.addEventListener('pointermove', e => { if (e.pointerId !== cid) return; cyaw += (e.clientX - cx) * .007 * OPT.sens; cpitch = clamp(cpitch + (e.clientY - cy) * .005 * OPT.sens * (OPT.inv ? -1 : 1), -.3, 1.15); cx = e.clientX; cy = e.clientY; });
  ren.domElement.addEventListener('pointerup', e => { if (e.pointerId === cid) cid = null; });
})();

/* ===== INICI DE PARTIDA ===== */
function resetWorld() {
  E.forEach(e => sc.remove(e.I.root)); E = []; PR.forEach(p => sc.remove(p.m)); PR = []; LOOT.forEach(l => sc.remove(l.m)); LOOT = []; FXL.forEach(f => sc.remove(f.m)); FXL = [];
  SPAWNS.forEach(s => { s.ents = []; s.on = 0; s.cd = 0; }); CH.forEach(c => { c.open = 0; c.anim = 0; c.I.pv.lid.rotation.x = 0; });
  runHook('reset'); // el joc i els mòduls tornen el seu món a l'estat inicial
  lockT = null; if (SHOW) { SHOW.forEach(m => sc.remove(m.root)); SHOW = null; } DLG.on = 0; $('dlg').hidden = true; slowMo = hitStop = 0;
}

/* ===== ARRENCADA ===== */
async function init() {
  // passos de càrrega: terreny i aigua; després els del joc (hook('build', fn): llocs, vegetació, personatges…); herba i mapa
  const steps = [genHeight, buildTerrain, buildWater, ...(HOOK.build || []), buildGrass, buildMapImage, () => makeEnv(0), () => { applyOpt(); refreshTexts(); toTitle(); ren.compile(sc, cam); }];
  $('ltx').textContent = _('loading'); applyOpt();
  for (let i = 0; i < steps.length; i++) { $('lb').style.width = (100 * i / steps.length) + '%'; await sleep(20); steps[i](); }
  $('lb').style.width = '100%'; await sleep(60); $('load').hidden = true;
  if (!TEST) requestAnimationFrame(frame);
}
