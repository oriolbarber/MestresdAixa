/* ==========================================================================
   GRYMBEL · RPG d'acció de fantasia fosca
   Evolució del joc Vhal-Morn 3D, que va començar com a projecte d'un alumne. Tot en un sol fitxer i sense connexió.
   Seccions: g01 nucli i dades · g02 motor · g03 món · g04 models · g05 joc · g06 interfície · g07 so · g08 bucle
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
const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };

/* ===== OPCIONS (es guarden) ===== */
const IS_TOUCH = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
const OPT = Object.assign({ shd: 1, dist: 1, bloom: 1, res: 1, weather: 1, mst: 1, hc: 0, noflash: 0, keys: {}, czoom: 8, sens: 1, inv: 0, q: IS_TOUCH ? 0 : 1, fov: 64, vol: .8, mus: .55, dif: 1, bri: 1, guide: 1, dmg: 1, shake: 1, ui: 1, lang: 'ca', cb: 0, fps: 0, autoq: 1, touch: IS_TOUCH ? 1 : 0 }, store.get('vm3d_opt', {}), store.get('grym_opt', {}));
const FIRST_RUN = !store.get('grym_opt', null) && !store.get('vm3d_opt', null);
const saveOpt = () => store.set('grym_opt', OPT);

/* ===== IDIOMES: [català, castellà] ===== */
const tr = o => o == null ? '' : typeof o === 'string' ? o : Array.isArray(o) ? o[OPT.lang === 'es' ? 1 : 0] : (o[OPT.lang] || o.ca);
const S = {
  tag: ['El regne de Grymbel viu sota una nit que no s\'acaba. Algú t\'espera vora l\'última foguera.', 'El reino de Grymbel vive bajo una noche que no termina. Alguien te espera junto a la última hoguera.'],
  newGame: ['Començar partida', 'Comenzar partida'], cont: ['Continuar partida', 'Continuar partida'], settings: ['Ajustos', 'Ajustes'], help: ['Com es juga', 'Cómo se juega'],
  loading: ['Forjant el món...', 'Forjando el mundo...'], look: ['Aparença', 'Apariencia'], classLook: ['De la classe', 'De la clase'],
  credit: ['GRYMBEL · basat en Vhal-Morn, idea original i personatges de qui va crear el joc · Tipografies Cinzel i EB Garamond (OFL)', 'GRYMBEL · basado en Vhal-Morn, idea original y personajes de quien creó el juego · Tipografías Cinzel y EB Garamond (OFL)'],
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
  shop: ['Botiga de la Lia', 'Tienda de Lía'], smith: ['Farga del Bruno', 'Fragua de Bruno'], upgrade: ['Millorar', 'Mejorar'], maxed: ['Al màxim', 'Al máximo'], noGold: ['No tens prou or', 'No tienes suficiente oro'],
  upgDone: ['Arma millorada!', '¡Arma mejorada!'], upgArm: ['Millorar armadura', 'Mejorar armadura'], upgW: ['Millorar arma', 'Mejorar arma'],
  points: ['Punts de talent', 'Puntos de talento'], newTal: ['Nou punt de talent! (Tecla N)', '¡Nuevo punto de talento! (Tecla N)'],
  travel: ['Toca una foguera encesa per viatjar-hi', 'Toca una hoguera encendida para viajar'], travelNo: ['No pots viatjar en combat', 'No puedes viajar en combate'],
  locked: ['Bloquejat', 'Bloqueado'], ultLock: ['S\'aprèn al nivell 5', 'Se aprende al nivel 5'], skillQ: ['Habilitat', 'Habilidad'], ultR: ['Suprema', 'Suprema'],
  delSave: ['Llisca per esborrar la partida', 'Desliza para borrar la partida'], delDone: ['Partida esborrada', 'Partida borrada'],
  overwrite: ['Llisca per començar de zero (s\'esborrarà la partida desada)', 'Desliza para empezar de cero (se borrará la partida guardada)'],
  exportS: ['Exportar partida', 'Exportar partida'], importS: ['Importar partida', 'Importar partida'], importOk: ['Partida importada', 'Partida importada'], importBad: ['Fitxer no vàlid', 'Archivo no válido'],
  back: ['Tornar', 'Volver'], close: ['Tancar', 'Cerrar'], keepExploring: ['Continuar explorant', 'Seguir explorando'],
  fragGot: ['FRAGMENT DE LLUNA', 'FRAGMENTO DE LUNA'], frag: ['Fragments de lluna', 'Fragmentos de luna'], stunned: ['ATORDIT!', '¡ATURDIDO!'], parry: ['PARADA!', '¡PARADA!'], crit: ['CRÍTIC', 'CRÍTICO'],
  rooted: ['ARRELAT', 'ENRAIZADO'], immune: ['IMMUNE', 'INMUNE'], chestOpen: ['Cofre obert', 'Cofre abierto'], restMsg: ['Descanses. Vida i manà restaurats. Partida desada.', 'Descansas. Vida y maná restaurados. Partida guardada.'],
  bonfireLit: ['FOGUERA ENCESA', 'HOGUERA ENCENDIDA'], bonfireS: ['Ja pots viatjar-hi des del mapa', 'Ya puedes viajar a ella desde el mapa'],
  dist: ['m', 'm'], explored: ['Explorat', 'Explorado'], legend: ['Llegenda', 'Leyenda'], you: ['Tu', 'Tú'],
  hintKeys: ['WASD moure · Ratolí càmera · Clic atacar · Clic dret/K fort · Shift bloquejar · Espai esquivar · Q/R habilitats · Tab fixar · E interactuar · I inventari · M mapa · N talents · Esc pausa',
    'WASD mover · Ratón cámara · Clic atacar · Clic derecho/K fuerte · Shift bloquear · Espacio esquivar · Q/R habilidades · Tab fijar · E interactuar · I inventario · M mapa · N talentos · Esc pausa'],
  gateClosed: ['La porta està segellada. Necessites els tres fragments de lluna.', 'La puerta está sellada. Necesitas los tres fragmentos de luna.'],
  gateOpen: ['Els fragments brillen... la porta del castell s\'obre!', 'Los fragmentos brillan... ¡la puerta del castillo se abre!'],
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

/* ===== OBJECTES =====
   t: w arma (d dany, s temps d'atac, r abast, rg distància, k model) · a armadura (df defensa, sp moviment)
      f menjar (h vida, m manà, st energia) · l llum (L metres, f segons) */
const IT = {
  daga: { n: ['Daga rovellada', 'Daga oxidada'], t: 'w', q: 0, d: 5, s: .6, r: 2.4, k: 'dagger', c: 0x9a8f80 },
  espada: { n: ['Espasa de ferro', 'Espada de hierro'], t: 'w', q: 0, d: 9, s: 1, r: 3, k: 'sword', c: 0xbfc8d6 },
  hacha: { n: ['Destral de llenyataire', 'Hacha de leñador'], t: 'w', q: 1, d: 13, s: 1.2, r: 3, k: 'axe', c: 0x9aa3ad },
  lanza: { n: ['Llança de caçador', 'Lanza de cazador'], t: 'w', q: 1, d: 10, s: 1, r: 4.6, k: 'spear', c: 0xb8bec8 },
  maza: { n: ['Maça pesada', 'Maza pesada'], t: 'w', q: 1, d: 16, s: 1.4, r: 3, k: 'mace', c: 0x777788 },
  arco: { n: ['Arc de teix', 'Arco de tejo'], t: 'w', q: 1, d: 8, s: .8, r: 30, rg: 1, k: 'bow', c: 0x8a5a2a },
  baston: { n: ['Bastó arcà', 'Bastón arcano'], t: 'w', q: 2, d: 11, s: .9, r: 30, rg: 1, k: 'staff', c: 0xa77bf0 },
  espada_bosque: { n: ['Espasa del Bosc', 'Espada del Bosque'], t: 'w', q: 2, d: 11, s: .95, r: 3, k: 'sword', c: 0x4fd6a0, x: ['+15% contra llops i follets', '+15% contra lobos y duendes'] },
  garra: { n: ['Urpa de llop', 'Garra de lobo'], t: 'w', q: 2, d: 9, s: .5, r: 2.4, k: 'claw', c: 0xdddddd, x: ['+20% crític', '+20% crítico'] },
  flamigera: { n: ['Espasa flamígera', 'Espada flamígera'], t: 'w', q: 3, d: 18, s: 1, r: 3.2, k: 'sword', c: 0xff6a1a, fire: 1, x: ['Crema els enemics', 'Quema a los enemigos'] },
  martillo: { n: ['Martell de trol', 'Martillo de troll'], t: 'w', q: 3, d: 28, s: 1.9, r: 3.4, k: 'hammer', c: 0x8899aa, x: ['Ona de xoc', 'Onda de choque'] },
  hoja_lunar: { n: ['Fulla lunar', 'Hoja lunar'], t: 'w', q: 4, d: 22, s: .8, r: 3.2, k: 'sword', c: 0x9fc4ff, ls: .08, x: ['Roba un 8% de vida', 'Roba un 8% de vida'] },
  arco_espectral: { n: ['Arc espectral', 'Arco espectral'], t: 'w', q: 4, d: 16, s: .6, r: 36, rg: 1, k: 'bow', c: 0x66ffee, pierce: 1, x: ['Fletxes que travessen', 'Flechas que atraviesan'] },
  colmillo: { n: ['Ullal de l\'Alfa', 'Colmillo del Alfa'], t: 'w', q: 4, d: 17, s: .5, r: 2.6, k: 'dagger', c: 0xe8e8f0, x: ['+25% crític', '+25% crítico'] },
  cetro: { n: ['Ceptre de Morgana', 'Cetro de Morgana'], t: 'w', q: 4, d: 21, s: .85, r: 32, rg: 1, k: 'staff', c: 0x66ff88, x: ['Projectils verinosos', 'Proyectiles venenosos'] },
  mandoble: { n: ['Mandoble de Cendra', 'Mandoble de Ceniza'], t: 'w', q: 4, d: 42, s: 1.6, r: 3.9, k: 'great', c: 0xffa040, fire: 1, x: ['Crema i fa ona de xoc', 'Quema y hace onda de choque'] },
  cuero: { n: ['Armadura de cuir', 'Armadura de cuero'], t: 'a', q: 0, df: 2, sp: 1, c: 0x6a4a2a },
  cota: { n: ['Cota de malles', 'Cota de mallas'], t: 'a', q: 1, df: 5, sp: .97, c: 0x9aa0aa },
  capa_lobo: { n: ['Capa de llop', 'Capa de lobo'], t: 'a', q: 2, df: 4, sp: 1.08, c: 0x6a6e78 },
  placas: { n: ['Armadura de plaques', 'Armadura de placas'], t: 'a', q: 3, df: 9, sp: .92, c: 0xc4ccd8 },
  armadura_ardiente: { n: ['Armadura ardent', 'Armadura ardiente'], t: 'a', q: 4, df: 11, sp: .96, c: 0xd9a441 },
  armadura_lunar: { n: ['Armadura lunar', 'Armadura lunar'], t: 'a', q: 4, df: 8, sp: 1.06, c: 0x8fb0ff },
  pan: { n: ['Pa dur', 'Pan duro'], t: 'f', q: 0, h: 12 }, manzana: { n: ['Poma', 'Manzana'], t: 'f', q: 0, h: 8 }, queso: { n: ['Formatge curat', 'Queso curado'], t: 'f', q: 0, h: 18 },
  carne: { n: ['Carn rostida', 'Carne asada'], t: 'f', q: 1, h: 32 }, hongo: { n: ['Bolet brillant', 'Hongo brillante'], t: 'f', q: 1, h: 10, m: 30 },
  estofado: { n: ['Estofat del caçador', 'Estofado del cazador'], t: 'f', q: 2, h: 55 }, hidromiel: { n: ['Hidromel', 'Hidromiel'], t: 'f', q: 2, h: 15, st: 80 },
  pocion_vida: { n: ['Poció de vida', 'Poción de vida'], t: 'f', q: 2, h: 75 }, pocion_mana: { n: ['Poció de manà', 'Poción de maná'], t: 'f', q: 2, m: 70 },
  antorcha: { n: ['Torxa', 'Antorcha'], t: 'l', q: 0, L: 20, f: 150 }, antorcha_larga: { n: ['Torxa llarga', 'Antorcha larga'], t: 'l', q: 1, L: 26, f: 300 },
  farol: { n: ['Fanal d\'oli', 'Farol de aceite'], t: 'l', q: 2, L: 32, f: 600 }, llama_eterna: { n: ['Flama eterna', 'Llama eterna'], t: 'l', q: 4, L: 38, f: 1e9 },
};
const BOSS_LOOT = ['colmillo', 'cetro', 'mandoble', 'armadura_ardiente'];
for (const k in IT) { const i = IT[k]; i.id = k; i.v = [12, 35, 90, 240, 600][i.q] * (i.t === 'f' ? .5 : i.t === 'l' ? .7 : 1) | 0; }
const POOL = [[], [], [], [], []]; for (const k in IT) if (!BOSS_LOOT.includes(k)) POOL[IT[k].q].push(k);
function roll(boost = 0, types) { const r = Math.random() * 100 - boost; let q = r < .4 && POOL[5] && POOL[5].length ? 5 : r < 2 ? 4 : r < 8 ? 3 : r < 22 ? 2 : r < 50 ? 1 : 0; for (; q >= 0; q--) { const p = POOL[q].filter(k => !types || types.includes(IT[k].t)); if (p.length) return pick(p); } return 'pan'; }
const ICON = { sword: '⚔', great: '⚔', dagger: '†', axe: '⚒', spear: '↟', mace: '✪', bow: '➶', staff: '⚚', claw: '⋔', hammer: '⚒', a: '⛨', f: '❦', l: '✹' };
const icon = i => i.t === 'w' ? ICON[i.k] : ICON[i.t];

/* ===== CLASSES =====
   sk (Q): t b explosió · v ventall · h cura · d escomesa   ·   ul (R, nivell 5) */
const CL = {
  caballero: { n: ['Cavaller', 'Caballero'], d: ['Vida i defensa. Escut i espasa.', 'Vida y defensa. Escudo y espada.'], hp: 140, mp: 30, sp: 100, v: 5.6, dm: 1, w: 'espada', a: 'cuero', c: 0x9db4d6,
    sk: { n: ['Envestida', 'Embestida'], t: 'b', mp: 12, cd: 6, r: 7, m: 2 }, ul: { n: ['Ègida', 'Égida'], t: 'aegis', mp: 30, cd: 28 } },
  guerrero: { n: ['Guerrer', 'Guerrero'], d: ['Armes pesades, cops brutals.', 'Armas pesadas, golpes brutales.'], hp: 125, mp: 25, sp: 105, v: 5.4, dm: 1.25, w: 'hacha', c: 0xc9773f,
    sk: { n: ['Crit de guerra', 'Grito de guerra'], t: 'b', mp: 12, cd: 7, r: 9, m: 2.4 }, ul: { n: ['Fúria', 'Furia'], t: 'fury', mp: 25, cd: 30 } },
  arquero: { n: ['Arquer', 'Arquero'], d: ['Distància i velocitat.', 'Distancia y velocidad.'], hp: 90, mp: 40, sp: 120, v: 6.3, dm: 1, w: 'arco', c: 0x7fc06a,
    sk: { n: ['Pluja de fletxes', 'Lluvia de flechas'], t: 'v', mp: 14, cd: 6, r: 0, m: .9 }, ul: { n: ['Fletxa de lluna', 'Flecha de luna'], t: 'moonarrow', mp: 35, cd: 24 } },
  mago: { n: ['Mag', 'Mago'], d: ['Encanteris devastadors, fràgil.', 'Hechizos devastadores, frágil.'], hp: 75, mp: 110, sp: 90, v: 5.7, dm: 1.1, w: 'baston', c: 0xa77bf0,
    sk: { n: ['Nova arcana', 'Nova arcana'], t: 'b', mp: 25, cd: 5, r: 10, m: 3 }, ul: { n: ['Meteor', 'Meteoro'], t: 'meteor', mp: 60, cd: 26 } },
  picaro: { n: ['Murri', 'Pícaro'], d: ['Molt ràpid, cops crítics.', 'Muy rápido, golpes críticos.'], hp: 85, mp: 40, sp: 135, v: 7, dm: 1, w: 'daga', c: 0xd6c24e, crit: .25,
    sk: { n: ['Cop fantasma', 'Golpe fantasma'], t: 'd', mp: 10, cd: 5, r: 0, m: 3 }, ul: { n: ['Dansa d\'ombres', 'Danza de sombras'], t: 'shadow', mp: 35, cd: 26 } },
  druida: { n: ['Druida', 'Druida'], d: ['Màgia natural i curació.', 'Magia natural y curación.'], hp: 100, mp: 90, sp: 100, v: 5.7, dm: .95, w: 'baston', c: 0x4fd6a0,
    sk: { n: ['Saba vital', 'Savia vital'], t: 'h', mp: 22, cd: 8, r: 0, m: .4 }, ul: { n: ['Arrels del bosc', 'Raíces del bosque'], t: 'roots', mp: 40, cd: 26 } },
};

/* ===== ENEMICS =====  ai: pack (llops) skirm (follets) archer caster brute knight spider ghost · boss */
const EN = {
  lobo: { n: ['Llop', 'Lobo'], hp: 34, v: 6.6, dm: 7, xp: 14, r: .8, ai: 'pack', cd: 1.6, mk: 'wolf', g: [1, 4] },
  duende: { n: ['Follet', 'Duende'], hp: 26, v: 5.6, dm: 6, xp: 11, r: .55, ai: 'skirm', cd: 1.8, mk: 'goblinE', sc: 1.05, g: [2, 7] },
  arana: { n: ['Aranya gegant', 'Araña gigante'], hp: 40, v: 6.2, dm: 9, xp: 20, r: 1, ai: 'spider', cd: 2, mk: 'spider', g: [2, 6] },
  esqueleto: { n: ['Esquelet arquer', 'Esqueleto arquero'], hp: 32, v: 4.2, dm: 8, xp: 17, r: .6, ai: 'archer', cd: 2.4, mk: 'skeleton', g: [3, 8] },
  orco: { n: ['Orc', 'Orco'], hp: 100, v: 4.7, dm: 15, xp: 36, r: 1, ai: 'brute', cd: 2, mk: 'orc', lb: 25, g: [6, 15] },
  bruja: { n: ['Bruixa del pantà', 'Bruja del pantano'], hp: 58, v: 4.6, dm: 11, xp: 32, r: .7, ai: 'caster', cd: 2.4, mk: 'witchE', lb: 15, g: [5, 14] },
  espectro: { n: ['Espectre', 'Espectro'], hp: 48, v: 4.4, dm: 12, xp: 30, r: .7, ai: 'ghost', cd: 2.2, mk: 'ghost', lb: 15, g: [4, 10] },
  caballero_ardiente: { n: ['Cavaller ardent', 'Caballero ardiente'], hp: 150, v: 4.3, dm: 19, xp: 62, r: 1, ai: 'knight', cd: 2, mk: 'knightE', lb: 35, g: [12, 30] },
  troll: { n: ['Trol violeta', 'Troll violeta'], hp: 180, v: 5, dm: 23, xp: 72, r: 1.3, ai: 'brute', cd: 2.3, mk: 'trollE', sc: 1.05, lb: 40, g: [15, 35] },
  // caps finals
  alfa: { n: ['Ullal Gris, l\'Alfa', 'Colmillo Gris, el Alfa'], hp: 520, v: 7.4, dm: 17, xp: 260, r: 1.8, ai: 'boss', cd: 1.5, mk: 'alpha', sc: 1, lb: 60, g: [80, 120], boss: 1, frag: 1, loot: 'colmillo' },
  aldric: { n: ['Sir Aldric l\'Ardent', 'Sir Aldric el Ardiente'], hp: 700, v: 4.9, dm: 22, xp: 320, r: 1.5, ai: 'boss', cd: 1.6, mk: 'aldric', sc: 1, lb: 60, g: [90, 140], boss: 1, frag: 0, loot: 'armadura_ardiente' },
  morgana: { n: ['Morgana, Reina del Pantà', 'Morgana, Reina del Pantano'], hp: 820, v: 4.5, dm: 20, xp: 380, r: 1.4, ai: 'boss', cd: 1.6, mk: 'morgana', sc: 1, lb: 60, g: [100, 160], boss: 1, frag: 2, loot: 'cetro' },
  rey: { n: ['El Rei de Cendra', 'El Rey de Ceniza'], hp: 2000, v: 5, dm: 30, xp: 1000, r: 2, ai: 'boss', cd: 1.5, mk: 'king', sc: 1, lb: 80, g: [400, 500], boss: 1, loot: 'mandoble' },
};
const BOSS_SUB = { alfa: ['Senyor de la Guarida', 'Señor de la Guarida'], aldric: ['Guardià de les Ruïnes', 'Guardián de las Ruinas'], morgana: ['La que mai dorm', 'La que nunca duerme'], rey: ['Senyor de Vhal-Morn', 'Señor de Vhal-Morn'] };
