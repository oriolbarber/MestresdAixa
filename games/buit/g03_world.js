/* ==========================================================================
   g03 · JOC BUIT: forma del terreny (gairebé pla), un sol bioma i uns quants arbres de referència
   ========================================================================== */
const rawH = (x, z) => fbm(x * .006, z * .006, 3) * 1.6; // ondulació suau d'un metre i mig com a màxim
const rawB = () => 0; // tot és prat
const BCOL = [[0x3a5530, 0x46643a, 0x40552f]], GDENS = [.8], GTINT = [0x6f8f45];
// arbres escampats perquè es noti que camines (fan servir el kit de vegetació del motor)
function buildTrees() {
  const rnd = mulberry(7), L = [];
  for (let i = 0; i < 60; i++) { const a = rnd() * 6.283, r = 35 + rnd() * 230, x = Math.cos(a) * r, z = Math.sin(a) * r, s = .8 + rnd() * .7; L.push({ x, y: H(x, z) - .15, z, s, ry: rnd() * 6.3, c: new THREE.Color().setHSL(.3, .2, .45).multiplyScalar(1.8) }); obst(x, z, .45 * s + .25, 't'); }
  instChunks(vegGeo('pine', rnd), swayMat(.02), L, true);
}
hook('build', buildTrees);
