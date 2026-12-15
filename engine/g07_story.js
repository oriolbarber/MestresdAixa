/* ==========================================================================
   g07 · HISTÒRIA: diàlegs, personatges no jugadors, missions, cofres, fogueres, desar
   ========================================================================== */
const STORY = {
  intro: [['Grymbel. Una nit sense fi cobreix el regne des que el Rei de Cendra es va posar la corona.', 'Grymbel. Una noche sin fin cubre el reino desde que el Rey de Ceniza se puso la corona.'],
    ['La princesa Elyra és presonera al castell, a l\'altra banda del Bosc Fosc. Tu l\'has de rescatar.', 'La princesa Elyra está prisionera en el castillo, al otro lado del Bosque Oscuro. Tú debes rescatarla.'],
    ['Però abans necessitaràs armes, llum i aliats. Comença per la Marta, vora la foguera: segueix la fletxa daurada.', 'Pero antes necesitarás armas, luz y aliados. Empieza por Marta, junto a la hoguera: sigue la flecha dorada.']],
  marta0: [['Un altre valent camí del castell... Seu vora el foc, foraster.', 'Otro valiente rumbo al castillo... Siéntate junto al fuego, forastero.'],
    ['Diuen que la princesa Elyra encara viu darrere les muralles de Vhal-Morn. Però aquest bosc cobra peatge a qui el travessa.', 'Dicen que la princesa Elyra vive aún tras las murallas de Vhal-Morn. Pero este bosque cobra peaje a quien lo cruza.'],
    ['Els llops m\'assetgen les herbes. Abat-ne quatre i et contaré el que no es conta a l\'aldea. I recorda: sense torxa, la nit és cruel.', 'Los lobos acechan mis hierbas. Abate a cuatro y te contaré lo que no se cuenta en la aldea. Y recuerda: sin antorcha, la noche es cruel.']],
  marta1: [['Encara queden llops. Quatre, foraster.', 'Aún quedan lobos. Cuatro, forastero.']],
  marta2: [['Bona feina. Té, t\'ho has guanyat.', 'Buen trabajo. Toma, te lo has ganado.'],
    ['Qui t\'envià al castell no et va dir tota la veritat. L\'Elyra no és només presonera... alguna cosa la reté allà.', 'Quien te envió al castillo no te dijo toda la verdad. Elyra no está solo prisionera... algo la retiene allí.'],
    ['Ves a Bromavall, l\'aldea de l\'est. L\'alcaldessa Runa sap com obrir les portes. I no et fiïs de ningú amb la corona massa brillant.', 'Ve a Brumaval, la aldea del este. La alcaldesa Runa sabe cómo abrir las puertas. Y no confíes en nadie con la corona demasiado brillante.']],
  marta3: [['Bromavall és a l\'est, segueix el camí. Allà hi trobaràs botiga i farga.', 'Brumaval está al este, sigue el camino. Allí encontrarás tienda y fragua.']],
  marta4: [['Sento la llum dels fragments... Ves amb compte: els seus guardians no dormen mai.', 'Siento la luz de los fragmentos... Ten cuidado: sus guardianes nunca duermen.']],
  marta5: [['La lluna confia en tu. El castell t\'espera al nord.', 'La luna confía en ti. El castillo te espera al norte.']],
  marta8: [['El sol... Feia tants anys que no el veia. Gràcies, heroi.', 'El sol... Hacía tantos años que no lo veía. Gracias, héroe.']],
  runa0: [['Així que la Marta t\'envia... Escolta bé, perquè només t\'ho diré una vegada.', 'Así que Marta te envía... Escucha bien, porque solo te lo diré una vez.'],
    ['El Rei de Cendra va segellar les portes del castell amb la llum de la lluna. Només els tres Fragments de Lluna les poden obrir.', 'El Rey de Ceniza selló las puertas del castillo con la luz de la luna. Solo los tres Fragmentos de Luna pueden abrirlas.'],
    ['Un és a les Ruïnes d\'Ithar, a l\'oest, guardat per Sir Aldric, un cavaller que crema per dins.', 'Uno está en las Ruinas de Ithar, al oeste, guardado por Sir Aldric, un caballero que arde por dentro.'],
    ['Un altre el té Ullal Gris, l\'alfa dels llops, al seu cau del nord-est. L\'últim, la bruixa Morgana, al pantà del sud-oest.', 'Otro lo tiene Colmillo Gris, el alfa de los lobos, en su guarida del noreste. El último, la bruja Morgana, en el pantano del suroeste.'],
    ['I si et queda temps... uns follets ens roben les gallines. Sis follets menys i et pagaré bé.', 'Y si te queda tiempo... unos duendes nos roban las gallinas. Seis duendes menos y te pagaré bien.']],
  runa1: [['Els fragments, heroi. Ruïnes a l\'oest, cau al nord-est, pantà al sud-oest.', 'Los fragmentos, héroe. Ruinas al oeste, guarida al noreste, pantano al suroeste.']],
  runaQ: [['Ja no sento les gallines cridar! Té, el que et vaig prometre.', '¡Ya no oigo a las gallinas gritar! Toma, lo que te prometí.']],
  bruno0: [['Si portes or, la teva arma tallarà com mai. Parla amb mi quan vulguis millorar-la.', 'Si traes oro, tu arma cortará como nunca. Habla conmigo cuando quieras mejorarla.'],
    ['Ah, i hi ha trols violetes vora el castell. Mata\'n un i t\'afilaré l\'arma de franc.', 'Ah, y hay trolls violetas cerca del castillo. Mata a uno y te afilaré el arma gratis.']],
  brunoQ: [['Un trol! Ets més dur que el meu enclusa. Aquí tens la millora i un record.', '¡Un troll! Eres más duro que mi yunque. Aquí tienes la mejora y un recuerdo.']],
  lia0: [['Pocions, menjar, torxes... Tot el que un heroi necessita per no morir avui. Bé, potser demà.', 'Pociones, comida, antorchas... Todo lo que un héroe necesita para no morir hoy. Bueno, quizá mañana.']],
  pip0: [['Hola, grandot! Segueix la fletxa daurada de dalt a la dreta: et porta al teu objectiu.', '¡Hola, grandullón! Sigue la flecha dorada de arriba a la derecha: te lleva a tu objetivo.'],
    ['Ei... tinc gana. Em portaries cinc bolets brillants? Creixen al bosc i al pantà, i brillen de nit!', 'Oye... tengo hambre. ¿Me traerías cinco hongos brillantes? Crecen en el bosque y el pantano, ¡y brillan de noche!']],
  pipQ: [['Uaaau! Cinc bolets! Té, el meu tresor secret. No ho diguis a ningú.', '¡Uaaau! ¡Cinco hongos! Toma, mi tesoro secreto. No se lo digas a nadie.']],
  pipT: [['Prem H per veure els controls. Jo me\'ls sé de memòria!', 'Pulsa H para ver los controles. ¡Yo me los sé de memoria!'], ['Els cofres brillen de nit. Com més lluny del foc, millor el botí... i més lletjos els veïns.', 'Los cofres brillan de noche. Cuanto más lejos del fuego, mejor el botín... y más feos los vecinos.'],
    ['Sense torxa no hi veus res. Prem T per encendre\'n una. I no te la mengis!', 'Sin antorcha no ves nada. Pulsa T para encender una. ¡Y no te la comas!'], ['Bloqueja just abans del cop i faràs una parada. L\'enemic queda atordit!', 'Bloquea justo antes del golpe y harás una parada. ¡El enemigo queda aturdido!'],
    ['Prem Tab per fixar un enemic. Els grans caps no perdonen.', 'Pulsa Tab para fijar a un enemigo. Los grandes jefes no perdonan.'], ['Encén totes les fogueres: després hi pots viatjar des del mapa (M).', 'Enciende todas las hogueras: luego puedes viajar a ellas desde el mapa (M).'],
    ['Quan pugis de nivell, prem N i tria talents. Jo triaria... tots!', 'Cuando subas de nivel, pulsa N y elige talentos. Yo elegiría... ¡todos!'], ['Els enemics et veuen de més lluny si portes torxa. La llum té un preu.', 'Los enemigos te ven desde más lejos si llevas antorcha. La luz tiene un precio.']],
  king1: [['Has vingut per la princesa? Ella és la llum que alimenta la meva corona.', '¿Has venido por la princesa? Ella es la luz que alimenta mi corona.'], ['Mentre jo regni, el sol no tornarà a sortir. Agenolla\'t... o crema.', 'Mientras yo reine, el sol no volverá a salir. Arrodíllate... o arde.']],
  king2: [['La meva corona brilla més que mai! Aixequeu-vos, servents!', '¡Mi corona brilla más que nunca! ¡Levantaos, siervos!']],
  elyra: [['Has trencat la corona... La seva llum em mantenia lligada a aquesta nit eterna.', 'Has roto la corona... Su luz me mantenía atada a esta noche eterna.'], ['Ell no regnava amb la lluna: me la robava a mi, nit rere nit.', 'Él no reinaba con la luna: me la robaba a mí, noche tras noche.'], ['Mira, heroi... el cel. Per primer cop en cent anys, a Vhal-Morn es fa de dia.', 'Mira, héroe... el cielo. Por primera vez en cien años, en Vhal-Morn amanece.']],
  elyra2: [['El regne és lliure. Pots continuar explorant: encara queden tresors i criatures per tot arreu.', 'El reino es libre. Puedes seguir explorando: aún quedan tesoros y criaturas por todas partes.']],
};
/* ----- Diàleg amb efecte de màquina d'escriure ----- */
const DLG = { on: 0, lines: [], i: 0, name: '', fn: null, ch: 0 };
function startDlg(lines, name, fn) { Object.assign(DLG, { on: 1, lines, i: 0, name, fn, ch: 0 }); $('dlg').hidden = false; renderDlg(); M.l = 0; }
function advDlg() { const L = tr(DLG.lines[DLG.i]); if (DLG.ch < L.length) { DLG.ch = L.length; renderDlg(); return; } DLG.i++; if (DLG.i >= DLG.lines.length) { DLG.on = 0; $('dlg').hidden = true; const f = DLG.fn; DLG.fn = null; if (f) f(); return; } DLG.ch = 0; renderDlg(); AU.p('page'); }
function updDlg(dt) { if (!DLG.on) return; const L = tr(DLG.lines[DLG.i]); if (DLG.ch < L.length) { const o = DLG.ch | 0; DLG.ch = Math.min(L.length, DLG.ch + dt * 60); if ((DLG.ch | 0) !== o && (o % 3 === 0)) AU.p('blip'); renderDlg(); } }
function renderDlg() { $('dlgN').textContent = tr(DLG.name); $('dlgT').textContent = tr(DLG.lines[DLG.i]).slice(0, DLG.ch | 0); }

