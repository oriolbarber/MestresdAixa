/* ==========================================================================
   g10 · MESTRES D'AIXA: interfície sense combat, càmera del títol, començar partida i «Com es juga»
   ========================================================================== */
// sense combat: fora la guia del motor no, però sí els botons tàctils i les barres que no fan res
for (const b of document.querySelectorAll('#tbtns [data-t], #ttop [data-t]')) if (!['use', 'inv', 'map', 'pause'].includes(b.dataset.t)) b.style.display = 'none';
for (const e of document.querySelectorAll('#hud .bar.hp, #hud .bar.mp, #hLvl, #hGold')) e.style.display = 'none';
// la barra d'energia (sp) sí que es veu: es gasta corrent (Maj) i es recupera caminant o quiet
const barraSp = document.querySelector('#hud .bar.sp');
const CORRENT = { on: 0, cansat: 0, t: 0 };
hook('speed', () => CORRENT.on ? (P.arr ? CORRE.arr : CORRE.v) : 1);
hook('playLate', dt => {
  const vol = (K.ShiftLeft || K.ShiftRight) && P.mv > .5 && !DLG.on, max = mx('sp');
  if (P.sp <= 0 && !CORRENT.cansat) { CORRENT.cansat = 1; say(tr(['Estàs cansat: camina una estona per recuperar l\'alè', 'Estás cansado: camina un rato para recuperar el aliento']), 3); }
  if (CORRENT.cansat && P.sp >= CORRE.minim) CORRENT.cansat = 0;
  CORRENT.on = vol && !CORRENT.cansat ? 1 : 0;
  if (CORRENT.on) { P.sp = Math.max(0, P.sp - (P.arr ? CORRE.gastaArr : CORRE.gasta) * dt); CORRENT.t = 0; }
  else if ((CORRENT.t += dt) > CORRE.espera) P.sp = Math.min(max, P.sp + CORRE.recupera * dt);
  if (PM) PM.esprint = CORRENT.on;
  barraSp.style.opacity = P.sp >= max ? .35 : 1; barraSp.style.filter = CORRENT.cansat ? 'hue-rotate(-60deg) saturate(1.6)' : '';
});
hook('hud', () => setTxt('hName', P.nom ? P.nom + ' · ' + tr(['aprenent', 'aprendiz']) : tr(CLS().n)));

