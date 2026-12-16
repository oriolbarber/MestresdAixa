/* ==========================================================================
   g11 · HEROIS LLEGENDARIS DE GRYMBEL
   Cinc personatges originals, disponibles des del principi, amb atac bàsic propi,
   passiva, habilitat (Q) i suprema (R). Inclou aliats d'ombra, camps màgics i estats.
   ========================================================================== */
/* ----- Armes pròpies ----- */
Object.assign(IT, {
  cetro_arcont: { n: ['Ceptre de l\'Arcont', 'Cetro del Arconte'], t: 'w', q: 2, d: 10, s: .85, r: 30, rg: 1, k: 'staff', c: 0xf0d890, x: ['Orbes que persegueixen l\'enemic', 'Orbes que persiguen al enemigo'] },
  martell_cabdill: { n: ['Martell del Cabdill', 'Martillo del Caudillo'], t: 'w', q: 2, d: 15, s: 1.25, r: 3.4, k: 'hammer', c: 0xb07a3a, x: ['Els cops forts atordeixen', 'Los golpes fuertes aturden'] },
  basto_refugi: { n: ['Bastó del Refugi', 'Bastón del Refugio'], t: 'w', q: 2, d: 9, s: .85, r: 28, rg: 1, k: 'staff', c: 0x7fe8a8, x: ['Cada impacte et cura', 'Cada impacto te cura'] },
  grimori: { n: ['Grimori de les Malediccions', 'Grimorio de las Maldiciones'], t: 'w', q: 2, d: 10, s: .8, r: 30, rg: 1, k: 'tome', c: 0xb47aff, x: ['Els impactes maleeixen', 'Los impactos maldicen'] },
  fulla_eclipsi: { n: ['Fulla de l\'Eclipsi', 'Hoja del Eclipse'], t: 'w', q: 2, d: 11, s: .7, r: 3.1, k: 'sword', c: 0xd8203a, x: ['Crític garantit per l\'esquena', 'Crítico garantizado por la espalda'] },
});
for (const k of ['cetro_arcont', 'martell_cabdill', 'basto_refugi', 'grimori', 'fulla_eclipsi']) { IT[k].id = k; IT[k].v = 140; }

