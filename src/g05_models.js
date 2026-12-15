/* ==========================================================================
   g05 · MODELS 3D ARTICULATS (peces fusionades per articulació → poques crides de dibuix)
   Els quatre personatges de l'alumne (follet, bruixa, cavaller ardent i trol violeta) es mantenen i s'amplien.
   ========================================================================== */
class Rig {
  constructor() { this.order = []; this.par = {}; this.pos = {}; this.gb = new GB(); }
  piv(n, p, x, y, z) { this.order.push(n); this.par[n] = p; this.pos[n] = [x, y, z]; return this; }
  a(pv, mat, geo, col, p, r, s, mul) { this.gb.add(pv + '|' + mat, geo, col, p, r, s, mul); return this; }
  seg(pv, mat, p1, p2, rad, col, rad2) { const S = segR(p1, p2); return this.a(pv, mat, G.cyl(rad2 ?? rad, rad, S.L, 6), col, S.mid, S.r); }
  build(kind) {
    const N = { root: new THREE.Group() }; N.root.name = 'root';
    for (const n of this.order) { const g = new THREE.Group(); g.name = n; g.position.fromArray(this.pos[n]); N[this.par[n]].add(g); N[n] = g; }
    for (const k of Object.keys(this.gb.b)) { const [pv, mk] = k.split('|'), geo = this.gb.merged(k); if (!geo) continue; const m = new THREE.Mesh(geo, MAT[mk]); m.castShadow = mk === 'm' || mk === 'k'; m.userData.mk = mk; N[pv].add(m); }
    N.root.userData.kind = kind; return N.root;
  }
}
const MB = {}, MODELS = {};
const getModel = k => MODELS[k] || (MODELS[k] = MB[k]());
function inst(k) { const root = getModel(k).clone(true), pv = {}, meshes = []; root.traverse(o => { if (o.isMesh) meshes.push(o); else pv[o.name] = o; }); return { root, pv, meshes, kind: root.userData.kind, key: k }; }
const PI = Math.PI;

/* ----- Cos humanoide base ----- */
function hum(r, o) {
  const sk = o.skin ?? 0xd9a77e, wd = o.wide ?? 1, sl = o.sleeve ?? o.top;
  r.piv('hip', 'root', 0, 1, 0).piv('torso', 'hip', 0, .08, 0).piv('head', 'torso', 0, .78, 0).piv('armR', 'torso', -.38 * wd, .64, 0).piv('armL', 'torso', .38 * wd, .64, 0)
    .piv('hR', 'armR', 0, -.66, .03).piv('hL', 'armL', 0, -.66, .03).piv('legR', 'hip', -.16 * wd, 0, 0).piv('legL', 'hip', .16 * wd, 0, 0);
  r.a('hip', 'm', G.box(.5 * wd, .28, .3), o.pants, [0, 0, 0]); r.a('hip', 'm', G.box(.54 * wd, .09, .34), o.belt ?? 0x3a2a1c, [0, .13, 0]); r.a('hip', 'k', G.box(.1, .09, .05), 0xc9a24a, [0, .13, .17]);
  r.a('torso', 'm', G.cyl(.31 * wd, .26 * wd, .68, 8), o.top, [0, .36, 0], 0, [1, 1, .72]); r.a('torso', 'm', G.cyl(.09, .11, .16, 6), sk, [0, .72, 0]);
  for (const L of ['legR', 'legL']) { r.a(L, 'm', G.cyl(.125, .1, .78, 7), o.pants, [0, -.4, 0]); r.a(L, 'm', G.cyl(.12, .13, .32, 7), o.boots, [0, -.78, 0]); r.a(L, 'm', G.box(.2, .12, .34), o.boots, [0, -.93, .05]); }
  for (const [A, h] of [['armR', 'hR'], ['armL', 'hL']]) { r.a(A, 'm', G.sph(.13, 8, 6), sl, [0, -.02, 0]); r.a(A, 'm', G.cyl(.1, .085, .6, 7), sl, [0, -.32, 0]); r.a(h, 'm', G.sph(.085, 7, 5), o.hands ?? sk, [0, 0, 0]); }
  if (o.robe) { const L = o.robeLen ?? .95; r.a('hip', 'm', G.cyl(.3 * wd, .52 * wd, L, 10), o.robe, [0, -L / 2 + .06, 0]); }
  r.a('head', 'm', G.sph(.24, 10, 8), sk, [0, .2, 0], 0, [1, 1.06, 1]);
  for (const s of [-1, 1]) r.a('head', 'm', G.sph(.06, 6, 4), sk, [s * .235, .19, 0], 0, [.5, 1, .8]);
  if (!o.noFace) { for (const s of [-1, 1]) r.a('head', 'm', G.box(.09, .022, .03), o.hairC ?? 0x3a2414, [s * .085, .275, .21], [0, 0, s * (o.brow ?? -.12)]); r.a('head', 'm', G.sph(.08, 7, 5), sk, [0, .07, .17], 0, [1.1, .7, .8]); }
  if (!o.noFace) { const ge = o.glowEyes; for (const s of [-1, 1]) r.a('head', ge ? 'g' : 'm', G.sph(.036, 6, 4), ge ?? o.eyes ?? 0x1a1410, [s * .085, .22, .205], 0, 1, ge ? 3 : 1); r.a('head', 'm', G.cone(.04, .1, 4), sk, [0, .17, .25], [PI / 2, 0, 0]); r.a('head', 'm', G.box(.1, .02, .02), 0x5a2a22, [0, .09, .225]); }
  const hc = o.hairC ?? 0x3a2414;
  if (o.hair === 'short' || o.hair === 'long' || o.hair === 'bun') r.a('head', 'm', G.hsph(.255, 10, 4), hc, [0, .22, -.015], [-.15, 0, 0]);
  if (o.hair === 'long') { r.a('head', 'm', G.box(.44, .55, .12), hc, [0, .05, -.17]); for (const s of [-1, 1]) r.a('head', 'm', G.box(.08, .4, .14), hc, [s * .22, .1, -.04]); }
  if (o.hair === 'bun') r.a('head', 'm', G.sph(.12, 8, 6), hc, [0, .36, -.17]);
  if (o.beard) { r.a('head', 'm', G.cone(.17, o.beardLen ?? .32, 7), o.beard, [0, .02 - (o.beardLen ?? .32) / 2 + .1, .15], [PI, 0, 0], [1, 1, .7]); r.a('head', 'm', G.box(.22, .05, .06), o.beard, [0, .12, .22]); }
}
const cape = (r, col, len = 1.28, w = .62) => { r.piv('cape', 'torso', 0, .66, -.21); r.a('cape', 'm', G.box(w, len, .05), col, [0, -len / 2, 0]); };

