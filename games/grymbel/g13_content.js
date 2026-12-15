/* ==========================================================================
   g13 · CONTINGUT NOU DE GRYMBEL
   Zona volcànica (Erm de Cendra), cementiri, enemics amb IA nova, dos caps,
   joies i materials, branca de talents de Mestria, inscripcions i còdex,
   clima dinàmic (pluja i tempestes) i atmosfera per zona.
   ========================================================================== */
const ASH = { x: -200, z: 32 }, CRYPT = { x: -28, z: -170 };

/* ----- Zones noves ----- */
ZONES.push({ k: 'ash', r: 52, x: ASH.x, z: ASH.z, n: ['Erm de Cendra', 'Yermo de Ceniza'], s: ['La terra encara crema', 'La tierra aún arde'] },
  { k: 'crypt', r: 24, x: CRYPT.x, z: CRYPT.z, n: ['Cementiri dels Reis Oblidats', 'Cementerio de los Reyes Olvidados'], s: ['Aquí els morts no descansen', 'Aquí los muertos no descansan'] });
BCOL.push([0x2b2522, 0x372c27, 0x1c1817]); GDENS.push(.03); GTINT.push(0x4a4436);

/* ----- Rareses, materials, joies i armes noves ----- */
RAR.push([['Mític', 'Mítico'], '#ff3a4a', 6]); RAR_CB.push('#ffffff'); POOL.push([]);
Object.assign(ICON, { tome: '📖', am: '❖', an: '◎', m: '⬢' });
const NEWIT = {
  ferro: { n: ['Lingot de ferro estel·lar', 'Lingote de hierro estelar'], t: 'm', q: 1, v: 30, x: ['Material per millorar equip a partir de +2', 'Material para mejorar equipo a partir de +2'] },
  essencia: { n: ['Essència d\'ombra', 'Esencia de sombra'], t: 'm', q: 3, v: 120, x: ['Material per a la millora final (+5)', 'Material para la mejora final (+5)'] },
  guadana: { n: ['Dalla del sepulturer', 'Guadaña del sepulturero'], t: 'w', q: 3, d: 20, s: 1.15, r: 4.2, k: 'spear', c: 0x9aa8b8, x: ['Gran abast', 'Gran alcance'] },
  espasa_obsidiana: { n: ['Espasa d\'obsidiana', 'Espada de obsidiana'], t: 'w', q: 4, d: 26, s: .95, r: 3.3, k: 'sword', c: 0xff5020, fire: 1, x: ['Crema els enemics', 'Quema a los enemigos'] },
  martell_ignarok: { n: ['Martell d\'Ignàrok', 'Martillo de Ignarok'], t: 'w', q: 5, d: 46, s: 1.5, r: 3.6, k: 'hammer', c: 0xff6a1a, fire: 1, v: 1500, x: ['Mític · ona de xoc de magma', 'Mítico · onda de choque de magma'] },
  basto_vesper: { n: ['Bàcul de Vèsper', 'Báculo de Vésper'], t: 'w', q: 5, d: 30, s: .8, r: 34, rg: 1, k: 'staff', c: 0xb07aff, ls: .05, v: 1500, x: ['Mític · roba vida', 'Mítico · roba vida'] },
  armadura_obsidiana: { n: ['Armadura d\'obsidiana', 'Armadura de obsidiana'], t: 'a', q: 4, df: 12, sp: .94, c: 0x2a2026 },
  tunica_ombra: { n: ['Túnica d\'ombra', 'Túnica de sombra'], t: 'a', q: 3, df: 5, sp: 1.1, c: 0x22202a },
  amulet_llop: { n: ['Amulet d\'ullal', 'Amuleto de colmillo'], t: 'am', q: 1, hp: .08 },
  amulet_saviesa: { n: ['Amulet del savi', 'Amuleto del sabio'], t: 'am', q: 2, mp: .15, cd: .05 },
  amulet_brasa: { n: ['Amulet de brasa', 'Amuleto de brasa'], t: 'am', q: 3, dm: .1, hp: .05 },
  cor_ignarok: { n: ['Cor d\'Ignàrok', 'Corazón de Ignarok'], t: 'am', q: 5, dm: .15, hp: .15, df: 3, v: 1500 },
  anell_coure: { n: ['Anell de coure', 'Anillo de cobre'], t: 'an', q: 0, df: 1 },
  anell_precisio: { n: ['Anell de precisió', 'Anillo de precisión'], t: 'an', q: 2, cr: .06 },
  anell_sang: { n: ['Anell de sang', 'Anillo de sangre'], t: 'an', q: 3, ls: .03, dm: .05 },
  anell_vesper: { n: ['Anell de Vèsper', 'Anillo de Vésper'], t: 'an', q: 5, cd: .2, mp: .25, cr: .05, v: 1500 },
};
Object.assign(IT, NEWIT);
for (const k in NEWIT) { const i = IT[k]; i.id = k; if (!i.v) i.v = [12, 35, 90, 240, 600, 1500][i.q] | 0; }
const MYTH_BOSS = ['cor_ignarok', 'anell_vesper', 'martell_ignarok', 'basto_vesper'], HERO_W = ['cetro_arcont', 'martell_cabdill', 'basto_refugi', 'grimori', 'fulla_eclipsi'];
BOSS_LOOT.push(...MYTH_BOSS);
POOL.forEach(p => p.length = 0); for (const k in IT) if (!BOSS_LOOT.includes(k) && !HERO_W.includes(k) && IT[k].t !== 'm') POOL[IT[k].q].push(k);
// bonificacions de joies (amulet + anell)
const ACC = k => { let s = 0; for (const id of [P.eq.am, P.eq.an]) if (id && IT[id]) s += IT[id][k] || 0; return s; };
const accTxt = i => [i.hp && `+${Math.round(i.hp * 100)}% ${OPT.lang === 'es' ? 'vida' : 'vida'}`, i.mp && `+${Math.round(i.mp * 100)}% ${OPT.lang === 'es' ? 'maná' : 'manà'}`, i.dm && `+${Math.round(i.dm * 100)}% ${OPT.lang === 'es' ? 'daño' : 'dany'}`,
  i.df && `+${i.df} ${OPT.lang === 'es' ? 'defensa' : 'defensa'}`, i.cr && `+${Math.round(i.cr * 100)}% ${OPT.lang === 'es' ? 'crítico' : 'crític'}`, i.ls && `${Math.round(i.ls * 100)}% ${OPT.lang === 'es' ? 'robo de vida' : 'robatori de vida'}`,
  i.cd && `-${Math.round(i.cd * 100)}% ${OPT.lang === 'es' ? 'recarga' : 'recàrrega'}`].filter(Boolean).join(' · ');

/* ----- Branca de talents nova: Mestria ----- */
BRANCH.push({ n: ['Mestria', 'Maestría'], c: '#ffc14a' });
TAL.push({ k: 'mestria', b: 3, n: ['Mestria d\'armes', 'Maestría de armas'], d: ['+5% de dany dels atacs bàsics', '+5% de daño de los ataques básicos'], max: 3 },
  { k: 'ultim', b: 3, n: ['Voluntat suprema', 'Voluntad suprema'], d: ['-15% de recàrrega de la suprema', '-15% de recarga de la suprema'], max: 2 },
  { k: 'sort', b: 3, n: ['Bona estrella', 'Buena estrella'], d: ['Més botí i més qualitat', 'Más botín y más calidad'], max: 2 },
  { k: 'segona', b: 3, n: ['Segona oportunitat', 'Segunda oportunidad'], d: ['En caure, tornes amb un 35% de vida (cada 3 min)', 'Al caer, vuelves con un 35% de vida (cada 3 min)'], max: 1 });

