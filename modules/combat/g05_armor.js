/* ==========================================================================
   g05 · COMBAT: peces d'armadura sobre el model (de engine/g05_models.js)
   ========================================================================== */
// Peces d'armadura que es veuen al model del jugador
function armorPiece(id) {
  const it = IT[id]; if (!it) return null; const gb = new GB(), c = it.c, g = new THREE.Group();
  if (id === 'cuero') { for (const s of [-1, 1]) gb.add('m', G.box(.3, .12, .34), c, [s * .36, .7, 0], [0, 0, s * .3]); }
  else if (id === 'cota') { gb.add('k', G.cyl(.335, .3, .5, 9), c, [0, .3, 0], 0, [1, 1, .76]); }
  else if (id === 'capa_lobo') { gb.add('m', G.cyl(.36, .4, .2, 9), 0x6a6e78, [0, .64, 0]); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; gb.add('m', G.cone(.08, .26, 4), 0x8a8e96, [Math.cos(a) * .38, .6, Math.sin(a) * .3], [PI, 0, 0]); } }
  else { const gl = id === 'armadura_lunar' || id === 'armadura_ardiente'; for (const s of [-1, 1]) { gb.add('k', G.sph(.22, 8, 6), c, [s * .42, .68, 0], 0, [1.2, .8, 1.1]); if (gl) gb.add('g', G.box(.04, .04, .3), id === 'armadura_lunar' ? 0x8fb0ff : 0xff7a1a, [s * .5, .74, 0], 0, 1, 3); }
    gb.add('k', G.cyl(.34, .29, .52, 9), c, [0, .4, 0], 0, [1, 1, .78]); }
  for (const k of Object.keys(gb.b)) { const geo = gb.merged(k); if (!geo) continue; const m = new THREE.Mesh(geo, MAT[k]); m.castShadow = k !== 'g'; m.userData.mk = k; g.add(m); }
  g.userData.arm = 1; return g;
}