/* ----- CLASSES JUGABLES ----- */
MB.caballero = () => { const r = new Rig(), st = 0xbac4d2;
  hum(r, { top: 0x2f4f9a, pants: 0x4a4f5a, boots: 0x8a93a3, sleeve: 0x8a93a3, hands: 0x8a93a3, noFace: true });
  r.a('torso', 'k', G.cyl(.33, .28, .46, 8), st, [0, .5, 0], 0, [1, 1, .76]); r.a('torso', 'm', G.box(.36, .5, .04), 0x2f4f9a, [0, .15, .225]); r.a('torso', 'k', G.box(.06, .26, .02), 0xd4ad5a, [0, .3, .25]); r.a('torso', 'k', G.box(.2, .06, .02), 0xd4ad5a, [0, .34, .25]);
  for (const A of ['armR', 'armL']) { r.a(A, 'k', G.sph(.18, 8, 6), st, [0, .02, 0], 0, [1.15, .85, 1.05]); r.a(A, 'k', G.cyl(.115, .1, .28, 7), st, [0, -.45, 0]); }
  for (const L of ['legR', 'legL']) r.a(L, 'k', G.cyl(.135, .12, .38, 7), st, [0, -.6, 0]);
  r.a('head', 'k', G.cyl(.27, .27, .34, 10), 0xc8d0dc, [0, .2, 0]); r.a('head', 'k', G.hsph(.27, 10, 4), 0xc8d0dc, [0, .37, 0]); r.a('head', 'm', G.box(.32, .045, .06), 0x050505, [0, .23, .255]); r.a('head', 'k', G.box(.04, .2, .06), 0xc8d0dc, [0, .13, .27]);
  r.a('head', 'm', G.cone(.08, .55, 5), 0x3a6fe0, [0, .66, -.08], [-.5, 0, 0]); r.a('head', 'm', G.cone(.07, .45, 5), 0x2a55c0, [0, .58, -.26], [-1.1, 0, 0]);
  r.piv('shield', 'hL', 0, 0, 0); r.a('shield', 'k', G.box(.58, .74, .07), st, [.04, .02, .14]); r.a('shield', 'm', G.box(.48, .62, .03), 0x2f4f9a, [.04, .02, .185]); r.a('shield', 'k', G.box(.08, .52, .02), 0xd4ad5a, [.04, .02, .2]); r.a('shield', 'k', G.box(.38, .08, .02), 0xd4ad5a, [.04, .1, .2]);
  cape(r, 0x24407e); return r.build('bi'); };
MB.guerrero = () => { const r = new Rig();
  hum(r, { skin: 0xc98f68, top: 0x6b4a2f, pants: 0x4a3a2a, boots: 0x5a4030, sleeve: 0xc98f68, hair: 'long', hairC: 0xa0522d, beard: 0xb0602a, beardLen: .42, wide: 1.12 });
  for (const A of ['armR', 'armL']) { r.a(A, 'm', G.ico(.21, 0), 0x7a5a3a, [0, .05, 0], 0, [1.25, .8, 1.2]); r.a(A, 'm', G.cyl(.105, .095, .22, 7), 0x5a3a22, [0, -.5, 0]); }
  r.a('torso', 'm', G.box(.09, .8, .42), 0x3a2a1c, [0, .38, 0], [0, 0, .62]); r.a('torso', 'm', G.cyl(.36, .3, .14, 9), 0x7a5a3a, [0, .66, 0]);
  r.a('head', 'k', G.hsph(.265, 10, 4), 0x8a8f98, [0, .27, 0]); r.a('head', 'k', G.cyl(.27, .27, .08, 10), 0x6a6f78, [0, .28, 0]);
  for (const s of [-1, 1]) { r.seg('head', 'm', [s * .22, .34, 0], [s * .44, .52, -.04], .07, 0xe8dcc0, .035); r.seg('head', 'm', [s * .44, .52, -.04], [s * .48, .72, -.02], .035, 0xe8dcc0, .01); }
  r.a('hip', 'm', G.cyl(.3, .4, .42, 8), 0x5a3a22, [0, -.2, 0]); r.a('hip', 'm', G.sph(.06, 6, 4), 0xe8dcc0, [0, .14, .19]);
  return r.build('bi'); };
MB.arquero = () => { const r = new Rig(), hood = 0x2f5a2c;
  hum(r, { top: 0x4f7a3a, pants: 0x3a3424, boots: 0x4a3424, sleeve: 0x4f7a3a, hands: 0x5a3a22, hair: 'short', hairC: 0x6a4a2a });
  r.a('torso', 'm', G.cyl(.325, .275, .5, 8), 0x6a4a2a, [0, .32, 0], 0, [1, 1, .74]); r.a('torso', 'm', G.cyl(.16, .18, .12, 8), 0x7fc06a, [0, .7, 0]);
  r.a('head', 'm', G.hsph(.3, 10, 5), hood, [0, .2, -.03], [-.2, 0, 0], [1, 1.25, 1.12]); r.a('head', 'm', G.cone(.16, .42, 6), hood, [0, .36, -.26], [-1.25, 0, 0]);
  r.a('torso', 'm', G.cyl(.1, .09, .72, 7), 0x5a3a22, [.15, .42, -.27], [0, 0, .35]);
  for (let i = 0; i < 4; i++) r.a('torso', 'm', G.cone(.045, .16, 3), i % 2 ? 0xc0392b : 0xe8e0d0, [.27 + i * .02, .8 + i * .015, -.27 + (i - 1.5) * .03], [0, 0, .35]);
  r.a('armL', 'm', G.cyl(.11, .1, .25, 7), 0x5a3a22, [0, -.48, 0]); cape(r, hood, 1.2, .58); return r.build('bi'); };
MB.mago = () => { const r = new Rig(), hat = 0x2a1a4a;
  hum(r, { top: 0x4a2f80, pants: 0x3a2266, boots: 0x2a1a40, sleeve: 0x4a2f80, robe: 0x4a2f80, robeLen: .98, hair: 'long', hairC: 0xd8d8e0, beard: 0xe8e8f0, beardLen: .58, belt: 0xc9a24a });
  for (const A of ['armR', 'armL']) r.a(A, 'm', G.cyl(.1, .2, .38, 8), 0x4a2f80, [0, -.5, 0]);
  r.a('head', 'm', G.cyl(.47, .47, .04, 14), hat, [0, .37, 0]); r.a('head', 'm', G.cone(.28, .78, 10), hat, [0, .74, -.02], [-.14, 0, 0]); r.a('head', 'm', G.cone(.13, .42, 8), hat, [0, 1.17, -.16], [-.65, 0, 0]);
  r.a('head', 'm', G.cyl(.29, .29, .08, 12), 0xc9a24a, [0, .43, 0]); r.a('head', 'g', G.oct(.055), 0xffe080, [.13, .62, .2], 0, 1, 3); r.a('head', 'g', G.oct(.04), 0xffe080, [-.1, .8, .14], 0, 1, 3);
  r.a('torso', 'k', G.cyl(.2, .24, .08, 10), 0xc9a24a, [0, .68, 0]); return r.build('bi'); };
MB.picaro = () => { const r = new Rig(), hood = 0x1e1e26;
  hum(r, { top: 0x2a2a33, pants: 0x22222a, boots: 0x1a1a20, sleeve: 0x2a2a33, hands: 0x1a1a20, noFace: true });
  r.a('head', 'm', G.hsph(.295, 10, 5), hood, [0, .2, -.03], [-.2, 0, 0], [1, 1.25, 1.12]); r.a('head', 'm', G.cone(.15, .4, 6), hood, [0, .35, -.26], [-1.25, 0, 0]);
  r.a('head', 'm', G.cyl(.252, .23, .17, 10), hood, [0, .1, .01]); for (const s of [-1, 1]) r.a('head', 'g', G.sph(.032, 5, 4), 0xffd860, [s * .085, .23, .23], 0, 1, 3);
  r.a('torso', 'm', G.box(.62, .1, .44), 0xd6c24e, [0, .06, 0], [0, 0, .25]); r.piv('scarf', 'torso', .12, .7, -.2); r.a('scarf', 'm', G.box(.1, .55, .03), 0xd6c24e, [0, -.27, 0]);
  r.a('hip', 'm', G.box(.14, .14, .1), 0x4a3424, [.24, 0, .1]); r.a('hip', 'm', G.box(.14, .14, .1), 0x4a3424, [-.24, 0, .1]);
  for (const L of ['legR', 'legL']) r.a(L, 'm', G.sph(.1, 6, 4), 0x3a3a44, [0, -.42, .08]);
  r.piv('off', 'hL', 0, 0, 0); r.a('off', 'k', G.box(.05, .02, .42), 0xb0b8c4, [0, 0, .3]); r.a('off', 'k', G.box(.18, .03, .04), 0x8a7a50, [0, 0, .08]);
  return r.build('bi'); };
