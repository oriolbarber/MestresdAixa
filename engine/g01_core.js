/* ==========================================================================
   g01 · NUCLI DEL MOTOR: utilitats, opcions, textos d'interfície, rareses i botí
   El joc dona les seves dades abans d'aquest fitxer (games/<joc>/data/): objectes IT, classes CL, enemics EN,
   BOSS_LOOT i les claus de desat i d'opcions (OPT_KEY, OPT_OLD, SAVE_KEY, SAVE_OLD, EXPORT_FILE).
   Els textos propis del joc s'afegeixen a S just després (games/<joc>/data/textos.js).
   ========================================================================== */
const THREE = window.THREE, {EffectComposer, RenderPass, UnrealBloomPass, OutputPass, ShaderPass, mergeGeometries} = window.TX;
const TEST = /[?&]test/.test(location.search);
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const rr = (a, b) => a + Math.random() * (b - a), ri = n => Math.random() * n | 0, pick = a => a[Math.random() * a.length | 0];
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const angd = (a, b) => { let d = a - b; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; return d; };
const hyp = Math.hypot;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = mulberry(1977);
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* ===== GANXOS: el joc i els mòduls hi registren funcions; el motor les crida sense saber de qui són =====
   hook(k, fn) afegeix; runHook les crida totes; askHook torna la primera resposta no nul·la; mulHook multiplica; txtHook concatena */
const HOOK = {};
const hook = (k, f) => { (HOOK[k] = HOOK[k] || []).push(f); };
const runHook = (k, ...a) => { const l = HOOK[k]; if (l) for (const f of l) f(...a); };
const askHook = (k, ...a) => { const l = HOOK[k]; if (l) for (const f of l) { const r = f(...a); if (r != null && r !== false) return r; } return null; };
const mulHook = (k, ...a) => { let m = 1; const l = HOOK[k]; if (l) for (const f of l) m *= f(...a); return m; };
const txtHook = (k, ...a) => { let t = ''; const l = HOOK[k]; if (l) for (const f of l) t += f(...a) || ''; return t; };
const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };

/* ===== OPCIONS (es guarden) ===== */
const IS_TOUCH = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
const OPT = Object.assign({ shd: 1, dist: 1, bloom: 1, res: 1, weather: 1, mst: 1, hc: 0, noflash: 0, keys: {}, czoom: 8, sens: 1, inv: 0, q: IS_TOUCH ? 0 : 1, fov: 64, vol: .8, mus: .55, dif: 1, bri: 1, guide: 1, dmg: 1, shake: 1, ui: 1, lang: 'ca', cb: 0, fps: 0, autoq: 1, touch: IS_TOUCH ? 1 : 0 }, store.get(OPT_OLD, {}), store.get(OPT_KEY, {}));
const FIRST_RUN = !store.get(OPT_KEY, null) && !store.get(OPT_OLD, null);
const saveOpt = () => store.set(OPT_KEY, OPT);

