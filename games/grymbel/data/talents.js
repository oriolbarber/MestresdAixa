/* ==========================================================================
   GRYMBEL · DADES: talents (TAL) i branques (BRANCH), amb la branca de Mestria de la 1.0
   ========================================================================== */
/* ===== TALENTS ===== */
const TAL = [
  { k: 'vigor', b: 0, n: ['Vigor', 'Vigor'], d: ['+12% vida màxima', '+12% vida máxima'], max: 3 }, { k: 'bruto', b: 0, n: ['Brutalitat', 'Brutalidad'], d: ['+8% dany', '+8% daño'], max: 3 },
  { k: 'piel', b: 0, n: ['Pell de ferro', 'Piel de hierro'], d: ['+3 de defensa', '+3 de defensa'], max: 2 }, { k: 'sismo', b: 0, n: ['Cop sísmic', 'Golpe sísmico'], d: ['Els cops forts fan una ona de xoc', 'Los golpes fuertes hacen una onda de choque'], max: 1 },
  { k: 'aguante', b: 1, n: ['Resistència', 'Resistencia'], d: ['+15% energia i recuperació', '+15% energía y recuperación'], max: 3 }, { k: 'prec', b: 1, n: ['Precisió', 'Precisión'], d: ['+5% de crític', '+5% de crítico'], max: 3 },
  { k: 'danza', b: 1, n: ['Dansa', 'Danza'], d: ['Esquivar gasta menys i protegeix més', 'Esquivar gasta menos y protege más'], max: 1 }, { k: 'vamp', b: 1, n: ['Vampirisme', 'Vampirismo'], d: ['Recuperes un 2% del dany que fas', 'Recuperas un 2% del daño que haces'], max: 2 },
  { k: 'mente', b: 2, n: ['Ment', 'Mente'], d: ['+15% de manà', '+15% de maná'], max: 3 }, { k: 'arcano', b: 2, n: ['Poder arcà', 'Poder arcano'], d: ['+15% de dany d\'habilitats', '+15% de daño de habilidades'], max: 3 },
  { k: 'enfoque', b: 2, n: ['Concentració', 'Concentración'], d: ['-12% de recàrrega', '-12% de recarga'], max: 2 }, { k: 'fuente', b: 2, n: ['Font de manà', 'Fuente de maná'], d: ['El manà es recupera més ràpid', 'El maná se recupera más rápido'], max: 2 },
  // branca de Mestria (contingut 1.0)
{ k: 'mestria', b: 3, n: ['Mestria d\'armes', 'Maestría de armas'], d: ['+5% de dany dels atacs bàsics', '+5% de daño de los ataques básicos'], max: 3 },
  { k: 'ultim', b: 3, n: ['Voluntat suprema', 'Voluntad suprema'], d: ['-15% de recàrrega de la suprema', '-15% de recarga de la suprema'], max: 2 },
  { k: 'sort', b: 3, n: ['Bona estrella', 'Buena estrella'], d: ['Més botí i més qualitat', 'Más botín y más calidad'], max: 2 },
  { k: 'segona', b: 3, n: ['Segona oportunitat', 'Segunda oportunidad'], d: ['En caure, tornes amb un 35% de vida (cada 3 min)', 'Al caer, vuelves con un 35% de vida (cada 3 min)'], max: 1 },
];
const BRANCH = [{ n: ['Força', 'Fuerza'], c: '#ff6a5a' }, { n: ['Agilitat', 'Agilidad'], c: '#7fe07a' }, { n: ['Arcà', 'Arcano'], c: '#8ab0ff' }, { n: ['Mestria', 'Maestría'], c: '#ffc14a' }];