/* ----- Personatges no jugadors ----- */
const MARK_G = (() => { const b = new GB(); b.add('g', G.box(.14, .5, .14), 0xffc93a, [0, .32, 0], 0, 1, 2.6); b.add('g', G.box(.15, .15, .15), 0xffc93a, [0, -.08, 0], 0, 1, 2.6); return b.merged('g'); })();
function mkNPC(id, m, x, z, name, talk, o = {}) {
  const I = inst(m); I.root.scale.setScalar(o.s || .9); sc.add(I.root); const y = H(x, z); I.root.position.set(x, y, z); I.root.rotation.y = -(o.a ?? PI / 2) + PI / 2;
  const mk = new THREE.Mesh(MARK_G, MAT.g); mk.visible = false; sc.add(mk);
  const n = { id, I, x, z, y, a: o.a ?? PI / 2, name, talk, o, home: { x, z }, tx: x, tz: z, ph: 0, mv: 0, T: 0, mk, hidden: !!o.hidden };
  if (!o.wander && !o.hidden) obst(x, z, .55); I.root.visible = !n.hidden; NPCS.push(n); return n;
}
function buildNPCs() {
  mkNPC('marta', 'marta', 4.5, 6.5, ['Marta', 'Marta'], talkMarta, { a: Math.atan2(-6.5, -4.5) });
  mkNPC('pip', 'pip', -6, 4, ['Pip el follet', 'Pip el duende'], talkPip, { s: 1 });
  const [rx, rz] = VILLAGE.mayor || [LOC.village.x, LOC.village.z - 14]; mkNPC('runa', 'runa', rx, rz, ['Alcaldessa Runa', 'Alcaldesa Runa'], talkRuna);
  const [bx, bz] = VILLAGE.smith || [LOC.village.x + 16, LOC.village.z]; mkNPC('bruno', 'bruno', bx, bz, ['Bruno el ferrer', 'Bruno el herrero'], talkBruno, { s: 1 });
  const [lx, lz] = VILLAGE.shop || [LOC.village.x - 8, LOC.village.z + 8]; mkNPC('lia', 'lia', lx, lz, ['Lia la marxant', 'Lía la mercader'], talkLia);
  mkNPC('v1', 'vil1', LOC.village.x + 5, LOC.village.z + 6, ['Pagès', 'Campesino'], () => startDlg([pick([['La nit és llarga, però el pa és calent.', 'La noche es larga, pero el pan está caliente.'], ['Diuen que al llac la lluna parla.', 'Dicen que en el lago la luna habla.'], ['Compte amb els follets! Roben de tot.', '¡Cuidado con los duendes! Roban de todo.']])], ['Pagès', 'Campesino']), { wander: 1 });
  mkNPC('v2', 'vil2', LOC.village.x - 6, LOC.village.z - 5, ['Teixidora', 'Tejedora'], () => startDlg([pick([['El meu avi va veure el sol una vegada. Deia que escalfava.', 'Mi abuelo vio el sol una vez. Decía que calentaba.'], ['La Lia té pocions bones, però cares.', 'Lía tiene pociones buenas, pero caras.'], ['Sir Aldric era el nostre protector... abans de cremar.', 'Sir Aldric era nuestro protector... antes de arder.']])], ['Teixidora', 'Tejedora']), { wander: 1 });
  mkNPC('elyra', 'elyra', 0, -247.5, ['Princesa Elyra', 'Princesa Elyra'], talkElyra, { hidden: 1, a: PI / 2 });
}
const npc = id => NPCS.find(n => n.id === id);
function talkMarta() {
  if (Q.m === 0) startDlg(STORY.marta0, this.name, () => { Q.m = 1; Q.k = 0; questBanner(); });
  else if (Q.m === 1 && Q.k < 4) startDlg(STORY.marta1, this.name);
  else if (Q.m <= 2) startDlg(STORY.marta2, this.name, () => { Q.m = 3; gainXP(60); P.gold += 40; give('lanza'); give('farol'); give('estofado', 2); questBanner(); autosave(); });
  else startDlg(Q.m === 3 ? STORY.marta3 : Q.m === 4 ? STORY.marta4 : Q.m < 8 ? STORY.marta5 : STORY.marta8, this.name);
}
function talkPip() {
  if (!Q.s.pip) startDlg(STORY.pip0, this.name, () => { Q.s.pip = 1; questBanner(true); });
  else if (Q.s.pip === 1 && (P.inv.hongo || 0) >= 5) startDlg(STORY.pipQ, this.name, () => { P.inv.hongo -= 5; if (!P.inv.hongo) delete P.inv.hongo; Q.s.pip = 2; give('garra'); P.gold += 60; gainXP(90); doneBanner(); autosave(); });
  else startDlg([Q.s.pip === 1 ? [`Encara em falten bolets brillants: ${P.inv.hongo || 0}/5`, `Aún me faltan hongos brillantes: ${P.inv.hongo || 0}/5`] : pick(STORY.pipT)], this.name);
}
function talkRuna() {
  if (Q.m === 3) startDlg(STORY.runa0, this.name, () => { Q.m = 4; Q.s.runa = 1; Q.gob = 0; questBanner(); lightBonfire('village', 1); autosave(); });
  else if (Q.s.runa === 1 && Q.gob >= 6) startDlg(STORY.runaQ, this.name, () => { Q.s.runa = 2; P.gold += 150; gainXP(140); give(roll(35, ['a'])); doneBanner(); autosave(); });
  else startDlg(Q.m < 3 ? [['Benvingut a Bromavall, foraster.', 'Bienvenido a Brumaval, forastero.']] : STORY.runa1, this.name);
}
function talkBruno() {
  if (!Q.s.bruno) startDlg(STORY.bruno0, this.name, () => { Q.s.bruno = 1; Q.troll = 0; questBanner(true); openPanel('smith'); });
  else if (Q.s.bruno === 1 && Q.troll >= 1) startDlg(STORY.brunoQ, this.name, () => { Q.s.bruno = 2; P.upg[P.eq.w] = Math.min(5, upg(P.eq.w) + 1); give('martillo'); gainXP(120); doneBanner(); autosave(); });
  else openPanel('smith');
}
function talkLia() { if (!Q.lia) { Q.lia = 1; startDlg(STORY.lia0, this.name, () => openPanel('shop')); } else openPanel('shop'); }
function talkElyra() { if (Q.m === 7) startDlg(STORY.elyra, this.name, () => { Q.m = 8; startDawn(); }); else startDlg(STORY.elyra2, this.name); }
function questBanner(side) { banner(_('questNew'), objLines()[side ? 1 : 0] || '', 3.5); AU.p('quest'); }
function doneBanner() { banner(_('questDone'), '', 3); AU.p('quest'); }
function npcMark(n) {
  if (n.id === 'marta') return Q.m === 0 || (Q.m === 1 && Q.k >= 4); if (n.id === 'pip') return !Q.s.pip || (Q.s.pip === 1 && (P.inv.hongo || 0) >= 5);
  if (n.id === 'runa') return Q.m === 3 || (Q.s.runa === 1 && Q.gob >= 6); if (n.id === 'bruno') return !Q.s.bruno || (Q.s.bruno === 1 && Q.troll >= 1); if (n.id === 'elyra') return Q.m === 7; return false;
}
function updNPCs(dt) {
  for (const n of NPCS) {
    if (n.hidden) { n.I.root.visible = false; n.mk.visible = false; continue; }
    const d = hyp(P.x - n.x, P.z - n.z); n.I.root.visible = d < Math.min(FAR_VIS, 100); if (d > 90) { n.mk.visible = false; continue; }
    let mv = 0;
    if (n.o.wander && d > 4) { n.T -= dt; if (n.T <= 0) { n.T = rr(3, 7); const a = rr(0, 6.28), r = rr(0, 12); n.tx = LOC.village.x + Math.cos(a) * r; n.tz = LOC.village.z + Math.sin(a) * r; } const tx = n.tx - n.x, tz = n.tz - n.z, td = hyp(tx, tz); if (td > .6) { n.x += tx / td * 1.4 * dt; n.z += tz / td * 1.4 * dt; n.a = Math.atan2(tz, tx); mv = .35; push(n, .5); } n.y = H(n.x, n.z); }
    if (d < 6) n.a += clamp(angd(Math.atan2(P.z - n.z, P.x - n.x), n.a), -dt * 4, dt * 4);
    n.ph += dt * 5 * mv; n.I.root.position.set(n.x, n.y, n.z); n.I.root.rotation.y = -n.a + PI / 2;
    pose(n.I, { t: time + n.x, mv, ph: n.ph, hunch: getModel(n.I.key).userData.hunch || 0, atk: n.id === 'pip' && d < 6 ? { k: 'wave', p: 0 } : null });
    if (n.id === 'pip' && d < 7 && n.I.pv.armR) n.I.pv.armR.rotation.z = -2.6 - Math.sin(time * 6) * .3;
    const mk = npcMark(n); n.mk.visible = mk; if (mk) { n.mk.position.set(n.x, n.y + (n.id === 'pip' ? 2.4 : 2.9), n.z); n.mk.rotation.y = time * 2; n.mk.position.y += Math.sin(time * 3) * .12; }
  }
}