/* ----- Fitxes dels herois ----- */
Object.assign(CL, {
  arcont: { hero: 1, n: ['Aurelian, el Gran Arcont', 'Aurelian, el Gran Arconte'], short: ['Gran Arcont', 'Gran Arconte'], ep: ['Arximag de l\'ordre i l\'estratègia', 'Archimago del orden y la estrategia'], d: ['Control de zona amb glifs i cercles arcans.', 'Control de zona con glifos y círculos arcanos.'],
    role: [['Control', 'Control'], ['Distància', 'Distancia']], hp: 82, mp: 125, sp: 95, v: 5.6, dm: 1.05, w: 'cetro_arcont', c: 0xe8c86a, snd: 'arc',
    lore: ['Darrer canceller del Consell de les Set Torres. Quan la corona es va enfosquir, va segellar els arxius i va jurar que l\'ordre tornaria a Grymbel, encara que fos a cops de glif.', 'Último canciller del Consejo de las Siete Torres. Cuando la corona se oscureció, selló los archivos y juró que el orden volvería a Grymbel, aunque fuera a golpe de glifo.'],
    basic: ['Orbes daurats que persegueixen l\'objectiu més proper.', 'Orbes dorados que persiguen al objetivo más cercano.'], pas: [['Decret', 'Decreto'], ['+15% de dany contra enemics immobilitzats o maleïts.', '+15% de daño contra enemigos inmovilizados o malditos.']],
    pro: [['Controla grups', 'Controla grupos'], ['Molt manà', 'Mucho maná']], con: [['Poca vida', 'Poca vida'], ['Lent cos a cos', 'Lento cuerpo a cuerpo']],
    sk: { n: ['Glif de Contenció', 'Glifo de Contención'], t: 'glyph', mp: 22, cd: 7, r: 4.2, m: 1.6, d: ['Llança un glif que, mig segon després, immobilitza i fereix tots els enemics de la zona.', 'Lanza un glifo que, medio segundo después, inmoviliza y hiere a todos los enemigos de la zona.'] },
    ul: { n: ['Cercle de l\'Arcont', 'Círculo del Arconte'], t: 'arcCircle', mp: 55, cd: 28, d: ['Traça un gran cercle durant 7 s: els enemics hi queden alentits i prenen dany; tu hi fas un 30% més de dany. Acaba amb una implosió.', 'Traza un gran círculo durante 7 s: los enemigos quedan ralentizados y reciben daño; tú haces un 30% más de daño. Termina con una implosión.'] } },
  cabdill: { hero: 1, n: ['Brannoc, el Cabdill de Ferro', 'Brannoc, el Caudillo de Hierro'], short: ['Cabdill de Ferro', 'Caudillo de Hierro'], ep: ['Senyor de la guerra de les Marques Grises', 'Señor de la guerra de las Marcas Grises'], d: ['Tanc que entra a la carrega i trenca formacions.', 'Tanque que entra a la carga y rompe formaciones.'],
    role: [['Tanc', 'Tanque'], ['Cos a cos', 'Cuerpo a cuerpo']], hp: 155, mp: 35, sp: 110, v: 5.2, dm: 1.15, w: 'martell_cabdill', a: 'cota', c: 0xd8743a, snd: 'war',
    lore: ['Va defensar el pas de les Marques Grises durant tres hiverns sense rebre reforços. Ara baixa de les muntanyes amb el martell de son avi i una sola idea: obrir pas.', 'Defendió el paso de las Marcas Grises durante tres inviernos sin recibir refuerzos. Ahora baja de las montañas con el martillo de su abuelo y una sola idea: abrir paso.'],
    basic: ['Cops amples i pesants; el cop fort carregat atordeix.', 'Golpes amplios y pesados; el golpe fuerte cargado aturde.'], pas: [['Pell de pedra', 'Piel de piedra'], ['Rep un 10% menys de dany. Els cops forts atordeixen.', 'Recibe un 10% menos de daño. Los golpes fuertes aturden.']],
    pro: [['Molta vida', 'Mucha vida'], ['Trenca grups', 'Rompe grupos']], con: [['Poc manà', 'Poco maná'], ['Sense distància', 'Sin distancia']],
    sk: { n: ['Càrrega del Cabdill', 'Carga del Caudillo'], t: 'charge', mp: 15, cd: 8, r: 0, m: 1.6, d: ['Carrega 14 m endavant, aparta i atordeix els enemics i activa Cor de Ferro (40% menys de dany 5 s).', 'Carga 14 m hacia delante, aparta y aturde a los enemigos y activa Corazón de Hierro (40% menos de daño 5 s).'] },
    ul: { n: ['Terratrèmol de Guerra', 'Terremoto de Guerra'], t: 'quake', mp: 30, cd: 26, d: ['Salta i cau amb tanta força que surten tres ones expansives que fereixen i atordeixen.', 'Salta y cae con tanta fuerza que salen tres ondas expansivas que hieren y aturden.'] } },
  guardiana: { hero: 1, n: ['Elowen, la Guardiana del Refugi', 'Elowen, la Guardiana del Refugio'], short: ['Guardiana del Refugi', 'Guardiana del Refugio'], ep: ['Protectora dels exiliats del bosc', 'Protectora de los exiliados del bosque'], d: ['Supervivència, escuts i arrels.', 'Supervivencia, escudos y raíces.'],
    role: [['Suport', 'Apoyo'], ['Resistència', 'Resistencia']], hp: 118, mp: 95, sp: 100, v: 5.6, dm: .92, w: 'basto_refugi', c: 0x5ad89a, snd: 'life',
    lore: ['Va obrir les portes del seu santuari a tothom que fugia de la nit. Les arrels del bosc vell l\'obeeixen, i diuen que cap foc hi ha cremat mai.', 'Abrió las puertas de su santuario a todos los que huían de la noche. Las raíces del bosque viejo la obedecen, y dicen que ningún fuego ha ardido nunca allí.'],
    basic: ['Llavors de llum; cada impacte et retorna una mica de vida.', 'Semillas de luz; cada impacto te devuelve un poco de vida.'], pas: [['Arrelament', 'Arraigo'], ['Recupera vida lentament fora de combat.', 'Recupera vida lentamente fuera de combate.']],
    pro: [['Molt difícil de matar', 'Muy difícil de matar'], ['Bloca projectils', 'Bloquea proyectiles']], con: [['Menys dany', 'Menos daño'], ['Habilitats lentes', 'Habilidades lentas']],
    sk: { n: ['Mur de Saba', 'Muro de Savia'], t: 'ward', mp: 25, cd: 12, r: 0, m: .8, d: ['Una cúpula de saba de 5 s: atura projectils, redueix el dany a la meitat i et cura.', 'Una cúpula de savia de 5 s: detiene proyectiles, reduce el daño a la mitad y te cura.'] },
    ul: { n: ['Refugi de les Arrels', 'Refugio de las Raíces'], t: 'sanctuary', mp: 45, cd: 28, d: ['Crea un santuari de 8 s on et regeneres; cada segon, arrels del terra immobilitzen i fereixen fins a 4 enemics.', 'Crea un santuario de 8 s donde te regeneras; cada segundo, raíces del suelo inmovilizan y hieren hasta 4 enemigos.'] } },
  bruixa_v: { hero: 1, n: ['Ysolde, la Bruixa Violeta', 'Ysolde, la Bruja Violeta'], short: ['Bruixa Violeta', 'Bruja Violeta'], ep: ['Mestra de malediccions de la Germandat del Crepuscle', 'Maestra de maldiciones de la Hermandad del Crepúsculo'], d: ['Malediccions que debiliten i drenen.', 'Maldiciones que debilitan y drenan.'],
    role: [['Debilitar', 'Debilitar'], ['Distància', 'Distancia']], hp: 84, mp: 110, sp: 95, v: 5.8, dm: 1.08, w: 'grimori', c: 0xb47aff, snd: 'hex',
    lore: ['Va robar el grimori a la mateixa Morgana i en va arrencar les pàgines que parlaven d\'obeir. El que queda només sap maleir... i ella en sap treure profit.', 'Robó el grimorio a la mismísima Morgana y arrancó las páginas que hablaban de obedecer. Lo que queda solo sabe maldecir... y ella sabe sacarle provecho.'],
    basic: ['Projectils de malefici que marquen l\'enemic amb una maledicció curta.', 'Proyectiles de maleficio que marcan al enemigo con una maldición corta.'], pas: [['Fam d\'ànimes', 'Hambre de almas'], ['Recupera vida quan fereix enemics maleïts.', 'Recupera vida al herir a enemigos malditos.']],
    pro: [['Debilita els caps', 'Debilita a los jefes'], ['Es cura atacant', 'Se cura atacando']], con: [['Fràgil', 'Frágil'], ['Depèn del manà', 'Depende del maná']],
    sk: { n: ['Maledicció en Cadena', 'Maldición en Cadena'], t: 'hex', mp: 18, cd: 5, r: 0, m: 1.3, d: ['Un raig violeta que salta fins a 4 enemics: els maleeix 6 s (reben un 30% més de dany i en fan un 40% menys).', 'Un rayo violeta que salta hasta 4 enemigos: los maldice 6 s (reciben un 30% más de daño y hacen un 40% menos).'] },
    ul: { n: ['Gran Maledicció', 'Gran Maldición'], t: 'bigCurse', mp: 55, cd: 26, d: ['Marca una zona enorme: tots els enemics queden maleïts i alentits, són arrossegats al centre i esclaten en una explosió violeta que et cura.', 'Marca una zona enorme: todos los enemigos quedan malditos y ralentizados, son arrastrados al centro y estallan en una explosión violeta que te cura.'] } },
  emperador: { hero: 1, n: ['Caedric, l\'Emperador de l\'Eclipsi', 'Caedric, el Emperador del Eclipse'], short: ['Emperador de l\'Eclipsi', 'Emperador del Eclipse'], ep: ['Sobirà caigut del Tron d\'Ombra', 'Soberano caído del Trono de Sombra'], d: ['Assassí d\'ombres, teletransport i còpies.', 'Asesino de sombras, teletransporte y copias.'],
    role: [['Assassí', 'Asesino'], ['Mobilitat', 'Movilidad']], hp: 100, mp: 65, sp: 125, v: 6.6, dm: 1.1, crit: .15, w: 'fulla_eclipsi', c: 0xd8203a, snd: 'umb',
    lore: ['Va governar un imperi que ja no surt als mapes. Diuen que va vendre la seva ombra per no envellir, i que ara l\'ombra fa la feina bruta per ell.', 'Gobernó un imperio que ya no sale en los mapas. Dicen que vendió su sombra para no envejecer, y que ahora la sombra hace el trabajo sucio por él.'],
    basic: ['Talls ràpids d\'espasa; per l\'esquena sempre són crítics.', 'Cortes rápidos de espada; por la espalda siempre son críticos.'], pas: [['Mà d\'ombra', 'Mano de sombra'], ['Crític garantit quan ataca per l\'esquena.', 'Crítico garantizado al atacar por la espalda.']],
    pro: [['Molt ràpid', 'Muy rápido'], ['Dany explosiu', 'Daño explosivo']], con: [['Defensa baixa', 'Defensa baja'], ['Cal posicionar-se', 'Hay que posicionarse']],
    sk: { n: ['Pas d\'Ombra', 'Paso de Sombra'], t: 'shadowstep', mp: 16, cd: 5, r: 0, m: 2.2, d: ['Es teletransporta a l\'esquena de l\'enemic, el colpeja i deixa enrere una còpia que esclata.', 'Se teletransporta a la espalda del enemigo, lo golpea y deja atrás una copia que estalla.'] },
    ul: { n: ['Eclipsi', 'Eclipse'], t: 'eclipse', mp: 45, cd: 30, d: ['Enfosqueix el cel 8 s i fa aparèixer quatre còpies d\'ombra que ataquen els enemics. Durant l\'eclipsi, més crític.', 'Oscurece el cielo 8 s y hace aparecer cuatro copias de sombra que atacan a los enemigos. Durante el eclipse, más crítico.'] } },
});