MB.druida = () => { const r = new Rig();
  hum(r, { top: 0x5a4a2e, pants: 0x3a3424, boots: 0x3a2a1c, sleeve: 0x4a5a2e, robe: 0x4a5a2e, robeLen: .9, hair: 'long', hairC: 0x6a4a2a, beard: 0x6a5a3a, beardLen: .3 });
  r.a('torso', 'm', G.cyl(.39, .43, .2, 9), 0x2f5a2a, [0, .62, 0]);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; r.a('torso', 'm', G.cone(.09, .3, 3), i % 2 ? 0x3a7a3a : 0x4f8a3a, [Math.cos(a) * .4, .55, Math.sin(a) * .3], [Math.sin(a) * .5 + PI, 0, -Math.cos(a) * .5]); }
  r.a('head', 'm', G.cyl(.26, .26, .06, 10), 0x5a3a22, [0, .36, 0]);
  for (const s of [-1, 1]) { r.seg('head', 'm', [s * .18, .38, 0], [s * .36, .7, -.05], .035, 0x9a7a5a, .022); r.seg('head', 'm', [s * .28, .56, -.03], [s * .48, .62, .08], .025, 0x9a7a5a, .012); r.seg('head', 'm', [s * .36, .7, -.05], [s * .42, .86, -.12], .022, 0x9a7a5a, .01); }
  r.a('torso', 'g', G.oct(.065), 0x4fd6a0, [0, .45, .2], 0, 1, 3); return r.build('bi'); };

/* ----- PERSONATGES DE L'ALUMNE ----- */
function goblin(r, o = {}) {
  const s = 0x7bc043, l = 0xa8dc5e;
  r.piv('hip', 'root', 0, .42, 0).piv('torso', 'hip', 0, 0, 0).piv('head', 'torso', 0, .9, 0).piv('armR', 'torso', -.44, .6, 0).piv('armL', 'torso', .44, .6, 0).piv('hR', 'armR', 0, -.52, .02).piv('hL', 'armL', 0, -.52, .02).piv('legR', 'hip', -.18, 0, 0).piv('legL', 'hip', .18, 0, 0);
  r.a('torso', 'm', G.sph(.42, 10, 8), l, [0, .3, .02], 0, [1, 1.05, .95]); r.a('torso', 'm', G.sph(.4, 10, 8), s, [0, .36, -.07], 0, [1.02, 1, .9]);
  r.a('hip', 'm', G.cyl(.3, .37, .22, 8), 0x6a4a2a, [0, -.02, 0]);
  r.a('head', 'm', G.sph(.32, 10, 8), s, [0, .12, 0]);
  for (const i of [-1, 1]) { r.a('head', 'm', G.cone(.17, .62, 4), s, [i * .5, .22, 0], [0, 0, -i * 1.25]); r.a('head', 'm', G.cone(.08, .4, 4), 0xd88a8a, [i * .46, .22, .05], [0, 0, -i * 1.25]);
    r.a('head', 'm', G.sph(.1, 8, 6), o.eye ?? 0xffffff, [i * .12, .18, .27]); r.a('head', o.glow ? 'g' : 'm', G.sph(.05, 6, 4), o.pupil ?? 0x111111, [i * .12, .18, .35], 0, 1, o.glow ? 2.5 : 1); r.a('head', 'm', G.sph(.07, 6, 4), 0xe0c040, [i * .2, .07, .26]); }
  r.a('head', 'm', G.sph(.075, 6, 5), s, [0, .1, .33], 0, [1, .9, 1.3]); r.a('head', 'm', G.box(.2, .06, .05), 0x111111, [0, 0, .3]); r.a('head', 'm', G.box(.14, .03, .05), 0xffffff, [0, .025, .32]);
  for (const i of [-1, 1]) r.a('head', 'm', G.cone(.025, .08, 4), 0xffffff, [i * .07, -.03, .32], [PI, 0, 0]);
  for (const [A, h] of [['armR', 'hR'], ['armL', 'hL']]) { r.a(A, 'm', G.cyl(.075, .06, .5, 6), s, [0, -.24, 0]); r.a(h, 'm', G.sph(.09, 6, 5), s, [0, 0, 0]); }
  for (const L of ['legR', 'legL']) { r.a(L, 'm', G.cyl(.1, .09, .35, 6), s, [0, -.17, 0]); r.a(L, 'm', G.box(.2, .08, .3), s, [0, -.38, .06]); }
}
MB.duende = () => { const r = new Rig(); goblin(r); return r.build('bi'); };
MB.goblinE = () => { const r = new Rig(); goblin(r, { eye: 0xffe14a, pupil: 0xff2a00, glow: 1 });
  r.a('hR', 'm', G.cyl(.03, .03, .16, 5), 0x3a2618, [0, 0, .04], [PI / 2, 0, 0]); r.a('hR', 'k', G.box(.06, .02, .38), 0x8a7a68, [0, 0, .3]); r.a('head', 'm', G.box(.5, .06, .06), 0x8a2a2a, [0, .3, .2], [-.3, 0, 0]); return r.build('bi'); };
MB.pip = () => { const r = new Rig(); goblin(r);
  r.a('head', 'm', G.cone(.3, .55, 8), 0xc0392b, [0, .5, -.04], [-.25, 0, 0]); r.a('head', 'm', G.sph(.07, 6, 5), 0xffffff, [0, .74, -.14]); r.a('head', 'm', G.cyl(.31, .31, .06, 10), 0xffffff, [0, .3, 0]);
  r.a('torso', 'm', G.box(.25, .2, .1), 0x6a4a2a, [-.3, .2, .3], [0, -.4, 0]); r.a('torso', 'm', G.box(.06, .7, .04), 0x4a3020, [.05, .45, .36], [0, 0, .7]); return r.build('bi'); };
