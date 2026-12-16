/* ==========================================================================
   GRYMBEL · DADES: llocs (LOC), zones del mapa (ZONES) i zones de fons
   ========================================================================== */
const LOC = { camp: { x: 0, z: 0 }, village: { x: 95, z: 45 }, ruins: { x: -115, z: -60 }, den: { x: 122, z: -128 }, swamp: { x: -128, z: 128 }, lake: { x: 138, z: 138 }, castle: { x: 0, z: -245 } };
const ASH = { x: -200, z: 32 }, CRYPT = { x: -28, z: -170 };
const ZONES = [
  { k: 'camp', r: 30, n: ['El Campament', 'El Campamento'], s: ['On crema l\'última foguera', 'Donde arde la última hoguera'] },
  { k: 'village', r: 48, n: ['Aldea de Bromavall', 'Aldea de Brumaval'], s: ['Gent humil que resisteix la nit', 'Gente humilde que resiste la noche'] },
  { k: 'ruins', r: 36, n: ['Ruïnes d\'Ithar', 'Ruinas de Ithar'], s: ['Un temple oblidat', 'Un templo olvidado'] },
  { k: 'den', r: 46, n: ['Cau d\'Ullal Gris', 'Guarida de Colmillo Gris'], s: ['Aquí no hi entra ningú', 'Aquí no entra nadie'] },
  { k: 'swamp', r: 92, n: ['Pantà de Morgana', 'Pantano de Morgana'], s: ['L\'aigua xiuxiueja', 'El agua susurra'] },
  { k: 'lake', r: 66, n: ['Llac de la Lluna', 'Lago de la Luna'], s: ['La lluna s\'hi mira cada nit', 'La luna se mira en él cada noche'] },
  { k: 'castle', r: 70, n: ['Castell de Vhal-Morn', 'Castillo de Vhal-Morn'], s: ['La corona brilla massa', 'La corona brilla demasiado'] },
  // contingut 1.0
  { k: 'ash', r: 52, x: ASH.x, z: ASH.z, n: ['Erm de Cendra', 'Yermo de Ceniza'], s: ['La terra encara crema', 'La tierra aún arde'] },
  { k: 'crypt', r: 24, x: CRYPT.x, z: CRYPT.z, n: ['Cementiri dels Reis Oblidats', 'Cementerio de los Reyes Olvidados'], s: ['Aquí els morts no descansen', 'Aquí los muertos no descansan'] },
];
const ZONE_FOREST = { k: 'forest', n: ['Bosc Fosc', 'Bosque Oscuro'], s: ['Els llops t\'oloren', 'Los lobos te huelen'] }, ZONE_MOUNT = { k: 'mount', n: ['Muntanyes Grises', 'Montañas Grises'], s: ['El límit del regne', 'El límite del reino'] };