/* ----- Models dels herois ----- */
MB.arcont = () => { const r = new Rig(), nv = 0x1a2140, sv = 0xc8ccd6, go = 0xd4a640;
  hum(r, { skin: 0xe0b898, top: nv, pants: 0x161a2c, boots: 0x2a2a35, sleeve: nv, robe: 0x141a30, robeLen: 1.0, hair: 'short', hairC: 0xa4a4ae, beard: 0xa4a4ae, beardLen: .22, belt: go, brow: -.2 });
  r.a('torso', 'k', G.cyl(.36, .27, .32, 10), sv, [0, .78, -.05]); r.a('torso', 'm', G.cyl(.33, .3, .3, 10), 0x0e1226, [0, .76, -.05]);
  for (const [A, s] of [['armR', -1], ['armL', 1]]) { r.a(A, 'k', G.sph(.19, 8, 6), sv, [0, .03, 0], 0, [1.2, .75, 1.1]); r.a(A, 'k', G.box(.34, .05, .3), go, [s * .02, -.06, 0], [0, 0, s * .25]); r.a(A, 'm', G.cyl(.1, .22, .42, 8), nv, [0, -.48, 0]); r.a(A, 'k', G.cyl(.215, .225, .04, 8), go, [0, -.68, 0]); }
  r.a('torso', 'k', G.box(.1, .55, .03), go, [0, .35, .23]); r.a('torso', 'g', G.oct(.07), 0xffe6a0, [0, .5, .25], 0, 1, 3); r.a('torso', 'k', G.tor(.17, .015, 4, 12), go, [0, .5, .24]);
  r.a('hip', 'k', G.cyl(.53, .535, .05, 10), go, [0, -.9, 0]); r.a('hip', 'k', G.cyl(.4, .41, .04, 10), sv, [0, -.4, 0]);
  r.a('head', 'k', G.tor(.255, .018, 4, 16), sv, [0, .33, 0], [PI / 2 + .15, 0, 0]); r.a('head', 'g', G.oct(.045), 0x7ab8ff, [0, .37, .24], 0, 1, 3.5);
  r.piv('halo', 'torso', 0, .75, -.42); r.a('halo', 'g', G.tor(.42, .015, 4, 32), 0xf0d080, [0, 0, 0], 0, 1, 1.8); r.a('halo', 'g', G.tor(.3, .01, 4, 24), 0x9a8cff, [0, 0, 0], 0, 1, 1.8);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; r.a('halo', 'g', G.oct(.04), 0xf0d080, [Math.cos(a) * .42, Math.sin(a) * .42, 0], 0, 1, 2.6); }
  cape(r, 0x10142a, 1.45, .7); return r.build('bi'); };
