/* ==========================================================================
   g10 · BUCLE PRINCIPAL, CONTROLS, CÀMERA I ARRENCADA
   ========================================================================== */
let camSnap = 1, tut = 99, tutY = 0, zoneCur = null, zoneT = 0, saveT = 0, expT = 0, mmT = 0, spT = 0;
const onPier = (x, z) => { const L0 = LOC.lake, dx = x - L0.x, dz = z - L0.z, a = Math.atan2(100 - L0.z, 100 - L0.x), ux = Math.cos(a), uz = Math.sin(a), t = dx * ux + dz * uz, s = Math.abs(-dx * uz + dz * ux); return t > 44 && t < 62 && s < 1.4; };
const walkable = (x, z) => !(H(x, z) < WL - .7 && inWater(x, z)) || onPier(x, z);

/* ===== JUGADOR ===== */
function updPlayer(dt) {
  const C = CLS(), w = IT[P.eq.w] || {}; P.playT += dt;
  for (const k of ['iv', 'skcd', 'ulcd', 'hurtT', 'fury', 'aegis', 'slow', 'stagger', 'regen']) if (P[k] > 0) P[k] -= dt;
  combatT -= dt; if (P.regen > 0) P.hp = Math.min(mx('hp'), P.hp + mx('hp') * .03 * dt);
  if (P.fury > 0 && Math.random() < dt * 25) spark(P.x + rr(-.5, .5), P.y + rr(.3, 2), P.z + rr(-.5, .5), 0, 2, 0, 0xff3a1a, .5, .5);
  const ox = P.x, oz = P.z;
  if (P.shadow) { const S = P.shadow; S.T -= dt; if (S.T <= 0) { if (S.i < S.list.length) { const e = S.list[S.i++]; if (!e.dying) { burst(P.x, P.y + 1, P.z, 0x8a5aff, 12, 3, .4, .4, 0); const a = Math.atan2(e.z - P.z, e.x - P.x); P.x = e.x - Math.cos(a) * 1.3; P.z = e.z - Math.sin(a) * 1.3; P.a = a; hitE(e, S.dm, { crit: 1, heavy: 1 }); slashFX(e.x, e.y + 1.2, e.z, -a + PI / 2, .6, 2.6, 2.6, 0xb08aff); } S.T = .15; } else { burst(P.x, P.y + 1, P.z, 0x8a5aff, 20, 3, .4, .5, 0); P.x = S.ox; P.z = S.oz; P.shadow = null; P.iv = .4; } } }
  else if (!DLG.on) {
    let f = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0) + TOUCH.mz, s = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0) + TOUCH.mx; const l = Math.min(1, hyp(f, s)); let vx = 0, vz = 0;
    if (l > .1) { const n = hyp(f, s); f /= n; s /= n; vx = (Math.cos(cyaw) * f - Math.sin(cyaw) * s) * l; vz = (Math.sin(cyaw) * f + Math.cos(cyaw) * s) * l; }
    const was = P.blk; P.blk = (K.ShiftLeft || K.ShiftRight || TOUCH.blk) && P.sp > 0 && P.dodge <= 0 && !(P.stagger > 0) ? 1 : 0; if (P.blk && !was) P.blkT = 0; if (P.blk) P.blkT += dt;
    if (P.dodge > 0) { P.dodge -= dt; P.x += P.dx * P.dodgeSp * dt; P.z += P.dz * P.dodgeSp * dt; if (P.dsh) for (const e of E) if (!e.dying && e.dn !== P.dn && hyp(e.x - P.x, e.z - P.z) < 2.2) { e.dn = P.dn; hitE(e, P.dsh, { kb: 8 }); } if (P.dodge <= 0) P.dsh = 0; }
    else if (!(P.stagger > 0)) {
      const sp = speed() * (P.atk > 0 ? (w.rg ? .5 : .3) : 1) * (P.slow > 0 ? .6 : 1) * (P.chg > .12 ? .45 : 1);
      P.x += vx * sp * dt; P.z += vz * sp * dt; P.mv = l > .1 ? l : 0; P.vx = vx * sp; P.vz = vz * sp;
      if (lockT && !lockT.dying && (P.atk > 0 || P.blk)) P.a = Math.atan2(lockT.z - P.z, lockT.x - P.x);
      else if (l > .1 && P.atk <= 0) P.a += angd(Math.atan2(vz, vx), P.a) * Math.min(1, dt * 14);
      if (P.atk > 0 && !w.rg && P.atk > P.atkDur * .6) { P.x += Math.cos(P.a) * 3.2 * dt; P.z += Math.sin(P.a) * 3.2 * dt; }
    }
    if (M.l || K.KeyJ || TOUCH.atk) attack(false);
    // atac fort carregat: mantén premut per carregar, deixa anar per colpejar
    const hv = K.KeyK || M.r || TOUCH.hvy;
    if (hv && P.atk <= 0 && P.dodge <= 0) { P.chg = Math.min(1.2, (P.chg || 0) + dt); if (P.chg > .98 && !P.chgFx) { P.chgFx = 1; AU.p('charged'); burst(P.x, P.y + 1.4, P.z, 0xffd27a, 16, 3, .35, .4, 0); } }
    else if (!hv && P.chg > 0) { const c = P.chg; P.chg = 0; P.chgFx = 0; P.chgMul = 1 + Math.min(1, c) * 1.1; P.fullChg = c >= .98; attack(true); }
  }
  if (P.atk > 0) { P.atk -= dt; const p = 1 - P.atk / P.atkDur; if (!P.hitDone && p >= (P.heavy ? .55 : .42)) { P.hitDone = 1; if (['l1', 'l2', 'l3', 'h', 'bow', 'cast'].includes(P.atkK)) attackHit(); }
    if (P.atk <= 0) { if (['l1', 'l2', 'l3'].includes(P.atkK)) P.combo = (P.combo + 1) % 3; else P.combo = 0; P.comboT = .55; if (P.queue) { P.queue = 0; attack(false); } } }
  else if (P.comboT > 0 && (P.comboT -= dt) <= 0) P.combo = 0;
  push(P, .5); if (!walkable(P.x, P.z)) { P.x = ox; P.z = oz; if (!walkable(P.x, P.z)) { const b = BONF.find(x => x.id === P.last) || BONF[0]; P.x = b.x + 2; P.z = b.z + 2; } }
  if (P.spR > 0) P.spR -= dt; else P.sp = Math.min(mx('sp'), P.sp + (P.blk ? 6 : 30) * (1 + .15 * tl('aguante')) * dt);
  P.mp = Math.min(mx('mp'), P.mp + (2.5 + 1.6 * tl('fuente') + (C.mp > 80 ? 1.5 : 0)) * dt);
  if (P.eq.t && P.fuel < 1e8) { P.fuel -= dt; if (P.fuel <= 0) { P.eq.t = null; say(_('torchOut'), 2); setGear(); } }
  const gy = H(P.x, P.z); P.y = onPier(P.x, P.z) ? Math.max(gy, WL + .62) : gy;
  if (gy < WL && P.mv && inWater(P.x, P.z) && Math.random() < dt * 12) { const a = rr(0, 6.28); spark(P.x + Math.cos(a) * .5, WL + .05, P.z + Math.sin(a) * .5, Math.cos(a), .2, Math.sin(a), 0x9fb8d8, .35, .5); }
  if (P.mv && (P.ph += dt * (6 + speed() * 1.1 * P.mv)) && Math.sin(P.ph) * Math.sin(P.ph - dt * 9) < 0 && !DLG.on) { }
  if (!P.mv) P.ph += dt * 2;
  // model
  PM.root.position.set(P.x, P.y, P.z); PM.root.rotation.y = -P.a + PI / 2; PM.root.visible = !(P.iv > 0 && P.dodge <= 0 && !P.shadow && (time * 30 | 0) % 2 && P.hurtT > -1 && P.iv < .45);
  pose(PM, { t: time, mv: P.mv, ph: P.ph, atk: P.atk > 0 ? { k: P.atkK, p: 1 - P.atk / P.atkDur } : null, blk: P.blk, shield: hasShield(), dodge: P.dodge > 0 && !P.dsh ? P.dodge : 0, hurt: Math.max(0, P.hurtT), melee: !w.rg });
  if (PM.torch) PM.torch.visible = !!P.eq.t && !hasShield();
  torchL.position.set(P.x + Math.cos(P.a) * .8, P.y + 3.3, P.z + Math.sin(P.a) * .8); torchL.distance = P.eq.t ? IT[P.eq.t].L : 10; torchL.intensity = (P.eq.t ? 30 + Math.sin(time * 13) * 3 + Math.sin(time * 29) * 2 : 2.5) * (1 - DAWN.v * .6);
  if (lockT && (lockT.dying || lockT.gone || hyp(lockT.x - P.x, lockT.z - P.z) > 32)) lockT = null;
}
function toggleLock() {
  const cand = E.filter(e => !e.dying && e.I.root.visible && hyp(e.x - P.x, e.z - P.z) < 26).sort((a, b) => Math.abs(angd(Math.atan2(a.z - P.z, a.x - P.x), cyaw)) + hyp(a.x - P.x, a.z - P.z) * .03 - Math.abs(angd(Math.atan2(b.z - P.z, b.x - P.x), cyaw)) - hyp(b.x - P.x, b.z - P.z) * .03);
  if (!cand.length) { lockT = null; return; } if (!lockT) lockT = cand[0]; else { const i = cand.indexOf(lockT); lockT = i < 0 || i === cand.length - 1 ? (i < 0 ? cand[0] : null) : cand[i + 1]; } AU.p('ui');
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
  const want = czoom * (BOSS.e ? 1.25 : 1), rx = -Math.sin(cyaw) * 1.05, rz = Math.cos(cyaw) * 1.05;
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
  if (CASTLE.orb.visible) { CASTLE.orb.rotation.y += dt * .5; const k = 1 + Math.sin(time * 2) * .12; CASTLE.orb.scale.setScalar(k); CASTLE.orbH.scale.setScalar(24 * k); }
  if (SWAMP_CAUL.x !== undefined && Math.random() < dt * 6) spark(SWAMP_CAUL.x + rr(-.5, .5), SWAMP_CAUL.y, SWAMP_CAUL.z + rr(-.5, .5), 0, rr(.5, 1.5), 0, 0x55ff55, .3, .8, -.2);
  updLights(lx, lz, time); updParts(dt); updFireflies(lx, lz, time); updGrass(lx, lz); WIND.uPl.value.set(lx, ly, lz);
}