/* ----- Enemics i caps nous ----- */
Object.assign(EN, {
  golem: { n: ['Gòlem de pedra', 'Gólem de piedra'], hp: 230, v: 3.4, dm: 24, xp: 85, r: 1.3, ai: 'golem', cd: 2.6, mk: 'golemE', sc: 1.25, lb: 40, g: [15, 30], guard: .3, mat: 'ferro', matP: .35 },
  murcielago: { n: ['Ratpenat demoníac', 'Murciélago demoníaco'], hp: 30, v: 8, dm: 8, xp: 18, r: .6, ai: 'flyer', cd: 2.2, mk: 'batE', g: [2, 6] },
  asesino: { n: ['Assassí d\'ombra', 'Asesino de sombra'], hp: 72, v: 7.2, dm: 14, xp: 46, r: .6, ai: 'assassin', cd: 2.3, mk: 'assassinE', lb: 20, g: [8, 20], mat: 'essencia', matP: .08 },
  nigromante: { n: ['Nigromant', 'Nigromante'], hp: 88, v: 4.2, dm: 12, xp: 56, r: .7, ai: 'summoner', cd: 2.8, mk: 'necroE', lb: 25, g: [10, 24], mat: 'essencia', matP: .15 },
  esqueleto_escudo: { n: ['Esquelet escuder', 'Esqueleto escudero'], hp: 62, v: 4.4, dm: 11, xp: 28, r: .7, ai: 'shield', cd: 2.2, mk: 'skelShield', g: [3, 9], guard: .2, mat: 'ferro', matP: .12 },
  ignarok: { n: ['Ignàrok, el Cor de Magma', 'Ignarok, el Corazón de Magma'], hp: 1500, v: 4.2, dm: 28, xp: 700, r: 2.2, ai: 'boss', cd: 1.8, mk: 'ignarok', lb: 70, g: [250, 350], boss: 1, loot: 'cor_ignarok', loot2: 'martell_ignarok' },
  vesper: { n: ['Vèsper, el Liche Etern', 'Vésper, el Liche Eterno'], hp: 1150, v: 4.6, dm: 22, xp: 560, r: 1.3, ai: 'boss', cd: 1.7, mk: 'vesper', lb: 70, g: [200, 300], boss: 1, loot: 'anell_vesper', loot2: 'basto_vesper' },
});
Object.assign(BOSS_SUB, { ignarok: ['El volcà que camina', 'El volcán que camina'], vesper: ['Senyor del Cementiri', 'Señor del Cementerio'] });
const SCALE_X = { golemE: 1, batE: 1, ignarok: 2.4, vesper: 1.6, assassinE: 1, necroE: 1.05, skelShield: 1 };
// descripcions per al bestiari
const BEST = {
  lobo: ['Caça en grup. Si n\'esquives un, en ve un altre pel costat.', 'Caza en grupo. Si esquivas a uno, viene otro por el lado.'],
  duende: ['Ràpid i covard: ataca i s\'aparta. Molt pesat en grup.', 'Rápido y cobarde: ataca y se aparta. Muy pesado en grupo.'],
  arana: ['Salta de lluny i llança teranyines que alenteixen.', 'Salta de lejos y lanza telarañas que ralentizan.'],
  esqueleto: ['Arquer que manté la distància. Apropa-t\'hi.', 'Arquero que mantiene la distancia. Acércate.'],
  orco: ['Molt fort i lent. Marca els cops a terra: aparta\'t.', 'Muy fuerte y lento. Marca los golpes en el suelo: apártate.'],
  bruja: ['Llança encanteris triples i es teletransporta si t\'hi acostes.', 'Lanza hechizos triples y se teletransporta si te acercas.'],
  espectro: ['Travessa els altres enemics i es cura quan et fereix.', 'Atraviesa a otros enemigos y se cura cuando te hiere.'],
  caballero_ardiente: ['Combos de dos cops amb foc. Para el segon.', 'Combos de dos golpes con fuego. Para el segundo.'],
  troll: ['El seu cop no es pot bloquejar. Esquiva.', 'Su golpe no se puede bloquear. Esquiva.'],
  golem: ['Guarda una zona i s\'hi torna si te\'n vas. Bloca pel davant: trenca-li la guàrdia amb un cop fort o ataca\'l mentre es recupera.', 'Guarda una zona y vuelve a ella si te vas. Bloquea por delante: rómpele la guardia con un golpe fuerte o atácalo mientras se recupera.'],
  murcielago: ['Vola en cercles i es llança en picat. Els atacs a distància hi van molt bé.', 'Vuela en círculos y se lanza en picado. Los ataques a distancia van muy bien.'],
  asesino: ['Esquiva els teus cops, apareix a la teva esquena i fuig quan està ferit.', 'Esquiva tus golpes, aparece a tu espalda y huye cuando está herido.'],
  nigromante: ['Invoca esquelets i llança ombres que alenteixen. Si cau, els esquelets s\'esfondren.', 'Invoca esqueletos y lanza sombras que ralentizan. Si cae, los esqueletos se derrumban.'],
  esqueleto_escudo: ['Bloca pel davant i avisa els companys. Envolta\'l o fes un cop fort.', 'Bloquea por delante y avisa a sus compañeros. Rodéalo o da un golpe fuerte.'],
  alfa: ['El llop més gran del bosc. Udola per cridar la manada.', 'El lobo más grande del bosque. Aúlla para llamar a la manada.'],
  aldric: ['Antic cavaller del rei. Envestides i anells de foc.', 'Antiguo caballero del rey. Embestidas y anillos de fuego.'],
  morgana: ['Bruixa reina del pantà. Pluja de verí i invocacions.', 'Bruja reina del pantano. Lluvia de veneno e invocaciones.'],
  rey: ['El Rei de Cendra. Tres maneres de cremar-te.', 'El Rey de Ceniza. Tres maneras de quemarte.'],
  ignarok: ['Gòlem de magma. Té tres fases: a la segona crida gòlems, a la tercera el terra es converteix en lava.', 'Gólem de magma. Tiene tres fases: en la segunda llama gólems, en la tercera el suelo se convierte en lava.'],
  vesper: ['Liche del cementiri. Es fa immune mentre els seus servents viuen i et xucla la vida si et quedes a prop.', 'Liche del cementerio. Se hace inmune mientras sus siervos viven y te chupa la vida si te quedas cerca.'],
};

/* ----- Models nous ----- */
function golemBody(r, o) {
  const st = o.stone, gl = o.glow;
  r.piv('hip', 'root', 0, 1.05, 0).piv('torso', 'hip', 0, .1, 0).piv('head', 'torso', 0, 1.05, .1).piv('armR', 'torso', -.78, .82, 0).piv('armL', 'torso', .78, .82, 0).piv('hR', 'armR', 0, -1.05, .05).piv('hL', 'armL', 0, -1.05, .05).piv('legR', 'hip', -.32, 0, 0).piv('legL', 'hip', .32, 0, 0);
  r.a('hip', 'm', G.dod(.42), st, [0, 0, 0], [.3, .2, 0], [1.3, .7, 1]);
  r.a('torso', 'm', G.dod(.62), st, [0, .55, 0], [.2, .5, .1], [1.25, 1, .95]); r.a('torso', 'm', G.dod(.4), 0x4a4644, [-.4, .95, -.1], [1, .2, 0]); r.a('torso', 'm', G.dod(.38), 0x4a4644, [.42, .92, -.12], [.2, 1, 0]);
  r.a('torso', 'g', G.oct(.17), gl, [0, .6, .52], 0, 1, 3.2); for (let i = 0; i < 5; i++) r.a('torso', 'g', G.box(.04, .3, .04), gl, [rr(-.4, .4), .4 + rr(0, .5), .5], [0, 0, rr(-.8, .8)], 1, 2.4);
  r.a('head', 'm', G.dod(.3), st, [0, .12, 0], [.4, .3, 0], [1.1, .85, 1]); for (const s of [-1, 1]) r.a('head', 'g', G.box(.1, .05, .04), gl, [s * .12, .15, .26], 0, 1, 3.5);
  if (o.crown) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; r.a('head', 'g', G.cone(.08, .4, 4), gl, [Math.cos(a) * .25, .45, Math.sin(a) * .22], [Math.sin(a) * .3, 0, -Math.cos(a) * .3], 1, 2.2); }
  for (const [A, h, s] of [['armR', 'hR', -1], ['armL', 'hL', 1]]) { r.a(A, 'm', G.dod(.32), st, [0, -.05, 0]); r.a(A, 'm', G.dod(.27), 0x55504c, [0, -.55, 0], [.5, 0, 0], [.9, 1.3, .9]); r.a(h, 'm', G.dod(.34), st, [0, -.1, 0], [0, .4, 0]); r.a(A, 'g', G.box(.03, .4, .03), gl, [s * .2, -.45, .1], 0, 1, 2.2); }
  for (const L of ['legR', 'legL']) { r.a(L, 'm', G.dod(.3), st, [0, -.4, 0], [0, .3, 0], [1, 1.4, 1]); r.a(L, 'm', G.box(.5, .25, .6), 0x3a3634, [0, -.95, .06]); }
}
MB.golemE = () => { const r = new Rig(); golemBody(r, { stone: 0x5e5a56, glow: 0x5ad8ff }); return r.build('bi'); };
MB.ignarok = () => { const r = new Rig(); golemBody(r, { stone: 0x2a2220, glow: 0xff6a1a, crown: 1 });
  for (let i = 0; i < 7; i++) r.a('torso', 'g', G.box(.05, rr(.3, .7), .05), 0xff8a2a, [rr(-.5, .5), rr(.2, 1), rr(-.4, .4)], [rr(-1, 1), 0, rr(-1, 1)], 1, 2.6);
  for (let i = 0; i < 5; i++) r.a('torso', 'm', G.cone(.12, .5, 4), 0x1a1414, [-.5 + i * .25, 1.2, -.35], [-.4, 0, 0]); return r.build('bi'); };
MB.batE = () => { const r = new Rig(), bk = 0x2a1a22, mb = 0x4a2030;
  r.piv('body', 'root', 0, 0, 0).piv('wR', 'body', -.18, .05, 0).piv('wL', 'body', .18, .05, 0);
  r.a('body', 'm', G.sph(.26, 8, 6), bk, [0, 0, 0], 0, [.9, 1, 1.25]); r.a('body', 'm', G.sph(.17, 8, 6), bk, [0, .12, .26]); for (const s of [-1, 1]) { r.a('body', 'm', G.cone(.07, .22, 4), bk, [s * .09, .3, .24], [0, 0, -s * .3]); r.a('body', 'g', G.sph(.035, 5, 4), 0xff3a2a, [s * .07, .15, .41], 0, 1, 3.5); r.a('body', 'm', G.cone(.02, .07, 3), 0xeeeeee, [s * .03, .04, .4], [PI, 0, 0]); }
  for (const [w, s] of [['wR', -1], ['wL', 1]]) { r.a(w, 'm', G.box(.75, .03, .5), mb, [s * .4, 0, -.05]); r.a(w, 'm', G.cyl(.02, .02, .8, 4), bk, [s * .4, .02, .18], [0, 0, PI / 2]); for (let i = 0; i < 3; i++) r.a(w, 'm', G.cone(.08, .25, 3), mb, [s * (.25 + i * .22), 0, -.33], [PI / 2, 0, 0], [1, 1, .2]); }
  return r.build('bat'); };