/* ===== IDIOMES: [català, castellà] ===== */
const tr = o => o == null ? '' : typeof o === 'string' ? o : Array.isArray(o) ? o[OPT.lang === 'es' ? 1 : 0] : (o[OPT.lang] || o.ca);
const S = {
  newGame: ['Començar partida', 'Comenzar partida'], cont: ['Continuar partida', 'Continuar partida'], settings: ['Ajustos', 'Ajustes'], help: ['Com es juga', 'Cómo se juega'],
  loading: ['Forjant el món...', 'Forjando el mundo...'], look: ['Aparença', 'Apariencia'], classLook: ['De la classe', 'De la clase'],
  codex: ['Còdex', 'Códex'], about: ['Informació', 'Información'], select: ['Tria la teva llegenda', 'Elige tu leyenda'], begin: ['Començar l\'aventura', 'Comenzar la aventura'],
  read: ['Llegir', 'Leer'], loreGot: ['NOVA ENTRADA AL CÒDEX', 'NUEVA ENTRADA EN EL CÓDEX'], amulet: ['Amulet', 'Amuleto'], ring: ['Anell', 'Anillo'], mats: ['Materials', 'Materiales'], jewel: ['Joies', 'Joyas'],
  pause: ['Pausa', 'Pausa'], resume: ['Continuar', 'Continuar'], save: ['Desar', 'Guardar'], saved: ['Partida desada', 'Partida guardada'], menu: ['Menú principal', 'Menú principal'],
  inv: ['Inventari', 'Inventario'], map: ['Mapa', 'Mapa'], talents: ['Talents', 'Talentos'], journal: ['Diari', 'Diario'], sound: ['So', 'Sonido'],
  died: ['HAS CAIGUT', 'HAS CAÍDO'], diedS: ['La foguera encara crema per tu.', 'La hoguera aún arde por ti.'], respawn: ['Renéixer a la foguera', 'Renacer en la hoguera'],
  objective: ['OBJECTIU', 'OBJETIVO'], level: ['Nivell', 'Nivel'], lvlUp: ['Nivell', 'Nivel'], gold: ['or', 'oro'],
  talk: ['Parlar', 'Hablar'], open: ['Obrir cofre', 'Abrir cofre'], rest: ['Descansar a la foguera', 'Descansar en la hoguera'], light: ['Encendre la foguera', 'Encender la hoguera'],
  gate: ['Obrir la porta', 'Abrir la puerta'], pick: ['Recollir', 'Recoger'], noFood: ['No tens menjar', 'No tienes comida'], noTorch: ['No tens torxes', 'No tienes antorchas'],
  torchOn: ['Ja portes una torxa encesa', 'Ya llevas una antorcha encendida'], torchOut: ['La teva llum s\'ha apagat...', 'Tu luz se ha apagado...'], lit: ['Encens: ', 'Enciendes: '], eat: ['Menges: ', 'Comes: '],
  equip: ['Equipar', 'Equipar'], equipped: ['Equipat', 'Equipado'], use: ['Menjar', 'Comer'], lightIt: ['Encendre', 'Encender'], sell: ['Vendre', 'Vender'], buy: ['Comprar', 'Comprar'],
  weapons: ['Armes', 'Armas'], armors: ['Armadures', 'Armaduras'], food: ['Menjar', 'Comida'], lights: ['Llum', 'Luz'], all: ['Tot', 'Todo'],
  weapon: ['Arma', 'Arma'], armor: ['Armadura', 'Armadura'], none: ['cap', 'ninguna'], noLight: ['sense llum', 'sin luz'],
  dmg: ['Dany', 'Daño'], spd: ['Velocitat', 'Velocidad'], reach: ['Abast', 'Alcance'], ranged: ['a distància', 'a distancia'], def: ['Defensa', 'Defensa'], move: ['Moviment', 'Movimiento'],
  life: ['vida', 'vida'], mana: ['manà', 'maná'], stam: ['energia', 'energía'], lightR: ['Llum', 'Luz'], dur: ['Durada', 'Duración'], eternal: ['eterna', 'eterna'],
  upgrade: ['Millorar', 'Mejorar'], maxed: ['Al màxim', 'Al máximo'], noGold: ['No tens prou or', 'No tienes suficiente oro'],
  upgDone: ['Arma millorada!', '¡Arma mejorada!'], upgArm: ['Millorar armadura', 'Mejorar armadura'], upgW: ['Millorar arma', 'Mejorar arma'],
  points: ['Punts de talent', 'Puntos de talento'], newTal: ['Nou punt de talent! (Tecla N)', '¡Nuevo punto de talento! (Tecla N)'],
  travel: ['Toca una foguera encesa per viatjar-hi', 'Toca una hoguera encendida para viajar'], travelNo: ['No pots viatjar en combat', 'No puedes viajar en combate'],
  locked: ['Bloquejat', 'Bloqueado'], ultLock: ['S\'aprèn al nivell 5', 'Se aprende al nivel 5'], skillQ: ['Habilitat', 'Habilidad'], ultR: ['Suprema', 'Suprema'],
  delSave: ['Llisca per esborrar la partida', 'Desliza para borrar la partida'], delDone: ['Partida esborrada', 'Partida borrada'],
  overwrite: ['Llisca per començar de zero (s\'esborrarà la partida desada)', 'Desliza para empezar de cero (se borrará la partida guardada)'],
  exportS: ['Exportar partida', 'Exportar partida'], importS: ['Importar partida', 'Importar partida'], importOk: ['Partida importada', 'Partida importada'], importBad: ['Fitxer no vàlid', 'Archivo no válido'],
  back: ['Tornar', 'Volver'], close: ['Tancar', 'Cerrar'], keepExploring: ['Continuar explorant', 'Seguir explorando'],
  stunned: ['ATORDIT!', '¡ATURDIDO!'], parry: ['PARADA!', '¡PARADA!'], crit: ['CRÍTIC', 'CRÍTICO'],
  rooted: ['ARRELAT', 'ENRAIZADO'], immune: ['IMMUNE', 'INMUNE'], chestOpen: ['Cofre obert', 'Cofre abierto'], restMsg: ['Descanses. Vida i manà restaurats. Partida desada.', 'Descansas. Vida y maná restaurados. Partida guardada.'],
  bonfireLit: ['FOGUERA ENCESA', 'HOGUERA ENCENDIDA'], bonfireS: ['Ja pots viatjar-hi des del mapa', 'Ya puedes viajar a ella desde el mapa'],
  dist: ['m', 'm'], explored: ['Explorat', 'Explorado'], legend: ['Llegenda', 'Leyenda'], you: ['Tu', 'Tú'],
  hintKeys: ['WASD moure · Ratolí càmera · Clic atacar · Clic dret/K fort · Shift bloquejar · Espai esquivar · Q/R habilitats · Tab fixar · E interactuar · I inventari · M mapa · N talents · Esc pausa',
    'WASD mover · Ratón cámara · Clic atacar · Clic derecho/K fuerte · Shift bloquear · Espacio esquivar · Q/R habilidades · Tab fijar · E interactuar · I inventario · M mapa · N talentos · Esc pausa'],
  questDone: ['MISSIÓ COMPLETADA', 'MISIÓN COMPLETADA'], questNew: ['NOVA MISSIÓ', 'NUEVA MISIÓN'], side: ['Secundària', 'Secundaria'],
  fps: ['Mostrar FPS', 'Mostrar FPS'], full: ['Pantalla completa', 'Pantalla completa'], noFull: ['Aquest navegador no permet pantalla completa aquí', 'Este navegador no permite pantalla completa aquí'],
  expOk: ['Partida exportada', 'Partida exportada'],
  copied: ['Partida copiada al porta-retalls i descarregada si el navegador ho permet', 'Partida copiada al portapapeles y descargada si el navegador lo permite'],
};
const _ = k => tr(S[k]) || k;

