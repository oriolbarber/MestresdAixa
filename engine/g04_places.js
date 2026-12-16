/* ==========================================================================
   g04 · PECES: col·locador, foc, cases, fanals, bótes, caixes, tendes i columnes
   (els llocs de GRYMBEL, fogueres i castell: games/grymbel/g04_places.js)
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