MB.assassinE = () => { const r = new Rig(), bk = 0x18161c;
  hum(r, { skin: 0x3a3036, top: bk, pants: 0x121016, boots: 0x0c0a0e, sleeve: bk, hands: 0x0c0a0e, glowEyes: 0xff2a3a, belt: 0x5a1020 });
  r.a('head', 'm', G.hsph(.29, 10, 5), bk, [0, .2, -.03], [-.4, 0, 0], [1, 1.35, 1.15]); r.a('head', 'm', G.cone(.18, .4, 6), bk, [0, .3, -.28], [-1.1, 0, 0]); r.a('head', 'm', G.box(.4, .14, .1), 0x2a0a10, [0, .07, .2]);
  r.a('torso', 'm', G.box(.7, .12, .5), 0x5a1020, [0, .66, 0], [0, 0, .2]);
  for (const h of ['hR', 'hL']) { r.a(h, 'k', G.box(.04, .06, .55), 0xc8ccd6, [0, -.05, .3]); r.a(h, 'm', G.box(.16, .04, .04), 0x2a2a2a, [0, -.05, .04]); }
  cape(r, 0x100e12, 1.2, .55); return r.build('bi'); };
MB.necroE = () => { const r = new Rig(), rb = 0x1e1a26, bn = 0xd0cab0;
  hum(r, { skin: bn, top: rb, robe: 0x16121c, robeLen: 1, sleeve: rb, pants: 0x16121c, boots: 0x111, noFace: 1, hands: bn, belt: 0x3a2a4a });
  r.a('head', 'm', G.box(.2, .07, .16), bn, [0, .03, .08]); for (const s of [-1, 1]) { r.a('head', 'm', G.sph(.06, 5, 4), 0x111111, [s * .08, .22, .17]); r.a('head', 'g', G.sph(.035, 5, 4), 0xb070ff, [s * .08, .22, .2], 0, 1, 3.5); }
  r.a('head', 'm', G.hsph(.3, 10, 5), rb, [0, .2, -.03], [-.35, 0, 0], [1, 1.3, 1.15]);
  r.a('torso', 'm', G.box(.62, .5, .04), 0x3a2a4a, [0, .3, .22]); for (let i = 0; i < 3; i++) r.a('torso', 'm', G.sph(.06, 5, 4), bn, [-.15 + i * .15, .58, .26]);
  staffIn(r, 'hR', 0xb070ff, 2.1); r.a('hR', 'm', G.sph(.1, 6, 5), bn, [0, 1.62, 0]);
  r.piv('halo', 'torso', 0, .9, 0); for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283; r.a('halo', 'm', G.sph(.11, 6, 5), bn, [Math.cos(a) * .7, 0, Math.sin(a) * .7]); r.a('halo', 'g', G.sph(.03, 4, 3), 0xb070ff, [Math.cos(a) * .76, .02, Math.sin(a) * .76], 0, 1, 3); }
  return r.build('bi'); };
function skelBody(r, bn, eyes) {
  r.piv('hip', 'root', 0, 1, 0).piv('torso', 'hip', 0, .08, 0).piv('head', 'torso', 0, .8, 0).piv('armR', 'torso', -.3, .66, 0).piv('armL', 'torso', .3, .66, 0).piv('hR', 'armR', 0, -.66, .03).piv('hL', 'armL', 0, -.66, .03).piv('legR', 'hip', -.13, 0, 0).piv('legL', 'hip', .13, 0, 0);
  r.a('hip', 'm', G.box(.36, .14, .2), bn, [0, 0, 0]); r.a('torso', 'm', G.cyl(.04, .05, .72, 5), bn, [0, .36, -.06]);
  for (let i = 0; i < 4; i++) r.a('torso', 'm', G.tor(.2 - i * .02, .024, 4, 10, PI * 1.5), bn, [0, .26 + i * .12, 0], [PI / 2, 0, -PI * .25]);
  r.a('head', 'm', G.sph(.22, 9, 7), bn, [0, .2, 0], 0, [.92, 1, 1]); r.a('head', 'm', G.box(.2, .07, .16), bn, [0, .03, .08]);
  for (const s of [-1, 1]) { r.a('head', 'm', G.sph(.06, 5, 4), 0x111111, [s * .08, .22, .16]); r.a('head', 'g', G.sph(.035, 5, 4), eyes, [s * .08, .22, .19], 0, 1, 3); }
  for (const [A, h] of [['armR', 'hR'], ['armL', 'hL']]) { r.a(A, 'm', G.sph(.06, 5, 4), bn, [0, 0, 0]); r.a(A, 'm', G.cyl(.035, .03, .62, 5), bn, [0, -.32, 0]); r.a(h, 'm', G.sph(.05, 5, 4), bn, [0, 0, 0]); }
  for (const L of ['legR', 'legL']) { r.a(L, 'm', G.cyl(.045, .035, .86, 5), bn, [0, -.43, 0]); r.a(L, 'm', G.box(.12, .06, .22), bn, [0, -.94, .05]); }
}
MB.skelShield = () => { const r = new Rig(), ir = 0x6a6e76; skelBody(r, 0xd8d4c0, 0xff7a3a);
  r.a('torso', 'k', G.cyl(.3, .24, .42, 8), ir, [0, .45, 0], 0, [1, 1, .72]); r.a('head', 'k', G.hsph(.26, 10, 4), ir, [0, .24, 0], [-.1, 0, 0]); r.a('head', 'k', G.box(.05, .22, .3), ir, [0, .42, -.02]);
  for (const s of [-1, 1]) r.a('torso', 'k', G.sph(.16, 7, 5), ir, [s * .3, .66, 0], 0, [1.2, .7, 1]);
  r.a('hL', 'k', G.cyl(.42, .42, .06, 10), 0x5a3a22, [.06, -.05, .1], [0, 0, PI / 2]); r.a('hL', 'k', G.cyl(.44, .44, .04, 10), ir, [.08, -.05, .1], [0, 0, PI / 2]); r.a('hL', 'k', G.sph(.08, 6, 4), 0xc8a050, [.12, -.05, .1]);
  r.a('hR', 'k', G.box(.06, .08, .8), 0xb8bcc4, [0, -.05, .45]); r.a('hR', 'm', G.box(.22, .04, .05), 0x3a3030, [0, -.05, .06]);
  return r.build('bi'); };
MB.vesper = () => { const r = new Rig(), rb = 0x151220, bn = 0xe0dac8, vi = 0x9a5aff;
  r.piv('hip', 'root', 0, .7, 0).piv('torso', 'hip', 0, .9, 0).piv('head', 'torso', 0, .7, 0).piv('armR', 'torso', -.42, .5, 0).piv('armL', 'torso', .42, .5, 0).piv('hR', 'armR', 0, -.7, .02).piv('hL', 'armL', 0, -.7, .02).piv('legR', 'hip', -.15, 0, 0).piv('legL', 'hip', .15, 0, 0);
  r.a('hip', 'm', G.cyl(.3, .75, 1.4, 12), rb, [0, .3, 0]); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; r.a('hip', 'm', G.cone(.14, .55, 3), rb, [Math.cos(a) * .65, -.55, Math.sin(a) * .65], [PI, 0, 0]); }
  r.a('torso', 'm', G.cyl(.36, .3, .7, 10), rb, [0, .2, 0], 0, [1, 1, .8]); r.a('torso', 'k', G.tor(.32, .04, 4, 14), 0xb8a060, [0, .5, 0], [PI / 2, 0, 0]);
  for (let i = 0; i < 4; i++) r.a('torso', 'm', G.tor(.2 - i * .02, .025, 4, 10, PI * 1.5), bn, [0, .1 + i * .1, .12], [PI / 2, 0, -PI * .25]);
  r.a('torso', 'm', G.box(1, .5, .08), 0x2a1a3a, [0, .55, -.2], [-.3, 0, 0]);
  r.a('head', 'm', G.sph(.25, 10, 8), bn, [0, .2, 0], 0, [.92, 1.02, 1]); r.a('head', 'm', G.box(.22, .08, .18), bn, [0, .03, .1]);
  for (const s of [-1, 1]) { r.a('head', 'm', G.sph(.07, 5, 4), 0x0a0a0a, [s * .09, .22, .18]); r.a('head', 'g', G.sph(.04, 5, 4), vi, [s * .09, .22, .22], 0, 1, 4); }
  for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; r.a('head', 'k', G.cone(.04, .28 + (i === 3 ? .15 : 0), 4), 0xb8a060, [Math.sin(a) * .23, .45, Math.cos(a) * .18 - .02], [-.15, 0, -a * .5]); }
  r.a('head', 'g', G.oct(.05), vi, [0, .45, .2], 0, 1, 3.5);
  for (const [A, h] of [['armR', 'hR'], ['armL', 'hL']]) { r.a(A, 'm', G.cyl(.1, .2, .6, 8), rb, [0, -.3, 0]); r.a(h, 'm', G.sph(.06, 5, 4), bn, [0, 0, 0]); for (let j = -1; j <= 1; j++) r.a(h, 'm', G.cyl(.012, .01, .18, 3), bn, [j * .03, -.1, 0]); }
  staffIn(r, 'hR', vi, 2.6); r.a('hR', 'm', G.sph(.12, 7, 5), bn, [0, 1.95, 0]);
  r.piv('halo', 'torso', 0, .5, 0); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283; r.a('halo', 'g', G.oct(.08), vi, [Math.cos(a) * 1.1, 0, Math.sin(a) * 1.1], 0, 1, 2.8); }
  return r.build('float'); };
const POSEX = {
  bat(I, s) { const pv = I.pv, f = s.atk ? .2 : Math.sin(s.t * 16) * .95; pv.wR.rotation.z = -f; pv.wL.rotation.z = f; pv.body.rotation.x = s.atk ? .7 : .15; pv.body.position.y = Math.sin(s.t * 16) * .06; if (s.hurt) pv.body.rotation.z = Math.sin(s.t * 40) * .3 * s.hurt; },
};

