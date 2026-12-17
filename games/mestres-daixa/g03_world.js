/* ==========================================================================
   g03 · MESTRES D'AIXA: l'illa de Sant Biel (forma, biomes), el bosc de pins i roures i la llum de dia
   ========================================================================== */
/* ----- Forma de l'illa: costa irregular, platja, turons al centre i una cala plana per a la drassana ----- */
const ISLA_R = 168;
const costa = (x, z) => { const a = Math.atan2(z, x); return ISLA_R + fbm(Math.cos(a) * 1.4 + 5, Math.sin(a) * 1.4 + 5, 3) * 46; };
function hIlla(x, z) {
  const e = hyp(x, z) / costa(x, z), t = 1 - e;
  if (t < 0) return Math.max(-9, WL - .3 + t * 55); // mar: el fons baixa de pressa
  const turo = 7 + 9 * (fbm(x * .009 + 3, z * .009, 3) * .5 + .5);
  return WL - .3 + 2.4 * smooth(0, .07, t) + turo * Math.pow(smooth(.06, .85, t), 1.25) + fbm(x * .035, z * .035, 3) * 1.4 * smooth(.04, .2, t);
}
// la drassana: un pati pla a 1,3 m sobre l'aigua i un pendent suau que entra al mar (on baixa la grada)
const DR = LOC.drassana;
function rawH(x, z) {
  const h = hIlla(x, z), dx = Math.abs(x - DR.x), w = smooth(40, 26, dx) * smooth(DR.z - 46, DR.z - 26, z) * smooth(DR.z + 60, DR.z + 40, z);
  if (w <= 0) return h;
  const hd = z < DR.z + 6 ? .3 : Math.max(-6, .3 - (z - DR.z - 6) * .3);
  return lerp(h, hd, w);
}
// biomes (índexs del motor): 0 bosc · 1 prat · 2 camí · 4 sorra · 5 roca · 10 fons del mar (el pati de la drassana és de sorra)
const enBosc = (x, z) => z < 35 + fbm(x * .012, z * .012 + 7, 2) * 40;
function rawB(x, z, h) {
  if (h < WL - .35) return 10;
  if (h < WL + 1.9) return 4;
  if (pathDist(x, z) < 2.2) return 2;
  return enBosc(x, z) ? 0 : 1;
}
const BCOL = [[0x34462a, 0x3d5230, 0x40402a], [0x55703a, 0x648044, 0x5a6c38], [0x7a6448, 0x8a7250, 0x6c583e], [0, 0, 0], [0xcdb98e, 0xd9c79c, 0xbfa97e],
  [0x7a7468, 0x8a8478, 0x6a655a], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0x3c6a6e, 0x467a7c, 0x335c60]];
const GDENS = [.45, 1, 0, 0, .04, .1, 0, 0, 0, 0, 0], GTINT = [0x5f7a3a, 0x7a9446, 0, 0, 0x9a9a5a, 0x6e7a4a, 0, 0, 0, 0, 0];

/* ----- Arbres: pi (copa plana com un para-sol, tronc rogenc) i roure (copa rodona i clara, tronc gris) -----
   Es distingeixen a simple vista per la silueta, el color del tronc i el to de la fulla. */