/* ===== BUCLE ===== */
const TUT = { ca: ['Mou-te amb <b>W A S D</b>', 'Gira la càmera amb el <b>ratolí</b> (clic per capturar-lo)', 'Ataca amb <b>clic esquerre</b>: tres cops seguits fan un combo', 'Esquiva amb la tecla <b>ESPAI</b>', 'Obre l\'inventari amb <b>I</b> i tanca\'l', 'Parla amb la <b>Marta</b>: apropa-t\'hi i prem <b>E</b>'],
  es: ['Muévete con <b>W A S D</b>', 'Gira la cámara con el <b>ratón</b> (clic para capturarlo)', 'Ataca con <b>clic izquierdo</b>: tres golpes seguidos hacen un combo', 'Esquiva con la tecla <b>ESPACIO</b>', 'Abre el inventario con <b>I</b> y ciérralo', 'Habla con <b>Marta</b>: acércate y pulsa <b>E</b>'],
  tca: ['Mou-te amb el <b>joystick</b>', 'Arrossega a la dreta per girar la <b>càmera</b>', 'Ataca amb el botó <b>⚔</b>', 'Esquiva amb <b>↷</b>', 'Obre l\'inventari amb <b>I</b> i tanca\'l', 'Parla amb la <b>Marta</b> amb el botó <b>E</b>'],
  tes: ['Muévete con el <b>joystick</b>', 'Arrastra a la derecha para girar la <b>cámara</b>', 'Ataca con el botón <b>⚔</b>', 'Esquiva con <b>↷</b>', 'Abre el inventario con <b>I</b> y ciérralo', 'Habla con <b>Marta</b> con el botón <b>E</b>'] };