/* ===== RARESES ===== */
const RAR = [[['Comú', 'Común'], '#b3b3b3', 1], [['Poc comú', 'Poco común'], '#62d36a', 2], [['Rar', 'Raro'], '#4fa7ff', 3], [['Èpic', 'Épico'], '#c06bff', 4], [['Llegendari', 'Legendario'], '#ffa733', 5]];
const RAR_CB = ['#c8c8c8', '#4cc3ff', '#ffe14d', '#ff6bd5', '#ff7a1a']; // paleta per a daltonisme
const rcol = q => OPT.cb ? RAR_CB[q] : RAR[q][1];
const stars = q => '★'.repeat(q + 1);

/* ===== OBJECTES (IT i BOSS_LOOT els dona el joc): valor, reserva de botí per raresa i icones ===== */
for (const k in IT) { const i = IT[k]; i.id = k; i.v = [12, 35, 90, 240, 600][i.q] * (i.t === 'f' ? .5 : i.t === 'l' ? .7 : 1) | 0; }
const POOL = [[], [], [], [], []]; for (const k in IT) if (!BOSS_LOOT.includes(k)) POOL[IT[k].q].push(k);
function roll(boost = 0, types) { const r = Math.random() * 100 - boost; let q = r < .4 && POOL[5] && POOL[5].length ? 5 : r < 2 ? 4 : r < 8 ? 3 : r < 22 ? 2 : r < 50 ? 1 : 0; for (; q >= 0; q--) { const p = POOL[q].filter(k => !types || types.includes(IT[k].t)); if (p.length) return pick(p); } return 'pan'; }
const ICON = { sword: '⚔', great: '⚔', dagger: '†', axe: '⚒', spear: '↟', mace: '✪', bow: '➶', staff: '⚚', claw: '⋔', hammer: '⚒', a: '⛨', f: '❦', l: '✹' };
const icon = i => i.t === 'w' ? ICON[i.k] : ICON[i.t];


