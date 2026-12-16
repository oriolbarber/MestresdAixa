/* ==========================================================================
   g06 · GRYMBEL: talents, punts d'aparició d'enemics i fragments del segell
   ========================================================================== */

/* ===== TALENTS ===== */
const TAL = [
  { k: 'vigor', b: 0, n: ['Vigor', 'Vigor'], d: ['+12% vida màxima', '+12% vida máxima'], max: 3 }, { k: 'bruto', b: 0, n: ['Brutalitat', 'Brutalidad'], d: ['+8% dany', '+8% daño'], max: 3 },
  { k: 'piel', b: 0, n: ['Pell de ferro', 'Piel de hierro'], d: ['+3 de defensa', '+3 de defensa'], max: 2 }, { k: 'sismo', b: 0, n: ['Cop sísmic', 'Golpe sísmico'], d: ['Els cops forts fan una ona de xoc', 'Los golpes fuertes hacen una onda de choque'], max: 1 },
  { k: 'aguante', b: 1, n: ['Resistència', 'Resistencia'], d: ['+15% energia i recuperació', '+15% energía y recuperación'], max: 3 }, { k: 'prec', b: 1, n: ['Precisió', 'Precisión'], d: ['+5% de crític', '+5% de crítico'], max: 3 },
  { k: 'danza', b: 1, n: ['Dansa', 'Danza'], d: ['Esquivar gasta menys i protegeix més', 'Esquivar gasta menos y protege más'], max: 1 }, { k: 'vamp', b: 1, n: ['Vampirisme', 'Vampirismo'], d: ['Recuperes un 2% del dany que fas', 'Recuperas un 2% del daño que haces'], max: 2 },
  { k: 'mente', b: 2, n: ['Ment', 'Mente'], d: ['+15% de manà', '+15% de maná'], max: 3 }, { k: 'arcano', b: 2, n: ['Poder arcà', 'Poder arcano'], d: ['+15% de dany d\'habilitats', '+15% de daño de habilidades'], max: 3 },
  { k: 'enfoque', b: 2, n: ['Concentració', 'Concentración'], d: ['-12% de recàrrega', '-12% de recarga'], max: 2 }, { k: 'fuente', b: 2, n: ['Font de manà', 'Fuente de maná'], d: ['El manà es recupera més ràpid', 'El maná se recupera más rápido'], max: 2 },
];
const BRANCH = [{ n: ['Força', 'Fuerza'], c: '#ff6a5a' }, { n: ['Agilitat', 'Agilidad'], c: '#7fe07a' }, { n: ['Arcà', 'Arcano'], c: '#8ab0ff' }];
function genSpawns() {
  const add = (x, z, t, n, tier = 1, boss = 0) => SPAWNS.push({ x, z, t, n, tier, boss, ents: [], cd: 0, on: 0 });
  add(40, 24, 'lobo', 3); add(-34, 46, 'lobo', 3); add(16, -44, 'lobo', 3); add(-50, -2, 'lobo', 2);
  add(LOC.ruins.x + 10, LOC.ruins.z + 14, 'esqueleto', 3, 1.2); add(LOC.ruins.x - 18, LOC.ruins.z - 8, 'esqueleto', 2, 1.2);
  add(LOC.den.x - 10, LOC.den.z + 22, 'lobo', 4, 1.5); add(LOC.den.x + 16, LOC.den.z + 2, 'arana', 2, 1.5); add(LOC.den.x - 22, LOC.den.z - 4, 'lobo', 3, 1.5);
  add(-108, 146, 'bruja', 2, 1.6); add(-152, 112, 'espectro', 2, 1.6); add(-132, 168, 'arana', 2, 1.6); add(-162, 152, 'bruja', 1, 1.7); add(-90, 128, 'espectro', 1, 1.6);
  add(-24, -166, 'esqueleto', 3, 1.6); add(-18, -158, 'espectro', 1, 1.7);
  add(-26, -198, 'orco', 2, 2); add(28, -192, 'troll', 1, 2); add(34, -212, 'caballero_ardiente', 1, 2); add(-42, -222, 'esqueleto', 3, 2);
  add(62, 72, 'duende', 4); add(132, 12, 'duende', 3, 1.2); add(68, -12, 'duende', 3); add(150, 80, 'duende', 3, 1.3);
  add(170, 150, 'arana', 2, 1.6); add(110, 175, 'lobo', 3, 1.5);
  const rn = mulberry(321); let n = 0;
  while (n < 26) { const a = rn() * 6.283, r = 45 + rn() * 215, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!isClear(x, z) || wet(x, z) || edgeE(x, z) > 255 || pathDist(x, z) < 8) continue;
    const t = r < 95 ? pick(['lobo', 'lobo', 'duende', 'arana']) : r < 170 ? pick(['lobo', 'duende', 'esqueleto', 'arana', 'orco']) : pick(['orco', 'troll', 'caballero_ardiente', 'esqueleto', 'arana', 'espectro']);
    add(x, z, t, ['orco', 'troll', 'caballero_ardiente'].includes(t) ? 1 + (rn() < .4 ? 1 : 0) : 2 + (rn() * 3 | 0), 1 + r / 190); n++; }
  // GRYMBEL: enemics nous
  add(ASH.x + 20, ASH.z - 18, 'golem', 1, 2); add(ASH.x - 22, ASH.z + 16, 'golem', 1, 2); add(ASH.x + 26, ASH.z + 22, 'murcielago', 3, 2); add(ASH.x - 30, ASH.z - 24, 'asesino', 2, 2);
  add(LOC.ruins.x + 18, LOC.ruins.z - 14, 'golem', 1, 1.4); add(LOC.ruins.x - 6, LOC.ruins.z + 22, 'esqueleto_escudo', 3, 1.3);
  add(LOC.den.x - 30, LOC.den.z - 20, 'murcielago', 4, 1.4); add(-40, -150, 'murcielago', 3, 1.6); add(60, -80, 'asesino', 2, 1.4); add(-70, 60, 'asesino', 1, 1.3); add(40, -205, 'asesino', 2, 2);
  add(-36, -182, 'nigromante', 1, 1.7); add(-150, 95, 'nigromante', 1, 1.7); add(-14, -158, 'esqueleto_escudo', 3, 1.7); add(-30, -205, 'esqueleto_escudo', 3, 2);
  add(ASH.x, ASH.z, 'ignarok', 1, 1, 1); add(CRYPT.x - 2, CRYPT.z - 6, 'vesper', 1, 1, 1);
  add(LOC.ruins.x, LOC.ruins.z + 3, 'aldric', 1, 1, 1); add(LOC.den.x, LOC.den.z - 8, 'alfa', 1, 1, 1); add(-134, 136, 'morgana', 1, 1, 1); add(0, -240, 'rey', 1, 1, 1);
}
function dropFrag(x, z, i) {
  const g = new THREE.Group(); g.add(new THREE.Mesh(G.tor(.5, .13, 6, 18, PI * 1.25), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.8, 4) })));
  const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: new THREE.Color(.5, .7, 1.4), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); h.scale.setScalar(3.5); g.add(h);
  const b = new THREE.Mesh(G.cyl(.15, .3, 30, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, .7, 1.5), transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false })); b.position.y = 15; g.add(b);
  const y = H(x, z) + 1.5; g.position.set(x, y, z); sc.add(g); LOOT.push({ m: g, frag: i + 1, x, z, y, oy: y - 1.5, t: 0, vy: 0, vx: 0, vz: 0 });
}