function witch(r, o = {}) {
  const pu = o.robe ?? 0x3a2a63, gr = 0x7fc85a, gy = 0xc8c49a, hat = o.hat ?? 0x2a1f4a;
  r.piv('hip', 'root', 0, .55, 0).piv('torso', 'hip', 0, .87, 0).piv('head', 'torso', 0, .62, 0).piv('armR', 'torso', -.4, .48, 0).piv('armL', 'torso', .4, .48, 0).piv('hR', 'armR', 0, -.66, .02).piv('hL', 'armL', 0, -.66, .02).piv('legR', 'hip', -.15, 0, 0).piv('legL', 'hip', .15, 0, 0);
  r.a('hip', 'm', G.cyl(.28, .7, 1.2, 10), pu, [0, .45, 0]); r.a('torso', 'm', G.cyl(.32, .32, .16, 10), 0x15131c, [0, 0, 0]); r.a('torso', 'k', G.box(.14, .12, .05), 0xc8ccd4, [0, 0, .32]); r.a('torso', 'm', G.cyl(.3, .3, .45, 8), pu, [0, .3, 0]);
  r.a('head', 'm', G.sph(.25, 10, 8), gr, [0, .11, 0], 0, [1, 1.1, 1]); r.a('head', 'm', G.cone(.07, .26, 5), gr, [0, .06, .3], [1.3, 0, 0]);
  for (const s of [-1, 1]) { r.a('head', 'm', G.sph(.06, 6, 5), 0xffffff, [s * .1, .16, .22]); r.a('head', o.glow ? 'g' : 'm', G.sph(.03, 5, 4), o.glow ?? 0x111111, [s * .1, .16, .27], 0, 1, o.glow ? 3 : 1); r.a('head', 'm', G.box(.06, .6, .16), gy, [s * .24, -.09, -.02]); }
  r.a('head', 'm', G.box(.5, .6, .08), gy, [0, -.09, -.2]); r.a('head', 'm', G.cyl(.62, .62, .05, 12), hat, [0, .32, 0]); r.a('head', 'm', G.cone(.34, .7, 8), hat, [0, .71, 0]); r.a('head', 'm', G.cone(.14, .5, 6), hat, [.12, 1.16, 0], [0, 0, -.5]);
  r.a('head', 'm', G.cyl(.34, .36, .1, 10), 0x7a1f24, [0, .39, 0]); r.a('head', 'k', G.box(.14, .12, .03), 0xc8ccd4, [0, .39, .36]);
  for (const [A, h] of [['armR', 'hR'], ['armL', 'hL']]) { r.a(A, 'm', G.cyl(.09, .15, .6, 8), pu, [0, -.28, 0]); r.a(h, 'm', G.sph(.1, 6, 5), gr, [0, 0, 0]); for (let j = -1; j <= 1; j++) r.a(h, 'm', G.cone(.025, .22, 4), gr, [j * .05, -.15, 0], [PI, 0, 0]); }
  for (const L of ['legR', 'legL']) { for (let k = 0; k < 3; k++) r.a(L, 'm', G.cyl(.07, .07, .16, 7), k % 2 ? 0xf0f0f0 : 0x2aa8a0, [0, -.08 - .16 * k, 0]); r.a(L, 'm', G.box(.16, .1, .3), 0x2a2a30, [0, -.55, .06]); }
}
const staffIn = (r, h, orb, len = 1.9) => { r.a(h, 'm', G.cyl(.04, .05, len, 6), 0x4a3020, [0, len * .2, 0]); for (let i = 0; i < 3; i++) r.a(h, 'm', G.cone(.03, .25, 4), 0x4a3020, [Math.cos(i * 2.1) * .07, len * .7 + .05, Math.sin(i * 2.1) * .07], [Math.sin(i * 2.1) * .4, 0, -Math.cos(i * 2.1) * .4]); r.a(h, 'g', G.ico(.13, 1), orb, [0, len * .7 + .12, 0], 0, 1, 2.8); };
MB.bruja = () => { const r = new Rig(); witch(r); return r.build('bi'); };
MB.witchE = () => { const r = new Rig(); witch(r, { glow: 0x66ff66 }); staffIn(r, 'hR', 0x66ff66); return r.build('bi'); };
MB.morgana = () => { const r = new Rig(); witch(r, { glow: 0x88ff44, robe: 0x1f3a28, hat: 0x14201a });
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; r.a('head', 'g', G.cone(.05, .3, 4), 0x9aff6a, [Math.cos(a) * .35, .55, Math.sin(a) * .35], 0, 1, 2.5); }
  r.a('head', 'k', G.tor(.36, .03, 4, 14), 0xc9a24a, [0, .43, 0], [PI / 2, 0, 0]); cape(r, 0x14261a, 1.5, .8); r.pos.cape = [0, .4, -.3];
  staffIn(r, 'hR', 0x88ff44, 2.4); r.a('hL', 'g', G.ico(.16, 1), 0x66ff44, [0, -.1, .1], 0, 1, 2.5); return r.build('float'); };
function knight(r, o = {}) {
  const go = o.gold ?? 0xd9a441, gd = 0xb07d2a, re = o.red ?? 0xb8322a, dk = 0x3a3a44;
  r.piv('hip', 'root', 0, .75, 0).piv('torso', 'hip', 0, .37, 0).piv('head', 'torso', 0, .93, 0).piv('armR', 'torso', -.62, .78, 0).piv('armL', 'torso', .62, .78, 0).piv('hR', 'armR', 0, -.72, .02).piv('hL', 'armL', 0, -.72, .02).piv('legR', 'hip', -.22, 0, 0).piv('legL', 'hip', .22, 0, 0);
  r.a('hip', 'm', G.cyl(.42, .55, .5, 8), re, [0, .15, 0]); r.a('hip', 'm', G.box(.5, .7, .06), re, [0, 0, .3]); r.a('hip', 'm', G.box(.5, .7, .06), re, [0, 0, -.3]);
  r.a('torso', 'm', G.box(.9, .14, .55), re, [0, 0, 0]); r.a('torso', 'k', G.box(.85, .9, .5), go, [0, .43, 0]); r.a('torso', 'k', G.box(.3, .5, .05), gd, [0, .5, .26]);
  r.a('head', 'k', G.sph(.3, 10, 8), go, [0, .15, 0], 0, [1, 1.1, 1.05]); r.a('head', 'm', G.sph(.2, 8, 6), 0x55555f, [0, .27, -.02]); r.a('head', o.eyes ? 'g' : 'm', G.box(.34, .05, .05), o.eyes ?? 0x111111, [0, .15, .3], 0, 1, o.eyes ? 3 : 1); r.a('head', 'k', G.box(.06, .3, .34), go, [0, .4, .02]);
  r.a('head', 'm', G.cone(.06, .5, 5), re, [0, .55, -.15], [-1, 0, 0]);
  for (const i of [-1, 1]) r.a('torso', 'k', G.sph(.3, 8, 6), go, [i * .62, .83, 0], 0, [1, .7, .9]);
  for (const [A, h] of [['armR', 'hR'], ['armL', 'hL']]) { r.a(A, 'm', G.cyl(.13, .12, .6, 7), dk, [0, -.3, 0]); r.a(A, 'k', G.cyl(.16, .15, .32, 7), go, [0, -.5, 0]); r.a(h, 'm', G.sph(.14, 7, 5), dk, [0, 0, 0]); }
  r.piv('shield', 'hL', 0, 0, 0); r.a('shield', 'k', G.box(.06, .98, .68), go, [.26, .17, .12]); r.a('shield', 'm', G.box(.08, .84, .54), 0xc0392b, [.29, .17, .12]);
  r.piv('fl', 'shield', .42, .5, .12); r.a('fl', 'g', G.cone(.22, .7, 6), 0xff8a1a, [0, 0, 0], 0, 1, 2.4); r.a('fl', 'g', G.cone(.12, .45, 6), 0xffd23a, [0, -.05, 0], 0, 1, 3);
  for (const L of ['legR', 'legL']) { r.a(L, 'k', G.cyl(.15, .13, .7, 7), go, [0, -.3, 0]); r.a(L, 'k', G.box(.28, .15, .4), gd, [0, -.68, .06]); }
}
MB.caballero_ardiente = () => { const r = new Rig(); knight(r); return r.build('bi'); };
MB.knightE = () => { const r = new Rig(); knight(r, { eyes: 0xff7a1a });
  r.a('hR', 'm', G.cyl(.04, .04, 2.2, 5), 0x6a5a3a, [0, 0, .55], [PI / 2, 0, 0]); r.a('hR', 'k', G.cone(.1, .5, 4), 0xc8ccd6, [0, 0, 1.85], [PI / 2, 0, 0]); return r.build('bi'); };
MB.aldric = () => { const r = new Rig(); knight(r, { eyes: 0xff5a10, red: 0x7a1a16 }); cape(r, 0x6a1410, 1.5, 1); r.pos.cape = [0, .85, -.3];
  r.a('hR', 'm', G.cyl(.05, .05, .3, 6), 0x2a1a10, [0, 0, 0], [PI / 2, 0, 0]); r.a('hR', 'k', G.box(.5, .06, .08), 0xd4a640, [0, 0, .16]); r.a('hR', 'k', G.box(.14, .04, 1.5), 0x3a3030, [0, 0, .95]); r.a('hR', 'g', G.box(.09, .05, 1.45), 0xff6a1a, [0, 0, .95], 0, 1, 2.6);
  return r.build('bi'); };
