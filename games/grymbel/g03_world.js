/* ==========================================================================
   g03 · GRYMBEL: llocs, zones, camins, forma del mapa, colors dels biomes i cuques de llum
   (parts de GRYMBEL d'engine/g03_world.js; es carrega just després)
   ========================================================================== */
const LOC = { camp: { x: 0, z: 0 }, village: { x: 95, z: 45 }, ruins: { x: -115, z: -60 }, den: { x: 122, z: -128 }, swamp: { x: -128, z: 128 }, lake: { x: 138, z: 138 }, castle: { x: 0, z: -245 } };
const ZONES = [
  { k: 'camp', r: 30, n: ['El Campament', 'El Campamento'], s: ['On crema l\'última foguera', 'Donde arde la última hoguera'] },
  { k: 'village', r: 48, n: ['Aldea de Bromavall', 'Aldea de Brumaval'], s: ['Gent humil que resisteix la nit', 'Gente humilde que resiste la noche'] },
  { k: 'ruins', r: 36, n: ['Ruïnes d\'Ithar', 'Ruinas de Ithar'], s: ['Un temple oblidat', 'Un templo olvidado'] },
  { k: 'den', r: 46, n: ['Cau d\'Ullal Gris', 'Guarida de Colmillo Gris'], s: ['Aquí no hi entra ningú', 'Aquí no entra nadie'] },
  { k: 'swamp', r: 92, n: ['Pantà de Morgana', 'Pantano de Morgana'], s: ['L\'aigua xiuxiueja', 'El agua susurra'] },
  { k: 'lake', r: 66, n: ['Llac de la Lluna', 'Lago de la Luna'], s: ['La lluna s\'hi mira cada nit', 'La luna se mira en él cada noche'] },
  { k: 'castle', r: 70, n: ['Castell de Vhal-Morn', 'Castillo de Vhal-Morn'], s: ['La corona brilla massa', 'La corona brilla demasiado'] },
];
ZONES.forEach(z => Object.assign(z, LOC[z.k]));
const ZONE_FOREST = { k: 'forest', n: ['Bosc Fosc', 'Bosque Oscuro'], s: ['Els llops t\'oloren', 'Los lobos te huelen'] }, ZONE_MOUNT = { k: 'mount', n: ['Muntanyes Grises', 'Montañas Grises'], s: ['El límit del regne', 'El límite del reino'] };
const PATHS = [
  [[0, 4], [22, 13], [52, 26], [88, 44]],
  [[0, -4], [6, -50], [-8, -100], [6, -150], [0, -190], [0, -214]],
  [[-4, -2], [-45, -20], [-85, -45], [-106, -56]],
  [[-3, 4], [-35, 45], [-78, 88], [-100, 104], [-118, 120], [-130, 132]],
  [[100, 52], [108, 70], [112, 84]],
  [[104, 36], [126, -20], [128, -75], [122, -108]],
];
const SEGS = []; for (const p of PATHS) for (let i = 0; i < p.length - 1; i++) SEGS.push([p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]]);
const VH = baseH(LOC.village.x, LOC.village.z) * .4 + .5, RH = baseH(LOC.ruins.x, LOC.ruins.z) * .5 + 1;
function rawH(x, z) {
  const pd = pathDist(x, z), pf = smooth(8, 2.5, pd);
  let h = baseH(x, z) + fbm(x * .022 + 31, z * .022 - 17, 3) * 3.2 * (1 - pf * .85);
  let d = hyp(x - LOC.camp.x, z - LOC.camp.z); h = lerp(h, h * .15 + .3, smooth(32, 12, d));
  d = hyp(x - LOC.village.x, z - LOC.village.z); h = lerp(h, VH + fbm(x * .05, z * .05, 2) * .3, smooth(54, 36, d));
  d = hyp(x - LOC.ruins.x, z - LOC.ruins.z); h = lerp(h, RH, smooth(34, 18, d));
  d = hyp(x - LOC.swamp.x, z - LOC.swamp.z); h = lerp(h, -1.25 + fbm(x * .06, z * .06, 3) * 1.7, smooth(98, 62, d)); if (d < 98) h = Math.max(h, lerp(h, -.45, pf)); h = lerp(h, -.5, smooth(18, 10, hyp(x + 134, z - 136)));
  d = hyp(x - LOC.lake.x, z - LOC.lake.z); h = lerp(h, -7, smooth(64, 26, d));
  d = hyp(x - LOC.den.x, z - LOC.den.z); h += smooth(60, 24, d) * (5 + fbm(x * .04, z * .04, 3) * 7); h = lerp(h, baseH(LOC.den.x, LOC.den.z) + 5, smooth(20, 12, d));
  h += smooth(238, 305, edgeE(x, z)) * (42 + fbm(x * .013, z * .013, 4) * 34);
  d = hyp(x - ASH.x, z - ASH.z); h = lerp(h, 2 + fbm(x * .05, z * .05, 3) * 2.5, smooth(64, 38, d));
  d = hyp(x - LOC.castle.x, z - LOC.castle.z); h = lerp(h, 16, smooth(92, 46, d));
  return h;
}
const BCOL = [[0x2a3d24, 0x33472a, 0x3b3424], [0x3a5530, 0x46643a, 0x40552f], [0x5a4834, 0x6a563c, 0x4f3f2d], [0x26301f, 0x323e26, 0x2b2a1e], [0x6b6248, 0x7a7052, 0x5d5640], [0x4b4c55, 0x575962, 0x41424a], [0xc9d2e2, 0xdde4f0, 0xb7c1d4], [0x4a4a50, 0x55555c, 0x3e3e44], [0x48523e, 0x5a5a52, 0x3d4a36], [0x4a4236, 0x564b3c, 0x3e372c], [0x1f2a2c, 0x263234, 0x1a2224]];
const CLEAR = [[0, 0, 24], [LOC.village.x, LOC.village.z, 44], [LOC.ruins.x, LOC.ruins.z, 26], [LOC.castle.x, LOC.castle.z, 50], [LOC.den.x, LOC.den.z, 26], [-140, 140, 9], [LOC.lake.x, LOC.lake.z, 64]];
let MUSH = [];
const GDENS = [.75, 1, 0, .35, 0, .08, 0, .05, .55, .25, 0], GTINT = [0x5d7a3e, 0x6f8f45, 0, 0x6a7240, 0, 0x5d6e48, 0, 0x55603e, 0x6a7a48, 0x6a6a40, 0];