function arbreGeo(sp, v) {
  const b = new GB(), a = (...x) => b.add('m', ...x), rnd = mulberry(sp === 'pi' ? 11 + v : 31 + v);
  if (sp === 'pi') {
    const inc = .12 + v * .06, top = 6.4 + v * .8;
    a(G.cyl(.16, .3, top, 6), 0x8a4e32, [Math.sin(inc) * top / 2, top / 2, 0], [0, 0, -inc], 1, 1, .1);
    a(G.cyl(.06, .12, 2.2, 5), 0x7a4430, [Math.sin(inc) * top - .7, top - .6, .3], [.3, 0, .9]);
    const cx = Math.sin(inc) * top;
    [[0, 0, 0, 2.9, 0x2f4d2c], [-1.4, -.35, .6, 1.9, 0x355630], [1.3, -.2, -.7, 2, 0x2a4728], [.2, .35, .2, 1.8, 0x3a5c34], [-.4, -.25, -1.5, 1.6, 0x30502d]].forEach(([dx, dy, dz, r, c]) =>
      a(G.ico(r, 1), c, [cx + dx, top + .4 + dy, dz], [0, rnd() * 3, 0], [1, .34, 1], 1, .16));
  } else {
    const top = 2.8 + v * .4;
    a(G.cyl(.32, .5, top, 7), 0x5e554a, [0, top / 2, 0], 0, 1, 1, .1);
    a(G.cyl(.12, .2, 2, 5), 0x5e554a, [.6, top + .5, 0], [0, 0, -.7]); a(G.cyl(.12, .2, 1.8, 5), 0x5e554a, [-.55, top + .5, .25], [0, 0, .7]);
    [[0, 1.9, 0, 2.3, 0x6b8a34], [1.4, 1.4, .3, 1.6, 0x5f7e2e], [-1.3, 1.5, -.3, 1.7, 0x78963c], [.2, 2.9, .2, 1.6, 0x6f9038], [-.2, 1.2, 1.3, 1.5, 0x648432], [.3, 1.3, -1.4, 1.5, 0x5a782c]].forEach(([dx, dy, dz, r, c]) =>
      a(G.ico(r, 1), c, [dx, top + dy, dz], [0, rnd() * 3, 0], [1, .9, 1], 1, .18));
  }
  return b.merged('m');
}
// tots els arbres de l'illa: { k: índex, sp: 'pi' | 'roure', v: variant, x, z, s, it: instància, madur, o: obstacle, mk: anella } (la tala és a g07_tala.js)
const ARBRES = [], ANELLA = {};
function buildTrees() {
  const rnd = mulberry(1803), L = { pi0: [], pi1: [], roure0: [], roure1: [] }, mates = [], roques = [];
  for (let z = -300; z < 300; z += 6.5) for (let x = -300; x < 300; x += 6.5) {
    const px = x + (rnd() - .5) * 5.5, pz = z + (rnd() - .5) * 5.5, h = H(px, pz), b = bioAt(px, pz), r = rnd();
    if (h < WL + 1.6 || b === 2 || pathDist(px, pz) < 4 || hyp(px - DR.x, pz - DR.z) < 42) { if (b === 4 && h > WL + .4 && r < .012) roques.push([px, pz]); continue; }
    const bosc = enBosc(px, pz), dens = bosc ? .5 + fbm(px * .02, pz * .02, 2) * .5 : .035;
    if (r > dens) { if (r < dens + .03) mates.push([px, pz]); continue; }
    // els pins volen la terra baixa i sorrenca prop del mar; els roures, l'interior i les obagues més altes
    const pRoure = smooth(4, 9, h) * (bosc ? 1 : .6), sp = rnd() < pRoure ? 'roure' : 'pi', v = rnd() < .5 ? 0 : 1, s = .8 + rnd() * .45;
    const it = { x: px, y: h - .15, z: pz, s, ry: rnd() * 6.3, c: new THREE.Color().setHSL(.1, .1, .5 + rnd() * .2).multiplyScalar(1.6) }, ro = (sp === 'pi' ? .35 : .55) * s + .2;
    L[sp + v].push(it);
    ARBRES.push({ k: ARBRES.length, sp, v, x: px, z: pz, s, it, madur: s >= MADUR, o: obst(px, pz, ro, 't'), or: ro });
  }
  for (const k in L) if (L[k].length) instChunks(arbreGeo(k.slice(0, -1), +k.slice(-1)), swayMat(k[0] === 'p' ? .012 : .02), L[k], true);
  // els arbres madurs (els que es poden talar, T7) porten una anella de pintura blanca al tronc, a l'alçada del pit
  const MK = [], M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), E4 = new THREE.Euler();
  for (const a of ARBRES) if (a.madur) {
    const inc = a.sp === 'pi' ? .12 + a.v * .06 : 0, y = 1.3, rl = a.sp === 'pi' ? lerp(.3, .16, y / (6.4 + a.v * .8)) : lerp(.5, .32, y / (2.8 + a.v * .4));
    const p = new THREE.Vector3(Math.sin(inc) * y, y, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), a.it.ry).multiplyScalar(a.s).add(new THREE.Vector3(a.x, a.it.y, a.z));
    Q4.setFromEuler(E4.set(0, a.it.ry, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -inc)));
    a.mk = { x: p.x, y: p.y, z: p.z, s: a.s * (rl + .015) / .3, q: Q4.clone() }; MK.push(a.mk);
  }
  if (MK.length) { const g = new THREE.CylinderGeometry(.3, .3, .16, 9, 1, true), m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0xf2efe6, side: THREE.DoubleSide }), MK.length);
    MK.forEach((k, i) => { m.setMatrixAt(i, M4.compose(new THREE.Vector3(k.x, k.y, k.z), k.q, new THREE.Vector3(k.s, 1, k.s))); k.m = m; k.i = i; });
    m.computeBoundingSphere(); sc.add(m); ANELLA.m = m; }
  const brnd = mulberry(77), ML = mates.map(([x, z]) => ({ x, y: H(x, z) - .1, z, s: .6 + brnd() * .5, ry: brnd() * 6.3, c: new THREE.Color().setHSL(.25, .2, .5).multiplyScalar(1.7) }));
  if (ML.length) instChunks(vegGeo('bush', brnd), swayMat(.03), ML, true);
  const RL = roques.map(([x, z]) => { const s = .5 + brnd() * 1.1; obst(x, z, s); return { x, y: H(x, z) - .2, z, s, ry: brnd() * 6.3, c: new THREE.Color(0xb8b0a0).multiplyScalar(1.2) }; });
  if (RL.length) instChunks(vegGeo('rock', brnd), MAT.L, RL, true);
}
hook('build', buildTrees);

