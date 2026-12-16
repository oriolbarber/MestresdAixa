/* ==========================================================================
   g10 · COMBAT: fixar objectiu (de engine/g10_main.js)
   ========================================================================== */
function toggleLock() {
  const cand = E.filter(e => !e.dying && e.I.root.visible && hyp(e.x - P.x, e.z - P.z) < 26).sort((a, b) => Math.abs(angd(Math.atan2(a.z - P.z, a.x - P.x), cyaw)) + hyp(a.x - P.x, a.z - P.z) * .03 - Math.abs(angd(Math.atan2(b.z - P.z, b.x - P.x), cyaw)) - hyp(b.x - P.x, b.z - P.z) * .03);
  if (!cand.length) { lockT = null; return; } if (!lockT) lockT = cand[0]; else { const i = cand.indexOf(lockT); lockT = i < 0 || i === cand.length - 1 ? (i < 0 ? cand[0] : null) : cand[i + 1]; } AU.p('ui');
}