function troll(r) {
  const sk = 0x4a3a6e, ha = 0x8e2fb0;
  r.piv('hip', 'root', 0, .95, 0).piv('torso', 'hip', 0, .1, 0).piv('head', 'torso', 0, 1.12, 0).piv('armR', 'torso', -.38, .85, 0).piv('armL', 'torso', .38, .85, 0).piv('hR', 'armR', 0, -1.15, .05).piv('hL', 'armL', 0, -1.15, .05).piv('legR', 'hip', -.2, 0, 0).piv('legL', 'hip', .2, 0, 0);
  r.a('hip', 'm', G.cyl(.28, .38, .4, 6), 0x5b6b2a, [0, .1, 0]); r.a('torso', 'm', G.cyl(.3, .24, 1, 7), sk, [0, .45, 0]); r.a('torso', 'm', G.sph(.36, 9, 7), sk, [0, .75, 0], 0, [1, 1, .72]);
  r.a('head', 'm', G.sph(.3, 10, 8), sk, [0, .08, 0], 0, [1, 1.05, 1]); r.a('head', 'm', G.sph(.1, 6, 5), sk, [0, .03, .3]);
  for (const i of [-1, 1]) { r.a('head', 'm', G.cone(.1, .4, 4), sk, [i * .36, .13, 0], [0, 0, -i * 1.3]); r.a('head', 'm', G.sph(.06, 6, 4), 0xd090d0, [i * .12, .13, .25]); r.a('head', 'm', G.sph(.03, 5, 4), 0x111111, [i * .12, .13, .3]); r.a('head', 'm', G.cone(.035, .14, 4), 0xe0d0a0, [i * .09, -.03, .3]); }
  for (let j = -2; j <= 2; j++) r.a('head', 'm', G.cone(.1, .85 - Math.abs(j) * .16, 4), ha, [j * .1, .43, -.05 - Math.abs(j) * .02], [-.2, 0, -j * .22]);
  for (const [A, h] of [['armR', 'hR'], ['armL', 'hL']]) { r.a(A, 'm', G.sph(.13, 7, 5), sk, [0, 0, 0]); r.a(A, 'm', G.cyl(.09, .065, 1, 6), sk, [0, -.5, 0]); r.a(A, 'm', G.sph(.13, 7, 5), sk, [0, -1.1, 0], 0, [.9, 1.5, .8]); }
  for (const L of ['legR', 'legL']) { r.a(L, 'm', G.cyl(.12, .09, .95, 6), sk, [0, -.47, 0]); r.a(L, 'm', G.box(.28, .1, .52), sk, [0, -.92, .12]); }
}
MB.troll = () => { const r = new Rig(); troll(r); return r.build('bi'); };
MB.trollE = () => { const r = new Rig(); troll(r); r.a('hR', 'm', G.cyl(.1, .2, 1.7, 7), 0x4a3424, [0, 0, .7], [PI / 2, 0, 0]); r.a('hR', 'm', G.sph(.14, 6, 4), 0x3a2818, [.1, .1, 1.2]); r.a('hR', 'm', G.sph(.12, 6, 4), 0x3a2818, [-.1, -.08, .9]); return r.build('bi'); };

/* ----- ENEMICS NOUS ----- */
function wolf(r, o = {}) {
  const f = o.fur ?? 0x5a5e66, dk = o.dark ?? 0x3a3d44, lt = o.light ?? 0x8a8e96, ey = o.eye ?? 0xffc030;
  r.piv('body', 'root', 0, .95, 0).piv('head', 'body', 0, .22, .78).piv('jaw', 'head', 0, -.08, .15).piv('tail', 'body', 0, .14, -.82).piv('lf', 'body', .22, -.12, .5).piv('rf', 'body', -.22, -.12, .5).piv('lb', 'body', .22, -.1, -.55).piv('rb', 'body', -.22, -.1, -.55);
  r.a('body', 'm', G.sph(.5, 10, 8), f, [0, 0, 0], 0, [.75, .72, 1.55]); r.a('body', 'm', G.sph(.44, 9, 7), lt, [0, -.05, .45], 0, [.85, .9, .8]); r.a('body', 'm', G.sph(.42, 9, 7), dk, [0, .12, -.1], 0, [.65, .55, 1.3]);
  for (let i = 0; i < (o.mane ?? 6); i++) r.a('body', 'm', G.cone(.1, .34 + (o.mane ? .2 : 0), 4), dk, [0, .3, .5 - i * .18], [-.6, 0, 0]);
  r.a('head', 'm', G.sph(.3, 9, 7), f, [0, 0, 0], 0, [.9, .85, 1.1]); r.a('head', 'm', G.box(.2, .17, .42), lt, [0, -.05, .36]); r.a('head', 'm', G.sph(.06, 5, 4), 0x111111, [0, .0, .58]);
  for (const s of [-1, 1]) { r.a('head', 'm', G.cone(.09, .28, 4), dk, [s * .15, .28, -.04]); r.a('head', 'g', G.sph(.045, 5, 4), ey, [s * .12, .08, .22], 0, 1, 3); }
  r.a('jaw', 'm', G.box(.16, .06, .32), dk, [0, -.03, .17]); r.a('jaw', 'm', G.cone(.02, .06, 3), 0xffffff, [.05, .02, .3]); r.a('jaw', 'm', G.cone(.02, .06, 3), 0xffffff, [-.05, .02, .3]);
  r.a('tail', 'm', G.cone(.12, .8, 6), f, [0, -.17, -.36], [-2.0, 0, 0]);
  for (const L of ['lf', 'rf', 'lb', 'rb']) { r.a(L, 'm', G.cyl(.085, .06, .85, 6), L[1] === 'b' ? f : lt, [0, -.42, 0]); r.a(L, 'm', G.sph(.08, 5, 4), dk, [0, -.86, .05]); }
}
MB.wolf = () => { const r = new Rig(); wolf(r); return r.build('quad'); };
MB.alpha = () => { const r = new Rig(); wolf(r, { fur: 0xb8bcc6, dark: 0x6a6e78, light: 0xe0e4ec, eye: 0xff2a1a, mane: 9 });
  for (let i = 0; i < 5; i++) r.a('body', 'm', G.box(.03, .5, .12), 0x3a3d44, [.32, .05, .2 - i * .2], [0, 0, .3]); r.a('head', 'm', G.box(.02, .25, .04), 0x8a1a1a, [.14, .14, .18], [0, 0, .6]); return r.build('quad'); };
MB.spider = () => { const r = new Rig(), b = 0x1c1622, b2 = 0x2a1f36;
  r.piv('body', 'root', 0, .75, 0); r.a('body', 'm', G.sph(.42, 10, 7), b, [0, 0, .3], 0, [1, .7, 1.1]); r.a('body', 'm', G.sph(.6, 10, 8), b2, [0, .18, -.55], 0, [1, .85, 1.25]);
  for (let i = 0; i < 5; i++) r.a('body', 'g', G.sph(.07, 5, 4), 0xb04aff, [(i % 2 ? .18 : -.18) * (i > 2 ? .5 : 1), .62, -.3 - i * .16], 0, 1, 2.4);
  for (let i = 0; i < 8; i++) r.a('body', 'g', G.sph(.035, 4, 3), 0xff2a2a, [(i % 4 - 1.5) * .07, .12 + (i > 3 ? .07 : 0), .74], 0, 1, 3);
  for (const s of [-1, 1]) r.a('body', 'm', G.cone(.04, .2, 4), 0x0a0a0a, [s * .08, -.12, .72], [PI + .3, 0, 0]);
  const zs = [.5, .2, -.12, -.42];
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const n = 'l' + i + (s > 0 ? 'L' : 'R'); r.piv(n, 'body', s * .28, 0, zs[i] * .5 + .15); const z = zs[i] * .6; r.seg(n, 'm', [0, 0, 0], [s * .62, .45, z], .05, b, .04); r.seg(n, 'm', [s * .62, .45, z], [s * 1.05, -.75, z * 1.7], .04, b2, .015); }
  return r.build('spider'); };