/* ----- Llum de dia: cel blau, sol alt, boira clara i aigua de mar (el motor és de nit per defecte) ----- */
const DIA = { fet: 0 };
const daySky = new THREE.ShaderMaterial({
  uniforms: { uSun: { value: SUN_DIR } }, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform vec3 uSun; varying vec3 vD;
  void main(){ float y=vD.y; vec3 c=mix(vec3(.74,.84,.9),vec3(.26,.52,.84),pow(clamp(y,0.,1.),.55)); if(y<0.) c=mix(vec3(.74,.84,.9),vec3(.55,.68,.74),clamp(-y*4.,0.,1.));
    float s=max(dot(vD,uSun),0.); c+=vec3(1.,.9,.7)*(pow(s,600.)*8.+pow(s,12.)*.18); gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
});
function applyDay() {
  SUN_DIR.set(.42, .78, .46).normalize(); DAWN.v = 1;
  sky.material = daySky; moonM.visible = moonHalo.visible = false;
  FOGC.setHex(0xbdd2e0); hemi.color.setHex(0xe4f0ff); hemi.groundColor.setHex(0x7a6a50); hemi.intensity = 1.35;
  moonL.color.setHex(0xfff0d8); moonL.intensity = 2.6;
  // l'aigua del motor reflecteix un cel d'alba: la fem reflectir el blau del migdia
  for (const m of WATER) { m.uniforms.uDawn.value = 1; m.fragmentShader = m.fragmentShader.replace('vec3(.95,.6,.45),vec3(.35,.5,.85)', 'vec3(.62,.78,.88),vec3(.3,.55,.85)'); m.needsUpdate = true; }
  makeEnv(true); setFog(); DIA.fet = 1;
}
hook('title', () => { if (!DIA.fet) applyDay(); });
hook('opt', () => { if (DIA.fet) setFog(); });