MB.cabdill = () => { const r = new Rig(), ir = 0x4e525c, br = 0xa0703a, em = 0xb4471a;
  hum(r, { wide: 1.32, skin: 0xc89878, top: ir, pants: 0x2a2420, boots: 0x3a3c44, sleeve: ir, hands: 0x3a3c44, hair: 'long', hairC: 0x5a4a3e, beard: 0x6a5a4c, beardLen: .5, belt: 0x2a1a10, brow: -.3 });
  r.a('torso', 'k', G.cyl(.43, .35, .56, 8), 0x5a5e68, [0, .44, 0], 0, [1, 1, .78]); r.a('torso', 'k', G.box(.08, .5, .04), br, [0, .44, .3]); r.a('torso', 'k', G.box(.4, .06, .04), br, [0, .58, .29]);
  for (const [A, s] of [['armR', -1], ['armL', 1]]) { for (let i = 0; i < 3; i++) r.a(A, 'k', G.box(.42 - i * .05, .09, .44 - i * .04), i === 0 ? br : ir, [s * .04, .14 - i * .1, 0], [0, 0, s * (.3 + i * .08)]); r.a(A, 'k', G.cyl(.13, .12, .3, 7), ir, [0, -.48, 0]); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; r.a('torso', 'm', G.cone(.1, .3, 4), 0x241e1a, [Math.cos(a) * .44, .68, Math.sin(a) * .32], [Math.sin(a) * .9 + PI, 0, -Math.cos(a) * .9]); }
  r.a('hip', 'm', G.box(.46, .62, .05), em, [0, -.3, .2]); r.a('hip', 'm', G.box(.46, .62, .05), em, [0, -.3, -.2]); r.a('hip', 'k', G.cyl(.08, .08, .05, 8), br, [0, .13, .2], [PI / 2, 0, 0]);
  r.a('head', 'k', G.hsph(.27, 10, 4), ir, [0, .27, -.01], [-.1, 0, 0]); r.a('head', 'k', G.cyl(.275, .275, .1, 10), br, [0, .28, 0]); r.a('head', 'k', G.box(.04, .2, .06), ir, [0, .2, .27]);
  for (let i = -2; i <= 2; i++) r.a('head', 'k', G.cone(.04, .2 - Math.abs(i) * .03, 4), br, [i * .07, .52 - Math.abs(i) * .03, -.02]);
  for (const s of [-1, 1]) r.a('head', 'm', G.cone(.04, .35, 5), 0x6a5a4c, [s * .07, -.2, .17], [PI, 0, 0]);
  cape(r, 0x2a221c, 1.2, .8); return r.build('bi'); };
MB.guardiana = () => { const r = new Rig(), gr = 0x2f6b46, sv = 0xd0d4dc;
  hum(r, { skin: 0xe8c4a4, top: gr, robe: 0x24573a, robeLen: .98, sleeve: gr, pants: 0x24573a, hair: 'long', hairC: 0x8a3a22, boots: 0x3a2a1c, belt: sv, brow: -.05 });
  r.a('head', 'm', G.box(.4, .75, .1), 0x8a3a22, [0, -.15, -.2]);
  for (const [A, s] of [['armR', -1], ['armL', 1]]) for (let i = 0; i < 3; i++) r.a(A, 'k', G.cone(.09, .32, 4), sv, [s * (.05 + i * .05), .06, -.08 + i * .08], [0, 0, s * (1.1 + i * .2)], [1, 1, .35]);
  r.a('torso', 'g', G.oct(.08), 0x7affb0, [0, .52, .24], 0, 1, 3); r.a('torso', 'k', G.tor(.12, .015, 4, 10), sv, [0, .52, .23]); r.a('torso', 'm', G.box(.36, .5, .04), 0x6a1e2e, [0, .2, .23]);
  for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; r.a('head', 'k', G.cone(.03, .16, 4), sv, [Math.sin(a) * .26, .35 + Math.cos(a) * .04, Math.cos(a) * .2], [-.2, 0, -a * .6]); }
  r.piv('halo', 'torso', 0, .5, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; r.a('halo', 'g', G.cone(.05, .16, 3), 0x9affc0, [Math.cos(a) * .7, Math.sin(a) * .2, Math.sin(a) * .7], [0, 0, a], [1, 1, .3], 2.2); }
  cape(r, 0x6a1e2e, 1.5, .72); return r.build('bi'); };
MB.bruixa_v = () => { const r = new Rig(), dk = 0x241830, vi = 0x8a3ad0;
  hum(r, { skin: 0xdcc4cc, top: dk, robe: 0x1c1226, robeLen: 1.0, sleeve: dk, pants: 0x1c1226, hair: 'long', hairC: 0x141018, glowEyes: 0xc890ff, boots: 0x14101a, belt: vi, brow: -.25 });
  r.a('head', 'm', G.box(.06, .7, .1), vi, [.18, -.1, -.14]); r.a('head', 'm', G.box(.42, .85, .1), 0x141018, [0, -.2, -.2]);
  r.a('head', 'm', G.hsph(.31, 10, 5), 0x1a1022, [0, .22, -.05], [-.25, 0, 0], [1, 1.25, 1.12]); r.a('head', 'm', G.cone(.18, .62, 6), 0x1a1022, [.05, .55, -.28], [-.9, 0, -.2]); r.a('head', 'm', G.cone(.08, .3, 5), vi, [.12, .86, -.55], [-1.6, 0, -.3]);
  r.a('head', 'k', G.tor(.255, .014, 4, 16), 0xa0a4b0, [0, .29, .02], [PI / 2 + .1, 0, 0]); r.a('head', 'g', G.oct(.05), 0xc070ff, [0, .32, .25], 0, 1, 3.5);
  for (const A of ['armR', 'armL']) { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; r.a(A, 'm', G.cone(.06, .3, 3), dk, [Math.cos(a) * .17, -.66, Math.sin(a) * .17], [PI, 0, 0]); } r.a(A, 'm', G.cyl(.1, .2, .4, 8), dk, [0, -.48, 0]); r.a(A, 'k', G.cyl(.105, .105, .03, 8), vi, [0, -.3, 0]); }
  r.a('torso', 'm', G.box(.1, .62, .04), vi, [0, .3, .225]); for (let i = 0; i < 3; i++) r.a('torso', 'g', G.oct(.035), 0xd090ff, [0, .15 + i * .15, .25], 0, 1, 2.6);
  r.piv('halo', 'torso', 0, .4, 0); for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283; r.a('halo', 'g', G.oct(.07), 0xb070ff, [Math.cos(a) * .75, Math.sin(a * 2) * .15, Math.sin(a) * .75], 0, 1, 2.8); }
  cape(r, 0x1a1022, 1.4, .7); return r.build('bi'); };