/* ----- Cofres ----- */
function mkChest(x, z, b, leg, y) { const I = inst(leg ? 'chestL' : 'chest'); const yy = y ?? H(x, z); I.root.position.set(x, yy, z); I.root.rotation.y = Math.atan2(-x, -z); sc.add(I.root); obst(x, z, .85); CH.push({ x, z, y: yy, b, leg, I, open: 0, anim: 0 }); }
function genChests() {
  mkChest(LOC.ruins.x, LOC.ruins.z - .2, 70, 1, H(LOC.ruins.x, LOC.ruins.z) + .2);
  mkChest(LOC.den.x + 5, LOC.den.z - 15, 50); mkChest(-131, 146, 45); mkChest(-22, -177, 35); mkChest(-22, -266, 60, 1, 16); mkChest(22, -266, 60, 0, 16);
  mkChest(LOC.village.x + 3, LOC.village.z - 30, 12); mkChest(-12, -14, 4);
  const rn = mulberry(77); let n = 0; while (n < 14) { const a = rn() * 6.283, r = 50 + rn() * 220, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!isClear(x, z) || wet(x, z) || pathDist(x, z) < 10 || edgeE(x, z) > 262 || blocked(x, z, 1.5)) continue; mkChest(x, z, r / 4); n++; }
}
function openChest(c, quiet) {
  c.open = 1; const i = CH.indexOf(c); if (!P.chests.includes(i)) P.chests.push(i); if (quiet) { c.anim = 1; c.I.pv.lid.rotation.x = -1.9; return; }
  c.anim = .001; AU.p('chest'); const n = 2 + (c.b > 40 ? 2 : c.b > 15 ? 1 : 0);
  for (let k = 0; k < n; k++) setTimeout(() => drop(c.x + rr(-.6, .6), c.z + rr(-.6, .6), c.leg && k === 0 ? pick(['hoja_lunar', 'arco_espectral', 'armadura_lunar', 'llama_eterna']) : roll(c.b), { pop: 1 }), 250 + k * 140);
  dropGold(c.x, c.z, Math.round(12 + c.b * 2.2)); burst(c.x, c.y + 1, c.z, c.leg ? 0x9fd0ff : 0xffd34d, 40, 5, .45, .8, 5); if (c.leg) beamFX(c.x, c.z, 0x9fd0ff, 20, 1.5);
}
function updChests(dt) { for (const c of CH) { const d = hyp(c.x - P.x, c.z - P.z); c.I.root.visible = !c.hidden && d < Math.min(FAR_VIS, 100); if (c.anim > 0 && c.anim < 1) { c.anim = Math.min(1, c.anim + dt * 2.5); c.I.pv.lid.rotation.x = -1.9 * ease(c.anim); } } }