// càmera del menú principal: una volta lenta per davant de la drassana, mirant cap a terra
function titleCam() { const a = PI / 2 + Math.sin(time * .05) * .7, r = 34, x = DR.x + Math.cos(a) * r, z = DR.z - 4 + Math.sin(a) * r; cam.position.set(x, GY(x, z) + 9, z); cam.lookAt(DR.x - 2, H(DR.x, DR.z) + 2, DR.z - 6); }
function startGame(sv, tria) {
  setView(sc, cam); $('sel').hidden = true; resetWorld();
  P = rt(newPlayer('aprenent')); if (sv) Object.assign(P, JSON.parse(JSON.stringify(sv))); else if (tria) Object.assign(P, tria);
  delete P.Q; delete P.exp; P.a = -PI / 2;
  Q = sv && sv.Q ? JSON.parse(JSON.stringify(sv.Q)) : {};
  EXP.fill(0); if (sv && sv.exp) for (let i = 0; i < EXP.length; i++) EXP[i] = sv.exp.charCodeAt(i) === 49 ? 1 : 0;
  P.hp = mx('hp'); P.mp = mx('mp'); P.sp = mx('sp');
  if (!sv) { P.x = DR.x + 2; P.z = DR.z + 4; P.a = -PI / 2; } // arriba a la platja de la drassana, mirant cap al cobert
  buildPlayerModel(); aplicaBosc(); // arbres talats, troncs, plançons i la pila de la partida
  mode = 'play'; $('title').hidden = true; ['hud', 'mmw'].forEach(i => $(i).hidden = false); $('obj').hidden = false; $('hint').hidden = !!OPT.touch; hint = 25; $('touch').hidden = !OPT.touch;
  cyaw = P.a; cpitch = .3; camSnap = 1; zoneCur = zoneAt(P.x, P.z); saveT = 25; GRASS.keys.fill(null);
  AU.music('calm'); lockMouse(); applyOpt(); refreshTexts();
  banner(tr(ZONE_FOREST.n).toUpperCase(), tr(zoneCur.n), 3);
  if (!sv) autosave();
}
function helpHTML() {
  const es = OPT.lang === 'es', k = s => `<kbd>${s}</kbd>`;
  return `<div class="help"><b>${es ? 'Qué es' : 'Què és'}</b><br>${es ? 'Eres aprendiz en el astillero de Sant Biel, la primera isla. Habla con el carpintero de ribera, explora la isla (playa, pinar y robledal) y haz madera para la balsa. Sin combate y sin reloj.' : 'Ets aprenent a la drassana de Sant Biel, la primera illa. Parla amb el mestre d\'aixa, explora l\'illa (platja, pineda i roureda) i fes fusta per al rai. Sense combat i sense rellotge.'}<br><br>
  <b>${es ? 'Controles' : 'Controls'}</b><br>${k('W A S D')} ${es ? 'mover' : 'moure\'s'} · ${k(es ? 'Mayús' : 'Maj')} ${es ? 'correr (gasta energía; arrastrando un tronco, solo un poco más rápido)' : 'córrer (gasta energia; arrossegant un tronc, només una mica més ràpid)'} · ${k(es ? 'Ratón' : 'Ratolí')} ${es ? 'cámara (clic para capturarlo)' : 'càmera (clic per capturar-lo)'} · ${k(es ? 'Rueda' : 'Roda')} zoom<br>
  ${k('E')} ${es ? 'hablar y mirar de cerca (árboles, herramientas, grada)' : 'parlar i mirar de prop (arbres, eines, grada)'}<br>
  <br><b>${es ? 'Talar y replantar' : 'Talar i replantar'}</b><br>${es ? 'Cuando el maestro te dé el hacha, ponte delante de un árbol con un anillo blanco y pulsa' : 'Quan el mestre et doni la destral, posa\'t davant d\'un arbre amb una anella blanca i prem'} ${k('E')}.
  ${es ? 'Golpea con' : 'Pica amb'} ${k('E')}, ${k(es ? 'Espacio' : 'Espai')} ${es ? 'o' : 'o'} ${k('Clic')} ${es ? 'cuando la aguja esté en la zona verde: los golpes limpios hacen caer el árbol lejos de ti y dan un tronco mejor.' : 'quan l\'agulla sigui a la zona verda: els cops nets fan caure l\'arbre lluny de tu i donen un tronc millor.'}
  ${es ? 'Arrastra el tronco hasta la pila del astillero y planta un plantón en cada tocón: crece mientras trabajas.' : 'Arrossega el tronc fins a la pila de la drassana i planta un plançó a cada soca: creix mentre treballes.'}
  ${es ? 'En Ajustes › Juego puedes hacer los minijuegos más fáciles o más exigentes.' : 'A Ajustos › Joc pots fer els minijocs més fàcils o més exigents.'}<br><br>
  <b>${es ? 'Secar y serrar' : 'Assecar i serrar'}</b><br>${es ? 'La madera de la pila se seca mientras trabajas. En los caballetes (E) eliges qué pieza haces; el maestro coge la otra punta de la sierra de dos.' : 'La fusta de la pila s\'asseca mentre treballes. Als cavallets (E) tries quina peça fas; el mestre agafa l\'altra punta de la serra de dos.'}
  ${es ? 'Cuando la sierra llega a su punta, tira tú' : 'Quan la serra arriba a la seva punta, estira tu'} (${k('←')} ${es ? 'o' : 'o'} ${k('A')}); ${es ? 'cuando llega a la tuya, suéltala' : 'quan arriba a la teva, deixa-la anar'} (${k('→')} ${es ? 'o' : 'o'} ${k('D')}). ${k('E')}, ${k(es ? 'Espacio' : 'Espai')} ${es ? 'o' : 'o'} ${k('Clic')} ${es ? 'hacen lo que toca.' : 'fan el que toca.'}
  ${es ? 'Con la azuela, sigue la línea con' : 'Amb l\'aixa, segueix la línia amb'} ${k('← →')}: ${es ? 'a la derecha está la contraveta y la madera se astilla.' : 'a la dreta hi ha la contraveta i la fusta s\'esberla.'} ${k('W')} / ${k('S')} ${es ? 'dejan el trabajo a medias.' : 'deixen la feina a mitges.'}<br><br>
  <b>${es ? 'Arreglar barcas, dinero y tienda' : 'Adobar barques, diners i botiga'}</b><br>${es ? 'Las barcas de los pescadores se reparan delante de ellas' : 'Les barques dels pescadors es reparen davant seu'} (${k('E')}).
  ${es ? 'Raspar: arrastra el rascador (ratón, dedo o flechas) a lo largo, a favor de veta; de través, rayas la madera. Calafatear y clavar: golpea' : 'Raspar: arrossega el rascador (ratolí, dit o fletxes) de llarg, a favor de veta; de través, ratlles la fusta. Calafatar i clavar: pica'} (${k(es ? 'Espacio' : 'Espai')}, ${k('E')} ${es ? 'o' : 'o'} ${k('Clic')}) ${es ? 'cuando la aguja está en la zona verde.' : 'quan l\'agulla és a la zona verda.'}
  ${es ? 'El maestro revisa cada trabajo y cada pieza (✔ buena · ~ aceptable · ✘ hay que rehacerla) y paga lo que han dejado los pescadores. En el armario del cobertizo está su tienda: cuerda, clavos, estopa y herramientas que hacen los trabajos más fáciles.' : 'El mestre revisa cada feina i cada peça (✔ bona · ~ acceptable · ✘ s\'ha de refer) i paga el que han deixat els pescadors. A l\'armari del cobert hi ha la seva botiga: corda, claus, estopa i eines que fan les feines més fàcils.'}<br><br>
  ${k('I')} ${es ? 'inventario' : 'inventari'} · ${k('C')} ${es ? 'Códex (maderas, herramientas y palabras del oficio)' : 'Còdex (fustes, eines i mots de l\'ofici)'} · ${k('M')} ${es ? 'mapa' : 'mapa'} · ${k('L')} ${es ? 'diario' : 'diari'} · ${k('H')} ${es ? 'ayuda' : 'ajuda'} · ${k('Esc')} ${es ? 'pausa (guardar, ajustes, menú)' : 'pausa (desar, ajustos, menú)'}</div>`;
}
