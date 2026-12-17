/* ==========================================================================
   g03 · GRYMBEL: llocs, zones, camins, forma del mapa, colors dels biomes i cuques de llum
   (parts de GRYMBEL d'engine/g03_world.js; es carrega just després)
   LOC i ZONES són a games/grymbel/data/zones.js.
   ========================================================================== */
ZONES.forEach(z => Object.assign(z, LOC[z.k]));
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
// Bioma de cada punt (el motor el crida a genHeight): 0 bosc · 1 prat · 2 camí · 3 pantà · 4 sorra · 5 roca · 6 neu · 7 castell · 8 ruïnes · 9 cau · 10 fons del llac · 11 cendra
function rawB(x, z, h) {
  const pd = pathDist(x, z), dc = hyp(x - LOC.castle.x, z - LOC.castle.z), dl = hyp(x - LOC.lake.x, z - LOC.lake.z), ds = hyp(x - LOC.swamp.x, z - LOC.swamp.z);
  let b = 0;
  if (h > 33) b = 6; else if (edgeE(x, z) > 262) b = 5;
  else if (dc < 46) b = 7; else if (dl < 66 && h < WL - .6) b = 10; else if (dl < 66 && h < WL + 1.2) b = 4;
  else if (hyp(x - ASH.x, z - ASH.z) < 56) b = 11; else if (ds < 80) b = 3; else if (pd < 3.2) b = 2; else if (hyp(x - LOC.ruins.x, z - LOC.ruins.z) < 24) b = 8; else if (hyp(x - LOC.den.x, z - LOC.den.z) < 44) b = 9;
  else if (hyp(x, z) < 34 || hyp(x - LOC.village.x, z - LOC.village.z) < 52) b = 1;
  return b;
}
// aigües (r: radi; c: color; op: opacitat de les algues; dy: alçada sobre WL; map: color al mapa)
const WATERS = [{ x: LOC.lake.x, z: LOC.lake.z, r: 70, c: 0x081830, op: 0, dy: 0, map: 0x2a4a78 }, { x: LOC.swamp.x, z: LOC.swamp.z, r: 100, c: 0x14281a, op: .5, dy: .05, map: 0x2f4a3a }];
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