/* ----- Fogueres ----- */
function lightBonfire(id, quiet) {
  const b = BONF.find(x => x.id === id); if (!b) return; b.lit = true; b.fl.visible = true; b.fl.userData.on = true; b.em.on = 1; if (!P.bonf.includes(id)) P.bonf.push(id);
  if (!quiet) { banner(_('bonfireLit'), tr(b.n), 3); AU.p('fireup'); burst(b.x, b.y + 1, b.z, 0xff9a40, 50, 6, .5, 1, -1); ringFX(b.x, b.z, 5, 0xff9a40); }
}
function rest(b) {
  P.hp = mx('hp'); P.mp = mx('mp'); P.sp = mx('sp'); P.last = b.id; for (const s of SPAWNS) if (!s.boss && !s.on) s.cd = 0;
  say(_('restMsg'), 3); AU.p('rest'); burst(P.x, P.y + 1, P.z, 0xffb060, 30, 3, .4, 1, -2); autosave();
}

/* ----- Interacció (E) ----- */
function nearInteract() {
  if (DLG.on || !P) return null;
  for (const n of NPCS) if (!n.hidden && hyp(n.x - P.x, n.z - P.z) < 3.3) return { k: 'npc', o: n, l: _('talk') + ' · ' + tr(n.name) };
  for (const b of BONF) if (hyp(b.x - P.x, b.z - P.z) < 3.2) return { k: b.lit ? 'rest' : 'light', o: b, l: b.lit ? _('rest') : _('light') };
  for (const c of CH) if (!c.open && !c.hidden && hyp(c.x - P.x, c.z - P.z) < 2.6) return { k: 'chest', o: c, l: _('open') };
  for (const o of LORES) if (hyp(o.x - P.x, o.z - P.z) < 2.6) return { k: 'lore', o, l: _('read') + ' · ' + tr(o.L.t) };
  if (!P.gate && hyp(P.x - LOC.castle.x, P.z - (LOC.castle.z + 31)) < 7) return { k: 'gate', l: _('gate') };
  return null;
}
function interact() {
  if (DLG.on) return advDlg(); const it = nearInteract(); if (!it) return;
  if (it.k === 'npc') it.o.talk.call(it.o); else if (it.k === 'light') { lightBonfire(it.o.id); P.last = it.o.id; autosave(); } else if (it.k === 'rest') rest(it.o); else if (it.k === 'chest') openChest(it.o); else if (it.k === 'lore') readLore(it.o);
  else if (it.k === 'gate') { if (P.frag.every(Boolean)) openGate(); else { say(_('gateClosed'), 3.5); AU.p('deny'); } }
}
function openGate(quiet) {
  P.gate = 1; CASTLE.gateObs.forEach(o => o[3] = 1); if (Q.m < 6) Q.m = 6;
  if (quiet) { CASTLE.gate.position.y += 7; return; }
  say(_('gateOpen'), 4); AU.p('gate'); shake = .6; let t = 0; const y0 = CASTLE.gate.position.y; addFX(new THREE.Object3D(), 3, (f, k, dt) => { t += dt; CASTLE.gate.position.y = y0 + ease(Math.min(1, t / 3)) * 7; if (Math.random() < .3) shake = Math.max(shake, .15); });
  for (let i = 0; i < 3; i++) setTimeout(() => beamFX(-3 + i * 3, LOC.castle.z + 31, 0x9fd0ff, 25, 1.5), i * 300); autosave();
}

