/* ==========================================================================
   g04 · MESTRES D'AIXA: la drassana de Sant Biel (sense electricitat) i les barques de la platja
   Cobert de teula oberta al mar, banc de treball amb eines manuals, grada d'avarar que entra a l'aigua,
   troncs i taulons apilats. Coordenades locals: x a l'est, z cap al mar (sud).
   ========================================================================== */
const DRP = { cobert: { x: DR.x - 9, z: DR.z - 7 }, banc: { x: DR.x - 9, z: DR.z - 9.4 }, grada: { x: DR.x + 9, z0: DR.z - 6, z1: DR.z + 26 }, troncs: { x: DR.x - 22, z: DR.z - 2 }, taulons: { x: DR.x + 1, z: DR.z - 11 } };
// coses que es poden mirar (E): un text curt de vocabulari de l'ofici
const MIRAR = [];
function buildDrassana() {
  const gb = new GB(), y0 = H(DR.x, DR.z), fusta = 0x7a5a3a, fosca = 0x4a3524, teula = 0xa9553a;
  const at = (x, z) => H(x, z);
  /* cobert: 12 × 8 m, pilars de fusta, teulada a dues aigües, paret del fons de taulons */
  { const { x, z } = DRP.cobert, w = 12, d = 8, h = 3.3;
    for (const sx of [-1, -1 / 3, 1 / 3, 1]) for (const sz of [-1, 1]) { gb.add('m', G.box(.28, h, .28), fosca, [x + sx * w / 2, y0 + h / 2, z + sz * d / 2]); obst(x + sx * w / 2, z + sz * d / 2, .35); }
    for (const sz of [-1, 1]) gb.add('m', G.box(w + .4, .26, .22), fosca, [x, y0 + h, z + sz * d / 2]);
    for (const sx of [-1, 1]) gb.add('m', G.box(.22, .26, d + .4), fosca, [x + sx * w / 2, y0 + h, z]);
    // la teulada va a part: s'amaga quan el jugador és a sota, perquè la càmera no quedi tapada
    const gt = new GB(); for (const sz of [-1, 1]) gt.add('m', G.box(w + 1.2, .14, d / 2 + .9), teula, [x, y0 + h + .9, z + sz * (d / 4 + .2)], [sz * .43, 0, 0], 1, 1, .12);
    gt.add('m', G.box(w + .3, .24, .24), fosca, [x, y0 + h + 1.75, z]); DRP.sostre = gt.toScene(sc, true);
    for (let i = 0; i < 16; i++) gb.add('m', G.box(.8, 2.9, .08), i % 2 ? fusta : 0x6e5034, [x - w / 2 + .4 + i * .75, y0 + 1.45, z - d / 2 - .1], 0, 1, 1, .1);
    for (let i = 0; i < 10; i++) obst(x - w / 2 + .6 + i * 1.2, z - d / 2 - .1, .55);
    gb.add('m', G.box(w - .4, .06, d - .4), 0x8a7458, [x, y0 + .03, z]); // terra de taulons sota el cobert
    // eines penjades a la paret del fons: serra de dos, serra de mà, aixa, enformadors (manuals: no hi ha corrent)
    const pw = z - d / 2 + .02;
    gb.add('m', G.box(1.8, .26, .02), 0xb8bcc0, [x - 3.6, y0 + 2.2, pw], 0, 1, 1, .05); for (const s of [-1, 1]) gb.add('m', G.box(.08, .4, .08), fosca, [x - 3.6 + s * .95, y0 + 2.2, pw]);
    gb.add('m', G.box(.7, .2, .02), 0xb8bcc0, [x - 1.6, y0 + 2.1, pw], [0, 0, .1]); gb.add('m', G.box(.22, .14, .06), fusta, [x - 1.2, y0 + 2.15, pw]);
    gb.add('m', G.cyl(.025, .03, .6, 6), fusta, [x - .2, y0 + 2.1, pw + .03]); gb.add('m', G.box(.22, .06, .14), 0x6a6e72, [x - .2, y0 + 2.42, pw + .06]);
    for (let i = 0; i < 4; i++) { gb.add('m', G.cyl(.02, .025, .22, 6), fusta, [x + 1 + i * .25, y0 + 2.2, pw + .03]); gb.add('m', G.box(.03 + i * .01, .16, .01), 0xb8bcc0, [x + 1 + i * .25, y0 + 2.02, pw + .03]); }
    // l'armari de la botiga (T9): prestatges amb corda, capses de claus, estopa i quitrà, i eines per vendre
    { const ax = x + 4.4, az = z - d / 2 + .38; DRP.armari = { x: ax, z: az + .9 };
      gb.add('m', G.box(1.5, 2, .55), fosca, [ax, y0 + 1, az], 0, 1, 1, .06); gb.add('m', G.box(1.36, 1.86, .02), 0x2a1e14, [ax, y0 + 1, az + .27]);
      for (const h of [.35, .85, 1.35]) gb.add('m', G.box(1.36, .04, .5), fusta, [ax, y0 + h, az + .02]);
      gb.add('m', G.cyl(.16, .16, .2, 10), 0xc8b48a, [ax - .35, y0 + .48, az + .05], [PI / 2, 0, 0]); gb.add('m', G.cyl(.06, .06, .21, 8), 0x8a7a58, [ax - .35, y0 + .48, az + .05], [PI / 2, 0, 0]); // rotlle de corda
      for (let i = 0; i < 3; i++) gb.add('m', G.box(.16, .1, .12), 0x8a6a48, [ax + .1 + i * .19, y0 + .43, az + .05]); // capses de claus
      gb.add('m', G.cyl(.09, .09, .2, 8), 0x1a1612, [ax - .3, y0 + .97, az + .05]); gb.add('m', G.cyl(.09, .09, .2, 8), 0x1a1612, [ax - .08, y0 + .97, az + .05]); // pots de quitrà
      gb.add('m', G.ico(.14, 0), 0xb8a070, [ax + .35, y0 + 1.0, az + .05], 0, [1.3, .8, 1]); // estopa
      gb.add('m', G.box(.5, .05, .1), 0xb8bcc0, [ax - .1, y0 + 1.42, az + .05]); gb.add('m', G.box(.16, .08, .08), 0x8a5a32, [ax + .25, y0 + 1.42, az + .05]); // rascador i maceta
      obst(ax, az, .75); }
    MIRAR.push({ x, z: z + 1, r: 3.6, n: ['Cobert', 'Cobertizo'], t: ['El cobert de la drassana. Aquí no arriba el corrent: les eines de la paret són totes manuals.', 'El cobertizo del astillero. Aquí no llega la corriente: las herramientas de la pared son todas manuales.'] });
  }
  /* banc de treball, amb un tauló a mig fer, un sargent i una garlopa */
  { const { x, z } = DRP.banc;
    gb.add('m', G.box(3.2, .14, .85), 0x9a7650, [x, y0 + .9, z], 0, 1, 1, .08);
    for (const sx of [-1.45, 1.45]) for (const sz of [-.33, .33]) gb.add('m', G.box(.14, .9, .14), fosca, [x + sx, y0 + .45, z + sz]);
    gb.add('m', G.box(3, .08, .1), fosca, [x, y0 + .3, z + .33]);
    gb.add('m', G.box(2.4, .05, .3), 0xc8a676, [x + .2, y0 + 1, z + .05]); // tauló
    gb.add('m', G.box(.36, .09, .08), 0x8a6a48, [x - .7, y0 + 1.07, z - .2]); gb.add('m', G.box(.06, .06, .08), 0xb8bcc0, [x - .7, y0 + 1.04, z - .2]); // garlopa
    gb.add('k', G.box(.05, .26, .04), 0x5a5e62, [x + 1.2, y0 + 1, z + .3]); gb.add('m', G.box(.06, .05, .2), 0x8a2a20, [x + 1.2, y0 + 1.15, z + .3]); // sargent
    obst(x - .8, z, .7); obst(x + .8, z, .7);
    MIRAR.push({ x, z: z + 1.2, r: 2.2, n: ['Banc de treball', 'Banco de trabajo'], t: ['El banc de treball: aquí es serren i es desbasten les peces. Hi ha una garlopa i un sargent.', 'El banco de trabajo: aquí se sierran y desbastan las piezas. Hay una garlopa y un sargento.'] });
  }
  /* grada d'avarar: dos carrils de fusta greixada sobre travesses, del pati fins dins de l'aigua */
  { const { x, z0, z1 } = DRP.grada, pts = [];
    for (let z = z0; z <= z1 + .01; z += 2) pts.push([z, Math.max(at(x, z), WL - 2.2) + .12]);
    for (const sx of [-1.1, 1.1]) for (let i = 1; i < pts.length; i++) { const S = segR([x + sx, pts[i - 1][1] + .14, pts[i - 1][0]], [x + sx, pts[i][1] + .14, pts[i][0]]); gb.add('m', G.box(.42, S.L + .02, .26), 0x5a4026, S.mid, S.r, 1, 1, .06); }
    pts.forEach(([z, y], i) => { if (i % 2 === 0) gb.add('m', G.box(3.4, .16, .34), 0x4a3524, [x, y, z]); });
    // falques i un bressol buit a dalt, on es muntarà el rai (T10)
    for (const sx of [-1.1, 1.1]) gb.add('m', G.box(.4, .5, .9), fusta, [x + sx, y0 + .35, z0 + 2]);
    MIRAR.push({ x, z: z0 + 3, r: 2.8, n: ['Grada d\'avarar', 'Grada de varar'], t: ['La grada d\'avarar: els carrils baixen fins a l\'aigua. Aquí muntarem el rai i el farem lliscar al mar.', 'La grada de varar: los carriles bajan hasta el agua. Aquí montaremos la balsa y la haremos deslizar al mar.'] });
  }
  /* troncs apilats (pi i roure) i una pila de taulons */
  { const { x, z } = DRP.troncs;
    [[0, .32, 0, 0x8a4e32], [0, .32, .7, 0x5e554a], [0, .32, -.7, 0x8a4e32], [0, .9, .35, 0x5e554a], [0, .9, -.35, 0x8a4e32]].forEach(([dx, dy, dz, c]) => {
      gb.add('m', G.cyl(.32, .32, 4.2, 9), c, [x + dx, y0 + dy, z + dz], [0, 0, PI / 2], 1, 1, .1); for (const s of [-1, 1]) gb.add('m', G.cyl(.3, .3, .02, 9), 0xd8b880, [x + dx + s * 2.1, y0 + dy, z + dz], [0, 0, PI / 2]); });
    obst(x - 1.2, z, 1.1); obst(x + 1.2, z, 1.1);
    MIRAR.push({ x, z: z + 1.8, r: 2, n: ['Troncs', 'Troncos'], t: ['Troncs de pi (escorça rogenca) i de roure (escorça grisa). Abans de serrar-los, la fusta ha d\'assecar-se.', 'Troncos de pino (corteza rojiza) y de roble (corteza gris). Antes de serrarlos, la madera tiene que secarse.'] });
  }
  { const { x, z } = DRP.taulons;
    for (let i = 0; i < 7; i++) gb.add('m', G.box(3.6, .07, .32), i % 2 ? 0xc8a676 : 0xbf9c6a, [x, y0 + .12 + i * .08, z + ((i * 37) % 5 - 2) * .02], [0, (i % 3 - 1) * .02, 0]);
    for (const s of [-1.3, 0, 1.3]) gb.add('m', G.box(.14, .1, .5), fosca, [x + s, y0 + .05, z]);
    obst(x - 1, z, .6); obst(x + 1, z, .6);
    // dos cavallets de serrar
    for (const s of [-1, 1]) { const cx = x + s * 1.2, cz = z + 3; gb.add('m', G.box(1.1, .1, .12), fusta, [cx, y0 + .75, cz]); for (const a of [-1, 1]) for (const b of [-1, 1]) gb.add('m', G.box(.07, .8, .07), fosca, [cx + a * .4, y0 + .38, cz + b * .16], [b * .25, 0, 0]); obst(cx, cz, .5); }
  }
  /* barques de pescadors varades a la platja (T9: es reparen per guanyar diners, g08_repara.js) */
  for (const B of BARQUES) barca(gb, B);
  gb.toScene(sc, true);
}
// buc d'una barca: perfil vist de dalt (proa punxeguda, popa rodona) extrudit cap amunt i estret a la quilla
function bucGeo(L, A, h) {
  const sh = new THREE.Shape(); sh.moveTo(0, L / 2); sh.quadraticCurveTo(A * .62, L * .22, A / 2, -L * .18); sh.quadraticCurveTo(A * .42, -L / 2, 0, -L / 2); sh.quadraticCurveTo(-A * .42, -L / 2, -A / 2, -L * .18); sh.quadraticCurveTo(-A * .62, L * .22, 0, L / 2);
  const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 8 }); g.rotateX(-PI / 2); // ara l'alçada va de y = 0 a y = h i la proa mira a +z
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = lerp(.35, 1, p.getY(i) / h); p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) + Math.abs(p.getZ(i) / L) ** 2 * h * .7); }
  g.computeVertexNormals(); return g;
}
// les barques dels pescadors: el buc és una malla a part (es veu brut o net i amb la post canviada, g08_repara.js)
const BARQUES = [
  { id: 'blava', x: DR.x + 30, z: DR.z + 6, ry: .5, c: 0x2c5a8a, n: ['la Marieta', 'la Marieta'] },
  { id: 'blanca', x: DR.x - 30, z: DR.z + 8, ry: -.4, c: 0xe2dccb, n: ['l\'Estrella', 'la Estrella'] },
];
const BARCA_L = 4.8, BARCA_A = 1.7;
function barca(gb, B) {
  const { x, z, ry } = B, y = Math.max(H(x, z), WL + .2), P = placer(gb, x, z, ry, y - .05), L = BARCA_L, A = BARCA_A;
  B.g = new THREE.Group(); B.g.position.set(x, y - .05, z); B.g.rotation.y = ry; sc.add(B.g);
  B.mat = new THREE.MeshLambertMaterial({ color: B.c, flatShading: true });
  B.buc = new THREE.Mesh(bucGeo(L, A, .75), B.mat); B.buc.castShadow = B.buc.receiveShadow = true; B.g.add(B.buc);
  P('m', bucGeo(L - .25, A - .3, .02), 0x6a4a2e, [0, .62, 0]); // fons de l'interior
  P('m', G.box(.12, .14, .55), 0x8a2a20, [0, 1.1, L / 2 - .05], [-.5, 0, 0]); // capçal de la roda
  for (const zz of [.5, -1.1]) P('m', G.box(A * .78, .06, .28), 0x8a6a48, [0, .72, zz]); // bancades
  P('m', G.box(.05, .05, 2.8), 0x8a6a48, [.42, .8, -.3], [.05, 0, .05]); // rem
  B.o = [obst(x, z, 1.2)]; for (const lz of [1.8, -1.8]) { const [fx, fz] = wl(0, lz, x, z, ry); B.o.push(obst(fx, fz, .9)); }
  MIRAR.push({ x, z, r: 3.4, b: B, n: ['Barca de pesca', 'Barca de pesca'], t: ['Una barca de pesca varada. Té el folre gastat: d\'aquí a poc els pescadors ens demanaran de reparar-la.', 'Una barca de pesca varada. Tiene el forro gastado: pronto los pescadores nos pedirán repararla.'] });
}
hook('build', buildDrassana);

