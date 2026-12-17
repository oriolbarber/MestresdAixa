/* ==========================================================================
   MESTRES D'AIXA · DADES: el que el motor demana al joc (vegeu PROJECTE.md, «Contracte del joc»)
   Illa 1, Sant Biel: platja, bosc de pins i roures i una drassana sense electricitat. Sense combat ni rellotge.
   ========================================================================== */
const SAVE_KEY = 'mda_save', SAVE_OLD = 'mda_save_old', OPT_KEY = 'mda_opt', OPT_OLD = 'mda_opt_old', EXPORT_FILE = 'mestres-daixa-partida.json';
const IT = {}, BOSS_LOOT = [], LEG_LOOT = [], SHOP = []; // el motor els demana; la botiga del joc és pròpia (data/botiga.js, T9)
// una sola «classe»: l'aprenent (no té vida ni energia que es gastin; el motor les demana igualment)
const CL = { aprenent: { n: ['Aprenent', 'Aprendiz'], hp: 100, mp: 0, sp: 100, v: 4.6, c: 0xc8a35a } };
// córrer amb Maj: velocitat (× la normal; arrossegant un tronc, una mica menys), energia que gasta i recupera per segon,
// segons que cal estar sense córrer per començar a recuperar-ne i energia mínima per tornar a córrer si t'has cansat del tot
const CORRE = { v: 1.45, arr: 1.3, gasta: 18, gastaArr: 26, recupera: 14, espera: .8, minim: 30 };

/* ----- Illa de Sant Biel ----- */
// llocs (coordenades del món, en metres): la drassana mira al sud, cap al mar (+z)
const LOC = { drassana: { x: 10, z: 150 }, pins: { x: -70, z: 40 }, roureda: { x: 45, z: -45 }, cim: { x: 0, z: -20 } };
const ZONES = [
  { x: LOC.drassana.x, z: LOC.drassana.z - 4, r: 34, n: ['La drassana', 'El astillero'], s: ['Cobert, grada d\'avarar i banc de treball', 'Cobertizo, grada de varar y banco de trabajo'] },
  { x: LOC.pins.x, z: LOC.pins.z, r: 70, n: ['La pineda', 'El pinar'], s: ['Pins: copa ampla com un para-sol', 'Pinos: copa ancha como un parasol'] },
  { x: LOC.roureda.x, z: LOC.roureda.z, r: 75, n: ['La roureda', 'El robledal'], s: ['Roures: copa rodona i fulla més clara', 'Robles: copa redonda y hoja más clara'] },
];
const ZONE_FOREST = { n: ['Illa de Sant Biel', 'Isla de Sant Biel'], s: ['La primera illa', 'La primera isla'] };
const ZONE_MOUNT = { n: ['Mar obert', 'Mar abierto'], s: ['Sense vaixell no s\'hi pot anar', 'Sin barco no se puede ir'] };
// camí de terra de la drassana al bosc (PATHS per al mapa, SEGS per a l'herba i el color del terra)
const PATHS = [[[10, 132], [2, 100], [-12, 62], [-18, 30], [-6, -2], [20, -30]]];
const SEGS = []; for (const p of PATHS) for (let i = 1; i < p.length; i++) SEGS.push([p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]]);
// el mar envolta tota l'illa: un sol cercle d'aigua que cobreix el mapa
const WATERS = [{ x: 0, z: 0, r: 470, c: 0x0f4a5c, op: 0, dy: 0, map: 0x3a7fa0 }];
const CLEAR = [[LOC.drassana.x, LOC.drassana.z, 40]];

