/* ==========================================================================
   g10 · JOC BUIT: model del caminant, càmera del títol, començar partida i «Com es juga»
   ========================================================================== */
MB.caminant = () => { const r = new Rig(); hum(r, { top: 0x4a6a8a, pants: 0x3a3a4a, boots: 0x2a1a10, hair: 'short', hairC: 0x3a2a1a }); return r.build('bi'); };
// sense combat: fora la guia (no hi ha objectius) i els botons tàctils i barres que no fan res
SETC.find(c => c[0] === 'game')[2].splice(SETC.find(c => c[0] === 'game')[2].findIndex(o => o[0] === 'guide'), 1);
for (const b of document.querySelectorAll('#tbtns [data-t], #ttop [data-t]')) if (!['use', 'inv', 'map', 'pause'].includes(b.dataset.t)) b.style.display = 'none';
for (const e of document.querySelectorAll('#hud .bar, #hLvl')) e.style.display = 'none';

// càmera del menú principal: una volta lenta al voltant del centre
function titleCam() { const a = time * .05, x = Math.cos(a) * 22, z = Math.sin(a) * 22; cam.position.set(x, GY(x, z) + 7, z); cam.lookAt(0, 2, 0); }
const openSelect = () => startGame(null); // no hi ha res a triar
function startGame(sv) {
  setView(sc, cam); $('sel').hidden = true; resetWorld();
  P = rt(newPlayer('caminant')); if (sv) Object.assign(P, JSON.parse(JSON.stringify(sv))); delete P.Q; delete P.exp; P.a = -PI / 2;
  Q = sv && sv.Q ? JSON.parse(JSON.stringify(sv.Q)) : {};
  EXP.fill(0); if (sv && sv.exp) for (let i = 0; i < EXP.length; i++) EXP[i] = sv.exp.charCodeAt(i) === 49 ? 1 : 0;
  P.hp = mx('hp'); P.mp = mx('mp'); P.sp = mx('sp'); if (!sv) { P.x = 0; P.z = 10; }
  buildPlayerModel();
  mode = 'play'; $('title').hidden = true; ['hud', 'mmw'].forEach(i => $(i).hidden = false); $('hint').hidden = !!OPT.touch; hint = 25; $('touch').hidden = !OPT.touch;
  cyaw = -PI / 2; cpitch = .32; camSnap = 1; zoneCur = zoneAt(P.x, P.z); saveT = 25; GRASS.keys.fill(null);
  AU.music('calm'); lockMouse(); applyOpt(); refreshTexts();
  banner(tr(zoneCur.n).toUpperCase(), tr(zoneCur.s), 3);
}
function helpHTML() {
  const es = OPT.lang === 'es', k = s => `<kbd>${s}</kbd>`;
  return `<div class="help"><b>${es ? 'Qué es' : 'Què és'}</b><br>${es ? 'Un juego vacío para comprobar que el motor funciona sin GRYMBEL y sin combate.' : 'Un joc buit per comprovar que el motor funciona sense GRYMBEL i sense combat.'}<br><br>
  <b>${es ? 'Controles' : 'Controls'}</b><br>${k('W A S D')} ${es ? 'mover' : 'moure'} · ${k(es ? 'Ratón' : 'Ratolí')} ${es ? 'cámara (clic para capturarlo)' : 'càmera (clic per capturar-lo)'} · ${k(es ? 'Rueda' : 'Roda')} zoom<br>
  ${k('I')} ${es ? 'inventario' : 'inventari'} · ${k('M')} ${es ? 'mapa' : 'mapa'} · ${k('L')} ${es ? 'diario' : 'diari'} · ${k('H')} ${es ? 'ayuda' : 'ajuda'} · ${k('Esc')} ${es ? 'pausa (desar, ajustes, menú)' : 'pausa (desar, ajustos, menú)'}</div>`;
}