/* ----- IA nova ----- */
const EAN = { gslam: 'slam', rock: 'raise', swoop: 'lunge', blinkB: 'cast', summon2: 'raise', dark: 'cast', vbolts: 'raise', graves: 'raise', drain: 'raise', erupt: 'raise', rockfan: 'raise', vblink: 'cast' };
function alertGroup(e) { if (e.alerted) return; e.alerted = 1; for (const o of E) if (o !== e && !o.dying && !o.aggro && !o.d.boss && hyp(o.x - e.x, o.z - e.z) < 18) { o.aggro = 1; o.st = 'chase'; o.alerted = 1; ft(o.x, o.y + 2.6 * o.s, o.z, '!', '#ff5a4a'); } }
const EAI = {
  golem(e, dt, d, ux, uz, sp) { const hd = hyp(P.x - e.home.x, P.z - e.home.z);
    if (hd > 22) { const tx = e.home.x - e.x, tz = e.home.z - e.z, td = hyp(tx, tz); if (td > 1.5) { e.a = Math.atan2(tz, tx); return [tx / td * sp, tz / td * sp]; } e.a = Math.atan2(uz, ux); return [0, 0]; }
    if (e.cd <= 0 && d < 4.4) { wind(e, 1, 'gslam'); e.fx = e.x + ux * 2.2; e.fz = e.z + uz * 2.2; e.tg = tele(e.fx, e.fz, 3.2, 1); return [0, 0]; }
    if (e.cd <= 0 && d > 8 && d < 22 && Math.random() < .03) { wind(e, .9, 'rock'); return [0, 0]; }
    return d > 2.8 ? [ux * sp, uz * sp] : [0, 0]; },
  flyer(e, dt, d, ux, uz, sp) { e.orb = (e.orb ?? Math.random() * 6) + dt * e.dir * 1.1; const R = 6.5, tx = P.x + Math.cos(e.orb) * R - e.x, tz = P.z + Math.sin(e.orb) * R - e.z, td = hyp(tx, tz) || 1;
    e.a = Math.atan2(uz, ux); if (e.cd <= 0 && d < 13) { wind(e, .5, 'swoop'); AU.p('screech'); } return [tx / td * sp * Math.min(1, td / 3), tz / td * sp * Math.min(1, td / 3)]; },
  assassin(e, dt, d, ux, uz, sp) {
    if (!e.fled && e.hp < e.mx * .3) { e.fled = 1; e.flee = 3.5; burst(e.x, e.y + 1, e.z, 0x2a0a18, 30, 4, .6, .7, -1); AU.p('teleport'); }
    if (e.flee > 0) { e.flee -= dt; e.a = Math.atan2(-uz, -ux); if (e.flee <= 0) { e.hp = Math.min(e.mx, e.hp + e.mx * .2); ft(e.x, e.y + 2.4, e.z, '+', '#7fffb0'); } return [-ux * sp * 1.2, -uz * sp * 1.2]; }
    if (P.atk > 0 && d < 4.5 && (e.dg = (e.dg || 0)) <= 0 && Math.random() < .55) { e.dg = 2.4; const s = e.dir; e.kx += -uz * s * 15; e.kz += ux * s * 15; e.dir *= -1; ft(e.x, e.y + 2.4, e.z, OPT.lang === 'es' ? 'ESQUIVA' : 'ESQUIVA', '#c8c8d8'); burst(e.x, e.y + 1, e.z, 0x2a0a18, 12, 3, .4, .4, 0); AU.p('dodge'); }
    e.dg -= dt;
    if (e.cd <= 0 && d < 15) { if (Math.random() < .45) wind(e, .35, 'blinkB'); else if (d < 6.5) wind(e, .3, 'lunge'); }
    const t = d > 7 ? 1 : d < 4 ? -.6 : 0; return [ux * sp * t - uz * e.dir * sp * .7, uz * sp * t + ux * e.dir * sp * .7]; },
  summoner(e, dt, d, ux, uz, sp) { e.min = (e.min || []).filter(m => !m.dying && !m.gone); e.sumT = (e.sumT || 0) - dt;
    if (d < 4.5 && e.cd <= 0 && Math.random() < .04) { blink(e); return [0, 0]; }
    if (e.cd <= 0) { if (e.min.length < 3 && e.sumT <= 0) wind(e, 1.1, 'summon2'); else if (d < 26) wind(e, .7, 'dark'); }
    const t = d < 11 ? -1 : d > 17 ? 1 : 0; return [ux * sp * t - uz * e.dir * sp * .35, uz * sp * t + ux * e.dir * sp * .35]; },
  shield(e, dt, d, ux, uz, sp) { alertGroup(e);
    if (d < 3.5 && e.cd <= 0) { wind(e, .6, 'combo'); e.combo = 2; return [0, 0]; }
    const lat = d > 5 ? e.off * 1.2 : 0, a = Math.atan2(uz, ux) + lat * .25; return d > 2.6 ? [Math.cos(a) * sp * .8, Math.sin(a) * sp * .8] : [0, 0]; },
};
const EPOST = {
  flyer(e, dt) { const want = e.st === 'act' ? .9 : e.st === 'wind' ? 4.2 : 3 + Math.sin(time * 2 + e.ph) * .5; e.hov = lerp(e.hov ?? 3, want, Math.min(1, dt * (e.st === 'act' ? 9 : 3))); e.jump = e.hov; },
  summoner(e) { if (e.I.pv.halo) e.I.pv.halo.rotation.y = time * 1.6; },
};
const EACT = {
  gslam(e, d) { if (hyp(P.x - e.fx, P.z - e.fz) < 3.3) hurt(e.dm * 1.4, e.x, e.z, { unblock: 1 }); ringFX(e.fx, e.fz, 3.4, 0x5ad8ff, .45); burst(e.fx, H(e.fx, e.fz) + .3, e.fz, 0x8a8278, 26, 6, .6, .6, 10); if (d < 14) shake = Math.max(shake, .5); AU.p('boom'); e.st = 'rec'; e.T = 1.5; ft(e.x, e.y + 3.2, e.z, OPT.lang === 'es' ? 'expuesto' : 'exposat', '#ffd34d'); return true; },
  rock(e) { const T = Math.max(.5, hyp(P.x - e.x, P.z - e.z) / 18), dy = P.y + 1 - (e.y + 2.6); shoot(e.x, e.y + 2.6, e.z, Math.atan2(P.z - e.z, P.x - e.x), e.dm, 'big', { from: 'e', speed: 18, grav: 12, vy: (dy + 6 * T * T) / T, col: 0x9a6a4a, life: 3 }); AU.p('swingH'); },
  swoop(e) { e.st = 'act'; e.T = .5; e.lx = Math.cos(e.a); e.lz = Math.sin(e.a); e.hitP = 0; return true; },
  blinkB(e) { burst(e.x, e.y + 1, e.z, 0x2a0a18, 20, 3, .5, .5, -1); const a = P.a + PI + rr(-.4, .4); e.x = P.x + Math.cos(a) * 1.8; e.z = P.z + Math.sin(a) * 1.8; push(e, .6); if (!walkable(e.x, e.z)) { e.x = e.home.x; e.z = e.home.z; }
    e.a = Math.atan2(P.z - e.z, P.x - e.x); burst(e.x, H(e.x, e.z) + 1, e.z, 0x2a0a18, 20, 3, .5, .5, -1); AU.p('teleport'); e.st = 'wind'; e.T = e.TW = .22; e.ak = 'lunge'; return true; },
  summon2(e) { e.sumT = 11; for (let i = 0; i < 2; i++) { const a = rr(0, 6.28), x = e.x + Math.cos(a) * 3, z = e.z + Math.sin(a) * 3, m = spawnE(i ? 'esqueleto' : 'esqueleto_escudo', x, z, e.tier, null); m.aggro = 1; m.st = 'chase'; m.summoned = 1; e.min.push(m); burst(x, H(x, z) + .2, z, 0xb070ff, 30, 4, .5, .8, -3); ringFX(x, z, 1.5, 0xb070ff); } AU.p('summon'); },
  dark(e) { shoot(e.x, e.y + 1.9, e.z, Math.atan2(P.z - e.z, P.x - e.x), e.dm, 'bolt', { from: 'e', speed: 13, col: 0xa060ff, life: 3, home: 1, slow: 1, at: { x: P.x, z: P.z, y: P.y + 1.2 } }); AU.p('magic2'); },
};
const EDIE = {
  nigromante(e) { for (const m of e.min || []) if (!m.dying) { m.dying = .9; m.hp = 0; burst(m.x, m.y + 1, m.z, 0xd8d4c0, 16, 3, .4, .6, 6); } },
};
function enemyGuard(e, o, cr) {
  if (!e.d.guard || e.dying || e.stun > 0 || e.st === 'rec' || e.st === 'act' || e.flee > 0) return 1;
  if (Math.abs(angd(Math.atan2(P.z - e.z, P.x - e.x), e.a)) > 1.15) return 1;
  if (o.heavy && !o.ranged) { e.stun = 1.4; e.st = 'rec'; e.T = 1.4; ft(e.x, e.y + 2.8 * e.s, e.z, OPT.lang === 'es' ? '¡GUARDIA ROTA!' : 'GUÀRDIA TRENCADA!', '#ffd34d', true); AU.p('parry'); return 1; }
  if ((e.blkFt = (e.blkFt || 0)) < time) { e.blkFt = time + .5; ft(e.x, e.y + 2.6 * e.s, e.z, OPT.lang === 'es' ? 'BLOQUEO' : 'BLOC', '#c8c8d8'); }
  AU.p('block'); burst(e.x + Math.cos(e.a) * .8, e.y + 1.3 * e.s, e.z + Math.sin(e.a) * .8, 0xffe3a0, 8, 4, .25, .3, 6); return e.d.guard;
}