MB.emperador = () => { const r = new Rig(), bk = 0x1a181e, sv = 0xc8ccd6, cr = 0x8a1020;
  hum(r, { wide: 1.1, skin: 0xd8b090, top: bk, pants: bk, boots: 0x1c1a20, sleeve: bk, hands: 0x1c1a20, hair: 'short', hairC: 0x1a1614, belt: cr, brow: -.15 });
  r.a('head', 'm', G.box(.3, .1, .12), 0x1a1614, [0, .36, .05], [-.3, 0, 0]);
  r.a('torso', 'k', G.cyl(.35, .29, .54, 8), 0x1c1a22, [0, .44, 0], 0, [1, 1, .78]); for (const s of [-1, 1]) r.a('torso', 'k', G.box(.04, .45, .03), sv, [s * .1, .45, .27], [0, 0, s * .2]); r.a('torso', 'k', G.oct(.07), sv, [0, .56, .28]);
  r.a('torso', 'm', G.box(.62, .09, .45), cr, [0, .1, 0], [0, 0, -.22]); r.a('torso', 'k', G.cyl(.3, .24, .26, 10), bk, [0, .8, -.05]); r.a('torso', 'k', G.cyl(.31, .31, .03, 10), sv, [0, .93, -.05]);
  for (const [A, s] of [['armR', -1], ['armL', 1]]) { r.a(A, 'k', G.sph(.2, 8, 6), 0x1c1a22, [0, .03, 0], [0, 0, 0], [1.25, .85, 1.1]); for (let i = 0; i < 3; i++) r.a(A, 'k', G.cone(.045, .26, 4), sv, [s * .1, .18, -.1 + i * .1], [0, 0, -s * .7]); r.a(A, 'k', G.cyl(.115, .1, .28, 7), sv, [0, -.46, 0]); }
  r.a('head', 'k', G.tor(.25, .012, 4, 16), sv, [0, .31, .01], [PI / 2 + .1, 0, 0]); r.a('head', 'g', G.oct(.04), 0xff3050, [0, .34, .24], 0, 1, 3.5);
  r.piv('halo', 'torso', 0, 1.02, -.32); r.a('halo', 'm', G.cyl(.36, .36, .02, 24), 0x020203, [0, 0, 0], [PI / 2, 0, 0]); r.a('halo', 'g', G.tor(.37, .025, 4, 32), 0xff3a4a, [0, 0, .01], 0, 1, 2.4);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; r.a('halo', 'g', G.cone(.03, .16, 3), 0xffb070, [Math.cos(a) * .46, Math.sin(a) * .46, 0], [0, 0, a - PI / 2], 1, 2.2); }
  cape(r, 0x0c0a0e, 1.62, .86); r.a('cape', 'm', G.box(.8, 1.55, .02), cr, [0, -.8, .03]); return r.build('bi'); };

