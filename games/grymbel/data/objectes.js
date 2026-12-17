/* ==========================================================================
   GRYMBEL · DADES: objectes (IT), botí dels caps i objectes nous de la 1.0
   ========================================================================== */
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
/* objectes nous de la 1.0 (games/grymbel/g13_content.js els afegeix a IT i calcula el valor) */
const NEWIT = {
  ferro: { n: ['Lingot de ferro estel·lar', 'Lingote de hierro estelar'], t: 'm', q: 1, v: 30, x: ['Material per millorar equip a partir de +2', 'Material para mejorar equipo a partir de +2'] },
  essencia: { n: ['Essència d\'ombra', 'Esencia de sombra'], t: 'm', q: 3, v: 120, x: ['Material per a la millora final (+5)', 'Material para la mejora final (+5)'] },
  guadana: { n: ['Dalla del sepulturer', 'Guadaña del sepulturero'], t: 'w', q: 3, d: 20, s: 1.15, r: 4.2, k: 'spear', c: 0x9aa8b8, x: ['Gran abast', 'Gran alcance'] },
  espasa_obsidiana: { n: ['Espasa d\'obsidiana', 'Espada de obsidiana'], t: 'w', q: 4, d: 26, s: .95, r: 3.3, k: 'sword', c: 0xff5020, fire: 1, x: ['Crema els enemics', 'Quema a los enemigos'] },
  martell_ignarok: { n: ['Martell d\'Ignàrok', 'Martillo de Ignarok'], t: 'w', q: 5, d: 46, s: 1.5, r: 3.6, k: 'hammer', c: 0xff6a1a, fire: 1, v: 1500, x: ['Mític · ona de xoc de magma', 'Mítico · onda de choque de magma'] },
  basto_vesper: { n: ['Bàcul de Vèsper', 'Báculo de Vésper'], t: 'w', q: 5, d: 30, s: .8, r: 34, rg: 1, k: 'staff', c: 0xb07aff, ls: .05, v: 1500, x: ['Mític · roba vida', 'Mítico · roba vida'] },
  armadura_obsidiana: { n: ['Armadura d\'obsidiana', 'Armadura de obsidiana'], t: 'a', q: 4, df: 12, sp: .94, c: 0x2a2026 },
  tunica_ombra: { n: ['Túnica d\'ombra', 'Túnica de sombra'], t: 'a', q: 3, df: 5, sp: 1.1, c: 0x22202a },
  amulet_llop: { n: ['Amulet d\'ullal', 'Amuleto de colmillo'], t: 'am', q: 1, hp: .08 },
  amulet_saviesa: { n: ['Amulet del savi', 'Amuleto del sabio'], t: 'am', q: 2, mp: .15, cd: .05 },
  amulet_brasa: { n: ['Amulet de brasa', 'Amuleto de brasa'], t: 'am', q: 3, dm: .1, hp: .05 },
  cor_ignarok: { n: ['Cor d\'Ignàrok', 'Corazón de Ignarok'], t: 'am', q: 5, dm: .15, hp: .15, df: 3, v: 1500 },
  anell_coure: { n: ['Anell de coure', 'Anillo de cobre'], t: 'an', q: 0, df: 1 },
  anell_precisio: { n: ['Anell de precisió', 'Anillo de precisión'], t: 'an', q: 2, cr: .06 },
  anell_sang: { n: ['Anell de sang', 'Anillo de sangre'], t: 'an', q: 3, ls: .03, dm: .05 },
  anell_vesper: { n: ['Anell de Vèsper', 'Anillo de Vésper'], t: 'an', q: 5, cd: .2, mp: .25, cr: .05, v: 1500 },
};
const MYTH_BOSS = ['cor_ignarok', 'anell_vesper', 'martell_ignarok', 'basto_vesper'], HERO_W = ['cetro_arcont', 'martell_cabdill', 'basto_refugi', 'grimori', 'fulla_eclipsi'];
const LEG_LOOT = ['hoja_lunar', 'arco_espectral', 'armadura_lunar', 'llama_eterna']; // botí dels cofres llegendaris
const SHOP = ['pan', 'carne', 'queso', 'estofado', 'hidromiel', 'pocion_vida', 'pocion_mana', 'antorcha', 'antorcha_larga', 'farol', 'cota', 'espada', 'arco', 'lanza']; // el que es ven a la botiga
