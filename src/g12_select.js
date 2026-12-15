/* ==========================================================================
   g12 · PANTALLA DE SELECCIÓ DE PERSONATGE (escena 3D pròpia)
   ========================================================================== */
/* ----- Fitxes de les classes originals (es conserven totes) ----- */
const CLX = {
  caballero: { ep: ['Escut del regne', 'Escudo del reino'], role: [['Defensa', 'Defensa'], ['Cos a cos', 'Cuerpo a cuerpo']], lore: ['Un dels últims cavallers que encara jura per la princesa Elyra. Té l\'escut ple d\'osques i la fe intacta.', 'Uno de los últimos caballeros que aún jura por la princesa Elyra. Tiene el escudo lleno de muescas y la fe intacta.'],
    basic: ['Combos d\'espasa; l\'escut para molt millor els cops.', 'Combos de espada; el escudo para mucho mejor los golpes.'], pas: [['Escut', 'Escudo'], ['Bloquejar amb escut atura el 85% del dany.', 'Bloquear con escudo detiene el 85% del daño.']], pro: [['Molt resistent', 'Muy resistente'], ['Fàcil de jugar', 'Fácil de jugar']], con: [['Poc manà', 'Poco maná'], ['Dany moderat', 'Daño moderado']],
    skd: ['Carrega endavant i fa una ona de xoc on s\'atura.', 'Carga hacia delante y hace una onda de choque donde se detiene.'], uld: ['Una cúpula de llum el fa invulnerable 4,5 s i empeny els enemics.', 'Una cúpula de luz lo hace invulnerable 4,5 s y empuja a los enemigos.'] },
  guerrero: { ep: ['Fill de les tribus del nord', 'Hijo de las tribus del norte'], role: [['Dany', 'Daño'], ['Cos a cos', 'Cuerpo a cuerpo']], lore: ['Va baixar de les muntanyes seguint el rastre dels llops. No parla gaire; la destral parla per ell.', 'Bajó de las montañas siguiendo el rastro de los lobos. No habla mucho; el hacha habla por él.'],
    basic: ['Cops amples de destral que fan molt de dany.', 'Golpes amplios de hacha que hacen mucho daño.'], pas: [['Sang calenta', 'Sangre caliente'], ['+25% de dany base.', '+25% de daño base.']], pro: [['Dany alt', 'Daño alto'], ['Atordeix', 'Aturde']], con: [['Lent', 'Lento'], ['Sense distància', 'Sin distancia']],
    skd: ['Un crit que fereix i atordeix tots els enemics propers.', 'Un grito que hiere y aturde a todos los enemigos cercanos.'], uld: ['10 s de fúria: més dany, més velocitat i robatori de vida.', '10 s de furia: más daño, más velocidad y robo de vida.'] },
  arquero: { ep: ['Caçador del Bosc Fosc', 'Cazador del Bosque Oscuro'], role: [['Distància', 'Distancia'], ['Mobilitat', 'Movilidad']], lore: ['Coneix cada sender del bosc i cada ombra que s\'hi mou. Diu que la lluna li guia les fletxes.', 'Conoce cada sendero del bosque y cada sombra que se mueve en él. Dice que la luna le guía las flechas.'],
    basic: ['Fletxes; el tir fort en dispara tres.', 'Flechas; el tiro fuerte dispara tres.'], pas: [['Ull de falcó', 'Ojo de halcón'], ['Les fletxes apunten soles a l\'objectiu.', 'Las flechas apuntan solas al objetivo.']], pro: [['Ataca de lluny', 'Ataca de lejos'], ['Ràpid', 'Rápido']], con: [['Fràgil de prop', 'Frágil de cerca'], ['Poc control', 'Poco control']],
    skd: ['Un ventall de set fletxes.', 'Un abanico de siete flechas.'], uld: ['Una fletxa gegant de llum de lluna que travessa tot el que troba.', 'Una flecha gigante de luz de luna que atraviesa todo lo que encuentra.'] },
  mago: { ep: ['Erudit de la Torre Caiguda', 'Erudito de la Torre Caída'], role: [['Màgia', 'Magia'], ['Àrea', 'Área']], lore: ['Va sobreviure a la caiguda de la seva torre llegint-se els llibres de memòria. Ara els recita en forma de foc.', 'Sobrevivió a la caída de su torre leyéndose los libros de memoria. Ahora los recita en forma de fuego.'],
    basic: ['Orbes màgics; el cop fort és una esfera que esclata.', 'Orbes mágicos; el golpe fuerte es una esfera que estalla.'], pas: [['Saviesa', 'Sabiduría'], ['Recupera manà més de pressa.', 'Recupera maná más deprisa.']], pro: [['Dany en àrea', 'Daño en área'], ['Molt manà', 'Mucho maná']], con: [['Molt fràgil', 'Muy frágil'], ['Lent', 'Lento']],
    skd: ['Una nova arcana que fereix tot el que hi ha al voltant.', 'Una nova arcana que hiere todo lo que hay alrededor.'], uld: ['Un meteor que cau del cel i crema una zona enorme.', 'Un meteoro que cae del cielo y quema una zona enorme.'] },
  picaro: { ep: ['Lladre de corones', 'Ladrón de coronas'], role: [['Crítics', 'Críticos'], ['Mobilitat', 'Movilidad']], lore: ['Va intentar robar la corona del Rei de Cendra i en va sortir viu per poc. Encara li deu una cosa.', 'Intentó robar la corona del Rey de Ceniza y salió vivo por poco. Todavía le debe algo.'],
    basic: ['Dues dagues molt ràpides.', 'Dos dagas muy rápidas.'], pas: [['Mà llarga', 'Mano larga'], ['+25% de probabilitat de crític.', '+25% de probabilidad de crítico.']], pro: [['Molt ràpid', 'Muy rápido'], ['Crítics', 'Críticos']], con: [['Poca vida', 'Poca vida'], ['Abast curt', 'Alcance corto']],
    skd: ['Una escomesa fantasma que fereix tot el que travessa.', 'Una embestida fantasma que hiere todo lo que atraviesa.'], uld: ['Salta d\'enemic en enemic i en colpeja fins a sis.', 'Salta de enemigo en enemigo y golpea hasta a seis.'] },
  druida: { ep: ['Veu del bosc vell', 'Voz del bosque viejo'], role: [['Suport', 'Apoyo'], ['Control', 'Control']], lore: ['Escolta els arbres. Els arbres li diuen que tenen por, i ella no ho pensa permetre.', 'Escucha a los árboles. Los árboles le dicen que tienen miedo, y ella no piensa permitirlo.'],
    basic: ['Orbes de saba.', 'Orbes de savia.'], pas: [['Saba', 'Savia'], ['Les curacions són més fortes.', 'Las curaciones son más fuertes.']], pro: [['Es cura', 'Se cura'], ['Controla grups', 'Controla grupos']], con: [['Dany baix', 'Daño bajo'], ['Lenta', 'Lenta']],
    skd: ['Recupera el 40% de la vida i una mica més durant 5 s.', 'Recupera el 40% de la vida y un poco más durante 5 s.'], uld: ['Arrels que immobilitzen i fereixen tots els enemics propers.', 'Raíces que inmovilizan y hieren a todos los enemigos cercanos.'] },
};
for (const k in CLX) { const C = CL[k], X = CLX[k]; Object.assign(C, { ep: X.ep, role: X.role, lore: X.lore, basic: X.basic, pas: X.pas, pro: X.pro, con: X.con, short: C.n }); C.sk.d = X.skd; C.ul.d = X.uld; }