/* ----- Caps nous ----- */
const BOSSX = {
  ignarok(e, dt, d, ux, uz, spd) { const ev = e.ev;
    if (e.phase === 2 && !ev.sum) { ev.sum = 1; for (let i = 0; i < 2; i++) { const m = spawnE('golem', e.x + rr(-9, 9), e.z + rr(-9, 9), 1.6); m.aggro = 1; m.st = 'chase'; m.home = { x: e.x, z: e.z }; } }
    if (!ev.p3 && e.hp < e.mx * .25) { ev.p3 = 1; e.phase = 3; banner(tr(e.d.n), OPT.lang === 'es' ? '¡El magma despierta!' : 'El magma desperta!', 2.5); AU.p('roar'); shake = 1; flashScreen(.3); ringFX(e.x, e.z, 14, 0xff5a10, 1); }
    if (e.phase === 3 && (ev.met = (ev.met || 0) - dt) <= 0) { ev.met = 2.6; for (let i = 0; i < 3; i++) { const x = P.x + rr(-5, 5), z = P.z + rr(-5, 5); tele(x, z, 2.4, 1.2, () => { explode(x, z, 2.4, e.dm * .7, 0xff5a10, 'e'); lavaPool(x, z, 2.2, 5); }, 0xff5a10); } }
    let vx = ux * spd, vz = uz * spd; if (d < 3.4) vx = vz = 0;
    if (e.cd <= 0) { const r = Math.random();
      if (d < 5.5 && r < .45) { wind(e, .9, 'smash'); e.fx = e.x + ux * 3.2; e.fz = e.z + uz * 3.2; tele(e.fx, e.fz, 3.8, .9); }
      else if (d < 6 && r < .7) { wind(e, .9, 'ring'); tele(e.x, e.z, 6.5, .9); }
      else if (r < .82) wind(e, 1, 'erupt'); else if (r < .92 || d > 12) wind(e, .8, 'rockfan'); else wind(e, 1, 'wave'); }
    return [vx, vz, null]; },
  vesper(e, dt, d, ux, uz, spd) { const ev = e.ev; e.min = (e.min || []).filter(m => !m.dying && !m.gone);
    if (e.phase === 2 && !ev.sh) { ev.sh = 1; e.immune = 1; banner(tr(e.d.n), OPT.lang === 'es' ? 'Un escudo de huesos lo protege: ¡acaba con sus siervos!' : 'Un escut d\'ossos el protegeix: acaba amb els seus servents!', 3.5); AU.p('summon');
      for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283, m = spawnE(i === 3 ? 'nigromante' : 'esqueleto_escudo', e.x + Math.cos(a) * 6, e.z + Math.sin(a) * 6, 1.8); m.aggro = 1; m.st = 'chase'; e.min.push(m); burst(m.x, m.y + .5, m.z, 0x9a5aff, 30, 4, .5, .8, -3); }
      const g = new THREE.Group(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, b = new THREE.Mesh(G.cyl(.05, .07, .9, 5), MAT.m); b.position.set(Math.cos(a) * 1.3, 1.4 + (i % 2) * .5, Math.sin(a) * 1.3); b.rotation.z = .6; b.material = new THREE.MeshBasicMaterial({ color: 0xd8d0b8 }); g.add(b); } e.I.root.add(g); g.scale.setScalar(1 / e.s); ev.bones = g; }
    if (ev.bones) { ev.bones.rotation.y += dt * 2; if (e.immune && !e.min.length) { e.immune = 0; e.I.root.remove(ev.bones); ev.bones = null; burst(e.x, e.y + 2, e.z, 0xd8d0b8, 60, 8, .5, .8, 8); banner(OPT.lang === 'es' ? 'ESCUDO ROTO' : 'ESCUT TRENCAT', '', 2); AU.p('parry'); shake = .5; } }
    if (!ev.p3 && e.hp < e.mx * .25) { ev.p3 = 1; e.phase = 3; banner(tr(e.d.n), OPT.lang === 'es' ? '¡La muerte no es el final!' : 'La mort no és el final!', 2.5); AU.p('roar'); ringFX(e.x, e.z, 14, 0x9a5aff, 1); }
    if (ev.drain > 0) { ev.drain -= dt; if (d < 14) { if ((ev.dz = (ev.dz || 0) - dt) <= 0) { ev.dz = .12; lightning({ x: e.x, y: e.y + 2.6, z: e.z }, { x: P.x, y: P.y + 1.3, z: P.z }, 0x9a5aff); } if ((ev.dt2 = (ev.dt2 || 0) - dt) <= 0) { ev.dt2 = .55; if (hurt(e.dm * .4, e.x, e.z, { unblock: 1 })) { e.hp = Math.min(e.mx, e.hp + e.dm * .8); ft(e.x, e.y + 3.4, e.z, '+' + Math.round(e.dm * .8), '#b07aff'); } } } return [0, 0, { k: 'raise', p: .5 }]; }
    const want = d < 8 ? -1 : d > 14 ? 1 : 0, vx = ux * spd * want - uz * e.dir * spd * .55, vz = uz * spd * want + ux * e.dir * spd * .55;
    if (d < 4.5 && e.cd <= 0) { vblink(e); e.cd = .7; return [0, 0, null]; }
    if (e.cd <= 0) { const r = Math.random(); if (r < .4) wind(e, .75, 'vbolts'); else if (r < .7) { wind(e, .7, 'graves'); } else if (d < 13) { wind(e, 1, 'drain'); tele(e.x, e.z, 14, 1, null, 0x9a5aff); } else wind(e, .75, 'vbolts'); if (Math.random() < .3) e.dir *= -1; }
    return [vx, vz, null]; },
};
function vblink(e) { burst(e.x, e.y + 1.5, e.z, 0x9a5aff, 26, 3, .6, .6, -1); const a = rr(0, 6.28); e.x += Math.cos(a) * 9; e.z += Math.sin(a) * 9; push(e, 1.2); if (hyp(e.x - e.home.x, e.z - e.home.z) > 26) { e.x = e.home.x; e.z = e.home.z; } burst(e.x, H(e.x, e.z) + 1.5, e.z, 0x9a5aff, 26, 3, .6, .6, -1); AU.p('teleport'); }
const BACT = {
  erupt(e) { const n = 4 + e.phase; for (let i = 0; i < n; i++) { const x = P.x + rr(-6, 6), z = P.z + rr(-6, 6); setTimeout(() => { if (!BOSS.e) return; tele(x, z, 2.6, 1, () => { explode(x, z, 2.6, e.dm * .8, 0xff6a1a, 'e'); if (Math.random() < .5) lavaPool(x, z, 2, 4); }, 0xff6a1a); }, i * 160); } AU.p('lava'); },
  rockfan(e) { const n = e.phase >= 2 ? 5 : 3, a0 = Math.atan2(P.z - e.z, P.x - e.x); for (let i = 0; i < n; i++) { const T = Math.max(.6, hyp(P.x - e.x, P.z - e.z) / 20); shoot(e.x, e.y + 4, e.z, a0 + (i - (n - 1) / 2) * .2, e.dm * .8, 'big', { from: 'e', speed: 20, grav: 12, vy: (P.y - e.y - 3 + 6 * T * T) / T, col: 0xff6a1a, life: 3, aoe: 2 }); } AU.p('swingH'); },
  vbolts(e) { const n = e.phase >= 2 ? 7 : 5; for (let i = 0; i < n; i++) shoot(e.x, e.y + 3, e.z, Math.atan2(P.z - e.z, P.x - e.x) + (i - (n - 1) / 2) * .2, e.dm * .7, 'bolt', { from: 'e', speed: 15, col: 0xa060ff, life: 3, home: i % 2, at: { x: P.x, z: P.z, y: P.y + 1.2 } }); AU.p('magic2'); },
  graves(e) { const n = e.phase >= 3 ? 6 : 4; for (let i = 0; i < n; i++) { const x = P.x + rr(-4.5, 4.5), z = P.z + rr(-4.5, 4.5); tele(x, z, 2.2, 1.1, () => { burst(x, H(x, z) + .3, z, 0xd8d0b8, 24, 7, .4, .5, 12); spikes(x, z); if (hyp(P.x - x, P.z - z) < 2.2) hurt(e.dm, x, z, { unblock: 1 }); }, 0x9a5aff); } },
  drain(e) { e.ev.drain = e.phase >= 3 ? 3.2 : 2.4; AU.p('hexU'); },
};
function spikes(x, z) { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, m = new THREE.Mesh(G.cone(.14, 1.4, 4), new THREE.MeshBasicMaterial({ color: 0xd8d0b8 })); m.position.set(Math.cos(a) * .8, .7, Math.sin(a) * .8); m.rotation.set(Math.sin(a) * .4, 0, -Math.cos(a) * .4); g.add(m); } g.position.set(x, H(x, z) - 1.4, z);
  addFX(g, 1.1, (f, k) => { f.m.position.y = H(x, z) - 1.4 + Math.min(1, (1 - k) * 8) * 1.4 - (k < .3 ? (.3 - k) * 4 : 0); }); }