/* ----- Estats, camps i aliats ----- */
let FIELDS = [], ALLY = [], TQ = [];
const later = (t, fn) => TQ.push({ t, fn });
const ECL = { T: 0 };
const MAT_SH = new THREE.MeshBasicMaterial({ color: new THREE.Color(.06, .01, .04), transparent: true, opacity: .82 }); MAT_SH.shared = true;
function field(x, z, r, T, col, o = {}) {
  const g = new THREE.Group(), y = GY(x, z), flat = gg => { gg.rotateX(-PI / 2); return drape(gg, x, z, .18); };
  const ring = new THREE.Mesh(flat(new THREE.RingGeometry(r - .2, r, 72, 1)), fxMat(col, .9, 1.8)); g.add(ring);
  const disc = new THREE.Mesh(flat(new THREE.CircleGeometry(r, 48)), fxMat(col, .035, .8)); g.add(disc);
  const inner = new THREE.Group(); inner.position.set(x, y + .35, z); g.add(inner);
  inner.add(new THREE.Mesh(new THREE.RingGeometry(r * .55, r * .58, 48).rotateX(-PI / 2), fxMat(col, .6, 1.6)));
  for (let i = 0; i < (o.spokes ?? 6); i++) { const a = i / (o.spokes ?? 6) * 6.283, b = new THREE.Mesh(new THREE.PlaneGeometry(.14, r * .36).rotateX(-PI / 2), fxMat(col, .55, 1.6)); b.rotation.y = -a; b.position.set(Math.cos(a) * r * .76, 0, Math.sin(a) * r * .76); inner.add(b); }
  sc.add(g);
  const f = Object.assign({ x, z, r, T, L: T, g, inner, ring, disc, acc: 0, col }, o); FIELDS.push(f); return f;
}
function clearAllies() { TQ = []; for (const a of ALLY) sc.remove(a.I.root); ALLY = []; for (const f of FIELDS) sc.remove(f.g); FIELDS = []; ECL.T = 0; }
function shadowClone(x, z, T, o = {}) {
  const I = inst(PM ? PM.key : P.cls); I.root.scale.copy(PM ? PM.root.scale : new THREE.Vector3(.9, .9, .9)); for (const m of I.meshes) m.material = MAT_SH;
  const w = IT[P.eq.w]; if (w && !o.decoy) { const g = weapon(P.eq.w); g.traverse(m => { if (m.isMesh) m.material = MAT_SH; }); (w.k === 'bow' || w.k === 'tome' ? I.pv.hL : I.pv.hR).add(g); }
  sc.add(I.root); const a = Object.assign({ I, x, z, y: H(x, z), a: P.a, T, L: T, cd: rr(0, .4), ph: Math.random() * 6, atk: 0 }, o); ALLY.push(a);
  burst(x, a.y + 1, z, 0x6a1040, 18, 3, .5, .6, -1); return a;
}
function lightning(a, b, col) {
  const pts = []; const n = 8; for (let i = 0; i <= n; i++) { const t = i / n, j = i && i < n ? .5 : 0; pts.push(new THREE.Vector3(lerp(a.x, b.x, t) + rr(-j, j), lerp(a.y, b.y, t) + rr(-j, j), lerp(a.z, b.z, t) + rr(-j, j))); }
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(col).multiplyScalar(3), transparent: true }));
  addFX(l, .3, (f, k) => { f.m.material.opacity = k; });
}
const chest3 = e => ({ x: e.x, y: e.y + 1.2 * e.s, z: e.z });
function curse(e, T) { if (e.dying) return; e.curse = Math.max(e.curse || 0, T); }
/* modificadors de dany cap als enemics */
function heroDmgMod(e, o, cr) {
  let k = enemyGuard(e, o, cr); if (e.curse > 0) k *= 1.3;
  if (P.cls === 'arcont' && (e.root > 0 || e.curse > 0)) k *= 1.15;
  if (P.decree > 0) k *= 1.3;
  if (P.cls === 'emperador' && !o.ranged && Math.abs(angd(Math.atan2(P.z - e.z, P.x - e.x), e.a)) > 2) { k *= cr ? 1 : 2; if (!cr) ft(e.x, e.y + 2.6 * e.s, e.z, OPT.lang === 'es' ? '¡ESPALDA!' : 'ESQUENA!', '#ff6a7a'); }
  if (ECL.T > 0 && P.cls === 'emperador' && Math.random() < .15) k *= 2;
  return k;
}
function heroOnHit(e, dm, o) {
  if (P.cls === 'bruixa_v') { if (o.ranged && !o.noCurse) curse(e, 2.5); if (e.curse > 0) P.hp = Math.min(mx('hp'), P.hp + dm * .05); }
  if (P.cls === 'guardiana' && o.ranged) P.hp = Math.min(mx('hp'), P.hp + dm * .06);
  if (P.cls === 'cabdill' && o.heavy && !o.ranged) e.stun = Math.max(e.stun, e.d.boss ? .4 : 1.1);
}
/* modificador de dany rebut pel jugador */
function takenMul(o) { let k = 1; if (P.ward > 0) k *= .5; if (P.iron > 0) k *= .6; if (P.cls === 'cabdill') k *= .9; if (FIELDS.some(f => f.safe && hyp(P.x - f.x, P.z - f.z) < f.r)) k *= .8; return k; }
function projBlock(p) { if (P.ward > 0 && hyp(P.x - p.x, P.z - p.z) < 3.3) { burst(p.x, p.y, p.z, 0x7affb0, 10, 3, .35, .3, 0); return true; } return false; }