/* ----- Escena del santuari de selecció ----- */
const SELS = { sc: new THREE.Scene(), cam: new THREE.PerspectiveCamera(30, 1, .1, 200), I: null, rot: 0, vrot: 0, t: 0, built: 0, pop: 1, key: null };
function buildSelScene() {
  if (SELS.built) return; SELS.built = 1; const S = SELS.sc; S.background = new THREE.Color(0x050508); S.fog = new THREE.Fog(0x050508, 9, 24);
  const gb = new GB();
  gb.add('m', G.cyl(4.2, 4.6, .5, 32), 0x2a2830, [0, -.25, 0], 0, 1, 1, .1); gb.add('m', G.cyl(3.2, 3.3, .08, 32), 0x34323c, [0, .02, 0]);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; gb.add('m', G.box(1.1, .5, .6), 0x24222a, [Math.cos(a) * 4.5, -.1, Math.sin(a) * 4.5], [0, -a, 0], 1, 1, .2); }
  for (const s of [-1, 1]) { gb.add('m', G.cyl(.5, .6, 5, 10), 0x2c2a32, [s * 5.2, 2.2, -3.5], 0, 1, 1, .1); gb.add('m', G.box(1.4, .4, 1.4), 0x24222a, [s * 5.2, 4.8, -3.5]); gb.add('m', G.cyl(.55, .6, 2.2, 10), 0x2c2a32, [s * 3.6, 1, -6], [0, 0, s * .15]); }
  const mats = gb.toScene(S, true); mats.forEach(m => { m.material = MAT.L; m.receiveShadow = true; });
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.25, 3.4, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, .7) })); ring.rotation.x = -PI / 2; ring.position.y = .07; S.add(ring); SELS.ring = ring;
  const runes = new THREE.Group(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, m = new THREE.Mesh(new THREE.PlaneGeometry(.12, i % 3 ? .3 : .5), ring.material); m.rotation.x = -PI / 2; m.rotation.z = a; m.position.set(Math.cos(a) * 2.9, .075, Math.sin(a) * 2.9); runes.add(m); } S.add(runes); SELS.runes = runes;
  SELS.hemi = new THREE.HemisphereLight(0x6a70a0, 0x100c10, .9); S.add(SELS.hemi);
  const key = new THREE.SpotLight(0xffffff, 38, 22, .42, .7, 1.4); key.position.set(2.5, 6, 4); key.target.position.set(0, 1, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); S.add(key, key.target); SELS.key = key;
  const rim = new THREE.DirectionalLight(0x9aa8ff, 2.2); rim.position.set(-3, 4, -5); S.add(rim); SELS.rim = rim;
  const under = new THREE.PointLight(0xffa050, 3, 6, 2); under.position.set(0, .3, 1.2); S.add(under); SELS.under = under;
  // espurnes flotants
  const N = 160, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), sz = new Float32Array(N), al = new Float32Array(N); SELS.ph = [];
  for (let i = 0; i < N; i++) { pos[i * 3] = rr(-6, 6); pos[i * 3 + 1] = rr(0, 6); pos[i * 3 + 2] = rr(-6, 3); _c.set(i % 3 ? 0xff9a40 : 0xb48aff); col[i * 3] = _c.r * 2; col[i * 3 + 1] = _c.g * 2; col[i * 3 + 2] = _c.b * 2; sz[i] = rr(.04, .1); al[i] = 1; SELS.ph.push(Math.random() * 9); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('pcol', new THREE.BufferAttribute(col, 3)); g.setAttribute('psize', new THREE.BufferAttribute(sz, 1)); g.setAttribute('palpha', new THREE.BufferAttribute(al, 1));
  SELS.emb = new THREE.Points(g, partM); SELS.emb.frustumCulled = false; S.add(SELS.emb);
  const burstR = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.4, 1.2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); burstR.rotation.x = -PI / 2; burstR.position.y = .1; S.add(burstR); SELS.burst = burstR;
  const col2 = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 7, 24, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.2, .6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); col2.position.y = 3.5; S.add(col2); SELS.beam = col2;
  S.environment = sc.environment;
}
const SEL_ORDER = ['arcont', 'cabdill', 'guardiana', 'bruixa_v', 'emperador', 'caballero', 'guerrero', 'arquero', 'mago', 'picaro', 'druida'];
function selModelKey() { return SEL.skin !== 'clase' && !CL[SEL.cls].hero ? SEL.skin : SEL.cls; }
function selShow() {
  const k = selModelKey(); if (SELS.keyM === k + SEL.cls) return; SELS.keyM = k + SEL.cls;
  if (SELS.I) SELS.sc.remove(SELS.I.root); const I = inst(k), s = k === 'troll' ? .85 : k === 'duende' ? 1.15 : 1; SELS.base = s; I.root.scale.setScalar(s * .7); SELS.sc.add(I.root); SELS.I = I; SELS.pop = 0;
  I.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const w = IT[CL[SEL.cls].w]; if (w) { const g = weapon(w.id); (w.k === 'bow' || w.k === 'tome' ? I.pv.hL : I.pv.hR).add(g); }
  const c = new THREE.Color(CL[SEL.cls].c); SELS.key.color.copy(c).lerp(new THREE.Color(0xffffff), .55); SELS.under.color.copy(c); SELS.ring.material.color.copy(c).multiplyScalar(1.6);
  SELS.burst.material.color.copy(c).multiplyScalar(3); SELS.beam.material.color.copy(c).multiplyScalar(1.4); AU.p('select');
}
function openSelect() {
  buildSelScene(); mode = 'select'; $('title').hidden = true; $('sel').hidden = false; setView(SELS.sc, SELS.cam); SELS.rot = 0; SELS.keyM = null;
  if (!CL[SEL.cls]) SEL.cls = 'arcont'; renderSelect(); selShow(); selResize(); AU.music('select');
}
function closeSelect() { $('sel').hidden = true; setView(sc, cam); }
function selResize() {
  const W0 = innerWidth, H0 = innerHeight; SELS.cam.aspect = W0 / H0; const wide = W0 > 900;
  if (wide) { const L = clamp(W0 * .22, 210, 290), Rr = clamp(W0 * .32, 300, 420), cx = (L + (W0 - Rr)) / 2; SELS.cam.setViewOffset(W0, H0, W0 / 2 - cx, 0, W0, H0); } else SELS.cam.clearViewOffset();
  SELS.cam.position.set(0, 1.7, wide ? 9.6 : 11); SELS.cam.lookAt(0, 1.05, 0); SELS.cam.updateProjectionMatrix();
}
addEventListener('resize', () => { if (mode === 'select') selResize(); });
function statBar(n, v, txt) { return `<div class="stat"><span>${n}</span><span><i style="width:${clamp(v, .05, 1) * 100}%"></i></span><span>${txt}</span></div>`; }
function renderSelect() {
  const es = OPT.lang === 'es', C = CL[SEL.cls], hx = '#' + C.c.toString(16).padStart(6, '0'), w = IT[C.w];
  $('selT').textContent = _('select').toUpperCase(); $('selBackT').textContent = es ? 'MENÚ' : 'MENÚ'; $('selGo').textContent = _('begin');
  $('selHint').textContent = es ? '⟲ Arrastra para girar · ← → cambiar · Intro empezar' : '⟲ Arrossega per girar · ← → canviar · Intro començar';
  const item = k => { const c = CL[k]; return `<div class="sc${k === SEL.cls ? ' on' : ''}" data-k="${k}" style="--c:#${c.c.toString(16).padStart(6, '0')}"><i></i><span><b>${tr(c.short || c.n)}</b><small>${c.role ? c.role.map(tr).join(' · ') : ''}</small></span></div>`; };
  $('selList').innerHTML = `<h4>${es ? 'HÉROES LEGENDARIOS' : 'HEROIS LLEGENDARIS'}</h4>` + SEL_ORDER.filter(k => CL[k].hero).map(item).join('') + `<h4>${es ? 'CLASES DEL REINO' : 'CLASSES DEL REGNE'}</h4>` + SEL_ORDER.filter(k => !CL[k].hero).map(item).join('');
  const pw = (w ? w.d : 3) * C.dm;
  $('selInfo').style.setProperty('--c', hx);
  $('selInfo').innerHTML = `<div><h1>${tr(C.n)}</h1><div class="ep">${tr(C.ep)}</div></div><div class="chips">${(C.role || []).map(r => `<span class="chip">${tr(r).toUpperCase()}</span>`).join('')}</div>
   <div class="lore">${tr(C.lore)}</div>
   <div>${statBar(es ? 'Vida' : 'Vida', C.hp / 160, C.hp)}${statBar(es ? 'Maná' : 'Manà', C.mp / 130, C.mp)}${statBar(es ? 'Energía' : 'Energia', C.sp / 135, C.sp)}${statBar(es ? 'Velocidad' : 'Velocitat', C.v / 7, C.v.toFixed(1))}${statBar(es ? 'Poder' : 'Poder', pw / 18, Math.round(pw))}</div>
   <div class="sk"><span class="key" style="background:#c8a35a">⚔</span><div><b>${w ? icon(w) + ' ' + tr(w.n) : ''}</b><p>${tr(C.basic)}</p></div></div>
   <div class="sk"><span class="key" style="background:#7a7a86">✦</span><div><b>${tr(C.pas[0])} · ${es ? 'pasiva' : 'passiva'}</b><p>${tr(C.pas[1])}</p></div></div>
   <div class="sk" style="--c:${hx}"><span class="key">Q</span><div><b>${tr(C.sk.n)}</b><p>${tr(C.sk.d)}</p></div></div>
   <div class="sk" style="--c:${hx}"><span class="key">R</span><div><b>${tr(C.ul.n)} · ${es ? 'suprema, nivel 5' : 'suprema, nivell 5'}</b><p>${tr(C.ul.d)}</p></div></div>
   <div class="pw"><div><b class="up">${es ? 'PUNTOS FUERTES' : 'PUNTS FORTS'}</b>${C.pro.map(tr).join('<br>')}</div><div><b class="dn">${es ? 'PUNTOS DÉBILES' : 'PUNTS FEBLES'}</b>${C.con.map(tr).join('<br>')}</div></div>`;
  $('skn').innerHTML = C.hero ? '' : `<small style="color:#c9b98a;font:12px var(--fh)">${_('look').toUpperCase()}</small> ` + SKINS.map(([k, n]) => `<button data-k="${k}" class="${SEL.skin === k ? 'on' : ''}">${tr(n)}</button>`).join('');
}
$('selList').onclick = e => { const d = e.target.closest('.sc'); if (!d) return; selPick(d.dataset.k); };
$('skn').onclick = e => { const b = e.target.closest('button'); if (!b) return; SEL.skin = b.dataset.k; renderSelect(); selShow(); };
function selPick(k) { if (k === SEL.cls) return; SEL.cls = k; if (CL[k].hero) SEL.skin = 'clase'; renderSelect(); selShow(); const el = document.querySelector('.sc.on'); if (el) el.scrollIntoView({ block: 'nearest' }); }
$('selBack').onclick = () => { AU.p('ui'); fadeTo(() => { closeSelect(); toTitle(); }); };
$('selGo').onclick = () => { AU.init(); const go = () => fadeTo(() => { closeSelect(); startGame(null); }, 600);
  if (loadSave()) { const box = document.createElement('div'); box.className = 'ov dim'; box.style.zIndex = 30; box.innerHTML = `<div class="col" style="max-width:480px"><p>${_('overwrite')}</p><div id="slNew"></div><button id="slNo">${_('back')}</button></div>`; document.body.appendChild(box); slider($('slNew'), '›››', () => { box.remove(); go(); }); $('slNo').onclick = () => box.remove(); } else go(); };
