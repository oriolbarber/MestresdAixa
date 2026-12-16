/* ==========================================================================
   GRYMBEL · DADES: missions. Text de l'objectiu de cada etapa (Q.m) i de les secundàries (Q.s),
   marca «!» dels NPC i destinació de la guia. Són funcions perquè els comptadors canvien durant la partida.
   El motor (engine/g07_story.js, engine/g08_ui.js) crida npcMark(n), objLines() i target().
   ========================================================================== */
function npcMark(n) {
  if (n.id === 'marta') return Q.m === 0 || (Q.m === 1 && Q.k >= 4); if (n.id === 'pip') return !Q.s.pip || (Q.s.pip === 1 && (P.inv.hongo || 0) >= 5);
  if (n.id === 'runa') return Q.m === 3 || (Q.s.runa === 1 && Q.gob >= 6); if (n.id === 'bruno') return !Q.s.bruno || (Q.s.bruno === 1 && Q.troll >= 1); if (n.id === 'elyra') return Q.m === 7; return false;
}
function objLines() {
  const es = OPT.lang === 'es', m = Q.m, L = [];
  L.push(m === 0 ? (es ? 'Habla con Marta, junto a la hoguera' : 'Parla amb la Marta, vora la foguera')
    : m === 1 ? (Q.k < 4 ? (es ? `Caza lobos (${Q.k}/4)` : `Caça llops (${Q.k}/4)`) : (es ? 'Vuelve con Marta' : 'Torna amb la Marta'))
    : m <= 3 ? (es ? 'Ve a Brumaval y habla con la alcaldesa Runa' : 'Ves a Bromavall i parla amb l\'alcaldessa Runa')
    : m === 4 ? (es ? `Recupera los fragmentos de luna (${P.frag.filter(Boolean).length}/3)` : `Recupera els fragments de lluna (${P.frag.filter(Boolean).length}/3)`)
    : m === 5 ? (es ? 'Lleva los fragmentos a la puerta del castillo' : 'Porta els fragments a la porta del castell')
    : m === 6 ? (es ? 'Derrota al Rey de Ceniza' : 'Derrota el Rei de Cendra')
    : m === 7 ? (es ? 'Habla con la princesa Elyra' : 'Parla amb la princesa Elyra')
    : (es ? 'Explora: cofres, talentos y mejoras' : 'Explora: cofres, talents i millores'));
  if (Q.s.pip === 1) L.push((es ? 'Pip: hongos brillantes ' : 'Pip: bolets brillants ') + Math.min(5, P.inv.hongo || 0) + '/5');
  if (Q.s.runa === 1) L.push((es ? 'Runa: duendes ' : 'Runa: follets ') + Math.min(6, Q.gob) + '/6');
  if (Q.s.bruno === 1) L.push((es ? 'Bruno: troll violeta ' : 'Bruno: trol violeta ') + Math.min(1, Q.troll) + '/1');
  return L;
}
function target() {
  const m = Q.m, N = id => { const n = npc(id); return { x: n.x, z: n.z, t: tr(n.name) }; };
  if (m === 0 || (m === 1 && Q.k >= 4) || m === 2) return N('marta');
  if (m === 1) { let w = null, bd = 1e9; for (const e of E) if (e.t === 'lobo' && !e.dying) { const d = hyp(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; w = e; } } if (w) return { x: w.x, z: w.z, t: OPT.lang === 'es' ? 'Lobo más cercano' : 'Llop més proper' }; let s = null; bd = 1e9; for (const sp of SPAWNS) if (sp.t === 'lobo') { const d = hyp(sp.x - P.x, sp.z - P.z); if (d < bd) { bd = d; s = sp; } } return { x: s.x, z: s.z, t: OPT.lang === 'es' ? 'Manada de lobos' : 'Ramat de llops' }; }
  if (m === 3) return N('runa');
  if (m === 4) { let b = null, bd = 1e9; FRAG_AT.forEach((f, i) => { if (P.frag[i]) return; const fr = LOOT.find(l => l.frag === i + 1), x = fr ? fr.x : f.x, z = fr ? fr.z : f.z, d = hyp(x - P.x, z - P.z); if (d < bd) { bd = d; b = { x, z, t: tr(f.n) }; } }); if (b) return b; }
  if (m === 5) return { x: 0, z: LOC.castle.z + 33, t: OPT.lang === 'es' ? 'Puerta del castillo' : 'Porta del castell' };
  if (m === 6) return { x: 0, z: -240, t: OPT.lang === 'es' ? 'Patio del castillo' : 'Pati del castell' };
  if (m === 7) return N('elyra');
  let c = null, bd = 1e9; for (const h of CH) if (!h.open) { const d = hyp(h.x - P.x, h.z - P.z); if (d < bd) { bd = d; c = h; } } return c ? { x: c.x, z: c.z, t: OPT.lang === 'es' ? 'Cofre más cercano' : 'Cofre més proper' } : { x: 0, z: 0, t: tr(ZONES[0].n) };
}