/* ----- Atac bàsic propi ----- */
const HERO_ATK = {
  arcont(w, k, dm, full) { if (!w.rg) return false; const n = P.heavy ? 3 : 1; for (let i = 0; i < n; i++) shoot(P.x + Math.cos(P.a) * .8, P.y + 1.7, P.z + Math.sin(P.a) * .8, P.a + (i - (n - 1) / 2) * .35, dm * (P.heavy ? .8 : 1), 'orb', { col: 0xf0d080, speed: 20, home: 1, life: 2.2, aoe: full ? 2.5 : 0 }); return true; },
};
/* ----- Habilitats (Q) ----- */
const aimPoint = (t, d) => t ? { x: t.x, z: t.z } : { x: P.x + Math.cos(P.a) * d, z: P.z + Math.sin(P.a) * d };
const HSK = {
  glyph(s, dm, t, col) { const p = aimPoint(t, 9); P.atkK = 'cast'; P.atk = P.atkDur = .45; P.hitDone = 1;
    const f = field(p.x, p.z, s.r, .55, 0xf0d080, { spokes: 4 });
    f.onEnd = () => { ringFX(p.x, p.z, s.r + 1, 0xf0d080, .5); AU.p('arcHit'); for (const e of E) if (!e.dying && hyp(e.x - p.x, e.z - p.z) < s.r + e.d.r) { e.root = Math.max(e.root, e.d.boss ? 1 : 2.5); e.rootD = 0; hitE(e, dm, { kb: 0, col: 0xf0d080 }); beamFX(e.x, e.z, 0xf0d080, 6, .6); } }; },
  charge(s, dm) { P.dodge = .55; P.dx = Math.cos(P.a); P.dz = Math.sin(P.a); P.dsh = dm; P.dn = (P.dn || 0) + 1; P.dodgeSp = 25; P.iv = .4; P.iron = 5; P.stunDash = 1; ringFX(P.x, P.z, 3, 0xd8743a, .35); shake = .35; },
  ward(s, dm) { P.ward = 5; P.regen = 5; P.atkK = 'raise'; P.atk = P.atkDur = .4; P.hitDone = 1; for (const e of E) if (!e.dying && hyp(e.x - P.x, e.z - P.z) < 3.5) { const a = Math.atan2(e.z - P.z, e.x - P.x); e.kx += Math.cos(a) * 10; e.kz += Math.sin(a) * 10; }
    const b = new THREE.Mesh(G.ico(2.3, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(.2, 1.1, .55), transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false })), wf = new THREE.Mesh(G.ico(2.32, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, 2.4, 1.2), wireframe: true, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); b.add(wf);
    addFX(b, 5, (f, k) => { f.m.position.set(P.x, P.y + .9, P.z); f.m.rotation.y += .01; const a = Math.min(1, k * 4); f.m.material.opacity = (.07 + Math.sin(time * 6) * .02) * a; wf.material.opacity = (.35 + Math.sin(time * 6) * .1) * a; }); burst(P.x, P.y + 1, P.z, 0x7affb0, 40, 4, .4, .9, -1); },
  hex(s, dm, t) { let cur = t || softTarget(18); if (!cur) { P.skcd = .5; P.mp += s.mp; return; } P.atkK = 'cast'; P.atk = P.atkDur = .4; P.hitDone = 1; const hit = new Set(); let from = { x: P.x, y: P.y + 1.5, z: P.z }, k = 1;
    for (let i = 0; i < 4 && cur; i++) { hit.add(cur); lightning(from, chest3(cur), 0xb47aff); curse(cur, 6); hitE(cur, dm * k, { ranged: 1, noCurse: 1, col: 0xb47aff, kb: 2 }); P.hp = Math.min(mx('hp'), P.hp + mx('hp') * .04); P.mp = Math.min(mx('mp'), P.mp + 5); from = chest3(cur); k *= .75;
      let nb = null, bd = 7.5; for (const e of E) if (!e.dying && !hit.has(e)) { const d = hyp(e.x - cur.x, e.z - cur.z); if (d < bd) { bd = d; nb = e; } } cur = nb; } },
  shadowstep(s, dm, t) { const tg = t || softTarget(18), ox = P.x, oz = P.z; shadowClone(ox, oz, 1.6, { decoy: 1, boom: dm * .8 }); burst(P.x, P.y + 1, P.z, 0x3a0a20, 24, 3, .6, .6, -1);
    if (tg) { const a = Math.atan2(tg.z - P.z, tg.x - P.x); P.x = tg.x + Math.cos(a) * 1.5; P.z = tg.z + Math.sin(a) * 1.5; P.a = a + PI; push(P, .5); hitE(tg, dm, { crit: .5, heavy: 1, col: 0xff3050 }); slashFX(tg.x, tg.y + 1.2, tg.z, -P.a + PI / 2, .4, 2.8, 2.6, 0xff3050); }
    else { P.x += Math.cos(P.a) * 8; P.z += Math.sin(P.a) * 8; push(P, .5); }
    if (!walkable(P.x, P.z)) { P.x = ox; P.z = oz; } P.iv = .4; burst(P.x, H(P.x, P.z) + 1, P.z, 0x3a0a20, 24, 3, .6, .6, -1); camSnap = 0; },
};
/* ----- Supremes (R) ----- */
const HUL = {
  arcCircle(u, dm) { const f = field(P.x, P.z, 9, 7, 0xf0d080, { spokes: 8, every: .5 }); P.atkK = 'raise'; P.atk = P.atkDur = .6; P.hitDone = 1;
    f.tick = () => { for (const e of E) if (!e.dying && hyp(e.x - f.x, e.z - f.z) < f.r) { e.slow = .6; hitE(e, dm * .35, { kb: 0, col: 0xf0d080 }); } };
    f.upd = () => { if (hyp(P.x - f.x, P.z - f.z) < f.r) P.decree = .2; };
    f.onEnd = () => { ringFX(f.x, f.z, 10, 0xf0d080, .7); beamFX(f.x, f.z, 0xf0d080, 22, 1); for (const e of E) if (!e.dying && hyp(e.x - f.x, e.z - f.z) < f.r + 1) hitE(e, dm * 2, { kb: -8, heavy: 1 }); shake = .6; AU.p('boom'); }; },
  quake(u, dm) { P.jumpT = .6; P.iv = .8; P.atkK = 'slam'; P.atk = P.atkDur = .9; P.hitDone = 1;
    later(.6, () => { const x = P.x, z = P.z; shake = 1.1; AU.p('boom'); flashScreen(.15);
      [5, 8.5, 12].forEach((r, i) => later(i * .23, () => { ringFX(x, z, r, 0xd8743a, .45); burst(x, H(x, z) + .4, z, 0x9a8060, 26, 8 + i * 2, .6, .7, 9); for (const e of E) { if (e.dying) continue; const d = hyp(e.x - x, e.z - z); if (d < r + e.d.r && d > r - 4.5) { hitE(e, dm * (2.4 - i * .4), { kb: 12, heavy: 1 }); e.stun = Math.max(e.stun, e.d.boss ? .5 : 1.2); } } })); }); },
  sanctuary(u, dm) { const f = field(P.x, P.z, 9, 8, 0x5ad89a, { spokes: 10, every: 1, safe: 1 }); P.atkK = 'raise'; P.atk = P.atkDur = .6; P.hitDone = 1;
    f.tick = () => { let n = 0; for (const e of E) { if (e.dying || n >= 4 || hyp(e.x - f.x, e.z - f.z) > f.r) continue; n++; e.root = Math.max(e.root, e.d.boss ? .6 : 1.6); e.rootD = 0; hitE(e, dm * .8, { kb: 0, col: 0x5ad89a }); vines(e); } };
    f.upd = dt => { if (hyp(P.x - f.x, P.z - f.z) < f.r) { P.hp = Math.min(mx('hp'), P.hp + mx('hp') * .04 * dt); P.mp = Math.min(mx('mp'), P.mp + 4 * dt); } if (Math.random() < .6) spark(f.x + rr(-f.r, f.r) * .7, GY(f.x, f.z) + .3, f.z + rr(-f.r, f.r) * .7, 0, 1.5, 0, 0x9affc0, .35, 1.2, -.2); }; },
  bigCurse(u, dm, t) { const p = aimPoint(t, 10); P.atkK = 'cast'; P.atk = P.atkDur = .6; P.hitDone = 1; const f = field(p.x, p.z, 10, 1.8, 0xb47aff, { spokes: 5 });
    for (const e of E) if (!e.dying && hyp(e.x - p.x, e.z - p.z) < 10) { curse(e, 8); e.slow = 2; }
    f.upd = dt => { for (const e of E) if (!e.dying && hyp(e.x - p.x, e.z - p.z) < 11 && !e.d.boss) { const a = Math.atan2(p.z - e.z, p.x - e.x); e.x += Math.cos(a) * 4 * dt; e.z += Math.sin(a) * 4 * dt; } if (Math.random() < .8) spark(p.x + rr(-8, 8), GY(p.x, p.z) + .5, p.z + rr(-8, 8), 0, 3, 0, 0xb47aff, .5, .7); };
    f.onEnd = () => { explode(p.x, p.z, 10, dm * 5, 0xb47aff, 'p'); let n = 0; for (const e of E) if (hyp(e.x - p.x, e.z - p.z) < 10) n++; P.hp = Math.min(mx('hp'), P.hp + mx('hp') * .03 * n); flashScreen(.2); shake = .8; }; },
  eclipse(u, dm) { ECL.T = 8; P.atkK = 'raise'; P.atk = P.atkDur = .6; P.hitDone = 1; AU.p('roar');
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283; shadowClone(P.x + Math.cos(a) * 2.5, P.z + Math.sin(a) * 2.5, 8, { dm: dm * .5 }); } },
};
/* ----- Actualització: camps, aliats, estats ----- */
function updHeroes(dt) {
  for (let i = TQ.length - 1; i >= 0; i--) if ((TQ[i].t -= dt) <= 0) { const q = TQ.splice(i, 1)[0]; q.fn(); }
  for (const k of ['ward', 'iron', 'decree', 'jumpT']) if (P[k] > 0) P[k] -= dt;
  if (P.jumpT > 0) { const p = 1 - P.jumpT / .6; P.y += Math.sin(p * PI) * 3.2; PM.root.position.y = P.y; }
  if (P.cls === 'guardiana' && combatT <= 0) P.hp = Math.min(mx('hp'), P.hp + mx('hp') * .01 * dt);
  if (P.stunDash && P.dodge <= 0) P.stunDash = 0;
  if (P.stunDash) for (const e of E) if (!e.dying && hyp(e.x - P.x, e.z - P.z) < 2.4) e.stun = Math.max(e.stun, e.d.boss ? .3 : 1);
  if (ECL.T > 0) { ECL.T -= dt; }
  const ek = ECL.T > 0 ? Math.min(1, ECL.T, (8 - ECL.T) * 2) : 0; ECL.k = ek;
  for (let i = FIELDS.length - 1; i >= 0; i--) { const f = FIELDS[i]; f.T -= dt; f.inner.rotation.y += dt * .6; f.ring.material.opacity = .6 + Math.sin(time * 6) * .25; if (f.upd) f.upd(dt);
    if (f.every && f.tick && (f.acc += dt) >= f.every) { f.acc = 0; f.tick(); }
    if (f.T <= 0) { sc.remove(f.g); f.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); FIELDS.splice(i, 1); if (f.onEnd) f.onEnd(); } }
  for (let i = ALLY.length - 1; i >= 0; i--) { const a = ALLY[i]; a.T -= dt; a.cd -= dt; a.atk = Math.max(0, a.atk - dt);
    if (!a.decoy) { let tg = null, bd = 26; for (const e of E) { if (e.dying) continue; const d = hyp(e.x - a.x, e.z - a.z); if (d < bd) { bd = d; tg = e; } }
      if (tg) { a.a = Math.atan2(tg.z - a.z, tg.x - a.x); if (bd > 2) { a.x += Math.cos(a.a) * 9 * dt; a.z += Math.sin(a.a) * 9 * dt; a.mv = 1; } else { a.mv = 0; if (a.cd <= 0) { a.cd = .65; a.atk = .3; hitE(tg, a.dm, { kb: 3, col: 0xff3050 }); slashFX(tg.x, tg.y + 1.1, tg.z, -a.a + PI / 2, rr(-1, 1), 2.2, 2.2, 0xa01040); } } }
      else { const dx = P.x - a.x, dz = P.z - a.z, d = hyp(dx, dz); a.mv = d > 3 ? 1 : 0; if (d > 3) { a.a = Math.atan2(dz, dx); a.x += dx / d * 7 * dt; a.z += dz / d * 7 * dt; } } }
    a.ph += dt * 10 * (a.mv || 0); a.y = H(a.x, a.z); a.I.root.position.set(a.x, a.y, a.z); a.I.root.rotation.y = -a.a + PI / 2;
    pose(a.I, { t: time + a.ph, mv: a.mv || 0, ph: a.ph, atk: a.atk > 0 ? { k: 'l1', p: 1 - a.atk / .3 } : null, melee: 1 });
    MAT_SH.opacity = .72 + Math.sin(time * 8) * .1; if (Math.random() < dt * 14) spark(a.x + rr(-.4, .4), a.y + rr(.3, 2), a.z + rr(-.4, .4), 0, 1.4, 0, 0xff2a4a, .35, .5);
    if (a.T <= 0) { if (a.boom) { explode(a.x, a.z, 4, a.boom, 0xa01040, 'p'); } burst(a.x, a.y + 1, a.z, 0x3a0a20, 20, 3, .5, .6, -1); sc.remove(a.I.root); ALLY.splice(i, 1); } }
  for (const e of E) { if (e.curse > 0) { e.curse -= dt; if (e.dmBase === undefined) e.dmBase = e.dm; e.dm = e.dmBase * .6; if (Math.random() < dt * 8) spark(e.x + rr(-.4, .4), e.y + rr(.4, 2) * e.s, e.z + rr(-.4, .4), 0, 1.2, 0, 0xb47aff, .4, .6); if (e.curse <= 0) e.dm = e.dmBase; }
    if (e.slow > 0) e.slow -= dt; }
}
