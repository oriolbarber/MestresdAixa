/* ==========================================================================
   GRYMBEL · DADES: enemics i caps (EN) i subtítols dels caps (BOSS_SUB), amb els de la 1.0
   ========================================================================== */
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
  // contingut 1.0
  golem: { n: ['Gòlem de pedra', 'Gólem de piedra'], hp: 230, v: 3.4, dm: 24, xp: 85, r: 1.3, ai: 'golem', cd: 2.6, mk: 'golemE', sc: 1.25, lb: 40, g: [15, 30], guard: .3, mat: 'ferro', matP: .35 },
  murcielago: { n: ['Ratpenat demoníac', 'Murciélago demoníaco'], hp: 30, v: 8, dm: 8, xp: 18, r: .6, ai: 'flyer', cd: 2.2, mk: 'batE', g: [2, 6] },
  asesino: { n: ['Assassí d\'ombra', 'Asesino de sombra'], hp: 72, v: 7.2, dm: 14, xp: 46, r: .6, ai: 'assassin', cd: 2.3, mk: 'assassinE', lb: 20, g: [8, 20], mat: 'essencia', matP: .08 },
  nigromante: { n: ['Nigromant', 'Nigromante'], hp: 88, v: 4.2, dm: 12, xp: 56, r: .7, ai: 'summoner', cd: 2.8, mk: 'necroE', lb: 25, g: [10, 24], mat: 'essencia', matP: .15 },
  esqueleto_escudo: { n: ['Esquelet escuder', 'Esqueleto escudero'], hp: 62, v: 4.4, dm: 11, xp: 28, r: .7, ai: 'shield', cd: 2.2, mk: 'skelShield', g: [3, 9], guard: .2, mat: 'ferro', matP: .12 },
  ignarok: { n: ['Ignàrok, el Cor de Magma', 'Ignarok, el Corazón de Magma'], hp: 1500, v: 4.2, dm: 28, xp: 700, r: 2.2, ai: 'boss', cd: 1.8, mk: 'ignarok', lb: 70, g: [250, 350], boss: 1, loot: 'cor_ignarok', loot2: 'martell_ignarok' },
  vesper: { n: ['Vèsper, el Liche Etern', 'Vésper, el Liche Eterno'], hp: 1150, v: 4.6, dm: 22, xp: 560, r: 1.3, ai: 'boss', cd: 1.7, mk: 'vesper', lb: 70, g: [200, 300], boss: 1, loot: 'anell_vesper', loot2: 'basto_vesper' },
};
const BOSS_SUB = { alfa: ['Senyor de la Guarida', 'Señor de la Guarida'], aldric: ['Guardià de les Ruïnes', 'Guardián de las Ruinas'], morgana: ['La que mai dorm', 'La que nunca duerme'], rey: ['Senyor de Vhal-Morn', 'Señor de Vhal-Morn'], ignarok: ['El volcà que camina', 'El volcán que camina'], vesper: ['Senyor del Cementiri', 'Señor del Cementerio'] };
