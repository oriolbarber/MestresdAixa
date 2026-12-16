/* ==========================================================================
   g10 · COMBAT: fixar objectiu (de engine/g10_main.js)
   ========================================================================== */
function toggleLock() {
  const cand = E.filter(e => !e.dying && e.I.root.visible && hyp(e.x - P.x, e.z - P.z) < 26).sort((a, b) => Math.abs(angd(Math.atan2(a.z - P.z, a.x - P.x), cyaw)) + hyp(a.x - P.x, a.z - P.z) * .03 - Math.abs(angd(Math.atan2(b.z - P.z, b.x - P.x), cyaw)) - hyp(b.x - P.x, b.z - P.z) * .03);
  if (!cand.length) { lockT = null; return; } if (!lockT) lockT = cand[0]; else { const i = cand.indexOf(lockT); lockT = i < 0 || i === cand.length - 1 ? (i < 0 ? cand[0] : null) : cand[i + 1]; } AU.p('ui');
}

/* ===== Ganxos del bucle i dels controls del motor (engine/g10_main.js) ===== */
hook('play', (dt, sdt) => { if (!DLG.on) { for (const e of E) updEnemy(e, sdt); E = E.filter(e => !e.gone); updProj(sdt); } });
hook('playLate', dt => {
  $('chg').hidden = !(P.chg > .15); if (P.chg > .15) $('chgI').style.width = Math.min(100, P.chg * 100) + '%';
  HURTV = Math.max(0, HURTV - dt * 2); if (gradeP) { gradeP.uniforms.uHurt.value = Math.max(HURTV * .8, P.hp < mx('hp') * .25 ? .35 + Math.sin(time * 4) * .1 : 0); gradeP.uniforms.uCA.value = OPT.noflash ? 0 : HURTV + (slowMo > 0 ? .6 : 0); }
});
hook('slow', updSpawns);
hook('noSave', () => !!BOSS.e || combatT > 0);
hook('camZoom', () => BOSS.e ? 1.25 : 1);
hook('key', code => { if (code === 'KeyQ') skill(); else if (code === 'KeyR') ultimate(); else if (code === 'Space') dodge(); else if (code === 'Tab' || code === 'KeyF' || code === 'Mouse1') toggleLock(); });
hook('touch', t => { if (t === 'atk') TOUCH.atk = 1; else if (t === 'blk') TOUCH.blk = 1; else if (mode !== 'play') return; else if (t === 'hvy') TOUCH.hvy = 1; else if (t === 'dodge') dodge(); else if (t === 'q') skill(); else if (t === 'r') ultimate(); else if (t === 'lockon') toggleLock(); });
hook('reset', () => { clearTele(); BOSS.e = null; $('boss').hidden = true; });
hook('vm', () => ({ spawnE, attack, skill, ultimate, dodge, killE, hitE, gainXP, BOSS, EN }));