/* ----- Lava de l'Erm de Cendra ----- */
const LAVA = { segs: [], u: { uTime: { value: 0 } }, pools: [] };
const lavaMat = new THREE.ShaderMaterial({ uniforms: LAVA.u, fog: false,
  vertexShader: `varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float uTime; varying vec2 vU; float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){ vec2 p=vec2(vU.x*14.-uTime*.6,vU.y*3.); float v=n(p)*.6+n(p*2.3+uTime*.2)*.4; float e=smoothstep(0.,.25,vU.y)*smoothstep(1.,.75,vU.y); vec3 c=mix(vec3(.5,.04,0.),vec3(3.,.9,.15),v*e); c=mix(vec3(.08,.03,.02),c,smoothstep(.0,.35,e)); gl_FragColor=vec4(c,1.); }` });
function lavaRibbon(pts, w) {
  const N = 60, cur = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))), P2 = cur.getSpacedPoints(N), pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) { const p = P2[i], q = P2[Math.min(N, i + 1)], o = P2[Math.max(0, i - 1)], dx = q.x - o.x, dz = q.z - o.z, l = hyp(dx, dz) || 1, nx = -dz / l, nz = dx / l, ww = w * (.7 + Math.sin(i * .7) * .3);
    for (const s of [-1, 1]) { const x = p.x + nx * ww * s, z = p.z + nz * ww * s; pos.push(x, H(x, z) + .12, z); uv.push(i / N, (s + 1) / 2); }
    if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    if (i < N) LAVA.segs.push([p.x, p.z, P2[i + 1].x, P2[i + 1].z, ww * .8]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, lavaMat); m.renderOrder = 1; sc.add(m);
  for (let i = 0; i < N; i += 15) { const p = P2[i]; emit(p.x, H(p.x, p.z) + 1.5, p.z, 0xff5a10, 3.2, 16, 1.2); }
}
function lavaPool(x, z, r, T) { const g = new THREE.CircleGeometry(r, 24); g.rotateX(-PI / 2); drape(g, x, z, .1); const m = new THREE.Mesh(g, fxMat(0xff4a08, .55, 1.6)); m.position.set(x, 0, z);
  LAVA.pools.push({ x, z, r, T }); addFX(m, T, (f, k) => { f.m.material.opacity = .55 * Math.min(1, k * 3); if (Math.random() < .3) spark(x + rr(-r, r) * .7, H(x, z) + .2, z + rr(-r, r) * .7, 0, 2.5, 0, 0xff7a1a, .5, .6, -1); }); }
const segD = (x, z, s) => { const dx = s[2] - s[0], dz = s[3] - s[1], l = dx * dx + dz * dz, t = clamp(((x - s[0]) * dx + (z - s[1]) * dz) / l, 0, 1); return hyp(x - s[0] - dx * t, z - s[1] - dz * t); };
function onLava(x, z) { if (hyp(x - ASH.x, z - ASH.z) > 60) return LAVA.pools.some(p => hyp(x - p.x, z - p.z) < p.r); for (const s of LAVA.segs) if (segD(x, z, s) < s[4]) return true; return LAVA.pools.some(p => hyp(x - p.x, z - p.z) < p.r); }

/* ----- Inscripcions, llibres i cartes (lore) ----- */
const LORE = [
  { id: 'fundacio', k: 'stele', x: 14, z: -16, cat: 'his', t: ['La fundació de Grymbel', 'La fundación de Grymbel'], x2: ['Set famílies van creuar les Muntanyes Grises fugint de l\'hivern etern. On van encendre el primer foc hi van posar una pedra. Aquesta pedra.', 'Siete familias cruzaron las Montañas Grises huyendo del invierno eterno. Donde encendieron el primer fuego pusieron una piedra. Esta piedra.'] },
  { id: 'corona', k: 'book', x: 104, z: 52, cat: 'his', t: ['Crònica de la corona', 'Crónica de la corona'], x2: ['El rei Aldaran va forjar la corona amb un fragment de lluna caiguda. Va brillar tant que la nit es va fer més fosca al seu voltant.', 'El rey Aldaran forjó la corona con un fragmento de luna caída. Brilló tanto que la noche se hizo más oscura a su alrededor.'] },
  { id: 'ithar', k: 'stele', x: -98, z: -48, cat: 'loc', t: ['El temple d\'Ithar', 'El templo de Ithar'], x2: ['Aquí es pregava a la Dama de la Lluna. Quan la corona es va enfosquir, els sacerdots van segellar les portes des de dins.', 'Aquí se rezaba a la Dama de la Luna. Cuando la corona se oscureció, los sacerdotes sellaron las puertas desde dentro.'] },
  { id: 'aldric', k: 'letter', x: -128, z: -72, cat: 'leg', t: ['Carta de Sir Aldric', 'Carta de Sir Aldric'], x2: ['«Si llegiu això, no em mireu als ulls quan torni. El foc ja no és meu: és seu.» — A.', '«Si leéis esto, no me miréis a los ojos cuando vuelva. El fuego ya no es mío: es suyo.» — A.'] },
  { id: 'ullal', k: 'stele', x: 98, z: -112, cat: 'leg', t: ['Marques d\'urpes', 'Marcas de garras'], x2: ['Algú ha gravat a la pedra: «L\'Alfa no és un llop. És el que queda del guardabosc que va voler domar la manada.»', 'Alguien ha grabado en la piedra: «El Alfa no es un lobo. Es lo que queda del guardabosques que quiso domar a la manada.»'] },
  { id: 'morgana', k: 'book', x: -100, z: 108, cat: 'leg', t: ['Diari de Morgana', 'Diario de Morgana'], x2: ['«El pantà em parla. Diu que, si li dono la meva veu, mai no tindré fred. Avui li he donat la veu.»', '«El pantano me habla. Dice que, si le doy mi voz, nunca tendré frío. Hoy le he dado la voz.»'] },
  { id: 'lluna', k: 'stele', x: 82, z: 128, cat: 'loc', t: ['El Llac de la Lluna', 'El Lago de la Luna'], x2: ['Diuen que la lluna hi baixa a beure cada nit. Per això l\'aigua no es glaça mai, encara que el món s\'hi glaci al voltant.', 'Dicen que la luna baja a beber cada noche. Por eso el agua nunca se hiela, aunque el mundo se hiele alrededor.'] },
  { id: 'cendra', k: 'stele', x: -178, z: 52, cat: 'loc', t: ['L\'Erm de Cendra', 'El Yermo de Ceniza'], x2: ['Aquí hi havia la farga reial. Ignàrok va néixer del metall fos que el rei va llençar quan va voler una corona més gran.', 'Aquí estaba la forja real. Ignarok nació del metal fundido que el rey tiró cuando quiso una corona más grande.'] },
  { id: 'desertor', k: 'letter', x: -170, z: 8, cat: 'leg', secret: 1, t: ['Carta d\'un desertor', 'Carta de un desertor'], x2: ['«He amagat el que vaig robar de la farga a l\'est del pont trencat, sota l\'arbre mort que sembla una mà. Que ho trobi algú que ho mereixi.»', '«He escondido lo que robé de la forja al este del puente roto, bajo el árbol muerto que parece una mano. Que lo encuentre alguien que lo merezca.»'] },
  { id: 'vesper', k: 'book', x: -14, z: -180, cat: 'leg', t: ['Llibre de difunts', 'Libro de difuntos'], x2: ['L\'última pàgina és en blanc excepte un nom escrit mil vegades: Vèsper. El conseller que va prometre al rei que mai no moriria.', 'La última página está en blanco salvo un nombre escrito mil veces: Vésper. El consejero que prometió al rey que nunca moriría.'] },
  { id: 'elyra', k: 'letter', x: 18, z: -205, cat: 'his', t: ['Nota de l\'Elyra', 'Nota de Elyra'], x2: ['«Pare, la corona no et protegeix. Et menja. Si algú troba aquesta nota: no tingueu por de la foscor, tingueu por de la llum que no escalfa.»', '«Padre, la corona no te protege. Te devora. Si alguien encuentra esta nota: no temáis a la oscuridad, temed a la luz que no calienta.»'] },
  { id: 'herois', k: 'stele', x: -16, z: 28, cat: 'his', t: ['La pedra dels herois', 'La piedra de los héroes'], x2: ['Cinc noms gravats i ratllats: un arcont, un cabdill, una guardiana, una bruixa i un emperador. Algú hi ha afegit a sota: «Tornaran».', 'Cinco nombres grabados y tachados: un arconte, un caudillo, una guardiana, una bruja y un emperador. Alguien ha añadido debajo: «Volverán».'] },
];
const SECRET = { x: -150, z: -10 };
let LORES = [];
function findDry(x, z) { for (let r = 0; r < 30; r += 1.5) for (let a = 0; a < 6.28; a += .7) { const X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (!wet(X, Z) && !blocked(X, Z, 1.2) && edgeE(X, Z) < 250) return [X, Z]; } return [x, z]; }
function buildLore() {
  for (const L of LORE) { const [x, z] = findDry(L.x, L.z), y = H(x, z), g = new GB(), a = Math.atan2(-x, -z);
    if (L.k === 'stele') { g.add('m', G.box(1, 2, .35), 0x55525a, [0, 1, 0], 0, 1, 1, .15); g.add('m', G.box(1.2, .3, .55), 0x45424a, [0, .15, 0]); g.add('m', G.cone(.6, .5, 4), 0x55525a, [0, 2.2, 0], [0, PI / 4, 0], [1, 1, .4]); g.add('g', G.box(.5, .8, .02), 0x7ab8ff, [0, 1.15, .19], 0, 1, 2); }
    else if (L.k === 'book') { g.add('m', G.cyl(.12, .2, 1.1, 6), 0x4a3020, [0, .55, 0]); g.add('m', G.box(.7, .08, .5), 0x4a3020, [0, 1.12, 0], [-.4, 0, 0]); g.add('m', G.box(.6, .06, .42), 0xe8dcc0, [0, 1.18, .02], [-.4, 0, 0]); g.add('g', G.oct(.06), 0xffd27a, [0, 1.45, 0], 0, 1, 2.5); }
    else { g.add('m', G.box(.8, .6, .6), 0x5a4028, [0, .3, 0]); g.add('m', G.cyl(.06, .06, .5, 6), 0xe8dcc0, [0, .66, 0], [0, 0, PI / 2]); g.add('m', G.box(.05, .1, .06), 0x8a1a1a, [0, .66, .04]); g.add('g', G.oct(.05), 0xffd27a, [0, .95, 0], 0, 1, 2.5); }
    const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = a; sc.add(grp); g.toScene(grp); obst(x, z, .7);
    const em = emit(x, y + 1.4, z, L.k === 'stele' ? 0x7ab8ff : 0xffc870, 1.2, 7, 1); LORES.push({ L, x, z, y, grp, em }); }
}
function readLore(o) { const L = o.L, nw = !P.lore.includes(L.id); if (nw) { P.lore.push(L.id); AU.p('lore'); gainXP(25); banner(_('loreGot'), tr(L.t), 3); } codexSel = { tab: 'lore', id: L.id }; openPanel('codex');
  if (L.secret && nw) revealSecret(1); autosave(); }
