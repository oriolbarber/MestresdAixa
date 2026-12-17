/* ==========================================================================
   g10 · MESTRES D'AIXA: interfície sense combat, càmera del títol, començar partida i «Com es juga»
   ========================================================================== */
// sense combat: fora la guia del motor no, però sí els botons tàctils i les barres que no fan res
for (const b of document.querySelectorAll('#tbtns [data-t], #ttop [data-t]')) if (!['use', 'inv', 'map', 'pause'].includes(b.dataset.t)) b.style.display = 'none';
for (const e of document.querySelectorAll('#hud .bar, #hLvl, #hGold')) e.style.display = 'none';
hook('hud', () => setTxt('hName', P.nom ? P.nom + ' · ' + tr(['aprenent', 'aprendiz']) : tr(CLS().n)));

// càmera del menú principal: una volta lenta per davant de la drassana, mirant cap a terra
function titleCam() { const a = PI / 2 + Math.sin(time * .05) * .7, r = 34, x = DR.x + Math.cos(a) * r, z = DR.z - 4 + Math.sin(a) * r; cam.position.set(x, GY(x, z) + 9, z); cam.lookAt(DR.x - 2, H(DR.x, DR.z) + 2, DR.z - 6); }
function startGame(sv, tria) {
  setView(sc, cam); $('sel').hidden = true; resetWorld();
  P = rt(newPlayer('aprenent')); if (sv) Object.assign(P, JSON.parse(JSON.stringify(sv))); else if (tria) Object.assign(P, tria);
  delete P.Q; delete P.exp; P.a = -PI / 2;
  Q = sv && sv.Q ? JSON.parse(JSON.stringify(sv.Q)) : {};
  EXP.fill(0); if (sv && sv.exp) for (let i = 0; i < EXP.length; i++) EXP[i] = sv.exp.charCodeAt(i) === 49 ? 1 : 0;
  P.hp = mx('hp'); P.mp = mx('mp'); P.sp = mx('sp');
  if (!sv) { P.x = DR.x + 2; P.z = DR.z + 4; P.a = -PI / 2; } // arriba a la platja de la drassana, mirant cap al cobert
  buildPlayerModel();
  mode = 'play'; $('title').hidden = true; ['hud', 'mmw'].forEach(i => $(i).hidden = false); $('obj').hidden = false; $('hint').hidden = !!OPT.touch; hint = 25; $('touch').hidden = !OPT.touch;
  cyaw = P.a; cpitch = .3; camSnap = 1; zoneCur = zoneAt(P.x, P.z); saveT = 25; GRASS.keys.fill(null);
  AU.music('calm'); lockMouse(); applyOpt(); refreshTexts();
  banner(tr(ZONE_FOREST.n).toUpperCase(), tr(zoneCur.n), 3);
  if (!sv) autosave();
}
function helpHTML() {
  const es = OPT.lang === 'es', k = s => `<kbd>${s}</kbd>`;
  return `<div class="help"><b>${es ? 'Qué es' : 'Què és'}</b><br>${es ? 'Eres aprendiz en el astillero de Sant Biel, la primera isla. Habla con el carpintero de ribera y explora la isla: playa, pinar y robledal. Sin combate y sin reloj.' : 'Ets aprenent a la drassana de Sant Biel, la primera illa. Parla amb el mestre d\'aixa i explora l\'illa: platja, pineda i roureda. Sense combat i sense rellotge.'}<br><br>
  <b>${es ? 'Controles' : 'Controls'}</b><br>${k('W A S D')} ${es ? 'mover' : 'moure\'s'} · ${k(es ? 'Ratón' : 'Ratolí')} ${es ? 'cámara (clic para capturarlo)' : 'càmera (clic per capturar-lo)'} · ${k(es ? 'Rueda' : 'Roda')} zoom<br>
  ${k('E')} ${es ? 'hablar y mirar de cerca (árboles, herramientas, grada)' : 'parlar i mirar de prop (arbres, eines, grada)'}<br>
  ${k('M')} ${es ? 'mapa' : 'mapa'} · ${k('L')} ${es ? 'diario' : 'diari'} · ${k('H')} ${es ? 'ayuda' : 'ajuda'} · ${k('Esc')} ${es ? 'pausa (guardar, ajustes, menú)' : 'pausa (desar, ajustos, menú)'}</div>`;
}