/* ----- Mirar de prop (E): coses de la drassana i els arbres (pi o roure) ----- */
function mirar(n, t) { say(tr(n).toUpperCase() + ' · ' + tr(t), 7); AU.p('page'); }
const TXT_ARBRE = {
  pi: { n: ['Pi', 'Pino'], t: ['Copa ampla i plana com un para-sol, escorça rogenca. Fusta lleugera i resinosa: bona per a un rai.', 'Copa ancha y plana como un parasol, corteza rojiza. Madera ligera y resinosa: buena para una balsa.'] },
  roure: { n: ['Roure', 'Roble'], t: ['Copa rodona i fulla més clara, escorça grisa i clivellada. Fusta dura i pesant, que aguanta molt.', 'Copa redonda y hoja más clara, corteza gris y agrietada. Madera dura y pesada, que aguanta mucho.'] },
};
hook('near', () => {
  // (una barca que és a pescar no es mira)
  for (const m of MIRAR) if (hyp(m.x - P.x, m.z - P.z) < m.r && !(m.b && !m.b.g.visible)) return { k: 'mirar', o: m, l: tr(['Mirar', 'Mirar']) + ' · ' + tr(m.n), fn: () => mirar(m.n, m.t) };
  let best = null, bd = 2.6; for (const a of ARBRES) { if (a.fet) continue; const d = hyp(a.x - P.x, a.z - P.z); if (d < bd) { bd = d; best = a; } }
  if (best) { const T = TXT_ARBRE[best.sp], t = best.madur ? T.t.map((x, i) => x + [' Té una anella blanca: és prou gran per talar.', ' Tiene un anillo blanco: es bastante grande para talar.'][i]) : T.t; return { k: 'arbre', o: best, l: tr(['Mirar', 'Mirar']) + ' · ' + tr(T.n), fn: () => { mirar(T.n, t); if (!P.vistos.includes(best.sp)) { P.vistos.push(best.sp); if (P.vistos.length === 2) banner(tr(['Pins i roures', 'Pinos y robles']), tr(['Ja els saps distingir', 'Ya los sabes distinguir']), 3.5); } } }; }
  return null;
});
hook('playLate', () => { if (!DRP.sostre) return; const a = Math.abs(P.x - DRP.cobert.x) > 7.5 || Math.abs(P.z - DRP.cobert.z) > 5.5; for (const m of DRP.sostre) m.visible = a; });
hook('title', () => { if (DRP.sostre) for (const m of DRP.sostre) m.visible = true; });
// al mapa: el cobert i la grada
hook('mapImage', g => {
  const [cx, cz] = wm(DRP.cobert.x, DRP.cobert.z), [gx, gz] = wm(DRP.grada.x, DRP.grada.z0);
  g.fillStyle = '#a9553a'; g.fillRect(cx - 12 * MAP_S / 2, cz - 8 * MAP_S / 2, 12 * MAP_S, 8 * MAP_S);
  g.fillStyle = '#5a4026'; g.fillRect(gx - 1.5 * MAP_S, gz, 3 * MAP_S, (DRP.grada.z1 - DRP.grada.z0) * MAP_S);
});
