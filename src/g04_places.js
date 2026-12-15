/* ==========================================================================
   g04 · LLOCS: campament, aldea, ruïnes, cau, pantà, llac, cementiri i castell
   ========================================================================== */
const _up = new THREE.Vector3(0, 1, 0), _dv = new THREE.Vector3(), _qq = new THREE.Quaternion(), _ee = new THREE.Euler();
// cilindre entre dos punts → {L, mid, r}
function segR(p1, p2) { _dv.set(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]); const L = _dv.length(); _dv.normalize(); _qq.setFromUnitVectors(_up, _dv); _ee.setFromQuaternion(_qq, 'YXZ'); return { L, mid: [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2], r: [_ee.x, _ee.y, _ee.z] }; }
// col·locador local: posicions relatives a un origen girat
function placer(gb, ox, oz, rot, by) { const c = Math.cos(rot), s = Math.sin(rot); return (key, geo, col, lp, lr, ls, mul, jit) => gb.add(key, geo, col, [ox + lp[0] * c + lp[2] * s, by + lp[1], oz - lp[0] * s + lp[2] * c], [lr ? lr[0] : 0, rot + (lr ? lr[1] : 0), lr ? lr[2] : 0], ls, mul, jit); }
const wl = (lx, lz, ox, oz, rot) => [ox + lx * Math.cos(rot) + lz * Math.sin(rot), oz - lx * Math.sin(rot) + lz * Math.cos(rot)];
const FLAMES = [], FIRE_MAT = [new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.0, .22) }), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.8, 2.3, .55) }), new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 3.8, 2.2) })]; FIRE_MAT.forEach(m => m.shared = true);
function flame(x, y, z, s = 1, parent = sc) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s);
  [[.42, 1.5, 0], [.3, 1.15, 1], [.16, .75, 2]].forEach(([r, h, k]) => { const m = new THREE.Mesh(G.cone(r, h, 7), FIRE_MAT[k]); m.position.y = h / 2; g.add(m); });
  parent.add(g); FLAMES.push({ g, x, z, ph: Math.random() * 9, s, loc: parent !== sc }); return g;
}

/* ----- Fogueres (punts de descans i viatge ràpid) ----- */
const BONF = [];
function mkBonfire(id, x, z, n, lit) {
  const y = H(x, z), gb = new GB();
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; gb.add('m', G.dod(.32), 0x5a5a62, [x + Math.cos(a) * 1.05, y + .12, z + Math.sin(a) * 1.05], [R() * 3, R() * 3, 0], [1, .7, 1], 1, .3); }
  gb.add('m', G.cyl(.85, .9, .08, 10), 0x26221f, [x, y + .04, z]);
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4; gb.add('m', G.cyl(.1, .13, 1.5, 6), 0x3a2618, [x + Math.cos(a) * .3, y + .45, z + Math.sin(a) * .3], [-.75, -a + Math.PI / 2, 0]); }
  for (let i = 0; i < 6; i++) gb.add('g', G.ico(.13, 0), 0xff4a10, [x + rr(-.4, .4), y + .12, z + rr(-.4, .4)], [R() * 3, R() * 3, 0], 1, 2);
  if (id !== 'camp') { gb.add('k', G.box(.07, 1.3, .02), 0xa0a8b0, [x + .1, y + .75, z], [.12, .3, .08]); gb.add('k', G.box(.34, .05, .05), 0x8a7040, [x + .13, y + 1.35, z], [.12, .3, .08]); }
  gb.toScene();
  const fl = flame(x, y + .15, z, 1.1); fl.visible = lit; fl.userData.on = lit;
  const em = emit(x, y + 1.8, z, 0xff8a3a, 55, 34); em.on = lit;
  obst(x, z, 1.25);
  BONF.push({ id, x, z, n, lit, fl, em, y });
}

