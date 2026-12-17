/* ==========================================================================
   MESTRES D'AIXA · DADES: el que el motor demana al joc (vegeu PROJECTE.md, «Contracte del joc»)
   Illa 1, Sant Biel: platja, bosc de pins i roures i una drassana sense electricitat. Sense combat ni rellotge.
   ========================================================================== */
const SAVE_KEY = 'mda_save', SAVE_OLD = 'mda_save_old', OPT_KEY = 'mda_opt', OPT_OLD = 'mda_opt_old', EXPORT_FILE = 'mestres-daixa-partida.json';
const IT = {}, BOSS_LOOT = [], LEG_LOOT = [], SHOP = []; // objectes, botí i botiga: arribaran amb la T7 i la T9
// una sola «classe»: l'aprenent (no té vida ni energia que es gastin; el motor les demana igualment)
const CL = { aprenent: { n: ['Aprenent', 'Aprendiz'], hp: 100, mp: 0, sp: 100, v: 4.6, c: 0xc8a35a } };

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

/* ----- Missions: de moment, conèixer el mestre i el bosc (T7–T10 hi afegiran feines) ----- */
const npcMark = n => n.id === 'mestre' && P && !P.parlat;
const objLines = () => !P ? [] : !P.parlat ? [tr(['Parla amb el mestre d\'aixa, a la drassana', 'Habla con el carpintero de ribera, en el astillero'])]
  : [tr(['Explora l\'illa i aprèn a distingir pins i roures', 'Explora la isla y aprende a distinguir pinos y robles']), (P.vistos || []).length + ' / 2 ' + tr(['espècies mirades de prop', 'especies vistas de cerca'])];
const target = () => P && !P.parlat ? { x: LOC.drassana.x - 6, z: LOC.drassana.z - 6, t: tr(['Mestre d\'aixa', 'Carpintero de ribera']) } : null;
const migrateSave = s => s && s.v === 3 && CL[s.cls] && PROTA[s.model] ? s : null;