addEventListener('keydown', e => { if (mode !== 'select' || rebind) return; const i = SEL_ORDER.indexOf(SEL.cls);
  if (e.code === 'ArrowDown' || e.code === 'ArrowRight') { selPick(SEL_ORDER[(i + 1) % SEL_ORDER.length]); e.preventDefault(); } else if (e.code === 'ArrowUp' || e.code === 'ArrowLeft') { selPick(SEL_ORDER[(i - 1 + SEL_ORDER.length) % SEL_ORDER.length]); e.preventDefault(); }
  else if (e.code === 'Enter') $('selGo').click(); else if (e.code === 'Escape') $('selBack').click(); });
(() => { let id = null, x0 = 0; const st = $('selStage'); st.addEventListener('pointerdown', e => { id = e.pointerId; x0 = e.clientX; st.setPointerCapture(id); }); st.addEventListener('pointermove', e => { if (e.pointerId !== id) return; SELS.vrot = (e.clientX - x0) * .012; SELS.rot += SELS.vrot; x0 = e.clientX; }); st.addEventListener('pointerup', () => id = null); })();
function updSelect(dt) {
  SELS.t += dt; const I = SELS.I; if (!I) return;
  if (SELS.pop < 1) { SELS.pop = Math.min(1, SELS.pop + dt * 2.2); const p = SELS.pop, k = 1 + Math.sin(p * PI) * .12 - (1 - p) * .3; I.root.scale.setScalar(SELS.base * k); SELS.burst.scale.setScalar(.5 + p * 4.5); SELS.burst.material.opacity = 1 - p; SELS.beam.material.opacity = (1 - p) * .6; SELS.key.intensity = 38 + (1 - p) * 90; }
  SELS.vrot *= .92; if (Math.abs(SELS.vrot) < .001) SELS.rot += dt * .25; I.root.rotation.y = SELS.rot;
  const fl = (SELS.t % 7) > 6.2; pose(I, { t: SELS.t, mv: 0, ph: 0, atk: fl ? { k: 'l1', p: ((SELS.t % 7) - 6.2) / .8 } : null, melee: 1 });
  SELS.runes.rotation.y = SELS.t * .15; SELS.ring.material.color.multiplyScalar(1); SELS.under.intensity = 3 + Math.sin(SELS.t * 3) * .8;
  const p = SELS.emb.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) + dt * (.2 + (i % 5) * .06); if (y > 6) y = 0; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(SELS.t + SELS.ph[i]) * dt * .1); } p.needsUpdate = true;
  partU.uFog.value = 0; partU.uScale.value = innerHeight * ren.getPixelRatio() / (2 * Math.tan(SELS.cam.fov * PI / 360)) * .5;
}
