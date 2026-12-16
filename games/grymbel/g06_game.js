/* ==========================================================================
   g06 · GRYMBEL: punts d'aparició d'enemics i fragments del segell
   (els talents TAL i BRANCH són a games/grymbel/data/talents.js)
   ========================================================================== */
function genSpawns() {
  const add = (x, z, t, n, tier = 1, boss = 0) => SPAWNS.push({ x, z, t, n, tier, boss, ents: [], cd: 0, on: 0 });
  add(40, 24, 'lobo', 3); add(-34, 46, 'lobo', 3); add(16, -44, 'lobo', 3); add(-50, -2, 'lobo', 2);
  add(LOC.ruins.x + 10, LOC.ruins.z + 14, 'esqueleto', 3, 1.2); add(LOC.ruins.x - 18, LOC.ruins.z - 8, 'esqueleto', 2, 1.2);
  add(LOC.den.x - 10, LOC.den.z + 22, 'lobo', 4, 1.5); add(LOC.den.x + 16, LOC.den.z + 2, 'arana', 2, 1.5); add(LOC.den.x - 22, LOC.den.z - 4, 'lobo', 3, 1.5);
  add(-108, 146, 'bruja', 2, 1.6); add(-152, 112, 'espectro', 2, 1.6); add(-132, 168, 'arana', 2, 1.6); add(-162, 152, 'bruja', 1, 1.7); add(-90, 128, 'espectro', 1, 1.6);
  add(-24, -166, 'esqueleto', 3, 1.6); add(-18, -158, 'espectro', 1, 1.7);
  add(-26, -198, 'orco', 2, 2); add(28, -192, 'troll', 1, 2); add(34, -212, 'caballero_ardiente', 1, 2); add(-42, -222, 'esqueleto', 3, 2);
  add(62, 72, 'duende', 4); add(132, 12, 'duende', 3, 1.2); add(68, -12, 'duende', 3); add(150, 80, 'duende', 3, 1.3);
  add(170, 150, 'arana', 2, 1.6); add(110, 175, 'lobo', 3, 1.5);
  const rn = mulberry(321); let n = 0;
  while (n < 26) { const a = rn() * 6.283, r = 45 + rn() * 215, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!isClear(x, z) || wet(x, z) || edgeE(x, z) > 255 || pathDist(x, z) < 8) continue;
    const t = r < 95 ? pick(['lobo', 'lobo', 'duende', 'arana']) : r < 170 ? pick(['lobo', 'duende', 'esqueleto', 'arana', 'orco']) : pick(['orco', 'troll', 'caballero_ardiente', 'esqueleto', 'arana', 'espectro']);
    add(x, z, t, ['orco', 'troll', 'caballero_ardiente'].includes(t) ? 1 + (rn() < .4 ? 1 : 0) : 2 + (rn() * 3 | 0), 1 + r / 190); n++; }
  // GRYMBEL: enemics nous
  add(ASH.x + 20, ASH.z - 18, 'golem', 1, 2); add(ASH.x - 22, ASH.z + 16, 'golem', 1, 2); add(ASH.x + 26, ASH.z + 22, 'murcielago', 3, 2); add(ASH.x - 30, ASH.z - 24, 'asesino', 2, 2);
  add(LOC.ruins.x + 18, LOC.ruins.z - 14, 'golem', 1, 1.4); add(LOC.ruins.x - 6, LOC.ruins.z + 22, 'esqueleto_escudo', 3, 1.3);
  add(LOC.den.x - 30, LOC.den.z - 20, 'murcielago', 4, 1.4); add(-40, -150, 'murcielago', 3, 1.6); add(60, -80, 'asesino', 2, 1.4); add(-70, 60, 'asesino', 1, 1.3); add(40, -205, 'asesino', 2, 2);
  add(-36, -182, 'nigromante', 1, 1.7); add(-150, 95, 'nigromante', 1, 1.7); add(-14, -158, 'esqueleto_escudo', 3, 1.7); add(-30, -205, 'esqueleto_escudo', 3, 2);
  add(ASH.x, ASH.z, 'ignarok', 1, 1, 1); add(CRYPT.x - 2, CRYPT.z - 6, 'vesper', 1, 1, 1);
  add(LOC.ruins.x, LOC.ruins.z + 3, 'aldric', 1, 1, 1); add(LOC.den.x, LOC.den.z - 8, 'alfa', 1, 1, 1); add(-134, 136, 'morgana', 1, 1, 1); add(0, -240, 'rey', 1, 1, 1);
}
function dropFrag(x, z, i) {
  const g = new THREE.Group(); g.add(new THREE.Mesh(G.tor(.5, .13, 6, 18, PI * 1.25), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.8, 4) })));
  const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: new THREE.Color(.5, .7, 1.4), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); h.scale.setScalar(3.5); g.add(h);
  const b = new THREE.Mesh(G.cyl(.15, .3, 30, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, .7, 1.5), transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false })); b.position.y = 15; g.add(b);
  const y = H(x, z) + 1.5; g.position.set(x, y, z); sc.add(g); LOOT.push({ m: g, frag: i + 1, x, z, y, oy: y - 1.5, t: 0, vy: 0, vx: 0, vz: 0, vis: 400, hy: 0, pr: 2, pick: pickFrag });
}
function pickFrag(L) { P.frag[L.frag - 1] = 1; banner(_('fragGot'), (OPT.lang === 'es' ? 'Fragmentos: ' : 'Fragments: ') + P.frag.filter(Boolean).length + '/3', 4); AU.p('frag'); flashScreen(.4); beamFX(L.x, L.z, 0x9fd0ff, 30, 2); if (P.frag.every(Boolean) && Q.m < 5) { Q.m = 5; setTimeout(() => banner(_('questNew'), OPT.lang === 'es' ? 'Lleva los fragmentos a la puerta del castillo' : 'Porta els fragments a la porta del castell', 4), 4200); } autosave(); }