function revealSecret(fx) { const c = CH.find(c => c.secret); if (!c) return; c.hidden = 0; c.I.root.visible = true; if (fx) { beamFX(c.x, c.z, 0xffd27a, 26, 3); say(OPT.lang === 'es' ? 'Un tesoro escondido brilla en el mapa…' : 'Un tresor amagat brilla al mapa…', 4); } }
function addSecretChest() { const [x, z] = findDry(SECRET.x, SECRET.z); mkChest(x, z, 90, 1); const c = CH[CH.length - 1]; c.secret = 1; c.hidden = 1; c.I.root.visible = false;
  // l'arbre mort en forma de mà
  const g = new GB(); g.add('m', G.cyl(.25, .4, 3, 6), 0x2a2018, [x + 1.6, H(x + 1.6, z) + 1.5, z]); for (let i = 0; i < 5; i++) { const a = -.9 + i * .45; g.add('m', G.cyl(.06, .12, 1.6, 5), 0x2a2018, [x + 1.6 + Math.sin(a) * .5, H(x + 1.6, z) + 3.4, z], [0, 0, -a]); } g.toScene(); obst(x + 1.6, z, .5); }

/* ----- Còdex ----- */
let codexSel = { tab: 'best', id: null };
function renderCodex(B) {
  const es = OPT.lang === 'es', tabs = [['best', es ? 'Bestiario' : 'Bestiari'], ['hero', es ? 'Héroes' : 'Herois'], ['lore', es ? 'Leyendas' : 'Llegendes'], ['loc', es ? 'Lugares' : 'Llocs']], T = codexSel.tab;
  let items = [];
  if (T === 'best') items = Object.keys(EN).map(k => ({ id: k, n: P.seen[k] ? tr(EN[k].n) : '???', on: !!P.seen[k], tag: EN[k].boss ? '☠' : '', c: EN[k].boss ? '#ffb04a' : '' }));
  else if (T === 'hero') items = Object.keys(CL).map(k => ({ id: k, n: tr(CL[k].short || CL[k].n), on: 1, c: '#' + CL[k].c.toString(16).padStart(6, '0') }));
  else if (T === 'lore') items = LORE.map(L => ({ id: L.id, n: P.lore.includes(L.id) ? tr(L.t) : '???', on: P.lore.includes(L.id), tag: { his: '❧', leg: '✦', loc: '⌖' }[L.cat] }));
  else items = ZONES.concat([ZONE_FOREST, ZONE_MOUNT]).map(z => ({ id: z.k, n: P.seen['z:' + z.k] ? tr(z.n) : '???', on: !!P.seen['z:' + z.k] }));
  if (!items.find(i => i.id === codexSel.id)) codexSel.id = (items.find(i => i.on) || items[0]).id;
  const id = codexSel.id, sel = items.find(i => i.id === id); let det = '';
  if (T === 'best') { const D = EN[id]; det = sel.on ? `<h3>${tr(D.n)}</h3><div class="sub">${D.boss ? (es ? 'Jefe' : 'Cap') + ' · ' + tr(BOSS_SUB[id] || '') : (es ? 'Enemigo' : 'Enemic')}</div><p>${tr(BEST[id] || ['', ''])}</p><p class="sub">${es ? 'Vida' : 'Vida'} ${D.hp} · ${es ? 'Daño' : 'Dany'} ${D.dm} · XP ${D.xp}<br>${es ? 'Derrotados' : 'Derrotats'}: <b>${P.killsBy[id] || 0}</b>${D.boss ? (P.bossDead[id] ? ' ✔' : '') : ''}</p>` : `<h3>???</h3><p class="sub">${es ? 'Aún no lo has encontrado.' : 'Encara no l\'has trobat.'}</p>`; }
  else if (T === 'hero') { const C = CL[id]; det = `<h3 style="color:${sel.c}">${tr(C.n)}</h3><div class="sub">${tr(C.ep || C.d)}</div><p>${tr(C.lore || C.d)}</p><p class="sub">Q · <b>${tr(C.sk.n)}</b> — ${tr(C.sk.d || '')}<br>R · <b>${tr(C.ul.n)}</b> — ${tr(C.ul.d || '')}</p>`; }
  else if (T === 'lore') { const L = LORE.find(l => l.id === id); det = sel.on ? `<h3>${tr(L.t)}</h3><div class="sub">${{ his: es ? 'Historia' : 'Història', leg: es ? 'Leyenda' : 'Llegenda', loc: es ? 'Lugar' : 'Lloc' }[L.cat]} · ${{ stele: es ? 'inscripción' : 'inscripció', book: es ? 'libro' : 'llibre', letter: es ? 'carta' : 'carta' }[L.k]}</div><p class="lore">${tr(L.x2)}</p>` : `<h3>???</h3><p class="sub">${es ? 'Busca inscripciones, libros y cartas por el mundo (brillan).' : 'Busca inscripcions, llibres i cartes pel món (brillen).'}</p>`; }
  else { const z = ZONES.concat([ZONE_FOREST, ZONE_MOUNT]).find(z => z.k === id); det = sel.on ? `<h3>${tr(z.n)}</h3><p>${tr(z.s)}</p>` : `<h3>???</h3><p class="sub">${es ? 'Lugar por descubrir.' : 'Lloc per descobrir.'}</p>`; }
  const cnt = T === 'best' ? Object.keys(EN).filter(k => P.seen[k]).length + '/' + Object.keys(EN).length : T === 'lore' ? P.lore.length + '/' + LORE.length : T === 'loc' ? items.filter(i => i.on).length + '/' + items.length : items.length;
  B.innerHTML = `<div class="cx"><div class="tabs">${tabs.map(([k, n]) => `<button data-tab="${k}" class="${T === k ? 'on' : ''}">${n}</button>`).join('')}<span class="sub" style="margin-left:auto">${cnt}</span></div>
   <div class="cxb"><div class="cxl">${items.map(i => `<button data-id="${i.id}" class="${i.id === id ? 'on' : ''}${i.on ? '' : ' lk'}" ${i.c ? `style="--c:${i.c}"` : ''}>${i.tag ? `<i>${i.tag}</i>` : ''}${i.n}</button>`).join('')}</div><div class="cxd">${det}</div></div></div>`;
  B.onclick = e => { const t = e.target.closest('[data-tab],[data-id]'); if (!t) return; if (t.dataset.tab) { codexSel = { tab: t.dataset.tab, id: null }; } else codexSel.id = t.dataset.id; AU.p('ui'); renderCodex(B); };
}