MB.skeleton = () => { const r = new Rig(), bn = 0xd8d4c0;
  r.piv('hip', 'root', 0, 1, 0).piv('torso', 'hip', 0, .08, 0).piv('head', 'torso', 0, .8, 0).piv('armR', 'torso', -.3, .66, 0).piv('armL', 'torso', .3, .66, 0).piv('hR', 'armR', 0, -.66, .03).piv('hL', 'armL', 0, -.66, .03).piv('legR', 'hip', -.13, 0, 0).piv('legL', 'hip', .13, 0, 0);
  r.a('hip', 'm', G.box(.36, .14, .2), bn, [0, 0, 0]); r.a('torso', 'm', G.cyl(.04, .05, .72, 5), bn, [0, .36, -.06]);
  for (let i = 0; i < 4; i++) r.a('torso', 'm', G.tor(.2 - i * .02, .024, 4, 10, PI * 1.5), bn, [0, .26 + i * .12, .0], [PI / 2, 0, -PI * .25]);
  r.a('torso', 'm', G.box(.56, .05, .06), bn, [0, .66, -.04]);
  r.a('head', 'm', G.sph(.22, 9, 7), bn, [0, .2, 0], 0, [.92, 1, 1]); r.a('head', 'm', G.box(.2, .07, .16), bn, [0, .03, .08]);
  for (const s of [-1, 1]) { r.a('head', 'm', G.sph(.06, 5, 4), 0x111111, [s * .08, .22, .16]); r.a('head', 'g', G.sph(.035, 5, 4), 0x66d9ff, [s * .08, .22, .19], 0, 1, 3); }
  r.a('head', 'm', G.hsph(.25, 10, 4), 0x24222a, [0, .22, -.04], [-.3, 0, 0], [1, 1.2, 1.1]);
  for (const [A, h] of [['armR', 'hR'], ['armL', 'hL']]) { r.a(A, 'm', G.sph(.06, 5, 4), bn, [0, 0, 0]); r.a(A, 'm', G.cyl(.035, .03, .62, 5), bn, [0, -.32, 0]); r.a(h, 'm', G.sph(.05, 5, 4), bn, [0, 0, 0]); }
  for (const L of ['legR', 'legL']) { r.a(L, 'm', G.cyl(.045, .035, .86, 5), bn, [0, -.43, 0]); r.a(L, 'm', G.box(.12, .06, .22), bn, [0, -.94, .05]); }
  r.piv('cape', 'torso', 0, .66, -.16); r.a('cape', 'm', G.box(.5, 1.1, .04), 0x24222a, [0, -.55, 0]);
  bowIn(r, 'hL', 0x5a3a22, 0xd8d4c0); return r.build('bi'); };
function bowIn(r, h, col, str) {
  const P = t => [0, t * .74, (1 - t * t) * .26 + .04];
  for (let i = 0; i < 6; i++) { const a = P(-1 + i / 3), b = P(-1 + (i + 1) / 3); r.seg(h, 'm', a, b, .03, col, .03); }
  r.seg(h, 'm', [0, -.72, .05], [0, .72, .05], .006, str);
}
MB.orc = () => { const r = new Rig(), sk = 0x4f6e3c;
  hum(r, { skin: sk, top: sk, pants: 0x3a2a1a, boots: 0x2a2018, sleeve: sk, hair: 'bald', wide: 1.3, glowEyes: 0xff3a1a, belt: 0x2a1a10 });
  for (const s of [-1, 1]) r.a('head', 'm', G.cone(.035, .14, 4), 0xf0e8d0, [s * .08, .1, .22], [-.2, 0, 0]);
  r.a('head', 'm', G.box(.36, .07, .1), sk, [0, .28, .18]); r.a('head', 'm', G.cone(.08, .3, 5), 0x111111, [0, .52, -.12], [-.4, 0, 0]);
  r.a('armR', 'k', G.sph(.2, 7, 5), 0x5a5a62, [0, .04, 0], 0, [1.2, .8, 1.1]); for (let i = 0; i < 3; i++) r.a('armR', 'k', G.cone(.05, .2, 4), 0x8a8a92, [-.05 - i * .04, .18, -.08 + i * .08], [0, 0, .5]);
  r.a('hip', 'm', G.box(.32, .45, .05), 0x5a3a22, [0, -.25, .17]); r.a('torso', 'm', G.tor(.28, .025, 4, 12), 0xe8e0d0, [0, .62, .04], [PI / 2 - .3, 0, 0]);
  r.a('hR', 'm', G.cyl(.05, .13, 1.15, 6), 0x4a3424, [0, 0, .5], [PI / 2, 0, 0]); for (let i = 0; i < 5; i++) r.a('hR', 'k', G.cone(.04, .14, 4), 0x9a9aa2, [Math.cos(i * 1.3) * .12, Math.sin(i * 1.3) * .12, .75 + i * .06], [0, 0, i * 1.3 - PI / 2]);
  return r.build('bi'); };
MB.ghost = () => { const r = new Rig(), c = 0x2c6a80;
  r.piv('hip', 'root', 0, 1.3, 0).piv('torso', 'hip', 0, 0, 0).piv('head', 'torso', 0, .72, 0).piv('armR', 'torso', -.4, .5, 0).piv('armL', 'torso', .4, .5, 0).piv('hR', 'armR', 0, -.6, 0).piv('hL', 'armL', 0, -.6, 0);
  r.a('torso', 'h', G.cone(.55, 1.9, 10), c, [0, -.35, 0], [PI, 0, 0]); r.a('torso', 'h', G.cyl(.32, .42, .6, 10), c, [0, .4, 0]);
  r.a('head', 'h', G.hsph(.34, 10, 5), c, [0, .02, -.02], 0, [1, 1.3, 1.1]); r.a('head', 'm', G.sph(.24, 8, 6), 0x020206, [0, .08, .1]);
  for (const s of [-1, 1]) r.a('head', 'g', G.sph(.045, 5, 4), 0x9af0ff, [s * .09, .12, .3], 0, 1, 3.5);
  for (const [A, h] of [['armR', 'hR'], ['armL', 'hL']]) { r.a(A, 'h', G.cone(.16, .65, 7), c, [0, -.3, 0], [PI, 0, 0]); for (let j = -1; j <= 1; j++) r.a(h, 'h', G.cone(.03, .25, 4), 0x9af0ff, [j * .05, -.08, 0], [PI, 0, 0]); }
  return r.build('ghost'); };