/* ----- Final: el Rei cau, l'Elyra s'allibera i surt el sol ----- */
function kingDown(e) {
  Q.m = 7; const o = CASTLE.orb; burst(o.position.x, o.position.y, o.position.z, 0xb060ff, 120, 18, 1.2, 1.6, 4); o.visible = false; CASTLE.orbH.visible = false; CASTLE.orbE.on = 0;
  const n = npc('elyra'); n.hidden = false; n.x = 0; n.z = -247.5; n.I.root.visible = true; burst(n.x, H(n.x, n.z) + 1, n.z, 0xbfe0ff, 60, 4, .5, 1.2, -2); beamFX(n.x, n.z, 0xbfe0ff, 25, 2);
  for (const x of E) if (!x.dying && x !== e && hyp(x.x - e.x, x.z - e.z) < 45) killE(x);
  setTimeout(() => questBanner(), 2500);
}
function startDawn() { P.dawn = 1; DAWN.t = 0; AU.music('dawn'); setTimeout(showEnd, 11000); autosave(); }
function applyDawn(v) {
  DAWN.v = v; skyU.uDawn.value = v; skyU.uCurse.value = P && P.bossDead.rey ? Math.max(0, 1 - v * 3) : 1; WATER.forEach(m => m.uniforms.uDawn.value = v);
  FOGC.copy(FOG_NIGHT).lerp(FOG_DAWN, v); hemi.intensity = 1.55 + v * .45; hemi.color.setHex(0x8a9ce0).lerp(_c.setHex(0xffe6cc), v); hemi.groundColor.setHex(0x382c24).lerp(_c.setHex(0x5a4a3a), v);
  moonL.color.setHex(0xb9caff).lerp(_c.setHex(0xffcf9a), v); moonL.intensity = 2.1 + v * .6; moonM.visible = moonHalo.visible = v < .9; moonHalo.material.opacity = 1 - v;
  setFog();
}
function showEnd() {
  const m = Math.floor(P.playT / 60); $('end').hidden = false;
  $('endIn').innerHTML = `<h2>${OPT.lang === 'es' ? 'AMANECE EN GRYMBEL' : 'SURT EL SOL A GRYMBEL'}</h2><p>${OPT.lang === 'es' ? 'La princesa Elyra es libre y la noche eterna ha terminado.' : 'La princesa Elyra és lliure i la nit eterna s\'ha acabat.'}</p>
  <p class="sub">${_('level')} ${P.lvl} · ${P.kills} ${OPT.lang === 'es' ? 'enemigos' : 'enemics'} · ${m} min · ${P.chests.length}/${CH.length} ${OPT.lang === 'es' ? 'cofres' : 'cofres'}</p><p class="sub">${_('credit')}</p><button id="bEnd">${_('keepExploring')}</button>`;
  $('bEnd').onclick = () => { $('end').hidden = true; mode = 'play'; lockMouse(); }; mode = 'end'; unlockMouse(); AU.p('lvl');
}