/* ----- Clima dinàmic ----- */
const WTH = { r: 0, tg: 0, T: rr(90, 160), storm: 0, thT: 5, mesh: null };
(() => { const N = 1400, pos = new Float32Array(N * 6); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x8a9ac0, transparent: true, opacity: 0, depthWrite: false })); m.frustumCulled = false; m.visible = false; sc.add(m); WTH.mesh = m; WTH.N = N; WTH.seed = new Float32Array(N * 3); for (let i = 0; i < N; i++) { WTH.seed[i * 3] = rr(-30, 30); WTH.seed[i * 3 + 1] = rr(0, 22); WTH.seed[i * 3 + 2] = rr(-30, 30); } })();
function updWeather(dt) {
  const on = OPT.weather && mode !== 'title' && mode !== 'select' && !(P && P.dawn), inAsh = P && zoneCur && zoneCur.k === 'ash';
  if (on && P) { WTH.T -= dt; if (WTH.T <= 0) { if (WTH.tg > 0) { WTH.tg = 0; WTH.storm = 0; WTH.T = rr(150, 300); } else { WTH.tg = rr(.55, 1); WTH.storm = Math.random() < .4; WTH.T = rr(80, 160); } } }
  const tg = on && !inAsh ? WTH.tg : 0; WTH.r += clamp(tg - WTH.r, -dt * .08, dt * .08); if (WTH.r < .001) WTH.r = 0;
  $('rainV').style.opacity = (WTH.r * .8).toFixed(2);
  const m = WTH.mesh; m.visible = WTH.r > .01; if (m.visible) { m.material.opacity = WTH.r * .45; const p = m.geometry.attributes.position.array, S = WTH.seed, cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, n = (WTH.N * WTH.r) | 0;
    for (let i = 0; i < WTH.N; i++) { const o = i * 6; if (i > n) { p[o + 1] = p[o + 4] = -999; continue; } let y = S[i * 3 + 1] - dt * 26; if (y < -4) y += 26; S[i * 3 + 1] = y; const x = cx + S[i * 3], z = cz + S[i * 3 + 2];
      p[o] = x; p[o + 1] = cy + y - 6; p[o + 2] = z; p[o + 3] = x + .12; p[o + 4] = cy + y - 6 - .9; p[o + 5] = z + .06; }
    m.geometry.attributes.position.needsUpdate = true; }
  ATM.flash = Math.max(0, (ATM.flash || 0) - dt * 4);
  if (WTH.storm && WTH.r > .5 && (WTH.thT -= dt) <= 0) { WTH.thT = rr(6, 16); ATM.flash = 1; const a = rr(0, 6.28), d = rr(50, 110), x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d; lightning({ x, y: H(x, z) + 70, z }, { x, y: H(x, z), z }, 0xc8d8ff); setTimeout(() => AU.p('thunder'), 300 + d * 8); }
}
/* ----- Atmosfera, estats, lava, zones i so ----- */
const ATM_T = new THREE.Color(), FOG_ASH = new THREE.Color(0x5a2c1c), FOG_CRYPT = new THREE.Color(0x1c2a2a), FOG_RAIN = new THREE.Color(0x1c2230);
let stT = 0, lavaT = 0;
function updAtmos(dt) {
  if (!P) return; LAVA.u.uTime.value = time; LAVA.pools = LAVA.pools.filter(p => (p.T -= dt) > 0);
  const za = hyp(P.x - ASH.x, P.z - ASH.z), zc = hyp(P.x - CRYPT.x, P.z - CRYPT.z), ka = smooth(70, 40, za), kc = smooth(40, 22, zc);
  ATM.k = 1 + ka * .2 + kc * .35 + WTH.r * .5; setFog();
  ATM_T.copy(FOG_NIGHT).lerp(FOG_DAWN, DAWN.v).lerp(FOG_RAIN, WTH.r * .6).lerp(FOG_ASH, ka * .8).lerp(FOG_CRYPT, kc * .7); FOGC.copy(ATM_T);
  const ek = ECL.k || 0; hemi.intensity = (1.55 + DAWN.v * .45) * (1 - ek * .6) * (1 - WTH.r * .25) * (1 + ka * .35) + ATM.flash * 4;
  hemi.color.setHex(0x8a9ce0).lerp(_c.setHex(0xffe6cc), DAWN.v).lerp(_c.setHex(0xff9a6a), ka * .6);
  if (gradeP) { gradeP.uniforms.uSat.value = 1.08 - ek * .55 - WTH.r * .15; gradeP.uniforms.uVig.value = 1 + ek * .6 + kc * .3; }
  // espurnes i cendra a l'erm
  if (ka > .1) for (let i = 0; i < 3; i++) if (Math.random() < ka) { const x = P.x + rr(-20, 20), z = P.z + rr(-20, 20); spark(x, H(x, z) + rr(.2, 6), z, rr(-.3, .3), rr(.6, 1.6), rr(-.3, .3), Math.random() < .7 ? 0xff6a1a : 0x8a8080, rr(.08, .2), rr(1.5, 3), -.1); }
  if (kc > .1 && Math.random() < kc * .4) { const x = P.x + rr(-15, 15), z = P.z + rr(-15, 15); spark(x, H(x, z) + .3, z, rr(-.2, .2), .15, rr(-.2, .2), 0x5affc8, .5, 3, 0); }
  // lava: crema
  if (mode === 'play' && P.dodge <= 0 && onLava(P.x, P.z) && P.y - H(P.x, P.z) < .5 && (lavaT -= dt) <= 0) { lavaT = .5; hurt(6 + P.lvl, P.x - Math.cos(P.a), P.z - Math.sin(P.a), { unblock: 1, fire: 1 }); AU.p('lava'); }
  for (const e of E) if (!e.dying && e.t !== 'ignarok' && e.t !== 'golem' && e.d.ai !== 'flyer' && (e.lv = (e.lv || 0) - dt) <= 0 && onLava(e.x, e.z)) { e.lv = .5; e.burn = 2; e.burnD = 4; }
  // música per zona
  if (mode === 'play' && !BOSS.e && !P.dawn && AU.mood !== 'boss') AU.music(ka > .6 ? 'ash' : kc > .6 ? 'crypt' : 'calm');
  if (zoneCur) P.seen['z:' + zoneCur.k] = 1;
  if ((stT -= dt) <= 0) { stT = .2; hudStatus(); }
}
function hudStatus() {
  const es = OPT.lang === 'es', s = [];
  const add = (on, ic, n, c, t) => { if (on) s.push(`<span class="chip" style="--c:${c}" title="${n}">${ic}${t ? ' ' + Math.ceil(t) : ''}</span>`); };
  add(P.ward > 0, '⛉', es ? 'Muro de savia' : 'Mur de saba', '#7affb0', P.ward); add(P.iron > 0, '⛨', es ? 'Corazón de hierro' : 'Cor de ferro', '#d8743a', P.iron);
  add(P.decree > 0, '✦', es ? 'Decreto' : 'Decret', '#f0d080'); add(ECL.T > 0, '◐', es ? 'Eclipse' : 'Eclipsi', '#ff3a4a', ECL.T); add(P.fury > 0, '🔥', es ? 'Furia' : 'Fúria', '#ff7a3a', P.fury);
  add(P.aegis > 0, '◈', es ? 'Égida' : 'Ègida', '#9ad0ff', P.aegis); add(P.regen > 0, '✚', es ? 'Regeneración' : 'Regeneració', '#7fffb0', P.regen); add(P.slow > 0, '🕸', es ? 'Ralentizado' : 'Alentit', '#c8c8d8', P.slow);
  add(ALLY.length > 0, '👥', es ? 'Sombras' : 'Ombres', '#c03050', ALLY.length && ALLY[0].T); add(WTH.r > .3, WTH.storm ? '⛈' : '☂', es ? (WTH.storm ? 'Tormenta' : 'Lluvia') : (WTH.storm ? 'Tempesta' : 'Pluja'), '#8aa0c8');
  add(onLava(P.x, P.z), '♨', es ? 'Lava' : 'Lava', '#ff5a10');
  const h = s.join(''); const el = $('hSt'); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function updContent(dt) {
  for (const L of LORES) { const n = hyp(L.x - P.x, L.z - P.z) < 60; L.grp.visible = n; L.em.on = n && !P.lore.includes(L.L.id) ? 1 : 0; }
  if (P.secT > 0) P.secT -= dt;
}
/* inici de partida: estat de contingut segons la partida desada */
function contentStart() { for (const c of CH) if (c.secret) { c.hidden = 1; c.I.root.visible = false; } if (P.lore.includes('desertor')) revealSecret(0); LAVA.pools = []; WTH.r = WTH.tg = 0; WTH.T = rr(90, 160); }
function buildContent() { buildLore(); addSecretChest();
  lavaRibbon([[ASH.x - 40, ASH.z - 20], [ASH.x - 20, ASH.z - 6], [ASH.x - 8, ASH.z + 4], [ASH.x + 6, ASH.z + 22], [ASH.x + 2, ASH.z + 44]], 1.6);
  lavaRibbon([[ASH.x - 44, ASH.z + 30], [ASH.x - 24, ASH.z + 22], [ASH.x - 10, ASH.z + 30], [ASH.x - 4, ASH.z + 50]], 1.2);
  lavaRibbon([[ASH.x + 10, ASH.z - 40], [ASH.x + 14, ASH.z - 22], [ASH.x + 28, ASH.z - 14], [ASH.x + 44, ASH.z - 18]], 1.3);
  // volcà al fons i roques volcàniques
  const g = new GB(), vx = ASH.x - 62, vz = ASH.z - 4, vy = H(vx, vz);
  g.add('m', G.cyl(9, 34, 34, 14, 1), 0x231c1a, [vx, vy + 14, vz], 0, 1, 1, .2); g.add('g', G.cyl(8.5, 8.5, .5, 14), 0xff5a10, [vx, vy + 31.2, vz], 0, 1, 2);
  emit(vx, vy + 34, vz, 0xff4a10, 9, 60, 1.4);
  const rn = mulberry(909); for (let i = 0; i < 40; i++) { const a = rn() * 6.28, r = 12 + rn() * 40, x = ASH.x + Math.cos(a) * r, z = ASH.z + Math.sin(a) * r; if (onLava(x, z) || hyp(x - ASH.x, z - ASH.z) < 14) continue; const s = .5 + rn() * 1.6; g.add('m', G.dod(s), 0x2a2220, [x, H(x, z) + s * .3, z], [rn() * 3, rn() * 3, 0], [1, .7 + rn() * .6, 1]); if (s > 1.2) obst(x, z, s * .8);
    if (rn() < .25) g.add('g', G.oct(.15 + rn() * .2), 0xff7a1a, [x + .5, H(x + .5, z) + .1, z], 0, 1, 2); }
  // cementiri: làpides extra i boira
  for (let i = 0; i < 18; i++) { const a = rn() * 6.28, r = 6 + rn() * 16, x = CRYPT.x + Math.cos(a) * r, z = CRYPT.z + Math.sin(a) * r; if (blocked(x, z, 1)) continue; const y = H(x, z); g.add('m', G.box(.7, 1 + rn() * .5, .2), 0x5a5860, [x, y + .5, z], [rn() * .2 - .1, rn() * 6, rn() * .2 - .1]); if (rn() < .3) g.add('m', G.box(.15, 1.4, .15), 0x4a4850, [x + .8, y + .7, z]); }
  g.toScene();
}