/* ----- Missions: conèixer el mestre i el bosc (T6), fer la fusta del rai (T7), serrar-ne les peces (T8), guanyar diners i comprar la corda (T9); T10 hi afegirà el muntatge ----- */
// el mestre té alguna cosa a dir: la primera vegada, quan ja coneixes els arbres (encàrrec de la fusta) i quan la fusta és a punt
const mestreEspera = () => P && (!P.parlat || (P.vistos.length >= 2 && !P.encarrec) || (P.encarrec === 1 && raiFet()) || (P.encarrec === 2 && algunSec()) || (P.encarrec === 3 && pecesFetes()) || P.encarrec === 4 || !!barcaPerCobrar() || (P.encarrec === 5 && llestT9()));
const npcMark = n => n.id === 'mestre' && mestreEspera();
const objLines = () => {
  if (!P) return [];
  if (!P.parlat) return [tr(['Parla amb el mestre d\'aixa, a la drassana', 'Habla con el carpintero de ribera, en el astillero'])];
  if (!P.encarrec && P.vistos.length < 2) return [tr(['Explora l\'illa i aprèn a distingir pins i roures', 'Explora la isla y aprende a distinguir pinos y robles']), P.vistos.length + ' / 2 ' + tr(['espècies mirades de prop', 'especies vistas de cerca'])];
  if (!P.encarrec) return [tr(['Torna a la drassana: el mestre té feina per a tu', 'Vuelve al astillero: el maestro tiene trabajo para ti'])];
  if (P.encarrec === 1 && raiFet()) return [tr(['Digues al mestre que ja tens la fusta del rai', 'Dile al maestro que ya tienes la madera de la balsa'])];
  const c = comptaFusta(), fusta = tr(['Pi ', 'Pino ']) + Math.min(c.pi, RAI_FUSTA.pi) + ' / ' + RAI_FUSTA.pi + ' · ' + tr(['Roure ', 'Roble ']) + Math.min(c.roure, RAI_FUSTA.roure) + ' / ' + RAI_FUSTA.roure;
  if (P.encarrec === 1) return [P.arr ? tr(['Arrossega el tronc fins a la pila de la drassana', 'Arrastra el tronco hasta la pila del astillero']) : tr(['Talla arbres marcats (anella blanca) i porta els troncs a la drassana', 'Tala árboles marcados (anillo blanco) y lleva los troncos al astillero']), fusta];
  if (P.encarrec === 2) return [algunSec() ? tr(['Ja hi ha troncs secs a la pila: torna al mestre', 'Ya hay troncos secos en la pila: vuelve al maestro']) : tr(['La fusta del rai s\'asseca a la pila. Mentrestant, replanta el bosc.', 'La madera de la balsa se seca en la pila. Mientras, replanta el bosque.'])];
  if (P.encarrec === 3) {
    if (pecesFetes()) return [tr(['Digues al mestre que les peces del rai són a punt', 'Dile al maestro que las piezas de la balsa están listas'])];
    const pc = Object.keys(RECEPTES).map(r => tr(RECEPTES[r].n) + ' ' + Math.min(fetes(r), RECEPTES[r].cal) + ' / ' + RECEPTES[r].cal).join(' · ');
    // una peça rebutjada (✘) gasta el tronc: si no en queda cap de l'espècie, cal talar-ne un altre
    const sense = !P.banc && Object.keys(RECEPTES).find(r => fetes(r) < RECEPTES[r].cal && !P.fusta.some(f => f.sp === RECEPTES[r].sp));
    if (sense) return [tr(['Et falta un tronc de ', 'Te falta un tronco de ']) + tr(FUSTA[RECEPTES[sense].sp].n).toLowerCase() + tr([': talla\'n un altre i porta\'l a la pila', ': tala otro y llévalo a la pila']), pc];
    return [P.banc ? tr(['Acaba la peça que tens als cavallets', 'Acaba la pieza que tienes en los caballetes']) : tr(['Serra les peces del rai als cavallets de la drassana', 'Sierra las piezas de la balsa en los caballetes del astillero']), pc];
  }
  if (P.encarrec === 4) return [tr(['Les peces són a punt: parla amb el mestre', 'Las piezas están listas: habla con el maestro'])];
  if (P.encarrec === 5) {
    if (llestT9()) return [tr(['Digues al mestre que ja tens la corda i les barques adobades', 'Dile al maestro que ya tienes la cuerda y las barcas arregladas'])];
    const L = [], c = barcaPerCobrar(), din = tr(['Diners: ', 'Dinero: ']) + pta(P.gold);
    if (c) L.push(tr(['Torna al mestre: que revisi ', 'Vuelve al maestro: que revise ']) + nomBarca(c) + tr([' i te la pagui', ' y te la pague']));
    const id = ['blava', 'blanca'].find(id => !repDe(id).n && estatBarca(id) === 'feina');
    if (id && !c) {
      const r = repDe(id), fs = fasesDe(id), mf = falta(id);
      L.push(tr(['Repara ', 'Repara ']) + nomBarca(id) + tr([id === 'blava' ? ' (la barca blava)' : ' (la barca blanca)', id === 'blava' ? ' (la barca azul)' : ' (la barca blanca)']) + ': ' + fs.map((k, i) => (i < r.f ? '✔ ' : '') + tr(FASE_N[k])).join(' · '));
      if (mf.length) L.push(tr(['Compra a la botiga (armari del cobert): ', 'Compra en la tienda (armario del cobertizo): ']) + mf.map(k => tr(BOTIGA[k].n).toLowerCase()).join(', '));
    }
    if (!P.mat.corda) L.push(tr(['Compra corda de cànem a la botiga', 'Compra cuerda de cáñamo en la tienda']) + ' · ' + din + ' / ' + pta(BOTIGA.corda.v));
    else L.push(tr(['Corda del rai ✔', 'Cuerda de la balsa ✔']) + ' · ' + din);
    return L;
  }
  if (P.encarrec === 6) return [tr(['Les peces i la corda del rai són a punt. Aviat el mestre t\'ensenyarà a muntar-lo.', 'Las piezas y la cuerda de la balsa están listas. Pronto el maestro te enseñará a montarla.']), tr(['Mentrestant, pots adobar barques per guanyar diners', 'Mientras, puedes arreglar barcas para ganar dinero']) + ' · ' + pta(P.gold)];
  return [tr(['Les peces del rai són a punt. Aviat el mestre t\'ensenyarà a muntar-lo.', 'Las piezas de la balsa están listas. Pronto el maestro te enseñará a montarla.'])];
};
// guia: el mestre, la pila (si arrossegues un tronc), el tronc a terra més a prop o l'arbre marcat més a prop de l'espècie que falta.
// Només guia la primera vegada de cada pas: un cop has talat un pi (o un roure), ja no il·lumina els següents.
const target = () => {
  if (!P) return null;
  if (mestreEspera()) return { x: LOC.drassana.x - 6, z: LOC.drassana.z - 6, t: tr(['Mestre d\'aixa', 'Carpintero de ribera']) };
  if (P.encarrec === 3) return P.peces.length || P.banc ? null : { x: CAV.x, z: CAV.z - 1, t: tr(['Cavallets', 'Caballetes']) };
  // T9: la primera barca, la primera vegada; i la botiga, només fins a la primera compra
  if (P.encarrec === 5) {
    const r = repDe('blava'); if (!r.n && !r.f) { const B = barcaDe('blava'); return { x: B.x, z: B.z, t: tr(B.n) }; }
    const cal = !P.compres && ((!P.mat.corda && P.gold >= BOTIGA.corda.v) || (estatBarca('blanca') === 'feina' && falta('blanca').some(k => P.gold >= BOTIGA[k].v)));
    return cal ? { x: DRP.armari.x, z: DRP.armari.z, t: tr(['Botiga del mestre', 'Tienda del maestro']) } : null;
  }
  if (P.encarrec !== 1) return null;
  const primer = !P.fusta.length; // la pila i els troncs a terra, només fins que n'has portat un
  if (P.arr) return primer ? { x: PILA.x, z: PILA.z, t: tr(['Pila de troncs', 'Pila de troncos']) } : null;
  if (P.troncs.length) { if (!primer) return null; const t = mesAProp(P.troncs); return { x: t.x, z: t.z, t: tr(FUSTA[t.sp].tronc) }; }
  // l'arbre marcat més a prop, només si encara no n'has talat cap d'aquesta espècie
  const sp = comptaFusta().pi < RAI_FUSTA.pi ? 'pi' : 'roure', a = !Object.keys(P.talats).some(k => ARBRES[k] && ARBRES[k].sp === sp) && mesAProp(ARBRES.filter(a => a.madur && !a.fet && a.sp === sp));
  return a ? { x: a.x, z: a.z, t: tr(FUSTA[sp].n) + tr([' marcat', ' marcado']) } : null;
};
const migrateSave = s => s && s.v === 3 && CL[s.cls] && PROTA[s.model] ? s : null;
