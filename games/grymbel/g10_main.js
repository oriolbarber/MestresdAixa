/* ==========================================================================
   g10 · GRYMBEL: embarcador, tutorial, plans de càmera del títol i començar partida
   ========================================================================== */
// embarcador del llac: terra per sobre de l'aigua (ganxo 'floor')
const onPier = (x, z) => { const L0 = LOC.lake, dx = x - L0.x, dz = z - L0.z, a = Math.atan2(100 - L0.z, 100 - L0.x), ux = Math.cos(a), uz = Math.sin(a), t = dx * ux + dz * uz, s = Math.abs(-dx * uz + dz * ux); return t > 44 && t < 62 && s < 1.4; };

hook('floor', (x, z) => onPier(x, z) ? WL + .62 : null);

/* ===== Control del jugador de GRYMBEL: combat, torxa i embarcador (ganxo 'player' de engine/g10_main.js) ===== */
hook('player', dt => { updHero(dt); return true; });
function updHero(dt) {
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

/* ===== Ganxos del bucle del motor: càrrega del món, decorat, pantalla de selecció, contingut, tecles i reinici ===== */
for (const f of [buildPlaces, buildVegetation, buildMist, buildNPCs, genChests, buildContent, genSpawns]) hook('build', f);
hook('worldVis', (dt, lx, lz) => {
  if (CASTLE.orb.visible) { CASTLE.orb.rotation.y += dt * .5; const k = 1 + Math.sin(time * 2) * .12; CASTLE.orb.scale.setScalar(k); CASTLE.orbH.scale.setScalar(24 * k); }
  if (SWAMP_CAUL.x !== undefined && Math.random() < dt * 6) spark(SWAMP_CAUL.x + rr(-.5, .5), SWAMP_CAUL.y, SWAMP_CAUL.z + rr(-.5, .5), 0, rr(.5, 1.5), 0, 0x55ff55, .3, .8, -.2);
  updFireflies(lx, lz, time);
});
hook('titleTick', updWeather);
MODES.select = updSelect;
hook('playLate', (dt, sdt) => {
  updHeroes(sdt); updContent(sdt); updWeather(dt); updAtmos(dt);
  if (P.dawn && DAWN.v < 1) { DAWN.t = (DAWN.t || 0) + dt; applyDawn(Math.min(1, DAWN.t / 10)); }
  updTut();
});
hook('key', code => { if (code === 'Digit1') eat(); else if (code === 'KeyT') torch(); });
hook('touch', t => { if (mode !== 'play') return; if (t === 'eat') eat(); else if (t === 'torch') torch(); });
hook('reset', () => {
  clearAllies();
  BONF.forEach(b => { b.lit = b.id === 'camp'; b.fl.visible = b.lit; b.fl.userData.on = b.lit; b.em.on = b.lit ? 1 : 0; });
  CASTLE.gate.position.y = 15.6; CASTLE.gateObs.forEach(o => o[3] = 0); CASTLE.orb.visible = CASTLE.orbH.visible = true; CASTLE.orbE.on = 1;
  const el = npc('elyra'); el.hidden = true; DAWN.v = 0; DAWN.t = 0; applyDawn(0); skyU.uCurse.value = 1;
});

/* ===== BUCLE ===== */
const TUT = { ca: ['Mou-te amb <b>W A S D</b>', 'Gira la càmera amb el <b>ratolí</b> (clic per capturar-lo)', 'Ataca amb <b>clic esquerre</b>: tres cops seguits fan un combo', 'Esquiva amb la tecla <b>ESPAI</b>', 'Obre l\'inventari amb <b>I</b> i tanca\'l', 'Parla amb la <b>Marta</b>: apropa-t\'hi i prem <b>E</b>'],
  es: ['Muévete con <b>W A S D</b>', 'Gira la cámara con el <b>ratón</b> (clic para capturarlo)', 'Ataca con <b>clic izquierdo</b>: tres golpes seguidos hacen un combo', 'Esquiva con la tecla <b>ESPACIO</b>', 'Abre el inventario con <b>I</b> y ciérralo', 'Habla con <b>Marta</b>: acércate y pulsa <b>E</b>'],
  tca: ['Mou-te amb el <b>joystick</b>', 'Arrossega a la dreta per girar la <b>càmera</b>', 'Ataca amb el botó <b>⚔</b>', 'Esquiva amb <b>↷</b>', 'Obre l\'inventari amb <b>I</b> i tanca\'l', 'Parla amb la <b>Marta</b> amb el botó <b>E</b>'],
  tes: ['Muévete con el <b>joystick</b>', 'Arrastra a la derecha para girar la <b>cámara</b>', 'Ataca con el botón <b>⚔</b>', 'Esquiva con <b>↷</b>', 'Abre el inventario con <b>I</b> y ciérralo', 'Habla con <b>Marta</b> con el botón <b>E</b>'] };
function updTut() {
  if (Q.m >= 1) tut = 99; else if (tut === 0 && hyp(P.x, P.z - 10) > 4) { tut = 1; tutY = cyaw; } else if (tut === 1 && Math.abs(cyaw - tutY) > .9) tut = 2; else if (tut === 2 && P.atkN) tut = 3; else if (tut === 3 && P.dodN) tut = 4; else if (tut === 4 && P.invOpen) tut = 5;
  const arr = TUT[(OPT.touch ? 't' : '') + OPT.lang] || TUT.ca, on = OPT.guide && tut < arr.length && !DLG.on; $('tut').hidden = !on; if (on) { const h = (OPT.lang === 'es' ? 'GUÍA ' : 'GUIA ') + (tut + 1) + '/' + arr.length + ' · ' + arr[tut]; if ($('tut')._h !== h) { $('tut')._h = h; $('tut').innerHTML = h; } }
}
// Càmera cinemàtica del menú principal: plans lents per llocs del món
const SHOTS = [[[-6, 9, 22], [0, 2, 3], [6, 7, 20]], [[96, 6, 70], [138, 0, 138], [112, 5, 66]], [[-14, 22, -168], [0, 30, -250], [14, 24, -172]], [[70, 14, 72], [95, 3, 45], [80, 10, 82]], [[-96, 8, -30], [-115, 3, -60], [-90, 7, -40]]];
let shotI = 0, shotT = 0;
function titleCam(dt) {
  shotT += dt; const D = 13; if (shotT > D) { shotT = 0; shotI = (shotI + 1) % SHOTS.length; const f = $('fade'); f.classList.add('on'); setTimeout(() => f.classList.remove('on'), 500); }
  const [a, l, b] = SHOTS[shotI], k = shotT / D, x = lerp(a[0], b[0], k), z = lerp(a[2], b[2], k), y = Math.max(lerp(a[1], b[1], k), GY(x, z) + 3);
  cam.position.set(x, y + Math.sin(time * .3) * .3, z); cam.lookAt(l[0], l[1], l[2]);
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
