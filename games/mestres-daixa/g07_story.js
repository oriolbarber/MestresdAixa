/* ==========================================================================
   g07 · MESTRES D'AIXA: dades del jugador que es desen i el mestre d'aixa de la drassana
   ========================================================================== */
// camps propis del jugador (es desen tots): model triat (A–D), nom, si ja ha parlat amb el mestre i espècies mirades
hook('newPlayer', p => Object.assign(p, { model: 'A', nom: '', parlat: 0, vistos: [] }));

/* ----- Animació dels personatges de Quaternius (model buit de tipus 'qt' de g05_models.js) ----- */
// animació: tria el clip segons el moviment (o I.act: 'parla', 'bracos'…) i fa avançar el mesclador
POSEX.qt = (I, s) => {
  const Q = I.Q; if (!Q) return;
  const dt = I.lt == null ? 0 : clamp(s.t - I.lt, 0, .1); I.lt = s.t;
  const mv = s.mv || 0, want = mv > .55 ? 'corre' : mv > .05 ? 'caminar' : (I.act || 'quiet'), a = Q.acc[want];
  if (Q.cur !== a) { a.reset().play(); if (Q.cur) Q.cur.crossFadeTo(a, .25, false); Q.cur = a; }
  if (want === 'corre') a.timeScale = clamp(mv * 1.15, .8, 1.3); else if (want === 'caminar') a.timeScale = clamp(mv * 2.2, .6, 1.2); else a.timeScale = 1;
  Q.mixer.update(dt);
};
hook('playerScale', k => k === 'aprenent' ? 1 : null);
// el jugador: es vesteix amb el model triat cada cop que el motor en refà el model
hook('gear', PM => { if (QT.B && P && PROTA[P.model]) vesteix(PM, PROTA[P.model], PROTA[P.model].c); });

/* ----- El mestre d'aixa: dret davant del banc, amb els braços plegats; quan parla, fa gestos ----- */
const MESTRE_N = ['Mestre d\'aixa', 'Carpintero de ribera'];
// diàlegs curts amb vocabulari de l'ofici (§11.4). {nom} = nom del jugador
const DIALEG_MESTRE = {
  primer: [
    ['Bon dia, {nom}! Així que tu ets l\'aprenent nou. Benvingut a la drassana de Sant Biel.', '¡Buenos días, {nom}! Así que tú eres el aprendiz nuevo. Bienvenido al astillero de Sant Biel.'],
    ['Aquí no arriba el corrent elèctric: tot es fa a mà. Serra, aixa, enformador i maceta.', 'Aquí no llega la corriente eléctrica: todo se hace a mano. Sierra, azuela, formón y maceta.'],
    ['Allò és el cobert, aquí tens el banc de treball, i aquells carrils que baixen al mar són la grada d\'avarar.', 'Aquello es el cobertizo, aquí tienes el banco de trabajo, y esos carriles que bajan al mar son la grada de varar.'],
    ['Per sortir de l\'illa farem un rai. I un rai vol fusta: al bosc hi ha pins i roures.', 'Para salir de la isla haremos una balsa. Y una balsa necesita madera: en el bosque hay pinos y robles.'],
    ['Ves-hi i aprèn a distingir-los. El pi fa la copa plana, com un para-sol; el roure, rodona i més clara.', 'Ve y aprende a distinguirlos. El pino tiene la copa plana, como un parasol; el roble, redonda y más clara.'],
  ],
  despres: [
    [['La fusta de pi és lleugera i fa molta resina: sura bé. Per a un rai, no n\'hi ha de millor.', 'La madera de pino es ligera y tiene mucha resina: flota bien. Para una balsa, no la hay mejor.']],
    [['El roure és dur i pesant. Per a les peces que han d\'aguantar, com els travessers, va de primera.', 'El roble es duro y pesado. Para las piezas que tienen que aguantar, como los travesaños, va de primera.']],
    [['Un arbre que talem, un plançó que plantem. Si no, d\'aquí a quatre dies no hi haurà bosc.', 'Un árbol que talamos, un plantón que plantamos. Si no, dentro de cuatro días no habrá bosque.']],
    [['La fusta tallada verda es torça en assecar-se. Paciència: primer cal deixar-la assecar.', 'La madera cortada verde se tuerce al secarse. Paciencia: primero hay que dejarla secar.']],
  ],
};
const ambNom = L => L.map(l => [l[0].replace('{nom}', P.nom || 'aprenent'), l[1].replace('{nom}', P.nom || 'aprendiz')]);
function parlaMestre() {
  const n = npc('mestre'); n.I.act = 'parla';
  const fi = () => { n.I.act = 'bracos'; };
  if (!P.parlat) startDlg(ambNom(DIALEG_MESTRE.primer), MESTRE_N, () => { fi(); P.parlat = 1; autosave(); questBanner(); });
  else { n.k = ((n.k || 0) + 1) % DIALEG_MESTRE.despres.length; startDlg(DIALEG_MESTRE.despres[n.k], MESTRE_N, fi); }
}
hook('build', () => {
  const n = mkNPC('mestre', 'mestre', DRP.banc.x + .2, DRP.banc.z + 1.6, MESTRE_N, parlaMestre, { s: 1, a: PI / 2, nh: 2.2, mk: 2.5 });
  QT.ready.then(() => { vesteix(n.I, MESTRE_LOOK, MESTRE_LOOK.c); n.I.act = 'bracos'; });
});
hook('reset', () => { const n = npc('mestre'); if (n) n.I.act = 'bracos'; });
