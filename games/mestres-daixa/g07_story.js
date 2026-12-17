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
  // I.lent: arrossega un tronc (no corre) · I.cop: torna a començar l'acció (un altre cop de destral)
  // I.esprint: corre amb Maj (g10_main.js); arrossegant, només camina més de pressa
  const mv = s.mv || 0, want = mv > .55 && !I.lent ? (I.esprint ? 'esprint' : 'corre') : mv > .05 ? 'caminar' : (I.act || 'quiet'), a = Q.acc[want];
  if (Q.cur !== a) { a.reset().play(); if (Q.cur) Q.cur.crossFadeTo(a, .2, false); Q.cur = a; } else if (I.cop) a.reset().play();
  I.cop = 0;
  if (want === 'corre') a.timeScale = clamp(mv * 1.15, .8, 1.3); else if (want === 'caminar') a.timeScale = clamp(mv * 2.2, .6, 1.2) * (I.esprint ? 1.3 : 1); else a.timeScale = 1;
  Q.mixer.update(dt);
  if (I.ik) I.ik(I); // postures fetes amb codi sobre el clip (serrar, aixa: g08_serrar.js)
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
    [['L\'aixa sempre a favor de veta. Si vas a contraveta, la fusta s\'esberla i la peça queda plena d\'estelles.', 'La azuela siempre a favor de veta. Si vas a contraveta, la madera se astilla y la pieza queda llena de astillas.']],
    [['Una junta mal calafatada és aigua dins la barca. Calafatar és feina de paciència: cop a cop.', 'Una junta mal calafateada es agua dentro de la barca. Calafatear es trabajo de paciencia: golpe a golpe.']],
    [['Mesura dues vegades i talla una. Una post curta ja no s\'allarga.', 'Mide dos veces y corta una. Una tabla corta ya no se alarga.']],
  ],
  // T7: l'encàrrec de la fusta del rai (quan ja distingeixes els arbres) i quan la fusta ja és a la pila
  encarrec: [
    ['Ja saps distingir el pi del roure, {nom}. Ara toca fer fusta per al rai.', 'Ya sabes distinguir el pino del roble, {nom}. Ahora toca hacer madera para la balsa.'],
    ['Té, la destral. He marcat amb una anella blanca els arbres prou grans per talar. Els altres, deixa\'ls créixer.', 'Toma, el hacha. He marcado con un anillo blanco los árboles bastante grandes para talar. Los otros, déjalos crecer.'],
    ['Per al rai ens calen sis troncs de pi, que suren bé, i dos de roure per als travessers.', 'Para la balsa nos hacen falta seis troncos de pino, que flotan bien, y dos de roble para los travesaños.'],
    ['Pica sempre al lloc bo: un cop net val més que deu de mal donats. Si piques bé, l\'arbre cau lluny de tu i el tronc surt sencer.', 'Golpea siempre en el sitio bueno: un golpe limpio vale más que diez mal dados. Si golpeas bien, el árbol cae lejos de ti y el tronco sale entero.'],
    ['Després lliga\'l amb la corda i arrossega\'l fins a la pila, aquí al costat del cobert. I a cada soca, planta-hi un plançó.', 'Después átalo con la cuerda y arrástralo hasta la pila, aquí al lado del cobertizo. Y en cada tocón, planta un plantón.'],
  ],
  prou: [
    ['Mira quina pila! Sis de pi i dos de roure: ja tenim la fusta del rai.', '¡Mira qué pila! Seis de pino y dos de roble: ya tenemos la madera de la balsa.'],
    ['Ara és verda. La deixarem assecar mentre fem altres feines, i després la serrarem amb la serra de dos.', 'Ahora está verde. La dejaremos secar mientras hacemos otros trabajos, y después la serraremos con la sierra de dos.'],
  ],
  // T8: serrar les peces del rai als cavallets i, quan són fetes, el mestre les dona per bones
  serrar: [
    ['Mira la pila, {nom}: els troncs que van arribar primer ja són secs. Els últims encara són verds.', 'Mira la pila, {nom}: los troncos que llegaron primero ya están secos. Los últimos todavía están verdes.'],
    ['Ara toca serrar. Posarem cada tronc als cavallets, aquí davant, i l\'escapçarem amb la serra de dos. Jo agafaré l\'altra punta.', 'Ahora toca serrar. Pondremos cada tronco en los caballetes, aquí delante, y lo despuntaremos con la sierra de dos. Yo cogeré la otra punta.'],
    ['Amb la serra de dos, cadascú només estira: quan la serra arriba a la meva punta, estires tu; quan arriba a la teva, la deixes anar i estiro jo. Si portem el ritme, el tall surt recte.', 'Con la sierra de dos, cada uno solo tira: cuando la sierra llega a mi punta, tiras tú; cuando llega a la tuya, la sueltas y tiro yo. Si llevamos el ritmo, el corte sale recto.'],
    ['Del pi en farem sis troncs de quatre metres, escapçats pels dos caps. Del roure, dos travessers de tres metres; la cara que toca els troncs, l\'escairaràs amb l\'aixa.', 'Del pino haremos seis troncos de cuatro metros, despuntados por los dos extremos. Del roble, dos travesaños de tres metros; la cara que toca los troncos la escuadrarás con la azuela.'],
    ['Serra primer els secs. Si treballes fusta verda, la peça es torçarà. I mira el Còdex (C): t\'hi he apuntat les eines de la paret i els mots de l\'ofici.', 'Sierra primero los secos. Si trabajas madera verde, la pieza se torcerá. Y mira el Códex (C): te he apuntado las herramientas de la pared y las palabras del oficio.'],
  ],
  peces: [
    ['A veure aquestes peces... Sis troncs de quatre metres i dos travessers ben escairats. Bona feina, {nom}!', 'A ver estas piezas... Seis troncos de cuatro metros y dos travesaños bien escuadrados. ¡Buen trabajo, {nom}!'],
    ['Les deixarem al costat de la grada. Per lligar-les ens caldrà corda bona.', 'Las dejaremos al lado de la grada. Para atarlas nos hará falta cuerda buena.'],
  ],
  // T9: guanyar diners adobant barques dels pescadors i comprar la corda del rai a la botiga
  diners: [
    ['Per lligar el rai ens cal corda de cànem, {nom}, i la corda no es regala: costa trenta pessetes.', 'Para atar la balsa nos hace falta cuerda de cáñamo, {nom}, y la cuerda no se regala: cuesta treinta pesetas.'],
    ['Al nostre ofici, els diners es guanyen adobant barques. En Pau ha deixat la Marieta, la barca blava de la platja: té el buc ple d\'algues i les juntes li fan aigua.', 'En nuestro oficio, el dinero se gana arreglando barcas. Pau ha dejado la Marieta, la barca azul de la playa: tiene el casco lleno de algas y las juntas le hacen agua.'],
    ['Primer, raspa-li el buc. Sempre de llarg, a favor de veta: si rasques de través, ratlles la fusta.', 'Primero, ráspale el casco. Siempre a lo largo, a favor de veta: si rascas de través, rayas la madera.'],
    ['Després, calafata les juntes: estopa dins la junta a cops de maceta i quitrà al damunt. L\'estopa i el quitrà d\'aquesta vegada els poso jo.', 'Después, calafatea las juntas: estopa dentro de la junta a golpes de maceta y alquitrán encima. La estopa y el alquitrán de esta vez los pongo yo.'],
    ['Quan acabis, vine i ho miraré. Si està ben fet, et donaré el que ha deixat en Pau. Però la barca és seva: un cop adobada, se l\'emporta a pescar.', 'Cuando acabes, ven y lo miraré. Si está bien hecho, te daré lo que ha dejado Pau. Pero la barca es suya: una vez arreglada, se la lleva a pescar.'],
    ['Amb el que guanyis, a l\'armari del cobert hi tinc la botiga: corda, claus, estopa i alguna eina bona.', 'Con lo que ganes, en el armario del cobertizo tengo la tienda: cuerda, clavos, estopa y alguna herramienta buena.'],
  ],
  estrella: [
    ['Ah, i la Tona té l\'Estrella, la barca blanca, amb una post del folre podrida. Caldrà canviar-la.', 'Ah, y Tona tiene la Estrella, la barca blanca, con una tabla del forro podrida. Habrá que cambiarla.'],
    ['El tauló te\'l dono jo, de la pila. Però els claus els hauràs de comprar, i estopa per calafatar les juntes de la post nova.', 'El tablón te lo doy yo, de la pila. Pero los clavos los tendrás que comprar, y estopa para calafatear las juntas de la tabla nueva.'],
  ],
  llest: [
    ['Corda de cànem i dues barques ben adobades. Ja et guanyes les garrofes amb l\'ofici, {nom}!', 'Cuerda de cáñamo y dos barcas bien arregladas. ¡Ya te ganas el pan con el oficio, {nom}!'],
    ['Ara sí: tenim les peces i la corda. Aviat muntarem el rai a la grada. Mentrestant, si hi ha barques per adobar, endavant.', 'Ahora sí: tenemos las piezas y la cuerda. Pronto montaremos la balsa en la grada. Mientras, si hay barcas para arreglar, adelante.'],
  ],
};
// T9: el mestre posa l'estopa i el quitrà de la primera feina; s'obren les barques i la botiga
function comencaDiners() { P.encarrec = 5; P.mat.estopa = (P.mat.estopa || 0) + 1; autosave(); questBanner(); setTimeout(() => say(tr(['Còdex: entrades noves d\'eines i mots per adobar barques (C)', 'Códex: entradas nuevas de herramientas y palabras para arreglar barcas (C)']), 5), 3600); }
const ambNom = L => L.map(l => [l[0].replace('{nom}', P.nom || 'aprenent'), l[1].replace('{nom}', P.nom || 'aprendiz')]);
function parlaMestre() {
  const n = npc('mestre'); n.I.act = 'parla';
  const fi = () => { n.I.act = 'bracos'; };
  if (!P.parlat) startDlg(ambNom(DIALEG_MESTRE.primer), MESTRE_N, () => { fi(); P.parlat = 1; autosave(); questBanner(); });
  else if (!P.encarrec && P.vistos.length >= 2) startDlg(ambNom(DIALEG_MESTRE.encarrec), MESTRE_N, () => { fi(); P.encarrec = 1; autosave(); questBanner(); });
  else if (P.encarrec === 1 && raiFet()) startDlg(ambNom(DIALEG_MESTRE.prou), MESTRE_N, () => { fi(); P.encarrec = 2; autosave(); questBanner(); });
  else if (P.encarrec === 2 && algunSec()) startDlg(ambNom(DIALEG_MESTRE.serrar), MESTRE_N, () => { fi(); P.encarrec = 3; autosave(); questBanner(); setTimeout(() => say(tr(['Còdex: entrades noves de fustes, eines i mots (C)', 'Códex: entradas nuevas de maderas, herramientas y palabras (C)']), 5), 3600); });
  else if (P.encarrec === 3 && pecesFetes()) startDlg(ambNom([...DIALEG_MESTRE.peces, ...DIALEG_MESTRE.diners]), MESTRE_N, () => { fi(); comencaDiners(); });
  // T9: les partides que es van desar amb l'encàrrec 4 (peces fetes) passen directament a la feina de les barques
  else if (P.encarrec === 4) startDlg(ambNom(DIALEG_MESTRE.diners), MESTRE_N, () => { fi(); comencaDiners(); });
  else if (barcaPerCobrar()) revisaRep(barcaPerCobrar(), fi);
  else if (P.encarrec === 5 && llestT9()) startDlg(ambNom(DIALEG_MESTRE.llest), MESTRE_N, () => { fi(); P.encarrec = 6; autosave(); questBanner(); });
  else { n.k = ((n.k || 0) + 1) % DIALEG_MESTRE.despres.length; startDlg(DIALEG_MESTRE.despres[n.k], MESTRE_N, fi); }
}
hook('build', () => {
  const n = mkNPC('mestre', 'mestre', DRP.banc.x + .2, DRP.banc.z + 1.6, MESTRE_N, parlaMestre, { s: 1, a: PI / 2, nh: 2.2, mk: 2.5 });
  QT.ready.then(() => { vesteix(n.I, MESTRE_LOOK, MESTRE_LOOK.c); n.I.act = 'bracos'; });
});
hook('reset', () => { const n = npc('mestre'); if (n) n.I.act = 'bracos'; });
