/* ==========================================================================
   g12 · MESTRES D'AIXA: triar protagonista (4 models) i nom, en una escena pròpia a la platja
   ========================================================================== */
const PK = Object.keys(PROTA);
const SELM = { sc: new THREE.Scene(), cam: new THREE.PerspectiveCamera(30, 1, .1, 200), k: 'A', nom: '', I: {}, rot: 0, vrot: 0, t: 0, fet: 0 };
function buildSelM() {
  if (SELM.fet) return; SELM.fet = 1; const S = SELM.sc, fons = new THREE.Color(0x48697e);
  S.background = fons; S.fog = new THREE.Fog(fons, 12, 40); S.environment = sc.environment;
  S.add(new THREE.HemisphereLight(0xeaf3ff, 0x8a7a5a, 1.5));
  const sol = new THREE.DirectionalLight(0xfff0d8, 2.6); sol.position.set(3, 6, 4); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: .5, far: 20 }); sol.shadow.bias = -.0004; S.add(sol);
  const gb = new GB();
  gb.add('m', G.cyl(7, 7.4, .4, 40), 0xd9c79c, [0, -.2, 0], 0, 1, 1, .05); // sorra
  gb.toScene(S, true).forEach(m => { m.material = MAT.L; m.receiveShadow = true; });
  const mar = new THREE.Mesh(new THREE.CircleGeometry(60, 40), new THREE.MeshStandardMaterial({ color: 0x3f8aa6, roughness: .2, metalness: .1 })); mar.rotation.x = -PI / 2; mar.position.y = -.25; S.add(mar);
}
function selMShow() {
  for (const k of PK) if (SELM.I[k]) SELM.I[k].root.visible = k === SELM.k;
  if (!SELM.I[SELM.k] && QT.B) { const I = inst('aprenent'); vesteix(I, PROTA[SELM.k], PROTA[SELM.k].c); I.act = 'quiet'; SELM.sc.add(I.root); SELM.I[SELM.k] = I; }
}
function renderSelM() {
  const es = OPT.lang === 'es', M = PROTA[SELM.k];
  $('selT').textContent = (es ? 'ELIGE TU APRENDIZ' : 'TRIA EL TEU APRENENT'); $('selBackT').textContent = 'MENÚ'; $('selGo').textContent = es ? 'Llegar a Sant Biel' : 'Arribar a Sant Biel';
  $('selHint').textContent = es ? '⟲ Arrastra para girar · ← → cambiar · Intro empezar' : '⟲ Arrossega per girar · ← → canviar · Intro començar';
  $('selList').innerHTML = `<h4>${es ? 'MODELOS' : 'MODELS'}</h4>` + PK.map(k => `<div class="sc${k === SELM.k ? ' on' : ''}" data-k="${k}" style="--c:${PROTA[k].c.camisa}"><i></i><span><b>${k} · ${tr(PROTA[k].n)}</b><small>${tr(PROTA[k].d).split('.')[0]}</small></span></div>`).join('');
  $('selInfo').style.setProperty('--c', '#c8a35a');
  $('selInfo').innerHTML = `<div><h1>${tr(M.n)}</h1><div class="ep">${es ? 'Aprendiz de carpintero de ribera' : 'Aprenent de mestre d\'aixa'}</div></div>
   <div class="lore">${tr(M.d)}</div>
   <label class="lore" for="selNom"><b>${es ? 'Nombre' : 'Nom'}</b></label>
   <input id="selNom" maxlength="18" autocomplete="off" placeholder="${es ? 'Escribe un nombre' : 'Escriu un nom'}" value="${SELM.nom.replace(/"/g, '&quot;')}" style="font:calc(18px*var(--ui)) var(--fb);padding:10px 12px;min-height:44px;background:#0b0c10c8;color:#f0e2bf;border:1px solid #c8a35a66">
   <div class="lore" style="font-size:calc(14px*var(--ui));opacity:.8">${es ? 'Sin combate ni reloj: aprenderás el oficio en el astillero, isla tras isla.' : 'Sense combat ni rellotge: aprendràs l\'ofici a la drassana, illa rere illa.'}</div>`;
  $('selNom').oninput = e => { SELM.nom = e.target.value; };
  $('selNom').onkeydown = e => { if (e.key === 'Enter') $('selGo').click(); };
  $('skn').innerHTML = QT.B ? '' : `<small style="color:#c9b98a">${es ? 'Cargando personajes…' : 'Carregant personatges…'}</small>`;
}
function selMPick(k) { if (k === SELM.k) return; SELM.k = k; renderSelM(); selMShow(); AU.p('select'); }
function selMResize() {
  const W0 = innerWidth, H0 = innerHeight, wide = W0 > 900; SELM.cam.aspect = W0 / H0;
  if (wide) { const L = clamp(W0 * .22, 210, 290), Rr = clamp(W0 * .32, 300, 420), cx = (L + (W0 - Rr)) / 2; SELM.cam.setViewOffset(W0, H0, W0 / 2 - cx, 0, W0, H0); } else SELM.cam.clearViewOffset();
  SELM.cam.position.set(0, 1.45, wide ? 6.4 : 7.6); SELM.cam.lookAt(0, .95, 0); SELM.cam.updateProjectionMatrix();
}
function openSelect() {
  buildSelM(); mode = 'select'; $('title').hidden = true; $('sel').hidden = false; setView(SELM.sc, SELM.cam); SELM.rot = 0;
  if (QT.B) selMShow(); renderSelM(); selMResize(); AU.music('calm');
  QT.ready.then(() => { if (mode === 'select') { selMShow(); renderSelM(); } });
}
addEventListener('resize', () => { if (mode === 'select') selMResize(); });
$('selList').onclick = e => { const d = e.target.closest('.sc'); if (d && mode === 'select') selMPick(d.dataset.k); };
$('selBack').onclick = () => { if (mode !== 'select') return; AU.p('ui'); fadeTo(() => { $('sel').hidden = true; setView(sc, cam); toTitle(); }); };
$('selGo').onclick = () => {
  if (mode !== 'select' || !QT.B) return; AU.init();
  const tria = { model: SELM.k, nom: SELM.nom.trim().slice(0, 18) };
  const go = () => fadeTo(() => { $('sel').hidden = true; startGame(null, tria); }, 600);
  if (loadSave()) { // ja hi ha una partida: confirmació lliscant abans de sobreescriure-la
    const box = document.createElement('div'); box.className = 'ov dim'; box.style.zIndex = 30;
    box.innerHTML = `<div class="col" style="max-width:480px"><p>${_('overwrite')}</p><div id="slNew"></div><button id="slNo">${_('back')}</button></div>`; document.body.appendChild(box);
    slider($('slNew'), '›››', () => { box.remove(); go(); }); $('slNo').onclick = () => box.remove();
  } else go();
};
addEventListener('keydown', e => {
  if (mode !== 'select' || e.target.tagName === 'INPUT') return; const i = PK.indexOf(SELM.k);
  if (e.code === 'ArrowDown' || e.code === 'ArrowRight') { selMPick(PK[(i + 1) % PK.length]); e.preventDefault(); } else if (e.code === 'ArrowUp' || e.code === 'ArrowLeft') { selMPick(PK[(i + PK.length - 1) % PK.length]); e.preventDefault(); }
  else if (e.code === 'Enter') $('selGo').click(); else if (e.code === 'Escape') $('selBack').click();
});
(() => { let id = null, x0 = 0; const st = $('selStage');
  st.addEventListener('pointerdown', e => { id = e.pointerId; x0 = e.clientX; st.setPointerCapture(id); });
  st.addEventListener('pointermove', e => { if (e.pointerId !== id) return; SELM.vrot = (e.clientX - x0) * .012; SELM.rot += SELM.vrot; x0 = e.clientX; });
  st.addEventListener('pointerup', () => { id = null; }); })();
MODES.select = dt => {
  SELM.t += dt; const I = SELM.I[SELM.k]; if (!I) return;
  SELM.vrot *= .92; if (Math.abs(SELM.vrot) < .001) SELM.rot += dt * .3; I.root.rotation.y = SELM.rot;
  pose(I, { t: SELM.t, mv: 0, ph: 0 });
};
// proves (?test): el que és propi d'aquest joc
hook('vm', () => ({ QT, SELM, ARBRES, openSelect, selMPick, DRP, LOC, npc, PROTA, TALA, BOSC, PILA, cop, comptaFusta, raiFet, loadSave, objLines, target, pend, CORRENT, SR, AX, CAV, BANC, RECEPTES, estira, comencaPeca, pecesFetes, asseca, mestreEspera, REP, BARQUES, repDe, estatBarca, comencaFase, updRep, picaRep, raspa, acabaFase, compra, barcaPerCobrar, llestT9, qRaspar, get PM() { return PM; } }));