function updTut() {
  if (Q.m >= 1) tut = 99; else if (tut === 0 && hyp(P.x, P.z - 10) > 4) { tut = 1; tutY = cyaw; } else if (tut === 1 && Math.abs(cyaw - tutY) > .9) tut = 2; else if (tut === 2 && P.atkN) tut = 3; else if (tut === 3 && P.dodN) tut = 4; else if (tut === 4 && P.invOpen) tut = 5;
  const arr = TUT[(OPT.touch ? 't' : '') + OPT.lang] || TUT.ca, on = OPT.guide && tut < arr.length && !DLG.on; $('tut').hidden = !on; if (on) { const h = (OPT.lang === 'es' ? 'GUÍA ' : 'GUIA ') + (tut + 1) + '/' + arr.length + ' · ' + arr[tut]; if ($('tut')._h !== h) { $('tut')._h = h; $('tut').innerHTML = h; } }
}
let last = 0, fpsEl = null, fpsN = 0, fpsT = 0;
function frame(t) { requestAnimationFrame(frame); const rdt = (t - last) / 1000 || 0, dt = Math.min(.05, rdt); last = t; tick(dt); perfTick(rdt); if (OPT.fps) { fpsN++; fpsT += dt; if (fpsT > .5) { if (!fpsEl) { fpsEl = document.createElement('div'); fpsEl.style.cssText = 'position:fixed;left:50%;top:2px;z-index:50;font:12px monospace;color:#8f8;transform:translateX(-50%)'; document.body.appendChild(fpsEl); } fpsEl.textContent = Math.round(fpsN / fpsT) + ' fps'; fpsN = fpsT = 0; } } else if (fpsEl) { fpsEl.remove(); fpsEl = null; } }
function tick(dt) {
  time += dt; WIND.uTime.value = time; skyU.uTime.value = time; for (const m of WATER) m.uniforms.uTime.value = time;
  if (banT > 0 && (banT -= dt) <= 0) $('banner').classList.remove('on'); if (msgT > 0 && (msgT -= dt) <= 0) $('msg').textContent = '';
  if (mode === 'load') return;
  if (mode === 'title') {
    titleCam(dt); updNPCsTitle(dt); updWeather(dt); updWorldVis(dt); renderFrame(); return;
  }
  if (mode === 'select') { updSelect(dt); renderFrame(); return; }
  if (!P) return;
  let sdt = dt; if (hitStop > 0) { hitStop -= dt; sdt = dt * .08; } if (slowMo > 0) { slowMo -= dt; sdt *= .35; }
  if (mode === 'play') {
    updPlayer(sdt); updDlg(dt);
    if (!DLG.on) { for (const e of E) updEnemy(e, sdt); E = E.filter(e => !e.gone); updProj(sdt); }
    updLoot(sdt); updNPCs(sdt); updChests(sdt); updFX(sdt); updHeroes(sdt); updContent(sdt); updWeather(dt); updAtmos(dt);
    $('chg').hidden = !(P.chg > .15); if (P.chg > .15) $('chgI').style.width = Math.min(100, P.chg * 100) + '%';
    if ((spT -= dt) <= 0) { spT = .5; updSpawns(.5); const z = zoneAt(P.x, P.z); if (z !== zoneCur) { if (zoneCur && (zoneT <= 0)) { banner(tr(z.n).toUpperCase(), tr(z.s), 3.2); } zoneCur = z; zoneT = 6; } zoneT -= .5; }
    if ((expT -= dt) <= 0) { expT = 1; markExplored(); }
    if ((saveT -= dt) <= 0) { saveT = 25; if (!BOSS.e && combatT <= 0) autosave(); }
    if (P.dawn && DAWN.v < 1) { DAWN.t = (DAWN.t || 0) + dt; applyDawn(Math.min(1, DAWN.t / 10)); }
    HURTV = Math.max(0, HURTV - dt * 2); if (gradeP) { gradeP.uniforms.uHurt.value = Math.max(HURTV * .8, P.hp < mx('hp') * .25 ? .35 + Math.sin(time * 4) * .1 : 0); gradeP.uniforms.uCA.value = OPT.noflash ? 0 : HURTV + (slowMo > 0 ? .6 : 0); }
    updTut(); hud(); overlays(); if ((mmT ^= 1)) minimap();
    if (hint > 0 && (hint -= dt) <= 0) $('hint').hidden = true;
  }
  if (mode !== 'title') updCamera(dt);
  updWorldVis(dt); renderFrame();
}
let hint = 0;
// Càmera cinemàtica del menú principal: plans lents per llocs del món
const SHOTS = [[[-6, 9, 22], [0, 2, 3], [6, 7, 20]], [[96, 6, 70], [138, 0, 138], [112, 5, 66]], [[-14, 22, -168], [0, 30, -250], [14, 24, -172]], [[70, 14, 72], [95, 3, 45], [80, 10, 82]], [[-96, 8, -30], [-115, 3, -60], [-90, 7, -40]]];
let shotI = 0, shotT = 0;
function titleCam(dt) {
  shotT += dt; const D = 13; if (shotT > D) { shotT = 0; shotI = (shotI + 1) % SHOTS.length; const f = $('fade'); f.classList.add('on'); setTimeout(() => f.classList.remove('on'), 500); }
  const [a, l, b] = SHOTS[shotI], k = shotT / D, x = lerp(a[0], b[0], k), z = lerp(a[2], b[2], k), y = Math.max(lerp(a[1], b[1], k), GY(x, z) + 3);
  cam.position.set(x, y + Math.sin(time * .3) * .3, z); cam.lookAt(l[0], l[1], l[2]);
}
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
  const pk = { KeyI: 'inv', KeyM: 'map', KeyN: 'tal', KeyH: 'help', KeyL: 'journal', KeyC: 'codex' }[code];
  if (pk) { if (mode === 'panel' && PNL && PNL.k === pk) return closePanel(); if (mode === 'play' && !DLG.on) { if (pk === 'inv') P.invOpen = 1; return openPanel(pk); } }
  if (mode !== 'play') return;
  if (DLG.on) { if (['KeyE', 'Space', 'Enter'].includes(code)) advDlg(); return; }
  if (code === 'KeyE') interact(); else if (code === 'KeyQ') skill(); else if (code === 'KeyR') ultimate(); else if (code === 'Digit1') eat(); else if (code === 'KeyT') torch(); else if (code === 'Space') dodge(); else if (code === 'Tab' || code === 'KeyF') toggleLock();
});
addEventListener('keyup', e => { const c = keyFromPhys(e.code); if (c) K[c] = 0; if (e.code !== c) K[e.code] = 0; }); addEventListener('blur', () => { for (const k in K) K[k] = 0; M.l = M.r = 0; });
ren.domElement.addEventListener('mousedown', e => { AU.init(); if (mode !== 'play') return; if (!locked() && !OPT.touch && e.button === 0) lockMouse(); if (DLG.on) { if (e.button === 0) advDlg(); return; } if (e.button === 0) M.l = 1; else if (e.button === 2 && locked()) M.r = 1; else if (e.button === 1) { e.preventDefault(); toggleLock(); } });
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
    if (t === 'atk') TOUCH.atk = 1; else if (t === 'blk') TOUCH.blk = 1; else if (mode !== 'play' && !['inv', 'map', 'pause'].includes(t)) return;
    else if (t === 'hvy') TOUCH.hvy = 1; else if (t === 'dodge') dodge(); else if (t === 'q') skill(); else if (t === 'r') ultimate(); else if (t === 'use') interact(); else if (t === 'lockon') toggleLock(); else if (t === 'eat') eat(); else if (t === 'torch') torch();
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
  clearAllies(); E.forEach(e => sc.remove(e.I.root)); E = []; PR.forEach(p => sc.remove(p.m)); PR = []; LOOT.forEach(l => sc.remove(l.m)); LOOT = []; FXL.forEach(f => sc.remove(f.m)); FXL = []; clearTele();
  SPAWNS.forEach(s => { s.ents = []; s.on = 0; s.cd = 0; }); CH.forEach(c => { c.open = 0; c.anim = 0; c.I.pv.lid.rotation.x = 0; });
  BONF.forEach(b => { b.lit = b.id === 'camp'; b.fl.visible = b.lit; b.fl.userData.on = b.lit; b.em.on = b.lit ? 1 : 0; });
  CASTLE.gate.position.y = 15.6; CASTLE.gateObs.forEach(o => o[3] = 0); CASTLE.orb.visible = CASTLE.orbH.visible = true; CASTLE.orbE.on = 1;
  const el = npc('elyra'); el.hidden = true; DAWN.v = 0; DAWN.t = 0; applyDawn(0); skyU.uCurse.value = 1; BOSS.e = null; lockT = null; $('boss').hidden = true;
  if (SHOW) { SHOW.forEach(m => sc.remove(m.root)); SHOW = null; } DLG.on = 0; $('dlg').hidden = true; slowMo = hitStop = 0;
}
function startGame(sv) {
  setView(sc, cam); $('sel').hidden = true; resetWorld(); const fresh = !sv;
  P = rt(newPlayer(sv ? sv.cls : SEL.cls)); if (sv) Object.assign(P, JSON.parse(JSON.stringify(sv))); else P.skin = SEL.skin;
  delete P.Q; delete P.exp; P.a = -PI / 2; P.atk = 0;
  Q = sv && sv.Q ? JSON.parse(JSON.stringify(sv.Q)) : { m: 0, k: 0, s: {}, gob: 0, troll: 0 }; Q.s = Q.s || {};
  EXP.fill(0); if (sv && sv.exp) for (let i = 0; i < EXP.length; i++) EXP[i] = sv.exp.charCodeAt(i) === 49 ? 1 : 0;
  for (const id of P.bonf) lightBonfire(id, 1); contentStart(); P.chests.forEach(i => CH[i] && openChest(CH[i], 1)); if (P.gate) openGate(1);
  if (P.bossDead.rey) { CASTLE.orb.visible = CASTLE.orbH.visible = false; CASTLE.orbE.on = 0; skyU.uCurse.value = 0; } const el = npc('elyra'); el.hidden = !P.bossDead.rey; el.x = 0; el.z = -247.5;
  if (P.dawn) { DAWN.t = 99; applyDawn(1); }
  P.hp = sv ? clamp(sv.hp || 1, 1, mx('hp')) : mx('hp'); P.mp = mx('mp'); P.sp = mx('sp'); if (!sv) { P.x = 0; P.z = 10; }
  buildPlayerModel(); buildActionBar();
  const rn = mulberry(5150); for (let i = 0; i < 80; i++) { const a = rn() * 6.283, r = 10 + rn() * 240, x = Math.cos(a) * r, z = Math.sin(a) * r; if (wet(x, z) || blocked(x, z, .6) || edgeE(x, z) > 262) continue; drop(x, z, roll(r / 12, ['f', 'l', 'f', 'l', 'a', 'w'])); }
  for (let i = 0; i < 26 && MUSH.length; i++) { const m = MUSH[(rn() * MUSH.length) | 0]; drop(m.x + .5, m.z + .5, 'hongo'); }
  mode = 'play'; $('title').hidden = true; ['hud', 'mmw', 'obj', 'act'].forEach(i => $(i).hidden = false); $('hint').hidden = !!OPT.touch; hint = 25; $('touch').hidden = !OPT.touch;
  cyaw = -PI / 2; cpitch = .32; camSnap = 1; zoneCur = zoneAt(P.x, P.z); combatT = 0; saveT = 25; GRASS.keys.fill(null);
  tut = fresh ? 0 : 99; AU.music('calm'); lockMouse(); applyOpt(); refreshTexts();
  if (fresh) startDlg(STORY.intro, ['Narrador', 'Narrador'], () => banner(tr(ZONES[0].n).toUpperCase(), tr(ZONES[0].s), 3));
  else banner(tr(zoneCur.n).toUpperCase(), tr(zoneCur.s), 3);
}

/* ===== ARRENCADA ===== */
async function init() {
  const steps = [genHeight, buildTerrain, buildWater, buildPlaces, buildVegetation, buildGrass, buildMist, buildNPCs, genChests, buildContent, buildMapImage, genSpawns, () => makeEnv(0), () => { applyOpt(); refreshTexts(); toTitle(); ren.compile(sc, cam); }];
  $('ltx').textContent = _('loading'); applyOpt();
  for (let i = 0; i < steps.length; i++) { $('lb').style.width = (100 * i / steps.length) + '%'; await sleep(20); steps[i](); }
  $('lb').style.width = '100%'; await sleep(60); $('load').hidden = true;
  if (!TEST) requestAnimationFrame(frame);
}

