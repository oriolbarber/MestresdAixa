/* ==========================================================================
   g08 · GRYMBEL: menjar, torxa, «Com es juga», selecció de classe i aparences
   ========================================================================== */
function eat() { const miss = mx('hp') - P.hp, f = Object.keys(P.inv).filter(k => IT[k] && IT[k].t === 'f' && IT[k].h && P.inv[k] > 0).sort((a, b) => IT[a].h - IT[b].h); if (!f.length) return say(_('noFood'), 1.5); use(f.find(k => IT[k].h >= miss) || f[f.length - 1]); }
function torch() { if (P.eq.t) return say(_('torchOn'), 1.5); const l = Object.keys(P.inv).filter(k => IT[k] && IT[k].t === 'l' && P.inv[k] > 0).sort((a, b) => IT[a].L - IT[b].L); if (!l.length) return say(_('noTorch'), 1.5); use(l[l.length - 1]); }
function helpHTML() {
  const es = OPT.lang === 'es', k = s => `<kbd>${s}</kbd>`;
  return `<div class="help"><b>${es ? 'Tu misión' : 'La teva missió'}</b><br>${es ? 'La princesa Elyra está prisionera en el castillo de Vhal-Morn. Reúne los tres Fragmentos de Luna, abre la puerta del castillo y derrota al Rey de Ceniza.' : 'La princesa Elyra és presonera al castell de Vhal-Morn. Reuneix els tres Fragments de Lluna, obre la porta del castell i derrota el Rei de Cendra.'}<br><br>
  <b>${es ? 'Controles' : 'Controls'}</b><br>${k('W A S D')} ${es ? 'mover' : 'moure'} · ${k(es ? 'Ratón' : 'Ratolí')} ${es ? 'cámara (clic para capturarlo)' : 'càmera (clic per capturar-lo)'} · ${k(es ? 'Rueda' : 'Roda')} zoom<br>
  ${k('Clic')} / ${k('J')} ${es ? 'atacar (3 golpes seguidos = combo)' : 'atacar (3 cops seguits = combo)'} · ${k(es ? 'Clic derecho' : 'Clic dret')} / ${k('K')} ${es ? 'golpe fuerte (mantén para cargarlo; rompe guardias)' : 'cop fort (mantén per carregar-lo; trenca guàrdies)'}<br>
  ${k('Shift')} ${es ? 'bloquear (justo antes del golpe = parada)' : 'bloquejar (just abans del cop = parada)'} · ${k(es ? 'Espacio' : 'Espai')} ${es ? 'esquivar' : 'esquivar'} · ${k('Tab')} ${es ? 'fijar enemigo' : 'fixar enemic'}<br>
  ${k('Q')} ${es ? 'habilidad' : 'habilitat'} · ${k('R')} ${es ? 'suprema (nivel 5)' : 'suprema (nivell 5)'} · ${k('1')} ${es ? 'comer' : 'menjar'} · ${k('T')} ${es ? 'antorcha' : 'torxa'} · ${k('E')} ${es ? 'interactuar' : 'interactuar'}<br>
  ${k('I')} ${es ? 'inventario' : 'inventari'} · ${k('M')} ${es ? 'mapa' : 'mapa'} · ${k('N')} ${es ? 'talentos' : 'talents'} · ${k('J')}+${k('Shift')} ${es ? 'diario' : 'diari'} · ${k('C')} ${es ? 'códex' : 'còdex'} · ${k('H')} ${es ? 'ayuda' : 'ajuda'} · ${k('Esc')} ${es ? 'pausa' : 'pausa'}<br><br>
  <b>${es ? 'Consejos' : 'Consells'}</b><br>• ${es ? 'Sigue la flecha dorada y el haz de luz: siempre te llevan al objetivo.' : 'Segueix la fletxa daurada i el feix de llum: sempre et porten a l\'objectiu.'}<br>• ${es ? 'Los enemigos marcan sus ataques fuertes con círculos rojos en el suelo: ¡apártate!' : 'Els enemics marquen els atacs forts amb cercles vermells a terra: aparta\'t!'}<br>
  • ${es ? 'Enciende hogueras (E): descansas, guardas y puedes viajar a ellas desde el mapa.' : 'Encén fogueres (E): descanses, deses i hi pots viatjar des del mapa.'}<br>• ${es ? 'La antorcha ilumina, pero los enemigos te ven desde más lejos.' : 'La torxa il·lumina, però els enemics et veuen de més lluny.'}<br>
  • ${es ? 'Mejora el arma en la fragua de Bruno y compra pociones a Lía (aldea de Brumaval).' : 'Millora l\'arma a la farga del Bruno i compra pocions a la Lia (aldea de Bromavall).'}<br><br>
  <b>${es ? 'Rarezas' : 'Rareses'}</b><br>${RAR.map((r, i) => `<span style="color:${rcol(i)}">${stars(i)} ${tr(r[0])}</span>`).join(' · ')}</div>`;
}

/* ===== Selecció de classe i aparences ===== */
const SEL = { cls: 'arcont', skin: 'clase' };
const SKINS = [['clase', S.classLook], ['caballero_ardiente', ['Cavaller ardent', 'Caballero ardiente']], ['bruja', ['Bruixa', 'Bruja']], ['duende', ['Follet', 'Duende']], ['troll', ['Trol violeta', 'Troll violeta']]];
