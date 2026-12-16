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

/* ===== Ganxos de la interfície del motor (engine/g08_ui.js): fragments, mapa, fogueres, diari, menú i panells propis ===== */
hook('hud', () => { const fr = P.frag.map(f => f ? '☾' : '·').join(''); setTxt('hFrag', P.frag.some(Boolean) ? fr : ''); });
hook('mapImage', g => {
  g.fillStyle = '#3a3942'; g.fillRect((-30 + W) * MAP_S, (LOC.castle.z - 30 + W) * MAP_S, 60 * MAP_S, 60 * MAP_S); g.fillStyle = '#56555f'; g.fillRect((-10 + W) * MAP_S, (LOC.castle.z - 23 + W) * MAP_S, 20 * MAP_S, 14 * MAP_S);
  g.fillStyle = '#8a6a4a'; for (const o of OBS_ALL) if (!o[4] && hyp(o[0] - LOC.village.x, o[1] - LOC.village.z) < 34) g.fillRect((o[0] + W) * MAP_S - 1, (o[1] + W) * MAP_S - 1, 2.4, 2.4);
});
hook('mapIcons', (g, s, full, ex, dot) => {
  for (const b of BONF) { if ((!full && hyp(b.x - P.x, b.z - P.z) > 110) || (!b.lit && !ex(b.x, b.z))) continue; const [px, py] = wm(b.x, b.z); g.font = `${(full ? 18 : 13) / s}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = b.lit ? '#ffa040' : '#777'; g.fillText('▲', px, py); }
  if (Q.m === 4) FRAG_AT.forEach((f, i) => { if (P.frag[i]) return; const [px, py] = wm(f.x, f.z); g.font = `${(full ? 22 : 15) / s}px serif`; g.fillStyle = '#9fd0ff'; g.fillText('☾', px, py); });
});
hook('mapClick', (wx, wz) => { const b = BONF.find(b => b.lit && hyp(b.x - wx, b.z - wz) < 14); if (!b) return; if (combatT > 0 || BOSS.e) { say(_('travelNo'), 2); return; } closePanel(); travel(b); });
function travel(b) { flashScreen(1); P.x = b.x + 2.2; P.z = b.z + 2.2; P.last = b.id; camSnap = 1; GRASS.keys.fill(null); AU.p('travel'); say(tr(b.n), 2); for (const e of E) e.aggro = 0; }
hook('journal', () => `<b>${_('frag')}</b>: ${P.frag.map((f, i) => (f ? '☾ ' : '· ') + tr(FRAG_AT[i].n)).join(' &nbsp; ')}<br><br>
  `);
hook('journalStats', st => { const es = OPT.lang === 'es'; st.splice(1, 0, P.kills + ' ' + (es ? 'enemigos derrotados' : 'enemics derrotats')); st.splice(3, 0, P.bonf.length + '/' + BONF.length + ' ' + (es ? 'hogueras' : 'fogueres')); });
hook('pauseStats', st => st.splice(1, 0, P.kills + ' ' + (OPT.lang === 'es' ? 'enemigos' : 'enemics')));
hook('menu', es => [['mCodex', _('codex'), es ? 'Bestiario, héroes y leyendas' : 'Bestiari, herois i llegendes', () => openPanel('codex')]]);
PANELS.codex = { t: 'codex', r: B => renderCodex(B), key: 'KeyC', o: 5, id: 'pcx', sub: () => 'C' };
setOpt('gfx', ['weather', ['Clima dinàmic (pluja i tempestes)', 'Clima dinámico (lluvia y tormentas)'], 'b'], 'bloom');
KEYACT.push(['Digit1', ['Menjar', 'Comer'], 13], ['KeyT', ['Torxa', 'Antorcha'], 14], ['KeyC', ['Còdex', 'Códex'], 19]);
hook('texts', () => { if ($('sel') && !$('sel').hidden) renderSelect(); });
hook('title', () => { clearAllies(); applyDawn(0); skyU.uCurse.value = 1; CASTLE.orb.visible = CASTLE.orbH.visible = true; });
hook('opt', () => { if (P && DAWN.v) applyDawn(DAWN.v); });