/* ----- Peces reutilitzables ----- */
function house(gb, x, z, rot, w, d, h, roof, big) {
  const y = H(x, z) - .1, P = placer(gb, x, z, rot, y), wood = 0x3a2a1c, top = .4 + h;
  P('m', G.box(w + .4, .5, d + .4), 0x4a4a52, [0, .2, 0], 0, 1, 1, .2);
  P('m', G.box(w, h, d), big ? 0xc4b090 : 0xb5a688, [0, .4 + h / 2, 0], 0, 1, 1, .08);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P('m', G.box(.24, h, .24), wood, [sx * w / 2, .4 + h / 2, sz * d / 2]);
  for (const sz of [-1, 1]) { P('m', G.box(w + .1, .22, .14), wood, [0, top, sz * d / 2]); P('m', G.box(w + .1, .16, .12), wood, [0, .4 + h * .48, sz * d / 2]); P('m', G.box(.16, h, .12), wood, [0, .4 + h / 2, sz * d / 2]); }
  for (const sx of [-1, 1]) { P('m', G.box(.14, .22, d + .1), wood, [sx * w / 2, top, 0]); P('m', G.box(.12, h * .75, .1), wood, [sx * w / 2 + sx * .03, .4 + h / 2, d / 4], [.6 * sx, 0, 0]); }
  P('m', G.prism(w + 1.1, h * .7, d + 1), roof, [0, top, 0], 0, 1, 1, .15);
  P('m', G.box(.7, 2.4, .7), 0x55555e, [w / 2 - .8, top + .9, -d / 4], 0, 1, 1, .2);
  P('m', G.box(1.05, 1.95, .1), 0x2a1a10, [0, 1.38, d / 2 + .04]); P('k', G.sph(.06, 5, 4), 0xc9a24a, [.32, 1.35, d / 2 + .12]);
  const win = (lx, ly, lz, ry) => { P('m', G.box(.78, .88, .05), wood, [lx, ly, lz], [0, ry, 0]); P('g', G.box(.62, .72, .06), 0xffb35a, [lx, ly, lz + (ry ? 0 : .01)], [0, ry, 0], 1, 1.8); P('m', G.box(.06, .74, .08), wood, [lx, ly, lz], [0, ry, 0]); P('m', G.box(.64, .06, .08), wood, [lx, ly, lz], [0, ry, 0]); };
  for (const sx of [-1, 1]) { win(sx * w / 3.2, .4 + h * .58, d / 2 + .03, 0); win(sx * (w / 2 + .03), .4 + h * .58, 0, Math.PI / 2); }
  win(0, .4 + h * .58, -d / 2 - .03, 0);
  const [ex, ez] = wl(0, d / 2 + 1.5, x, z, rot); emit(ex, y + 2.2, ez, 0xffa050, 10, 12, .3);
  // col·lisió: cercles al voltant del perímetre
  for (let lx = -w / 2; lx <= w / 2 + .01; lx += 1.6) for (const sz of [-1, 1]) { const [ox, oz] = wl(lx, sz * d / 2, x, z, rot); obst(ox, oz, 1.1); }
  for (let lz = -d / 2; lz <= d / 2 + .01; lz += 1.6) for (const sx of [-1, 1]) { const [ox, oz] = wl(sx * w / 2, lz, x, z, rot); obst(ox, oz, 1.1); }
}
function lamp(gb, x, z, c = 0xffb060) {
  const y = H(x, z);
  gb.add('k', G.cyl(.08, .11, 3.3, 6), 0x2a2a30, [x, y + 1.65, z]); gb.add('k', G.box(.7, .07, .07), 0x2a2a30, [x + .32, y + 3.2, z]);
  gb.add('k', G.box(.34, .46, .34), 0x222228, [x + .62, y + 2.85, z]); gb.add('g', G.box(.24, .34, .36), c, [x + .62, y + 2.85, z], 0, 1, 2.1); gb.add('g', G.box(.36, .34, .24), c, [x + .62, y + 2.85, z], 0, 1, 2.1);
  gb.add('k', G.cone(.3, .25, 4), 0x222228, [x + .62, y + 3.2, z], [0, .785, 0]);
  emit(x + .62, y + 2.8, z, c, 16, 18, .4); obst(x, z, .3);
}
function stoneLantern(gb, x, z) {
  const y = H(x, z); gb.add('m', G.box(.6, 1.2, .6), 0x5a5a62, [x, y + .6, z], 0, 1, 1, .2); gb.add('m', G.box(.8, .15, .8), 0x5a5a62, [x, y + 1.25, z]);
  gb.add('g', G.box(.4, .4, .4), 0xff9a40, [x, y + 1.5, z], 0, 1, 2.6); gb.add('m', G.cone(.6, .5, 4), 0x4a4a52, [x, y + 1.95, z], [0, .785, 0]);
  emit(x, y + 1.6, z, 0xff9a40, 9, 12, .5); obst(x, z, .5);
}
function brazier(gb, x, z, y0) {
  const y = y0 ?? H(x, z); gb.add('m', G.cyl(.3, .4, 1.6, 8), 0x4a4a52, [x, y + .8, z], 0, 1, 1, .2); gb.add('k', G.cyl(.55, .3, .4, 10), 0x2e2a28, [x, y + 1.75, z]);
  flame(x, y + 1.85, z, .8); emit(x, y + 2.6, z, 0xff8a3a, 30, 22); obst(x, z, .6);
}
function barrel(gb, x, z, s = 1) { const y = H(x, z); gb.add('m', G.cyl(.38 * s, .38 * s, .95 * s, 9), 0x5a3a22, [x, y + .47 * s, z], 0, [1, 1, 1], 1, .1); gb.add('k', G.cyl(.4 * s, .4 * s, .07, 9), 0x2a2a2e, [x, y + .2 * s, z]); gb.add('k', G.cyl(.4 * s, .4 * s, .07, 9), 0x2a2a2e, [x, y + .75 * s, z]); obst(x, z, .45 * s); }
function crate(gb, x, z, r = 0, s = 1) { const y = H(x, z); gb.add('m', G.box(.9 * s, .9 * s, .9 * s), 0x6a4a2a, [x, y + .45 * s, z], [0, r, 0], 1, 1, .1); gb.add('m', G.box(.95 * s, .12, .95 * s), 0x4a321c, [x, y + .45 * s, z], [0, r, 0]); obst(x, z, .55 * s); }
function tent(gb, x, z, rot, col) {
  const y = H(x, z), P = placer(gb, x, z, rot, y);
  P('m', G.prism(3.6, 2.5, 4), col, [0, 0, 0], 0, 1, 1, .1); P('m', G.prism(1.2, 1.6, .05), 0x1a120c, [0, 0, 2.02]);
  P('m', G.cyl(.06, .06, 2.8, 5), 0x3a2a1c, [0, 1.3, 2.05]); P('m', G.cyl(.06, .06, 2.8, 5), 0x3a2a1c, [0, 1.3, -2.05]);
  for (const [lx, lz] of [[-1.8, 2], [1.8, 2], [-1.8, -2], [1.8, -2]]) { const [ox, oz] = wl(lx, lz, x, z, rot); obst(ox, oz, .9); }
  const [ox, oz] = wl(0, 0, x, z, rot); obst(ox, oz, 1.6);
}
function column(gb, x, z, h, y0, broken) {
  const y = y0 ?? H(x, z); gb.add('m', G.box(1.5, .5, 1.5), 0x5c5d66, [x, y + .25, z], 0, 1, 1, .2);
  gb.add('m', G.cyl(.55, .62, h, 10), 0x6a6b74, [x, y + .5 + h / 2, z], 0, 1, 1, .12);
  if (broken) gb.add('m', G.cone(.6, .8, 7), 0x6a6b74, [x, y + .5 + h + .2, z], [0, R() * 3, .3], 1, 1, .3);
  else { gb.add('m', G.box(1.4, .45, 1.4), 0x5c5d66, [x, y + .5 + h + .2, z]); }
  if (R() < .6) gb.add('m', G.ico(.4, 0), 0x2f5a2a, [x + .4, y + .5 + h * R(), z + .3], 0, [1, 1.6, .6], 1, .3);
  obst(x, z, .9);
}