MB.king = () => { const r = new Rig(), ar = 0x2e2a34, go = 0xd4a640;
  hum(r, { skin: 0x1a1418, top: ar, pants: ar, boots: ar, sleeve: ar, hands: ar, noFace: true, wide: 1.2, belt: go });
  r.a('torso', 'k', G.cyl(.38, .3, .55, 8), ar, [0, .46, 0], 0, [1, 1, .78]); r.a('torso', 'k', G.box(.5, .06, .3), go, [0, .7, .12]); r.a('torso', 'k', G.box(.06, .4, .05), go, [0, .4, .28]);
  for (const [A, s] of [['armR', -1], ['armL', 1]]) { r.a(A, 'k', G.sph(.22, 8, 6), ar, [0, .03, 0], 0, [1.25, .9, 1.15]); for (let i = 0; i < 3; i++) r.a(A, 'k', G.cone(.06, .32, 4), go, [s * .08, .2, -.1 + i * .1], [0, 0, -s * .5]); r.a(A, 'k', G.cyl(.12, .11, .3, 7), go, [0, -.46, 0]); }
  for (let i = 0; i < 5; i++) { const a = -1 + i * .5; r.a('hip', 'k', G.box(.18, .4, .04), i % 2 ? go : ar, [Math.sin(a) * .3, -.22, Math.cos(a) * .2], [0, a, 0]); }
  r.a('head', 'k', G.cyl(.27, .25, .4, 10), ar, [0, .2, 0]); r.a('head', 'k', G.box(.4, .06, .08), go, [0, .2, .25]); for (const s of [-1, 1]) r.a('head', 'g', G.box(.08, .035, .04), 0xff8a2a, [s * .08, .26, .27], 0, 1, 4);
  r.a('head', 'g', G.cyl(.3, .29, .1, 12), go, [0, .45, 0], 0, 1, 3.6); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; r.a('head', 'g', G.cone(.06, .34, 4), go, [Math.cos(a) * .28, .65, Math.sin(a) * .28], 0, 1, 4.2); r.a('head', 'g', G.oct(.04), 0xff2a40, [Math.cos(a) * .3, .47, Math.sin(a) * .3], 0, 1, 3); }
  cape(r, 0x6a0f14, 1.6, .9); return r.build('bi'); };
/* ----- NPC ----- */
MB.marta = () => { const r = new Rig(); hum(r, { skin: 0xd8b08a, top: 0x5a3d2e, robe: 0x8a6a9c, robeLen: .98, sleeve: 0x8a6a9c, boots: 0x2a1a10, pants: 0x2a1a10, hair: 'bun', hairC: 0xb8b8c0 });
  r.a('torso', 'm', G.cyl(.37, .41, .3, 9), 0x5a3d2e, [0, .58, 0]); r.a('hip', 'm', G.box(.4, .8, .04), 0xc8bca0, [0, -.32, .31]); r.seg('hL', 'm', [0, -.9, .1], [0, .5, .05], .035, 0x5a3a22, .03); r.a('hL', 'm', G.sph(.06, 5, 4), 0x5a3a22, [0, .52, .05]);
  const m = r.build('bi'); m.userData.hunch = .3; return m; };
MB.bruno = () => { const r = new Rig(); hum(r, { skin: 0xc89070, top: 0x8a6a4a, pants: 0x4a3a2a, sleeve: 0xc89070, hair: 'bald', beard: 0x2a1a12, beardLen: .35, wide: 1.22, boots: 0x2a1a10 });
  r.a('torso', 'm', G.box(.5, .75, .05), 0x4a2e18, [0, .3, .24]); r.a('hip', 'm', G.box(.48, .55, .05), 0x4a2e18, [0, -.3, .2]);
  r.a('hR', 'm', G.cyl(.03, .03, .55, 5), 0x4a3020, [0, 0, .2], [PI / 2, 0, 0]); r.a('hR', 'k', G.box(.22, .12, .12), 0x3a3a42, [0, 0, .48]); return r.build('bi'); };
MB.lia = () => { const r = new Rig(); hum(r, { top: 0x3d6b4a, robe: 0x2d5a3a, robeLen: .95, sleeve: 0x3d6b4a, hair: 'long', hairC: 0x3a2418, boots: 0x2a1a10, pants: 0x2a1a10 });
  r.a('head', 'm', G.hsph(.3, 10, 5), 0x2d5a3a, [0, .2, -.03], [-.25, 0, 0], [1, 1.2, 1.12]); r.a('torso', 'm', G.box(.55, .75, .38), 0x6a4a2a, [0, .4, -.4]);
  for (let i = 0; i < 3; i++) r.a('torso', 'm', G.cyl(.08, .1, .22, 6), [0x8a5a3a, 0x5a6a8a, 0x8a3a3a][i], [-.16 + i * .16, .9, -.42]); r.a('torso', 'g', G.box(.12, .16, .12), 0xffc070, [.32, .05, -.4], 0, 1, 2.8);
  return r.build('bi'); };
MB.runa = () => { const r = new Rig(); hum(r, { top: 0x6e2233, robe: 0x6e2233, robeLen: .98, sleeve: 0x6e2233, hair: 'bun', hairC: 0x9a9aa2, boots: 0x1a1010, pants: 0x1a1010 });
  r.a('torso', 'm', G.cyl(.2, .26, .1, 10), 0xe8e0d0, [0, .7, 0]); r.a('torso', 'k', G.tor(.22, .02, 4, 12), 0xd4a640, [0, .58, .05], [PI / 2 - .35, 0, 0]);
  r.a('head', 'm', G.cyl(.34, .34, .03, 12), 0x24222a, [0, .38, 0]); r.a('head', 'm', G.cyl(.2, .22, .22, 10), 0x24222a, [0, .5, 0]); return r.build('bi'); };
MB.elyra = () => { const r = new Rig(); hum(r, { skin: 0xf0d0b8, top: 0xdcdcf0, robe: 0xe8e8ff, robeLen: 1.0, sleeve: 0xdcdcf0, hair: 'long', hairC: 0xe8c870, boots: 0xdcdcf0, pants: 0xdcdcf0 });
  r.a('head', 'm', G.box(.4, .9, .1), 0xe8c870, [0, -.2, -.2]); r.a('head', 'k', G.tor(.24, .02, 4, 14), 0xd8e0f0, [0, .38, 0], [PI / 2 - .2, 0, 0]); r.a('head', 'g', G.oct(.06), 0x7ab8ff, [0, .45, .22], 0, 1, 3.5);
  r.a('torso', 'h', G.sph(.9, 10, 8), 0x3a4a7a, [0, .2, 0]); return r.build('bi'); };
MB.vil1 = () => { const r = new Rig(); hum(r, { top: 0x6a5a3a, pants: 0x3a3a4a, boots: 0x2a1a10, hair: 'short', hairC: 0x3a2a1a }); r.a('head', 'm', G.cyl(.42, .42, .03, 12), 0x9a8a46, [0, .34, 0]); r.a('head', 'm', G.cone(.24, .3, 10), 0x9a8a46, [0, .5, 0]); return r.build('bi'); };
MB.vil2 = () => { const r = new Rig(); hum(r, { top: 0x7a3a3a, robe: 0x5a4a6a, robeLen: .95, pants: 0x2a1a10, boots: 0x2a1a10, hair: 'bun', hairC: 0x5a3a1a }); r.a('head', 'm', G.hsph(.27, 10, 4), 0xc8b890, [0, .24, -.03], [-.3, 0, 0]); return r.build('bi'); };

