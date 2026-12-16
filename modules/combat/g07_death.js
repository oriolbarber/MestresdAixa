/* ==========================================================================
   g07 · COMBAT: mort i tornar a la foguera (de engine/g07_story.js)
   ========================================================================== */

/* ----- Mort i renaixement ----- */
function die() { P.hp = 0; mode = 'dead'; unlockMouse(); $('dead').hidden = false; { const es = OPT.lang === 'es', z = zoneAt(P.x, P.z); $('deadSt').textContent = `${tr(z.n)} · ${_('level')} ${P.lvl} · ${P.kills} ${es ? 'enemigos derrotados' : 'enemics derrotats'} · ${Math.floor(P.playT / 60)} min`; } AU.p('death'); AU.music('calm'); slowMo = 0; }
function respawn() {
  const b = BONF.find(x => x.id === P.last) || BONF[0]; P.x = b.x + 2.2; P.z = b.z + 2.2; P.hp = mx('hp'); P.mp = mx('mp'); P.sp = mx('sp'); P.iv = 2; P.dodge = 0; P.atk = 0; P.fury = P.aegis = 0; P.shadow = null; P.burnP = 0;
  PR.forEach(p => sc.remove(p.m)); PR = []; clearTele(); lockT = null;
  if (BOSS.e) { BOSS.e.hp = BOSS.e.mx; BOSS.e.aggro = 0; BOSS.e.st = 'idle'; BOSS.e.x = BOSS.e.home.x; BOSS.e.z = BOSS.e.home.z; BOSS.e = null; $('boss').hidden = true; }
  for (const e of E) if (e.aggro && !e.d.boss) { e.aggro = 0; e.st = 'idle'; }
  $('dead').hidden = true; mode = 'play'; lockMouse(); camSnap = 1;
}