/* ----- Objectius i guia ----- */
const FRAG_AT = [{ x: LOC.ruins.x, z: LOC.ruins.z, n: ['Ruïnes d\'Ithar', 'Ruinas de Ithar'] }, { x: LOC.den.x, z: LOC.den.z, n: ['Cau d\'Ullal Gris', 'Guarida de Colmillo Gris'] }, { x: -134, z: 136, n: ['Pantà de Morgana', 'Pantano de Morgana'] }];
function objLines() {
  const es = OPT.lang === 'es', m = Q.m, L = [];
  L.push(m === 0 ? (es ? 'Habla con Marta, junto a la hoguera' : 'Parla amb la Marta, vora la foguera')
    : m === 1 ? (Q.k < 4 ? (es ? `Caza lobos (${Q.k}/4)` : `Caça llops (${Q.k}/4)`) : (es ? 'Vuelve con Marta' : 'Torna amb la Marta'))
    : m <= 3 ? (es ? 'Ve a Brumaval y habla con la alcaldesa Runa' : 'Ves a Bromavall i parla amb l\'alcaldessa Runa')
    : m === 4 ? (es ? `Recupera los fragmentos de luna (${P.frag.filter(Boolean).length}/3)` : `Recupera els fragments de lluna (${P.frag.filter(Boolean).length}/3)`)
    : m === 5 ? (es ? 'Lleva los fragmentos a la puerta del castillo' : 'Porta els fragments a la porta del castell')
    : m === 6 ? (es ? 'Derrota al Rey de Ceniza' : 'Derrota el Rei de Cendra')
    : m === 7 ? (es ? 'Habla con la princesa Elyra' : 'Parla amb la princesa Elyra')
    : (es ? 'Explora: cofres, talentos y mejoras' : 'Explora: cofres, talents i millores'));
  if (Q.s.pip === 1) L.push((es ? 'Pip: hongos brillantes ' : 'Pip: bolets brillants ') + Math.min(5, P.inv.hongo || 0) + '/5');
  if (Q.s.runa === 1) L.push((es ? 'Runa: duendes ' : 'Runa: follets ') + Math.min(6, Q.gob) + '/6');
  if (Q.s.bruno === 1) L.push((es ? 'Bruno: troll violeta ' : 'Bruno: trol violeta ') + Math.min(1, Q.troll) + '/1');
  return L;
}
function target() {
  const m = Q.m, N = id => { const n = npc(id); return { x: n.x, z: n.z, t: tr(n.name) }; };
  if (m === 0 || (m === 1 && Q.k >= 4) || m === 2) return N('marta');
  if (m === 1) { let w = null, bd = 1e9; for (const e of E) if (e.t === 'lobo' && !e.dying) { const d = hyp(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; w = e; } } if (w) return { x: w.x, z: w.z, t: OPT.lang === 'es' ? 'Lobo más cercano' : 'Llop més proper' }; let s = null; bd = 1e9; for (const sp of SPAWNS) if (sp.t === 'lobo') { const d = hyp(sp.x - P.x, sp.z - P.z); if (d < bd) { bd = d; s = sp; } } return { x: s.x, z: s.z, t: OPT.lang === 'es' ? 'Manada de lobos' : 'Ramat de llops' }; }
  if (m === 3) return N('runa');
  if (m === 4) { let b = null, bd = 1e9; FRAG_AT.forEach((f, i) => { if (P.frag[i]) return; const fr = LOOT.find(l => l.frag === i + 1), x = fr ? fr.x : f.x, z = fr ? fr.z : f.z, d = hyp(x - P.x, z - P.z); if (d < bd) { bd = d; b = { x, z, t: tr(f.n) }; } }); if (b) return b; }
  if (m === 5) return { x: 0, z: LOC.castle.z + 33, t: OPT.lang === 'es' ? 'Puerta del castillo' : 'Porta del castell' };
  if (m === 6) return { x: 0, z: -240, t: OPT.lang === 'es' ? 'Patio del castillo' : 'Pati del castell' };
  if (m === 7) return N('elyra');
  let c = null, bd = 1e9; for (const h of CH) if (!h.open) { const d = hyp(h.x - P.x, h.z - P.z); if (d < bd) { bd = d; c = h; } } return c ? { x: c.x, z: c.z, t: OPT.lang === 'es' ? 'Cofre más cercano' : 'Cofre més proper' } : { x: 0, z: 0, t: tr(ZONES[0].n) };
}