/* ----- Cuques de llum i boira del pantà ----- */
const FF_N = 140, ffPos = new Float32Array(FF_N * 3), ffCol = new Float32Array(FF_N * 3), ffSz = new Float32Array(FF_N), ffA = new Float32Array(FF_N), ffPh = [];
const ffG = new THREE.BufferGeometry(); ffG.setAttribute('position', new THREE.BufferAttribute(ffPos, 3)); ffG.setAttribute('pcol', new THREE.BufferAttribute(ffCol, 3)); ffG.setAttribute('psize', new THREE.BufferAttribute(ffSz, 1)); ffG.setAttribute('palpha', new THREE.BufferAttribute(ffA, 1));
for (let i = 0; i < FF_N; i++) { ffPh.push(Math.random() * 99); ffPos[i * 3 + 1] = -99; }
const ffP = new THREE.Points(ffG, partM); ffP.frustumCulled = false; sc.add(ffP);
function updFireflies(px, pz, t) {
  for (let i = 0; i < FF_N; i++) {
    let x = ffPos[i * 3], z = ffPos[i * 3 + 2];
    if (Math.abs(x - px) > 45 || Math.abs(z - pz) > 45 || ffPos[i * 3 + 1] < -50) { x = px + rr(-44, 44); z = pz + rr(-44, 44); const b = bioAt(x, z); const sw = b === 3; _c.set(sw ? 0x9dff6a : i % 5 ? 0xd8ff70 : 0x8fd8ff); ffCol[i * 3] = _c.r * 2.4; ffCol[i * 3 + 1] = _c.g * 2.4; ffCol[i * 3 + 2] = _c.b * 2.4; ffSz[i] = .16 + Math.random() * .12; }
    const ph = ffPh[i]; x += Math.sin(t * .6 + ph) * .02; z += Math.cos(t * .5 + ph) * .02;
    ffPos[i * 3] = x; ffPos[i * 3 + 2] = z; ffPos[i * 3 + 1] = GY(x, z) + 1 + Math.sin(t * .9 + ph) * .7 + (ph % 3);
    ffA[i] = (.5 + .5 * Math.sin(t * 2.3 + ph * 3)) * (1 - DAWN.v);
  }
  ffG.attributes.position.needsUpdate = ffG.attributes.palpha.needsUpdate = ffG.attributes.pcol.needsUpdate = ffG.attributes.psize.needsUpdate = true;
}
