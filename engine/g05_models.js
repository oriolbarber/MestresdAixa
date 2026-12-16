/* ==========================================================================
   g05 · MODELS 3D ARTICULATS (peces fusionades per articulació → poques crides de dibuix)
   Motor: Rig, registre MB, humanoide, capa, objectes a la mà i cofres. Models de GRYMBEL: games/grymbel/g05_models.js;
   armadura: modules/combat/g05_armor.js.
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
/* ----- Cofres i fragments ----- */
function mkChestModel(leg) {
  const r = new Rig(), w = leg ? 0x3a2a4a : 0x5a3a1c, b = leg ? 0xd4ad5a : 0x2a2a30;
  r.piv('lid', 'root', 0, .8, -.45);
  r.a('root', 'm', G.box(1.4, .8, .9), w, [0, .4, 0]); for (const x of [-.55, .55]) r.a('root', 'k', G.box(.1, .82, .92), b, [x, .4, 0]); r.a('root', 'g', G.box(.2, .26, .06), leg ? 0x8fd0ff : 0xffc94a, [0, .62, .46], 0, 1, 2.2);
  r.a('lid', 'm', G.cyl(.45, .45, 1.4, 10, 1), w, [0, 0, .45], [0, 0, PI / 2], [1, .65, 1]); for (const x of [-.55, .55]) r.a('lid', 'k', G.cyl(.47, .47, .1, 10), b, [x, 0, .45], [0, 0, PI / 2], [1, .67, 1]);
  return r.build('chest');
}
MB.chest = () => mkChestModel(0); MB.chestL = () => mkChestModel(1);