/* ----- Mort i renaixement ----- */
function die() { P.hp = 0; mode = 'dead'; unlockMouse(); $('dead').hidden = false; { const es = OPT.lang === 'es', z = zoneAt(P.x, P.z); $('deadSt').textContent = `${tr(z.n)} · ${_('level')} ${P.lvl} · ${P.kills} ${es ? 'enemigos derrotados' : 'enemics derrotats'} · ${Math.floor(P.playT / 60)} min`; } AU.p('death'); AU.music('calm'); slowMo = 0; }
function respawn() {
  const b = BONF.find(x => x.id === P.last) || BONF[0]; P.x = b.x + 2.2; P.z = b.z + 2.2; P.hp = mx('hp'); P.mp = mx('mp'); P.sp = mx('sp'); P.iv = 2; P.dodge = 0; P.atk = 0; P.fury = P.aegis = 0; P.shadow = null; P.burnP = 0;
  PR.forEach(p => sc.remove(p.m)); PR = []; clearTele(); lockT = null;
  if (BOSS.e) { BOSS.e.hp = BOSS.e.mx; BOSS.e.aggro = 0; BOSS.e.st = 'idle'; BOSS.e.x = BOSS.e.home.x; BOSS.e.z = BOSS.e.home.z; BOSS.e = null; $('boss').hidden = true; }
  for (const e of E) if (e.aggro && !e.d.boss) { e.aggro = 0; e.st = 'idle'; }
  $('dead').hidden = true; mode = 'play'; lockMouse(); camSnap = 1;
}