/* ----- Construcció de tots els llocs ----- */
function buildPlaces() {
  CLEAR.push([-28, -168, 14]);
  // ===== CAMPAMENT =====
  { const g = new GB();
    tent(g, -9, -5, .5, 0x8a7a5a); tent(g, 10, -6, -.6, 0x6a5a4a);
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + .8, x = Math.cos(a) * 3.4, z = 3 + Math.sin(a) * 3.4; g.add('m', G.cyl(.28, .3, 2, 7), 0x4a3424, [x, H(x, z) + .28, z], [0, -a, Math.PI / 2]); obst(x, z, .8); }
    crate(g, -12, 0, .3); crate(g, -11.2, 1.2, .8, .7); barrel(g, 12.5, -1.5); barrel(g, 13.2, -.5, .8);
    const y = H(7, 9); g.add('m', G.box(2.2, .12, 1, 1), 0x5a3a22, [7, y + .9, 9]); for (const [a, b] of [[-1, -.4], [1, -.4], [-1, .4], [1, .4]]) g.add('m', G.box(.1, .9, .1), 0x3a2a1c, [7 + a, y + .45, 9 + b]);
    for (let i = 0; i < 5; i++) g.add('g', G.cyl(.08, .1, .25, 6), [0x55ff88, 0x88aaff, 0xff88cc][i % 3], [6.2 + i * .4, y + 1.08, 9 + (i % 2) * .2], 0, 1, 1.6);
    obst(7, 9, 1.2);
    g.add('k', G.sph(.6, 10, 7), 0x1a1a1e, [3, H(3, 10) + .55, 10], 0, [1, .8, 1]); g.add('g', G.cyl(.45, .45, .05, 10), 0x6aff8a, [3, H(3, 10) + .95, 10], 0, 1, 1.8); obst(3, 10, .7);
    lamp(g, -4, -9); lamp(g, 6, -10);
    g.add('m', G.box(2, .15, .8), 0x5a2a2a, [-6.5, H(-6.5, -1) + .08, -1], [0, .4, 0]);
    g.toScene(); }
  // ===== ALDEA DE BROMAVALL =====
  { const g = new GB(), V = LOC.village, roofs = [0x6a3426, 0x3a4152, 0x5a2e24, 0x40485a];
    let n = 0;
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * 6.283 + .2, rad = 22 + (i % 2) * 5, x = V.x + Math.cos(a) * rad, z = V.z + Math.sin(a) * rad;
      if (pathDist(x, z) < 7.5) continue;
      const big = !VILLAGE.mayor && Math.sin(a) < -.35, rot = Math.atan2(V.x - x, V.z - z);
      house(g, x, z, rot, big ? 8 : 5.5 + (i % 3), big ? 6.5 : 4.8 + (i % 2), big ? 4.2 : 3 + (i % 2) * .4, roofs[i % 4], big); n++;
      if (big) VILLAGE.mayor = wl(0, 5, x, z, rot);
    }
    // pou
    { const x = V.x, z = V.z, y = H(x, z); g.add('m', G.cyl(1.25, 1.3, 1, 12), 0x5a5a62, [x, y + .5, z], 0, 1, 1, .2); g.add('m', G.cyl(1.02, 1.02, .05, 12), 0x050608, [x, y + 1.01, z]);
      for (const s of [-1, 1]) g.add('m', G.box(.18, 2.4, .18), 0x3a2a1c, [x + s * 1.1, y + 1.7, z]); g.add('m', G.prism(3, 1, 1.6), 0x5a2e24, [x, y + 2.9, z], [0, Math.PI / 2, 0]);
      g.add('m', G.cyl(.04, .04, 2.2, 4), 0x3a2a1c, [x, y + 2.6, z], [0, 0, Math.PI / 2]); obst(x, z, 1.5); }
    // farga
    { const x = V.x + 18, z = V.z - 6, y = H(x, z), P = placer(g, x, z, -1.2, y);
      for (const [a, b] of [[-3, -2], [3, -2], [-3, 2], [3, 2]]) P('m', G.box(.25, 3.2, .25), 0x3a2a1c, [a, 1.6, b]);
      P('m', G.box(7, .2, 5.2), 0x40485a, [0, 3.3, 0], [.18, 0, 0]);
      P('m', G.box(1.8, 1.1, 1.4), 0x55555e, [-1.8, .55, -1.2], 0, 1, 1, .2); P('g', G.box(1.3, .12, .9), 0xff5010, [-1.8, 1.12, -1.2], 0, 1, 2.6); P('m', G.box(.7, 3, .7), 0x4a4a52, [-1.8, 2.6, -1.6]);
      P('k', G.box(.5, .5, .35), 0x2e2e34, [1, .25, 0]); P('k', G.box(.9, .22, .38), 0x34343c, [1, .62, 0]); P('k', G.cone(.12, .4, 4), 0x34343c, [1.6, .62, 0], [0, 0, -Math.PI / 2]);
      for (let i = 0; i < 3; i++) P('k', G.box(.06, 1.2, .02), 0xb0b8c4, [2.4, 1, -1.5 + i * .5], [0, 0, .1]);
      const [fx, fz] = wl(-1.8, -1.2, x, z, -1.2); emit(fx, y + 1.6, fz, 0xff5a1a, 26, 20, .8);
      VILLAGE.smith = wl(.4, 1.8, x, z, -1.2); obst(x, z, 2.2); }
    // parada del mercat
    { const x = V.x - 10, z = V.z + 10, y = H(x, z), P = placer(g, x, z, 2.2, y);
      for (const [a, b] of [[-1.6, -.8], [1.6, -.8], [-1.6, .8], [1.6, .8]]) P('m', G.box(.14, 2.6, .14), 0x3a2a1c, [a, 1.3, b]);
      P('m', G.box(3.4, .12, 1.4), 0x5a3a22, [0, 1, .1]); for (let i = 0; i < 6; i++) P('m', G.box(.6, .06, 2), i % 2 ? 0xd8c8a0 : 0x8a2a2a, [-1.5 + i * .6, 2.7, 0], [.25, 0, 0]);
      for (let i = 0; i < 6; i++) P('g', G.cyl(.09, .11, .26, 6), [0xff5566, 0x66aaff, 0xffcc44][i % 3], [-1.2 + i * .45, 1.2, .2], 0, 1, 1.5);
      crate(g, ...wl(2.4, .5, x, z, 2.2), .4); barrel(g, ...wl(-2.4, .3, x, z, 2.2));
      VILLAGE.shop = wl(0, -1.3, x, z, 2.2); obst(x, z, 1.8); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .5, x = V.x + Math.cos(a) * 13, z = V.z + Math.sin(a) * 13; if (pathDist(x, z) > 2.5) lamp(g, x, z); }
    for (let i = 0; i < 5; i++) { const a = rr(0, 6.283), r = rr(30, 40), x = V.x + Math.cos(a) * r, z = V.z + Math.sin(a) * r; if (pathDist(x, z) > 5) { const y = H(x, z); g.add('m', G.cyl(1, 1.3, 1.2, 9), 0x8a7a3a, [x, y + .6, z], 0, 1, 1, .2); g.add('m', G.cone(1.05, 1, 9), 0x9a8a46, [x, y + 1.7, z], 0, 1, 1, .2); obst(x, z, 1.3); } }
    for (let i = 0; i < 8; i++) { const x = V.x - 30 + i * 1.6, z = V.z - 18; g.add('m', G.box(.12, 1.1, .12), 0x4a3424, [x, H(x, z) + .5, z]); g.add('m', G.box(1.7, .08, .06), 0x4a3424, [x + .8, H(x, z) + .8, z]); }
    g.toScene(); }
  // ===== RUÏNES D'ITHAR =====
  { const g = new GB(), Rz = LOC.ruins, y = H(Rz.x, Rz.z);
    g.add('m', G.cyl(15, 15.8, .9, 24), 0x4f5058, [Rz.x, y - .4, Rz.z], 0, 1, 1, .15); g.add('m', G.cyl(6.5, 7, .6, 16), 0x585962, [Rz.x, y - .1, Rz.z], 0, 1, 1, .15);
    g.add('m', G.box(3.2, 1.1, 2.2), 0x62636c, [Rz.x, y + .75, Rz.z - 2], 0, 1, 1, .1); obst(Rz.x - .8, Rz.z - 2, 1.2); obst(Rz.x + .8, Rz.z - 2, 1.2);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = Rz.x + Math.cos(a) * 11.5, z = Rz.z + Math.sin(a) * 11.5, br = R() < .55; column(g, x, z, br ? 1.5 + R() * 3 : 5.5, y, br); }
    for (let i = 0; i < 5; i++) { const a = R() * 6.28, r = 14 + R() * 8, x = Rz.x + Math.cos(a) * r, z = Rz.z + Math.sin(a) * r; g.add('m', G.cyl(.55, .55, 3 + R() * 2, 10), 0x5e5f68, [x, H(x, z) + .5, z], [Math.PI / 2, R() * 3, 0], 1, 1, .15); }
    const aA = Math.atan2(-Rz.z, -Rz.x); for (const s of [-1, 1]) { const x = Rz.x + Math.cos(aA + s * .18) * 15.5, z = Rz.z + Math.sin(aA + s * .18) * 15.5; column(g, x, z, 6.5, y); }
    { const x = Rz.x + Math.cos(aA) * 15.5, z = Rz.z + Math.sin(aA) * 15.5; g.add('m', G.box(6.5, 1, 1.6), 0x5c5d66, [x, y + 7.4, z], [0, -aA + Math.PI / 2, 0], 1, 1, .15); }
    brazier(g, Rz.x - 3.4, Rz.z - 4.5, y + .2); brazier(g, Rz.x + 3.4, Rz.z - 4.5, y + .2);
    g.toScene(); }
  // ===== CAU =====
  { const g = new GB(), D = LOC.den, y = H(D.x, D.z - 24);
    g.add('m', G.hsph(6, 12, 5), 0x020203, [D.x, y - .5, D.z - 25], 0, [1, .9, .6]);
    for (let i = 0; i < 7; i++) { const a = Math.PI + .3 + i * .42, x = D.x + Math.cos(a) * 7, z = D.z - 25 + Math.sin(a) * 3; g.add('m', G.dod(2.6), 0x4e4f58, [x, y + 3 + Math.sin(i / 6 * Math.PI) * 4, z + 1.5], [R() * 3, R() * 3, 0], 1, 1, .25); }
    for (let i = 0; i < 26; i++) { const x = D.x + rr(-12, 12), z = D.z + rr(-12, 10), yy = H(x, z); g.add('m', G.cyl(.05, .05, .6 + R() * .5, 5), 0xd8d0b8, [x, yy + .05, z], [Math.PI / 2, R() * 6, 0]); if (i % 5 === 0) g.add('m', G.sph(.17, 7, 5), 0xd8d0b8, [x + .3, yy + .12, z], 0, [1, .85, 1.2]); }
    g.toScene(); }
  // ===== PANTÀ: cabana de Morgana i calder =====
  { const g = new GB(), hx = -140, hz = 140, py = WL + 2.4, P = placer(g, hx, hz, .5, 0);
    for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) P('m', G.cyl(.18, .22, 5, 6), 0x2a2018, [a, py - 2.3, b]);
    P('m', G.box(5.4, .3, 5.4), 0x3a2e22, [0, py, 0], 0, 1, 1, .15); P('m', G.box(4.2, 2.8, 4.2), 0x33291e, [0, py + 1.55, 0], [0, 0, .04], 1, 1, .15);
    P('m', G.cone(3.9, 3.2, 4), 0x2b3a28, [0, py + 4.5, 0], [.08, .785, .1], 1, 1, .2); P('m', G.cone(.6, 1.2, 4), 0x2b3a28, [.6, py + 6.4, 0], [0, .3, -.5]);
    P('g', G.box(.9, .8, .06), 0x66ff66, [1.2, py + 1.8, 2.13], 0, 1, 2.2); P('g', G.box(.06, .8, .9), 0x66ff66, [2.13, py + 1.8, -.5], 0, 1, 2.2); P('m', G.box(1, 1.9, .08), 0x1a120c, [-.8, py + 1.1, 2.13]);
    for (let i = 0; i < 6; i++) P('m', G.box(1.2, .08, .1), 0x3a2e22, [-.8, py - .4 - i * .45, 2.9 - i * .15], [-.3, 0, 0]);
    const [lx, lz] = wl(2.5, 2.5, hx, hz, .5); g.add('g', G.oct(.22), 0x7aff6a, [lx, py + 2.3, lz], 0, 1, 3); emit(lx, py + 2.3, lz, 0x6aff5a, 18, 18, .5);
    obst(hx, hz, 3.6);
    const cx = -128, cz = 131, cy = H(cx, cz); g.add('k', G.sph(.9, 12, 8), 0x161618, [cx, cy + .75, cz], 0, [1, .75, 1]); g.add('k', G.tor(.85, .1, 5, 14), 0x222226, [cx, cy + 1.25, cz], [Math.PI / 2, 0, 0]);
    g.add('g', G.cyl(.78, .78, .05, 12), 0x4aff5a, [cx, cy + 1.2, cz], 0, 1, 2.4); for (const a of [0, 2.1, 4.2]) g.add('m', G.cyl(.06, .06, 1, 4), 0x222, [cx + Math.cos(a) * .7, cy + .3, cz + Math.sin(a) * .7]);
    emit(cx, cy + 2, cz, 0x55ff55, 30, 22, .6); obst(cx, cz, 1.1); SWAMP_CAUL.x = cx; SWAMP_CAUL.z = cz; SWAMP_CAUL.y = cy + 1.25;
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, x = -132 + Math.cos(a) * 18, z = 134 + Math.sin(a) * 18, yy = Math.max(H(x, z), WL - .5); g.add('m', G.cyl(.06, .08, 2.6, 5), 0x2a2018, [x, yy + 1.3, z]); g.add('m', G.sph(.2, 7, 5), 0xd8d0b8, [x, yy + 2.75, z], 0, [1, 1.1, 1.1]); g.add('g', G.sph(.04, 4, 3), 0x66ff66, [x + .07, yy + 2.78, z + .17], 0, 1, 3); g.add('g', G.sph(.04, 4, 3), 0x66ff66, [x - .07, yy + 2.78, z + .17], 0, 1, 3); }
    g.toScene(); }
  // ===== LLAC: moll i barca =====
  { const g = new GB(), L0 = LOC.lake, a = Math.atan2(100 - L0.z, 100 - L0.x), dx = Math.cos(a), dz = Math.sin(a), rot = Math.atan2(-dx, -dz);
    for (let i = 0; i < 9; i++) { const r = 60 - i * 1.6, x = L0.x + dx * r, z = L0.z + dz * r; g.add('m', G.box(2.4, .12, 1.4), 0x5a4030, [x, WL + .55, z], [0, rot, 0], 1, 1, .2); }
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const r = 60 - i * 3.4, x = L0.x + dx * r - dz * s * 1.1, z = L0.z + dz * r + dx * s * 1.1; g.add('m', G.cyl(.1, .12, 3, 5), 0x3a2a1c, [x, WL - .3, z]); }
    { const r = 45.5, x = L0.x + dx * r + dz * 2.2, z = L0.z + dz * r - dx * 2.2, P = placer(g, x, z, rot + .3, WL);
      P('m', G.box(1.4, .5, 3.4), 0x4a3020, [0, .1, 0]); P('m', G.cone(.7, 1, 4), 0x4a3020, [0, .1, 2.1], [Math.PI / 2, .785, 0], [1, 1, .5]); P('m', G.box(1.2, .1, .3), 0x3a2618, [0, .4, .3]); P('m', G.cyl(.04, .04, 2.2, 4), 0x6a5030, [.5, .5, 0], [.4, 0, 1.2]); }
    g.toScene(); }
  // ===== CEMENTIRI =====
  { const g = new GB(); for (let i = 0; i < 16; i++) { const x = -28 + (i % 4) * 3.2 + rr(-.4, .4), z = -174 + (i / 4 | 0) * 3.4 + rr(-.4, .4), y = H(x, z), t = R() * .3 - .15; g.add('m', G.box(.9, 1.1, .22), 0x6a6b72, [x, y + .45, z], [t, 0, t * .5], 1, 1, .2); g.add('m', G.cyl(.45, .45, .22, 8, 1), 0x6a6b72, [x, y + 1, z], [Math.PI / 2 + t, 0, 0], [1, 1, 1]); obst(x, z, .45); }
    for (let i = 0; i < 14; i++) { const x = -36 + i * 1.6, z = -178; g.add('k', G.box(.06, 1.4, .06), 0x26262c, [x, H(x, z) + .7, z]); } g.toScene(); }
  // ===== LLANTERNES DEL CAMÍ DEL CASTELL =====
  { const g = new GB(), p = PATHS[1]; for (let i = 0; i < p.length - 1; i++) { const [x0, z0] = p[i], [x1, z1] = p[i + 1], L = hyp(x1 - x0, z1 - z0), nx = -(z1 - z0) / L, nz = (x1 - x0) / L; for (let t = 18; t < L; t += 32) { const s = (t / 32 | 0) % 2 ? 1 : -1; stoneLantern(g, x0 + (x1 - x0) * t / L + nx * 3.5 * s, z0 + (z1 - z0) * t / L + nz * 3.5 * s); } } g.toScene(); }
  buildCastle();
  // fogueres
  mkBonfire('camp', 0, 3, ['Campament', 'Campamento'], true);
  mkBonfire('village', LOC.village.x - 9, LOC.village.z + 2, ['Bromavall', 'Brumaval'], false);
  mkBonfire('ruins', -95, -46, ['Ruïnes d\'Ithar', 'Ruinas de Ithar'], false);
  mkBonfire('den', 124, -96, ['Cau d\'Ullal Gris', 'Guarida de Colmillo Gris'], false);
  mkBonfire('swamp', -96, 98, ['Vora del pantà', 'Orilla del pantano'], false);
  mkBonfire('lake', 106, 80, ['Llac de la Lluna', 'Lago de la Luna'], false);
  mkBonfire('castle', 6, -196, ['Porta del castell', 'Puerta del castillo'], false);
}
const VILLAGE = {}, SWAMP_CAUL = {};

