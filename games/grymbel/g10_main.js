/* ==========================================================================
   g10 · GRYMBEL: embarcador, tutorial, plans de càmera del títol i començar partida
   ========================================================================== */
const onPier = (x, z) => { const L0 = LOC.lake, dx = x - L0.x, dz = z - L0.z, a = Math.atan2(100 - L0.z, 100 - L0.x), ux = Math.cos(a), uz = Math.sin(a), t = dx * ux + dz * uz, s = Math.abs(-dx * uz + dz * ux); return t > 44 && t < 62 && s < 1.4; };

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