/* ----- ARMES (a la mà dreta; l'arc a l'esquerra) ----- */
const WEAP = {};
function weapon(id) {
  if (WEAP[id]) return WEAP[id].clone(true);
  const it = IT[id], gb = new GB(), c = it.c, glow = it.q >= 3, A = (k, ...x) => gb.add(k, ...x);
  switch (it.k) {
    case 'sword': case 'great': case 'dagger': {
      const L = it.k === 'great' ? 1.4 : it.k === 'dagger' ? .4 : .5 + it.r * .12, w = it.k === 'great' ? .15 : it.k === 'dagger' ? .06 : .085;
      A('m', G.cyl(.032, .032, it.k === 'great' ? .4 : .24, 6), 0x3a2618, [0, 0, 0], [PI / 2, 0, 0]); A('k', G.sph(.048, 6, 4), 0xc9a24a, [0, 0, it.k === 'great' ? -.22 : -.14]);
      A('k', G.box(it.k === 'great' ? .5 : .3, .05, .07), 0xc9a24a, [0, 0, .13]);
      A('k', G.box(w, .024, L), glow ? 0x5a5a62 : c, [0, 0, .15 + L / 2]); if (glow) A('g', G.box(w * .6, .03, L * .96), c, [0, 0, .15 + L / 2], 0, 1, 2.4);
      A(glow ? 'g' : 'k', G.cone(w * .5, .18, 4), c, [0, 0, .15 + L + .09], [PI / 2, PI / 4, 0], [1, 1, .35], glow ? 2.4 : 1); break; }
    case 'axe': A('m', G.cyl(.035, .04, 1.05, 6), 0x5a3a22, [0, 0, .3], [PI / 2, 0, 0]); A('k', G.box(.05, .36, .3), c, [0, .14, .7]); A('k', G.box(.06, .1, .12), 0x5a5a62, [0, -.08, .7]); break;
    case 'spear': A('m', G.cyl(.03, .03, 2.3, 6), 0x7a5a3a, [0, 0, .55], [PI / 2, 0, 0]); A('k', G.cone(.07, .38, 4), c, [0, 0, 1.88], [PI / 2, 0, 0]); A('m', G.box(.02, .2, .06), 0xc0392b, [0, -.1, 1.62]); break;
    case 'mace': A('m', G.cyl(.035, .035, .65, 6), 0x4a3424, [0, 0, .2], [PI / 2, 0, 0]); A('k', G.ico(.15, 0), c, [0, 0, .58]); for (let i = 0; i < 6; i++) { const a = i * 1.05; A('k', G.cone(.04, .16, 4), 0x9a9aa2, [Math.cos(a) * .15, Math.sin(a) * .15, .58], [0, 0, a - PI / 2]); } break;
    case 'hammer': A('m', G.cyl(.045, .05, 1.1, 6), 0x4a3424, [0, 0, .42], [PI / 2, 0, 0]); A('k', G.box(.44, .26, .26), c, [0, 0, .98]); A('k', G.box(.48, .1, .3), 0x5a5a62, [0, 0, .98]); break;
    case 'claw': for (let i = -1; i <= 1; i++) A('k', G.box(.02, .05, .46), c, [i * .06, 0, .26], [0, i * .12, 0]); A('m', G.box(.18, .1, .1), 0x4a3424, [0, 0, .02]); break;
    case 'tome': A('m', G.box(.5, .07, .36), 0x2a1430, [0, .05, .18], [-.3, 0, 0]); A('m', G.box(.46, .05, .33), 0xe8dcc0, [0, .09, .19], [-.3, 0, 0]); A('k', G.box(.06, .08, .38), 0xc9a24a, [0, .05, .18], [-.3, 0, 0]); A('g', G.oct(.07), c, [0, .28, .2], 0, 1, 3); A('g', G.box(.3, .01, .2), c, [0, .125, .2], [-.3, 0, 0], 1, 1.6); break;
    case 'staff': A('m', G.cyl(.04, .05, 1.9, 6), it.id === 'cetro' ? 0x2a3a22 : 0x5a3a22, [0, .3, 0]); for (let i = 0; i < 3; i++) A('m', G.cone(.03, .25, 4), 0x4a3020, [Math.cos(i * 2.1) * .07, 1.28, Math.sin(i * 2.1) * .07], [Math.sin(i * 2.1) * .4, 0, -Math.cos(i * 2.1) * .4]); A('g', G.ico(.13, 1), c, [0, 1.38, 0], 0, 1, 2.8); break;
    case 'bow': { const P = t => [0, t * .78, (1 - t * t) * .28 + .05]; for (let i = 0; i < 6; i++) { const S = segR(P(-1 + i / 3), P(-1 + (i + 1) / 3)); A(glow ? 'g' : 'm', G.cyl(.03, .03, S.L, 5), c, S.mid, S.r, 1, glow ? 2 : 1); } const S = segR([0, -.76, .06], [0, .76, .06]); A('m', G.cyl(.006, .006, S.L, 3), 0xe8e0d0, S.mid, S.r); break; }
  }
  const g = new THREE.Group(); for (const k of Object.keys(gb.b)) { const geo = gb.merged(k); if (!geo) continue; const m = new THREE.Mesh(geo, MAT[k]); m.castShadow = k !== 'g'; m.userData.mk = k; g.add(m); }
  g.userData.weap = 1; WEAP[id] = g; return g.clone(true);
}
// Peces d'armadura que es veuen al model del jugador
function armorPiece(id) {
  const it = IT[id]; if (!it) return null; const gb = new GB(), c = it.c, g = new THREE.Group();
  if (id === 'cuero') { for (const s of [-1, 1]) gb.add('m', G.box(.3, .12, .34), c, [s * .36, .7, 0], [0, 0, s * .3]); }
  else if (id === 'cota') { gb.add('k', G.cyl(.335, .3, .5, 9), c, [0, .3, 0], 0, [1, 1, .76]); }
  else if (id === 'capa_lobo') { gb.add('m', G.cyl(.36, .4, .2, 9), 0x6a6e78, [0, .64, 0]); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; gb.add('m', G.cone(.08, .26, 4), 0x8a8e96, [Math.cos(a) * .38, .6, Math.sin(a) * .3], [PI, 0, 0]); } }
  else { const gl = id === 'armadura_lunar' || id === 'armadura_ardiente'; for (const s of [-1, 1]) { gb.add('k', G.sph(.22, 8, 6), c, [s * .42, .68, 0], 0, [1.2, .8, 1.1]); if (gl) gb.add('g', G.box(.04, .04, .3), id === 'armadura_lunar' ? 0x8fb0ff : 0xff7a1a, [s * .5, .74, 0], 0, 1, 3); }
    gb.add('k', G.cyl(.34, .29, .52, 9), c, [0, .4, 0], 0, [1, 1, .78]); }
  for (const k of Object.keys(gb.b)) { const geo = gb.merged(k); if (!geo) continue; const m = new THREE.Mesh(geo, MAT[k]); m.castShadow = k !== 'g'; m.userData.mk = k; g.add(m); }
  g.userData.arm = 1; return g;
}
/* ----- Cofres i fragments ----- */
function mkChestModel(leg) {
  const r = new Rig(), w = leg ? 0x3a2a4a : 0x5a3a1c, b = leg ? 0xd4ad5a : 0x2a2a30;
  r.piv('lid', 'root', 0, .8, -.45);
  r.a('root', 'm', G.box(1.4, .8, .9), w, [0, .4, 0]); for (const x of [-.55, .55]) r.a('root', 'k', G.box(.1, .82, .92), b, [x, .4, 0]); r.a('root', 'g', G.box(.2, .26, .06), leg ? 0x8fd0ff : 0xffc94a, [0, .62, .46], 0, 1, 2.2);
  r.a('lid', 'm', G.cyl(.45, .45, 1.4, 10, 1), w, [0, 0, .45], [0, 0, PI / 2], [1, .65, 1]); for (const x of [-.55, .55]) r.a('lid', 'k', G.cyl(.47, .47, .1, 10), b, [x, 0, .45], [0, 0, PI / 2], [1, .67, 1]);
  return r.build('chest');
}
MB.chest = () => mkChestModel(0); MB.chestL = () => mkChestModel(1);