/* ----- CASTELL DE VHAL-MORN ----- */
const CASTLE = { gate: null, gateObs: [], orb: null, open: false, y: 16 };
function buildCastle() {
  const g = new GB(), C = LOC.castle, cy = 16, st = 0x45444e, st2 = 0x3a3942, hs = 30, th = 2.6, wh = 10;
  const wall = (x0, z0, x1, z1, gate) => {
    const L = hyp(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    g.add('m', G.box(th, wh, L), st, [cx, cy + wh / 2 - .5, cz], [0, a, 0], 1, 1, .12);
    const nx = Math.cos(a), nz = -Math.sin(a);
    for (let t = 1; t < L - .5; t += 2.3) { const px = x0 + (x1 - x0) * t / L, pz = z0 + (z1 - z0) * t / L; for (const s of [-1, 1]) g.add('m', G.box(.6, 1.3, 1.1), st2, [px + nx * s * (th / 2 - .3), cy + wh + .1, pz + nz * s * (th / 2 - .3)], [0, a, 0]); }
    for (let t = 0; t <= L; t += 1.6) obst(x0 + (x1 - x0) * t / L, z0 + (z1 - z0) * t / L, 1.6);
  };
  const N = C.z - hs, Sz = C.z + hs;
  wall(-hs, N, hs, N); wall(-hs, N, -hs, Sz); wall(hs, N, hs, Sz); wall(-hs, Sz, -5, Sz); wall(5, Sz, hs, Sz);
  const tower = (x, z, r, h, roof) => {
    g.add('m', G.cyl(r, r * 1.1, h, 12), st, [x, cy + h / 2 - .5, z], 0, 1, 1, .1);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.add('m', G.box(.9, 1.2, .6), st2, [x + Math.cos(a) * (r - .2), cy + h + .1, z + Math.sin(a) * (r - .2)], [0, -a, 0]); }
    if (roof) g.add('m', G.cone(r * 1.2, r * 1.9, 12), 0x33283f, [x, cy + h + r * .95 + .5, z], 0, 1, 1, .1);
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + .5; g.add('g', G.box(.25, .9, .1), 0xffa040, [x + Math.cos(a) * (r + .02), cy + h * .6, z + Math.sin(a) * (r + .02)], [0, -a + Math.PI / 2, 0], 1, 2.2); }
    obst(x, z, r + .4);
  };
  for (const [x, z] of [[-hs, N], [hs, N], [-hs, Sz], [hs, Sz]]) tower(x, z, 4.4, 15, true);
  tower(-7.2, Sz, 3.1, 13, false); tower(7.2, Sz, 3.1, 13, false);
  g.add('m', G.box(10, 3.4, th + .6), st2, [0, cy + 8, Sz], 0, 1, 1, .1);
  // torre de l'homenatge
  const kz = C.z - 16; g.add('m', G.box(20, 17, 14), 0x3c3b45, [0, cy + 8, kz], 0, 1, 1, .1);
  for (const [x, z] of [[-10, kz - 7], [10, kz - 7], [-10, kz + 7], [10, kz + 7]]) { g.add('m', G.cyl(1.8, 1.9, 21, 8), st, [x, cy + 10, z]); g.add('m', G.cone(2.3, 4, 8), 0x33283f, [x, cy + 22.5, z]); }
  g.add('m', G.cyl(3.4, 3.8, 12, 10), st, [0, cy + 22, kz]); g.add('m', G.cone(4.3, 11, 10), 0x2c2236, [0, cy + 33.5, kz]);
  for (let i = 0; i < 5; i++) g.add('g', G.box(.9, 1.6, .1), i % 2 ? 0xb070ff : 0xffa850, [-6 + i * 3, cy + 11, kz + 7.05], 0, 1, 1.8);
  g.add('m', G.box(4, 5.5, .3), 0x0c0a0e, [0, cy + 2.6, kz + 7.1]);
  for (const s of [-1, 1]) { g.add('m', G.box(1.8, 7, .1), 0x6e1420, [s * 5.2, cy + 9, kz + 7.15], 0, 1, 1, .05); g.add('k', G.cone(.5, .8, 5), 0xd4a640, [s * 5.2, cy + 10.5, kz + 7.22], [Math.PI / 2, 0, 0]); }
  for (let x = -10; x <= 10; x += 2) for (const z of [kz - 7, kz + 7]) obst(x, z, 1.5);
  for (let z = kz - 7; z <= kz + 7; z += 2) for (const x of [-10, 10]) obst(x, z, 1.5);
  // tron i braseros del pati
  { const tz = kz + 9.5; g.add('m', G.box(3, .6, 2.6), 0x2a2830, [0, cy + .3, tz]); g.add('k', G.box(1.8, 1, 1.4), 0x2c2832, [0, cy + 1.1, tz]); g.add('k', G.box(2, 3.6, .4), 0x2c2832, [0, cy + 2.4, tz - .6]);
    for (let i = -2; i <= 2; i++) g.add('k', G.cone(.15, .8 - Math.abs(i) * .1, 4), 0xd4a640, [i * .4, cy + 4.5 - Math.abs(i) * .1, tz - .6]); obst(0, tz, 1.6); }
  brazier(g, -12, C.z + 14, cy); brazier(g, 12, C.z + 14, cy); brazier(g, -12, C.z - 2, cy); brazier(g, 12, C.z - 2, cy);
  // estàtues a l'exterior de la porta
  for (const s of [-1, 1]) { const x = s * 10, z = Sz + 8, y = H(x, z); g.add('m', G.box(2, 1.2, 2), st2, [x, y + .6, z]); g.add('m', G.cyl(.5, .4, 2, 8), 0x5a5a62, [x, y + 2.2, z]); g.add('m', G.sph(.4, 8, 6), 0x5a5a62, [x, y + 3.5, z]); g.add('m', G.box(.12, 3.2, .3), 0x5a5a62, [x - s * .7, y + 2.8, z + .4]); obst(x, z, 1.4); }
  g.toScene();
  // orbe maleït (visible de lluny: sense boira)
  const orbM = new THREE.Mesh(G.ico(1.4, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.5, 1.2, 6), fog: false })); orbM.position.set(0, cy + 40.5, kz); sc.add(orbM); CASTLE.orb = orbM;
  const orbH = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: new THREE.Color(1.2, .3, 2), blending: THREE.AdditiveBlending, fog: false, depthWrite: false, transparent: true })); orbH.scale.setScalar(24); orbH.position.copy(orbM.position); sc.add(orbH); CASTLE.orbH = orbH;
  CASTLE.orbE = emit(0, cy + 38, kz, 0xb060ff, 80, 60, .2);
  // reixat de la porta
  const pg = new GB(); for (let i = -4; i <= 4; i++) pg.add('k', G.box(.18, 7, .18), 0x1e1e24, [i * .95, 3.5, 0]); for (let j = 0; j < 5; j++) pg.add('k', G.box(9, .16, .16), 0x1e1e24, [0, .6 + j * 1.5, 0]); for (let i = -4; i <= 4; i++) pg.add('k', G.cone(.14, .4, 4), 0x1e1e24, [i * .95, -.15, 0], [Math.PI, 0, 0]);
  const gate = new THREE.Group(); gate.position.set(0, cy - .4, Sz); pg.toScene(gate); sc.add(gate); CASTLE.gate = gate;
  for (let x = -4.4; x <= 4.4; x += 1.4) CASTLE.gateObs.push(obst(x, Sz, 1.4, 'gate'));
}