/* ===== Jugador de GRYMBEL (ganxos de engine/g06_actor.js): camps propis, estadístiques, mida del model i torxa ===== */
hook('newPlayer', p => Object.assign(p, { skin: SEL.skin, gold: 25, tp: 0, inv: { pan: 2, manzana: 2, antorcha: 2 }, upg: {}, frag: [0, 0, 0], bonf: ['camp'], last: 'camp', bossDead: {}, gate: 0, dawn: 0, kills: 0, lore: [], seen: {}, killsBy: {} }));
hook('mx', k => { const C = CLS(), l = P.lvl - 1; return k === 'hp' ? Math.round((C.hp + 14 * l) * (1 + .12 * tl('vigor') + ACC('hp'))) : k === 'mp' ? Math.round((C.mp + 6 * l) * (1 + .15 * tl('mente') + ACC('mp'))) : Math.round((C.sp + 4 * l) * (1 + .15 * tl('aguante'))); });
hook('playerScale', k => k === 'troll' ? .85 : k === 'duende' ? 1.15 : null);
hook('gear', PM => {
  const w = IT[P.eq.w], bow = w && (w.k === 'bow' || w.k === 'tome');
  PM.torch = PM.torch || (() => { const g = new THREE.Group(); const b = new GB(); b.add('m', G.cyl(.04, .05, .7, 5), 0x5a3a1a, [0, .1, 0]); b.toScene(g, false); const f = flame(0, .45, 0, .28, g); g.position.set(0, 0, .05); return g; })();
  (bow ? PM.pv.hR : PM.pv.hL).add(PM.torch); PM.torch.visible = !!P.eq.t && !(PM.pv.shield && PM.pv.shield.visible && !bow);
  if (PM.torch.visible && PM.pv.shield && PM.pv.shield.visible) PM.torch.visible = false;
});