/* ----- Vegetació de GRYMBEL (espècies per bioma, roques del cau, bolets) i boira baixa (de engine/g03_world.js) ----- */
let TREE_N = 0;
function buildVegetation() {
  const rnd = mulberry(99), L = { pine: [], oak: [], dead: [], willow: [], rock: [], bush: [], fern: [], reed: [], stem: [], cap: [], lily: [] }, col = (h, s, l) => new THREE.Color().setHSL(h, s, l);
  const S = 5.2;
  for (let gz = -W + 10; gz < W - 10; gz += S) for (let gx = -W + 10; gx < W - 10; gx += S) {
    const x = gx + (rnd() - .5) * S * .9, z = gz + (rnd() - .5) * S * .9, b = bioAt(x, z), h = H(x, z), pd = pathDist(x, z), r = rnd();
    if (pd < 5 || !isClear(x, z)) continue;
    const forestN = fbm(x * .012 + 5, z * .012, 3);
    let kind = null;
    if (b === 0) { if (r < .62 + forestN * .5) kind = rnd() < .66 ? 'pine' : rnd() < .8 ? 'oak' : 'dead'; }
    else if (b === 1) { if (r < .07) kind = rnd() < .5 ? 'oak' : 'pine'; }
    else if (b === 3) { if (h > WL + .25 && r < .32) kind = rnd() < .55 ? 'willow' : 'dead'; }
    else if (b === 5) { if (r < .22 && h < 40) kind = 'pine'; }
    else if (b === 7) { if (r < .05 && hyp(x - LOC.castle.x, z - LOC.castle.z) > 46) kind = 'dead'; }
    else if (b === 11) { if (r < .05) kind = 'dead'; }
    else if (b === 9 || b === 8) { if (r < .14) kind = rnd() < .5 ? 'dead' : 'pine'; }
    if (kind) {
      const s = kind === 'pine' ? .8 + rnd() * .8 : .75 + rnd() * .6;
      L[kind].push({ x, y: h - .15, z, s, ry: rnd() * 6.3, c: col(kind === 'dead' ? .08 : .3 + rnd() * .08, .2, .4 + rnd() * .25).multiplyScalar(1.8) });
      obst(x, z, (kind === 'willow' ? .6 : .45) * s + .25, 't'); continue;
    }
    // sotabosc
    const r2 = rnd();
    if ((b === 0 || b === 5 || b === 9 || b === 8 || b === 7 || b === 11) && r2 < .09) { const s = .5 + rnd() ** 2 * 2.2; L.rock.push({ x, y: h - .2, z, s, ry: rnd() * 6, c: col(.6, .05, .45 + rnd() * .3).multiplyScalar(1.6) }); if (s > 1.1) obst(x, z, s * .85, 'r'); }
    else if ((b === 0 || b === 1) && r2 < .3) L[rnd() < .5 ? 'bush' : 'fern'].push({ x, y: h, z, s: .6 + rnd() * .7, ry: rnd() * 6, c: col(.28 + rnd() * .08, .3, .45 + rnd() * .2).multiplyScalar(1.6) });
    else if (b === 3 && h < WL + .4 && h > WL - 1.2 && r2 < .45) L.reed.push({ x, y: h, z, s: .8 + rnd() * .5, ry: rnd() * 6 });
    else if (b === 3 && h < WL - .3 && r2 < .55) L.lily.push({ x, y: WL + .07, z, s: .5 + rnd() * .8, ry: rnd() * 6 });
    if ((b === 0 || b === 3) && rnd() < (b === 3 ? .12 : .035)) { const n = 1 + ri(4); for (let i = 0; i < n; i++) { const mx = x + (rnd() - .5) * 2, mz = z + (rnd() - .5) * 2, my = H(mx, mz); if (wet(mx, mz)) continue; const s = .6 + rnd() * .9, hue = pick([.5, .55, .75, .8]); L.stem.push({ x: mx, y: my, z: mz, s }); L.cap.push({ x: mx, y: my, z: mz, s, c: new THREE.Color().setHSL(hue, .9, .55).multiplyScalar(2.6) }); } }
  }
  // roques grans del cau
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, rd = 20 + rnd() * 6; if (Math.abs(angd(a, 1.6)) < .45) continue; const x = LOC.den.x + Math.cos(a) * rd, z = LOC.den.z + Math.sin(a) * rd, s = 3 + rnd() * 3.5; L.rock.push({ x, y: H(x, z) - .6, z, s, ry: rnd() * 6, c: col(.6, .05, .5).multiplyScalar(1.5) }); obst(x, z, s * .8); }
  const sway = { pine: .02, oak: .03, dead: .008, willow: .035 };
  for (const k of ['pine', 'oak', 'dead', 'willow']) { instChunks(vegGeo(k, rnd), swayMat(sway[k]), L[k], true); TREE_N += L[k].length; }
  instChunks(vegGeo('rock', rnd), MAT.L, L.rock, true);
  for (const k of ['bush', 'fern', 'reed', 'lily']) instChunks(vegGeo(k, rnd), k === 'lily' ? MAT.L : swayMat(.05), L[k], false);
  instChunks(vegGeo('stem', rnd), MAT.L, L.stem, false); instChunks(vegGeo('cap', rnd), new THREE.MeshBasicMaterial({ vertexColors: true }), L.cap, false, false);
  MUSH = L.cap;
}
function buildMist() {
  const mat = new THREE.SpriteMaterial({ map: GLOW, color: 0x6f8a6a, transparent: true, opacity: .1, depthWrite: false, fog: true });
  for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(mat), a = Math.random() * 6.28, r = Math.random() * 80; s.position.set(LOC.swamp.x + Math.cos(a) * r, WL + 1.5 + Math.random() * 2, LOC.swamp.z + Math.sin(a) * r); s.scale.set(26, 9, 1); sc.add(s); MIST.push({ s, ph: Math.random() * 9, x: s.position.x, z: s.position.z }); }
  const mat2 = new THREE.SpriteMaterial({ map: GLOW, color: 0x4a5878, transparent: true, opacity: .07, depthWrite: false, fog: true });
  for (let i = 0; i < 30; i++) { const s = new THREE.Sprite(mat2), x = rr(-250, 250), z = rr(-250, 250); s.position.set(x, H(x, z) + 2, z); s.scale.set(40, 8, 1); sc.add(s); MIST.push({ s, ph: Math.random() * 9, x, z }); }
}