/* ----- Desar i carregar ----- */
const EXPN = 64, EXP = new Uint8Array(EXPN * EXPN);
function markExplored() { const cx = Math.floor((P.x + W) / 10), cz = Math.floor((P.z + W) / 10); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j <= 18) { const x = cx + i, z = cz + j; if (x >= 0 && z >= 0 && x < EXPN && z < EXPN) EXP[z * EXPN + x] = 1; } }
function autosave() {
  if (!P || mode === 'title' || mode === 'load') return;
  const s = {}; for (const k of ['cls', 'skin', 'lvl', 'xp', 'gold', 'tp', 'tal', 'inv', 'eq', 'fuel', 'upg', 'frag', 'bonf', 'last', 'bossDead', 'gate', 'dawn', 'kills', 'playT', 'chests', 'lore', 'seen', 'killsBy']) s[k] = P[k];
  s.x = Math.round(P.x * 10) / 10; s.z = Math.round(P.z * 10) / 10; s.hp = Math.round(P.hp); s.Q = Q; s.exp = Array.from(EXP).join(''); s.v = 3; s.date = Date.now(); store.set(SAVE_KEY, s); return s;
}
const SAVE_KEY = 'grymbel_save';
// Compatibilitat: les partides de Vhal-Morn (v2) es converteixen a GRYMBEL (v3) sense perdre res
function migrateSave(s) { if (!s || !CL[s.cls]) return null; if (s.v === 2) { s = Object.assign({}, s, { v: 3, lore: [], seen: {}, killsBy: {} }); s.eq = Object.assign({ am: null, an: null }, s.eq); } if (s.v !== 3) return null; s.lore = s.lore || []; s.seen = s.seen || {}; s.killsBy = s.killsBy || {}; return s; }
const loadSave = () => migrateSave(store.get(SAVE_KEY, null)) || migrateSave(store.get('vm3d_save', null));
