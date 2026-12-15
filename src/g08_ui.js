/* ==========================================================================
   g08 · INTERFÍCIE: HUD, minimapa, mapa, inventari, botiga, farga, talents, ajustos, tàctil
   ========================================================================== */
const _pv = new THREE.Vector3();
function proj(x, y, z) { _pv.set(x, y, z).project(cam); return _pv.z < 1 && Math.abs(_pv.x) < 1.15 && Math.abs(_pv.y) < 1.15 ? [(_pv.x * .5 + .5) * innerWidth, (-_pv.y * .5 + .5) * innerHeight] : null; }
function ft(x, y, z, t, c, big) {
  if (!OPT.dmg && typeof t === 'number') return; if ($('fx').childElementCount > 70) return; const p = proj(x, y, z); if (!p) return;
  const d = document.createElement('div'); d.className = 'f' + (big ? ' cr' : ''); d.textContent = t; d.style.color = c; d.style.left = p[0] + rr(-14, 14) + 'px'; d.style.top = p[1] + 'px'; $('fx').appendChild(d); setTimeout(() => d.remove(), 1000);
}
let banT = 0; function banner(t, s = '', dur = 3) { $('banT').textContent = t; $('banS').textContent = s; $('banner').classList.add('on'); banT = dur; }
const setTxt = (id, v) => { const e = $(id); if (e._v !== v) { e._v = v; e.textContent = v; } };
const setW = (id, v) => { const e = $(id), s = clamp(v, 0, 100).toFixed(1) + '%'; if (e._w !== s) { e._w = s; e.style.width = s; } };

/* ===== HUD ===== */
function buildActionBar() {
  const C = CLS(), cc = '#' + C.c.toString(16).padStart(6, '0');
  $('act').innerHTML = [['Q', '◆', tr(C.sk.n), cc, 'sQ'], ['R', '✦', tr(C.ul.n), cc, 'sR'], ['1', '❦', _('food'), '#7fffb0', 's1'], ['T', '✹', _('lights'), '#ffb060', 'sT']].map(([k, ic, lb, c, id]) => `<div class="slot" id="${id}" style="--c:${c}"><span class="k">${k}</span><span class="ic">${ic}</span><span class="lb">${lb}</span><span class="n"></span><div class="cdv"></div></div>`).join('');
}
function hud() {
  setTxt('hName', tr(CLS().n)); setTxt('hLvl', _('level') + ' ' + P.lvl);
  const mh = mx('hp'), mm = mx('mp'); setW('bh', 100 * P.hp / mh); setW('bhT', 100 * P.hp / mh); setW('bm', 100 * P.mp / mm); setW('bs', 100 * P.sp / mx('sp')); setW('bx', 100 * P.xp / need(P.lvl));
  setTxt('bhN', Math.ceil(P.hp) + ' / ' + mh); setTxt('bmN', Math.floor(P.mp) + ' / ' + mm);
  setTxt('hGold', '◆ ' + P.gold); const fr = P.frag.map(f => f ? '☾' : '·').join(''); setTxt('hFrag', P.frag.some(Boolean) ? fr : ''); setTxt('hTp', P.tp ? '✦ ' + P.tp + ' (N)' : '');
  const cd = (id, v, mxv, n, off) => { const s = $(id); if (!s) return; s.querySelector('.cdv').style.setProperty('--p', (v > 0 ? 100 * v / mxv : 0) + '%'); s.querySelector('.n').textContent = n; s.classList.toggle('off', !!off); };
  const C = CLS(); cd('sQ', P.skcd, C.sk.cd * cdMul(), P.skcd > 0 ? Math.ceil(P.skcd) : '', P.mp < C.sk.mp); cd('sR', P.ulcd, C.ul.cd * cdMul(), P.lvl < 5 ? '5' : P.ulcd > 0 ? Math.ceil(P.ulcd) : '', P.lvl < 5 || P.mp < C.ul.mp);
  cd('s1', 0, 1, Object.keys(P.inv).filter(k => IT[k] && IT[k].t === 'f').reduce((a, k) => a + P.inv[k], 0)); cd('sT', P.eq.t ? 1 - P.fuel / IT[P.eq.t].f : 0, 1, P.eq.t ? (P.fuel > 1e8 ? '∞' : Math.ceil(P.fuel)) : Object.keys(P.inv).filter(k => IT[k] && IT[k].t === 'l').reduce((a, k) => a + P.inv[k], 0));
  // objectiu
  const L = objLines(); const h = L.map((l, i) => `<div class="${i ? 's' : ''}">${i ? '◇ ' : ''}${l}</div>`).join(''); if ($('objL')._h !== h) { $('objL')._h = h; $('objL').innerHTML = h; }
  setTxt('objT', _('objective'));
  const T = target(), d = hyp(T.x - P.x, T.z - P.z); $('objC').hidden = !OPT.guide; setTxt('objD', T.t + ' · ' + Math.round(d) + ' m'); $('objA').style.transform = 'rotate(' + (Math.atan2(T.z - P.z, T.x - P.x) - cyaw - PI / 2) + 'rad)';
  BEAM.visible = !!OPT.guide && d > 8 && mode === 'play'; BEAM.position.set(T.x, H(T.x, T.z), T.z);
  // cap final
  if (BOSS.e) { setTxt('bossN', tr(BOSS.e.d.n).toUpperCase()); setW('bossB', 100 * BOSS.e.hp / BOSS.e.mx); setW('bossT', 100 * BOSS.e.hp / BOSS.e.mx); }
  const it = nearInteract(); $('prompt').hidden = !it; if (it) setTxt('prompt', (IS_TOUCH && OPT.touch ? '' : 'E · ') + it.l); if ($('tUse')) $('tUse').style.visibility = it || DLG.on ? 'visible' : 'hidden';
}
const BEAM = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 90, 8, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.2, .3), transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
BEAM.geometry.translate(0, 45, 0); BEAM.frustumCulled = false; sc.add(BEAM);

/* ===== Barres de vida dels enemics, noms i fixació ===== */
const EB = [], NL = [];
for (let i = 0; i < 14; i++) { const d = document.createElement('div'); d.className = 'eb'; d.innerHTML = '<i></i><s></s>'; d.hidden = true; $('fx').appendChild(d); EB.push(d); }
for (let i = 0; i < 6; i++) { const d = document.createElement('div'); d.className = 'npcl'; d.hidden = true; $('fx').appendChild(d); NL.push(d); }
function overlays() {
  let k = 0;
  for (const e of E) { if (k >= EB.length) break; if (e.dying || e.d.boss || !e.I.root.visible) continue; if (!(e.aggro || e.hp < e.mx) || hyp(e.x - P.x, e.z - P.z) > 32) continue;
    const p = proj(e.x, e.y + 2.3 * e.s + .2, e.z); if (!p) continue; const b = EB[k++]; b.hidden = false; b.style.left = p[0] + 'px'; b.style.top = p[1] + 'px'; b.firstChild.style.width = 100 * e.hp / e.mx + '%';
    const el = e.tier >= 1.8 || ['troll', 'caballero_ardiente', 'orco'].includes(e.t); b.classList.toggle('el', el); b.lastChild.textContent = el ? tr(e.d.n) : ''; }
  for (; k < EB.length; k++) EB[k].hidden = true;
  k = 0; for (const n of NPCS) { if (k >= NL.length) break; if (n.hidden || hyp(n.x - P.x, n.z - P.z) > 13) continue; const p = proj(n.x, n.y + (n.id === 'pip' ? 1.9 : 2.45), n.z); if (!p) continue; const l = NL[k++]; l.hidden = false; l.style.left = p[0] + 'px'; l.style.top = p[1] + 'px'; l.textContent = tr(n.name); }
  for (; k < NL.length; k++) NL[k].hidden = true;
  const lk = $('lock'); if (lockT && !lockT.dying) { const p = proj(lockT.x, lockT.y + 1.3 * lockT.s, lockT.z); lk.hidden = !p; if (p) { lk.style.left = p[0] + 'px'; lk.style.top = p[1] + 'px'; } } else lk.hidden = true;
}

/* ===== MAPA ===== */
let MAPC = null; const MAP_S = 512 / (2 * W);
function buildMapImage() {
  MAPC = document.createElement('canvas'); MAPC.width = MAPC.height = 512; const g = MAPC.getContext('2d'), im = g.createImageData(512, 512), c = new THREE.Color(), sh = new THREE.Color();
  for (let py = 0; py < 512; py++) for (let px = 0; px < 512; px++) {
    const x = -W + (px + .5) / MAP_S, z = -W + (py + .5) / MAP_S, h = H(x, z), b = bioAt(x, z);
    const dx = H(x + 2, z) - H(x - 2, z), dz = H(x, z + 2) - H(x, z - 2), shade = clamp(1 + (-dx - dz) * .18, .45, 1.5);
    const inW = h < WL && (hyp(x - LOC.lake.x, z - LOC.lake.z) < 70 || hyp(x - LOC.swamp.x, z - LOC.swamp.z) < 100);
    if (inW) c.setHex(b === 3 || hyp(x - LOC.swamp.x, z - LOC.swamp.z) < 100 ? 0x2f4a3a : 0x2a4a78).multiplyScalar(1 + clamp(h - WL, -3, 0) * .08);
    else { c.set(BCOL[b][1]); c.convertLinearToSRGB(); c.multiplyScalar(1.25 * shade); }
    if (inW) c.convertLinearToSRGB();
    const o = (py * 512 + px) * 4; im.data[o] = clamp(c.r * 255, 0, 255); im.data[o + 1] = clamp(c.g * 255, 0, 255); im.data[o + 2] = clamp(c.b * 255, 0, 255); im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  g.strokeStyle = 'rgba(214,180,120,.75)'; g.lineWidth = 2.2; g.lineCap = 'round'; for (const p of PATHS) { g.beginPath(); p.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo']((x + W) * MAP_S, (z + W) * MAP_S)); g.stroke(); }
  g.fillStyle = '#3a3942'; g.fillRect((-30 + W) * MAP_S, (LOC.castle.z - 30 + W) * MAP_S, 60 * MAP_S, 60 * MAP_S); g.fillStyle = '#56555f'; g.fillRect((-10 + W) * MAP_S, (LOC.castle.z - 23 + W) * MAP_S, 20 * MAP_S, 14 * MAP_S);
  g.fillStyle = '#8a6a4a'; for (const o of OBS_ALL) if (!o[4] && hyp(o[0] - LOC.village.x, o[1] - LOC.village.z) < 34) g.fillRect((o[0] + W) * MAP_S - 1, (o[1] + W) * MAP_S - 1, 2.4, 2.4);
}
const wm = (x, z) => [(x + W) * MAP_S, (z + W) * MAP_S];
function drawIcons(g, s, full) {
  const ex = (x, z) => !full || EXP[clamp(Math.floor((z + W) / 10), 0, EXPN - 1) * EXPN + clamp(Math.floor((x + W) / 10), 0, EXPN - 1)], dot = (x, z, r, c, st) => { const [px, py] = wm(x, z); g.beginPath(); g.arc(px, py, r / s, 0, 7); g.fillStyle = c; g.fill(); if (st) { g.lineWidth = 1.5 / s; g.strokeStyle = st; g.stroke(); } };
  for (const b of BONF) { if ((!full && hyp(b.x - P.x, b.z - P.z) > 110) || (!b.lit && !ex(b.x, b.z))) continue; const [px, py] = wm(b.x, b.z); g.font = `${(full ? 18 : 13) / s}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = b.lit ? '#ffa040' : '#777'; g.fillText('▲', px, py); }
  if (full) for (const c of CH) if (EXP[Math.floor((c.z + W) / 10) * EXPN + Math.floor((c.x + W) / 10)]) dot(c.x, c.z, 4, c.open ? '#555' : '#ffd34d', '#000');
  for (const n of NPCS) if (!n.hidden && ex(n.x, n.z) && (full || hyp(n.x - P.x, n.z - P.z) < 110)) dot(n.x, n.z, full ? 4 : 3.4, npcMark(n) ? '#ffd34d' : '#e8dcc0', '#000');
  if (!full) for (const e of E) if (!e.dying && hyp(e.x - P.x, e.z - P.z) < 90) dot(e.x, e.z, e.d.boss ? 5 : 2.6, e.d.boss ? '#ff2a2a' : e.aggro ? '#ff5a4a' : '#b04040');
  if (Q.m === 4) FRAG_AT.forEach((f, i) => { if (P.frag[i]) return; const [px, py] = wm(f.x, f.z); g.font = `${(full ? 22 : 15) / s}px serif`; g.fillStyle = '#9fd0ff'; g.fillText('☾', px, py); });
  const T = target(), [tx, ty] = wm(T.x, T.z); g.font = `${(full ? 22 : 16) / s}px serif`; g.fillStyle = '#ffd34d'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', tx, ty);
}
function drawArrow(g, x, y, a, s) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(9 * s, 0); g.lineTo(-6 * s, 6 * s); g.lineTo(-3 * s, 0); g.lineTo(-6 * s, -6 * s); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#000'; g.lineWidth = 1.5; g.stroke(); g.restore(); }
function minimap() {
  const cv = $('mm'), g = cv.getContext('2d'), w = cv.width, f = 2.1, R0 = -PI / 2 - cyaw;
  g.fillStyle = '#05060a'; g.fillRect(0, 0, w, w); g.save(); g.translate(w / 2, w / 2); g.rotate(R0); g.scale(f, f); g.translate(-(P.x + W) * MAP_S, -(P.z + W) * MAP_S);
  g.drawImage(MAPC, 0, 0); drawIcons(g, f, false); g.restore();
  drawArrow(g, w / 2, w / 2, P.a - cyaw - PI / 2, 1.1);
  const r = g.createRadialGradient(w / 2, w / 2, w * .35, w / 2, w / 2, w * .5); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,.65)'); g.fillStyle = r; g.fillRect(0, 0, w, w);
  $('mmN').style.transform = `translateX(-50%) rotate(${R0}rad)`;
}
function drawFullMap(cv) {
  const r = cv.getBoundingClientRect(); cv.width = r.width * devicePixelRatio; cv.height = r.height * devicePixelRatio; const g = cv.getContext('2d'), s = Math.min(cv.width, cv.height) / 512, ox = (cv.width - 512 * s) / 2, oy = (cv.height - 512 * s) / 2;
  g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); g.save(); g.translate(ox, oy); g.scale(s, s); g.drawImage(MAPC, 0, 0);
  const fc = document.createElement('canvas'); fc.width = fc.height = EXPN; const fg = fc.getContext('2d'), fd = fg.createImageData(EXPN, EXPN); for (let i = 0; i < EXPN * EXPN; i++) { fd.data[i * 4] = 4; fd.data[i * 4 + 1] = 5; fd.data[i * 4 + 2] = 10; fd.data[i * 4 + 3] = EXP[i] ? 0 : 215; } fg.putImageData(fd, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(fc, 0, 0, 512, 512);
  g.font = 'italic 11px Georgia,serif'; g.textAlign = 'center'; g.fillStyle = '#f0e2b8'; g.shadowColor = '#000'; g.shadowBlur = 4;
  for (const Z of ZONES) if (EXP[Math.floor((Z.z + W) / 10) * EXPN + Math.floor((Z.x + W) / 10)]) g.fillText(tr(Z.n), (Z.x + W) * MAP_S, (Z.z + W) * MAP_S - Math.min(Z.r, 40) * MAP_S - 4);
  g.shadowBlur = 0; drawIcons(g, s / 1.6, true); const [px, py] = wm(P.x, P.z); drawArrow(g, px, py, P.a, 1.1 / s * 1.6); g.restore();
  cv.onclick = ev => { const rc = cv.getBoundingClientRect(), mxp = ((ev.clientX - rc.left) * devicePixelRatio - ox) / s, myp = ((ev.clientY - rc.top) * devicePixelRatio - oy) / s, wx = mxp / MAP_S - W, wz = myp / MAP_S - W;
    const b = BONF.find(b => b.lit && hyp(b.x - wx, b.z - wz) < 14); if (!b) return; if (combatT > 0 || BOSS.e) { say(_('travelNo'), 2); return; } closePanel(); travel(b); };
}
function travel(b) { flashScreen(1); P.x = b.x + 2.2; P.z = b.z + 2.2; P.last = b.id; camSnap = 1; GRASS.keys.fill(null); AU.p('travel'); say(tr(b.n), 2); for (const e of E) e.aggro = 0; }

/* ===== PANELLS ===== */
let PNL = null, invTab = 'all', invSel = null;
function openPanel(k) { PNL = { k, ret: mode }; if (mode === 'play' || mode === 'pause') mode = 'panel'; $('pause').hidden = true; unlockMouse(); $('pnl').hidden = false; renderPanel(); AU.p('ui'); }
function closePanel() { if (!PNL) return; $('pnl').hidden = true; const r = PNL.ret; PNL = null; if (r === 'pause') { mode = 'pause'; $('pause').hidden = false; } else if (r === 'title') { mode = 'title'; } else { mode = 'play'; lockMouse(); } AU.p('ui'); }
$('pBack').onclick = closePanel;
function renderPanel() {
  const k = PNL.k, B = $('pBody'); const T = { inv: _('inv'), shop: _('shop'), smith: _('smith'), tal: _('talents'), map: _('map'), set: _('settings'), help: _('help'), journal: _('journal'), codex: _('codex') }; $('pTitle').textContent = T[k];
  B.onclick = null; B.oninput = null; B.onchange = null;
  if (k === 'inv' || k === 'shop') renderInv(B, k === 'shop'); else if (k === 'smith') renderSmith(B); else if (k === 'tal') renderTal(B); else if (k === 'map') { B.innerHTML = `<canvas id="mapc"></canvas>`; B.style.padding = '6px'; requestAnimationFrame(() => drawFullMap($('mapc'))); } else if (k === 'set') renderSet(B); else if (k === 'help') B.innerHTML = helpHTML(); else if (k === 'journal') renderJournal(B); else if (k === 'codex') renderCodex(B);
  if (k !== 'map') B.style.padding = '';
}
const statTxt = id => { const i = IT[id]; if (!i) return ''; const u = upg(id), us = u ? ` <span class="gold">+${u}</span>` : '';
  return i.t === 'w' ? `${_('dmg')} ${Math.round(i.d * (1 + .12 * u))}${us} · ${_('spd')} ${(1 / i.s).toFixed(1)}× · ${_('reach')} ${i.rg ? _('ranged') : i.r + ' m'}${i.x ? '<br>✦ ' + tr(i.x) : ''}` : i.t === 'a' ? `${_('def')} ${Math.round(i.df * (1 + .15 * u))}${us} · ${_('move')} ${Math.round(i.sp * 100)}%` : i.t === 'am' || i.t === 'an' ? accTxt(i) : i.t === 'm' ? tr(i.x) : i.t === 'f' ? [i.h ? '+' + i.h + ' ' + _('life') : '', i.m ? '+' + i.m + ' ' + _('mana') : '', i.st ? '+' + i.st + ' ' + _('stam') : ''].filter(Boolean).join(' · ') : `${_('lightR')} ${i.L} m · ${_('dur')} ${i.f > 1e8 ? _('eternal') : i.f + ' s'}`; };
function cmp(id) { const i = IT[id]; if (i.t !== 'w' && i.t !== 'a') return ''; const cur = IT[i.t === 'w' ? P.eq.w : P.eq.a]; if (!cur || cur.id === id) return ''; const a = i.t === 'w' ? i.d * (1 + .12 * upg(id)) : i.df * (1 + .15 * upg(id)), b = i.t === 'w' ? cur.d * (1 + .12 * upg(cur.id)) : cur.df * (1 + .15 * upg(cur.id)), dd = Math.round(a - b); return dd ? `<div class="${dd > 0 ? 'up' : 'dn'}">${dd > 0 ? '▲ +' : '▼ '}${dd} ${i.t === 'w' ? _('dmg') : _('def')} (${OPT.lang === 'es' ? 'vs equipado' : 'vs equipat'})</div>` : ''; }
function renderInv(B, shop) {
  const tabs = [['all', _('all')], ['w', _('weapons')], ['a', _('armors')], ['j', _('jewel')], ['m', _('mats')], ['f', _('food')], ['l', _('lights')]];
  let ks = Object.keys(P.inv).filter(k => P.inv[k] > 0 && IT[k] && (invTab === 'all' || IT[k].t === invTab || (invTab === 'j' && (IT[k].t === 'am' || IT[k].t === 'an')))).sort((a, b) => TORD(IT[a].t) - TORD(IT[b].t) || IT[b].q - IT[a].q);
  const stock = ['pan', 'carne', 'queso', 'estofado', 'hidromiel', 'pocion_vida', 'pocion_mana', 'antorcha', 'antorcha_larga', 'farol', 'cota', 'espada', 'arco', 'lanza'];
  if (!invSel || !IT[invSel] || (!P.inv[invSel] && !(shop && stock.includes(invSel)))) invSel = ks[0] || (shop ? stock[0] : null);
  const card = (id, buy) => { const i = IT[id], eq = isEq(id); return `<div class="it${invSel === id ? ' on' : ''}" data-id="${id}" data-buy="${buy ? 1 : ''}" style="--rc:${rcol(i.q)}"><span class="ic">${icon(i)}</span>${!buy && P.inv[id] > 1 ? `<span class="q">×${P.inv[id]}</span>` : ''}${buy ? `<span class="q gold">${i.v}</span>` : ''}${eq ? '<span class="eqm">✔</span>' : ''}${OPT.cb ? `<span class="st">${stars(i.q)}</span>` : ''}<span class="nm">${tr(i.n)}</span></div>`; };
  const i = invSel && IT[invSel], buyMode = shop && invSel && (!P.inv[invSel] || B._buy);
  let act = '';
  if (i) { const eq = isEq(invSel);
    if (shop) act = `<button data-a="buy" ${P.gold < i.v ? 'disabled' : ''}>${_('buy')} · ◆ ${i.v}</button>` + (P.inv[invSel] && !eq ? ` <button data-a="sell">${_('sell')} · ◆ ${Math.ceil(i.v * .35)}</button>` : '');
    else act = `<button data-a="use" ${eq ? 'disabled' : ''}>${i.t === 'f' ? _('use') : i.t === 'l' ? _('lightIt') : eq ? _('equipped') : _('equip')}</button>`; if (i.t === 'm') act = ''; }
  const C = CLS();
  B.innerHTML = `<div class="inv"><div style="display:flex;flex-direction:column;min-height:0">
   <div class="tabs">${tabs.map(([k, n]) => `<button data-tab="${k}" class="${invTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
   ${shop ? `<div class="sub" style="margin:2px 0 6px">${OPT.lang === 'es' ? 'A la venta' : 'A la venda'}</div><div class="ig" style="flex:none;margin-bottom:10px">${stock.filter(s => invTab === 'all' || IT[s].t === invTab).map(s => card(s, 1)).join('')}</div><div class="sub" style="margin:2px 0 6px">${OPT.lang === 'es' ? 'Tu equipo' : 'El teu equip'}</div>` : ''}
   <div class="ig">${ks.map(k => card(k)).join('') || `<div class="sub">—</div>`}</div></div>
   <div class="idt">${i ? `<h3 style="color:${rcol(i.q)}">${icon(i)} ${tr(i.n)}</h3><div class="sub">${tr(RAR[i.q][0])} ${stars(i.q)}${P.inv[invSel] ? ' · ×' + P.inv[invSel] : ''}</div><div class="d">${statTxt(invSel)}</div>${cmp(invSel)}<div>${act}</div>` : ''}
   <hr style="border-color:#ffffff14;width:100%"><div class="d"><b>${tr(C.n)}</b> · ${_('level')} ${P.lvl}<br>${_('weapon')}: ${P.eq.w ? tr(IT[P.eq.w].n) : '—'}<br>${_('armor')}: ${P.eq.a ? tr(IT[P.eq.a].n) : '—'}<br>${_('amulet')}: ${P.eq.am ? tr(IT[P.eq.am].n) : '—'} · ${_('ring')}: ${P.eq.an ? tr(IT[P.eq.an].n) : '—'}<br>${_('lightR')}: ${P.eq.t ? tr(IT[P.eq.t].n) : _('noLight')}<br>
   ${_('dmg')} ${Math.round(dmgBase())} · ${_('def')} ${Math.round(defense())} · ${OPT.lang === 'es' ? 'Crítico' : 'Crític'} ${Math.round(critCh() * 100)}%<br><span class="gold">◆ ${P.gold} ${_('gold')}</span></div></div></div>`;
  B.onclick = e => { const t = e.target.closest('[data-tab],[data-id],[data-a]'); if (!t) return;
    if (t.dataset.tab) { invTab = t.dataset.tab; invSel = null; } else if (t.dataset.id) { invSel = t.dataset.id; B._buy = !!t.dataset.buy; AU.p('ui'); }
    else if (t.dataset.a === 'use') use(invSel); else if (t.dataset.a === 'buy') { if (P.gold >= i.v) { P.gold -= i.v; give(invSel, 1, true); AU.p('coin'); } }
    else if (t.dataset.a === 'sell') { P.inv[invSel]--; if (!P.inv[invSel]) delete P.inv[invSel]; P.gold += Math.ceil(i.v * .35); AU.p('coin'); }
    renderInv(B, shop); };
}
function use(id) {
  const i = IT[id]; if (!i || !P.inv[id]) return;
  if (i.t === 'w') { P.eq.w = id; setGear(); AU.p('equip'); } else if (i.t === 'a') { P.eq.a = id; setGear(); AU.p('equip'); }
  else if (i.t === 'am' || i.t === 'an') { P.eq[i.t] = id; AU.p('equip'); P.hp = Math.min(P.hp, mx('hp')); P.mp = Math.min(P.mp, mx('mp')); }
  else if (i.t === 'm') return;
  else if (i.t === 'f') { P.inv[id]--; P.hp = Math.min(mx('hp'), P.hp + (i.h || 0)); P.mp = Math.min(mx('mp'), P.mp + (i.m || 0)); P.sp = Math.min(mx('sp'), P.sp + (i.st || 0)); ft(P.x, P.y + 2.8, P.z, _('eat') + tr(i.n), '#7fffb0'); burst(P.x, P.y + 1, P.z, 0x7fffb0, 14, 2, .3, .8, -2); AU.p('eat'); }
  else { P.inv[id]--; P.eq.t = id; P.fuel = i.f; say(_('lit') + tr(i.n), 2); setGear(); AU.p('fireup'); }
  if (!P.inv[id] && !['w', 'a', 'am', 'an'].includes(i.t)) delete P.inv[id];
}
function eat() { const miss = mx('hp') - P.hp, f = Object.keys(P.inv).filter(k => IT[k] && IT[k].t === 'f' && IT[k].h && P.inv[k] > 0).sort((a, b) => IT[a].h - IT[b].h); if (!f.length) return say(_('noFood'), 1.5); use(f.find(k => IT[k].h >= miss) || f[f.length - 1]); }
function torch() { if (P.eq.t) return say(_('torchOn'), 1.5); const l = Object.keys(P.inv).filter(k => IT[k] && IT[k].t === 'l' && P.inv[k] > 0).sort((a, b) => IT[a].L - IT[b].L); if (!l.length) return say(_('noTorch'), 1.5); use(l[l.length - 1]); }
const matNeed = u => ({ f: u >= 2 ? u - 1 : 0, e: u >= 4 ? 1 : 0 });
const TORD = t => ['w', 'a', 'am', 'an', 'l', 'f', 'm'].indexOf(t);
const isEq = id => id && (id === P.eq.w || id === P.eq.a || id === P.eq.am || id === P.eq.an);
function renderSmith(B) {
  const row = id => { if (!id) return ''; const i = IT[id], u = upg(id), cost = Math.round(i.v * .5 * Math.pow(u + 1, 1.5)) + 25, mt = matNeed(u), okM = (P.inv.ferro || 0) >= mt.f && (P.inv.essencia || 0) >= mt.e, mtx = (mt.f ? ` · ⬢ ${mt.f} ${OPT.lang === 'es' ? 'hierro' : 'ferro'}` : '') + (mt.e ? ` · ⬢ ${mt.e} ${OPT.lang === 'es' ? 'esencia' : 'essència'}` : '');
    return `<div class="r" style="background:#0006;border-radius:6px;margin-bottom:8px"><span style="font-size:calc(17px*var(--ui))"><b style="color:${rcol(i.q)}">${icon(i)} ${tr(i.n)}</b> <span class="gold">+${u}/5</span><br><small>${statTxt(id).replace(/<br>.*/, '')}</small></span>${u >= 5 ? `<button disabled>${_('maxed')}</button>` : `<button data-u="${id}" data-c="${cost}" ${P.gold < cost || !okM ? 'disabled' : ''}>${_('upgrade')} · ◆ ${cost}${mtx}</button>`}</div>`; };
  B.innerHTML = `<p class="sub">${OPT.lang === 'es' ? 'Cada mejora: +12% daño del arma o +15% defensa de la armadura. Desde +3 hace falta hierro estelar; la +5 pide esencia de sombra.' : 'Cada millora: +12% de dany de l\'arma o +15% de defensa de l\'armadura. A partir de +3 cal ferro estel·lar; la +5 demana essència d\'ombra.'}</p>${row(P.eq.w)}${row(P.eq.a)}<p class="gold" style="text-align:right">◆ ${P.gold} ${_('gold')}</p>`;
  B.onclick = e => { const b = e.target.closest('[data-u]'); if (!b) return; const c = +b.dataset.c; if (P.gold < c) return say(_('noGold'), 1.5); const mt = matNeed(upg(b.dataset.u)); if ((P.inv.ferro || 0) < mt.f || (P.inv.essencia || 0) < mt.e) return say(OPT.lang === 'es' ? 'Faltan materiales' : 'Falten materials', 1.5); P.gold -= c; if (mt.f) P.inv.ferro -= mt.f; if (mt.e) P.inv.essencia -= mt.e; P.upg[b.dataset.u] = upg(b.dataset.u) + 1; AU.p('anvil'); say(_('upgDone'), 1.5); renderSmith(B); };
}
function renderTal(B) {
  B.innerHTML = `<p style="text-align:center;font-size:calc(17px*var(--ui))">${_('points')}: <b class="gold">${P.tp}</b></p><div class="tal">${BRANCH.map((br, bi) => `<div class="tcol" style="--c:${br.c}"><h3>${tr(br.n)}</h3>${TAL.filter(t => t.b === bi).map((t, i, arr) => { const r = tl(t.k), lk = i > 0 && !tl(arr[i - 1].k); return `<div class="tn${lk ? ' lk' : ''}" data-k="${t.k}"><span class="rk">${r}/${t.max}</span><b>${tr(t.n)}</b><small>${tr(t.d)}</small></div>`; }).join('')}</div>`).join('')}</div>`;
  B.onclick = e => { const n = e.target.closest('[data-k]'); if (!n) return; const t = TAL.find(x => x.k === n.dataset.k), br = TAL.filter(x => x.b === t.b), i = br.indexOf(t);
    if (P.tp <= 0 || tl(t.k) >= t.max || (i > 0 && !tl(br[i - 1].k))) { AU.p('deny'); return; } P.tal[t.k] = tl(t.k) + 1; P.tp--; AU.p('lvl'); renderTal(B); };
}
function renderJournal(B) {
  const L = objLines(); B.innerHTML = `<div class="help"><b>${_('objective')}</b><br>${L[0]}<br><br>${L.length > 1 ? `<b>${_('side')}</b><br>${L.slice(1).join('<br>')}<br><br>` : ''}<b>${_('frag')}</b>: ${P.frag.map((f, i) => (f ? '☾ ' : '· ') + tr(FRAG_AT[i].n)).join(' &nbsp; ')}<br><br>
  <b>${OPT.lang === 'es' ? 'Estadísticas' : 'Estadístiques'}</b><br>${_('level')} ${P.lvl} · ${P.kills} ${OPT.lang === 'es' ? 'enemigos derrotados' : 'enemics derrotats'} · ${P.chests.length}/${CH.length} ${OPT.lang === 'es' ? 'cofres' : 'cofres'} · ${P.bonf.length}/${BONF.length} ${OPT.lang === 'es' ? 'hogueras' : 'fogueres'} · ${Math.floor(P.playT / 60)} min</div>`;
}
function helpHTML() {
  const es = OPT.lang === 'es', k = s => `<kbd>${s}</kbd>`;
  return `<div class="help"><b>${es ? 'Tu misión' : 'La teva missió'}</b><br>${es ? 'La princesa Elyra está prisionera en el castillo de Vhal-Morn. Reúne los tres Fragmentos de Luna, abre la puerta del castillo y derrota al Rey de Ceniza.' : 'La princesa Elyra és presonera al castell de Vhal-Morn. Reuneix els tres Fragments de Lluna, obre la porta del castell i derrota el Rei de Cendra.'}<br><br>
  <b>${es ? 'Controles' : 'Controls'}</b><br>${k('W A S D')} ${es ? 'mover' : 'moure'} · ${k(es ? 'Ratón' : 'Ratolí')} ${es ? 'cámara (clic para capturarlo)' : 'càmera (clic per capturar-lo)'} · ${k(es ? 'Rueda' : 'Roda')} zoom<br>
  ${k('Clic')} / ${k('J')} ${es ? 'atacar (3 golpes seguidos = combo)' : 'atacar (3 cops seguits = combo)'} · ${k(es ? 'Clic derecho' : 'Clic dret')} / ${k('K')} ${es ? 'golpe fuerte (mantén para cargarlo; rompe guardias)' : 'cop fort (mantén per carregar-lo; trenca guàrdies)'}<br>
  ${k('Shift')} ${es ? 'bloquear (justo antes del golpe = parada)' : 'bloquejar (just abans del cop = parada)'} · ${k(es ? 'Espacio' : 'Espai')} ${es ? 'esquivar' : 'esquivar'} · ${k('Tab')} ${es ? 'fijar enemigo' : 'fixar enemic'}<br>
  ${k('Q')} ${es ? 'habilidad' : 'habilitat'} · ${k('R')} ${es ? 'suprema (nivel 5)' : 'suprema (nivell 5)'} · ${k('1')} ${es ? 'comer' : 'menjar'} · ${k('T')} ${es ? 'antorcha' : 'torxa'} · ${k('E')} ${es ? 'interactuar' : 'interactuar'}<br>
  ${k('I')} ${es ? 'inventario' : 'inventari'} · ${k('M')} ${es ? 'mapa' : 'mapa'} · ${k('N')} ${es ? 'talentos' : 'talents'} · ${k('J')}+${k('Shift')} ${es ? 'diario' : 'diari'} · ${k('C')} ${es ? 'códex' : 'còdex'} · ${k('H')} ${es ? 'ayuda' : 'ajuda'} · ${k('Esc')} ${es ? 'pausa' : 'pausa'}<br><br>
  <b>${es ? 'Consejos' : 'Consells'}</b><br>• ${es ? 'Sigue la flecha dorada y el haz de luz: siempre te llevan al objetivo.' : 'Segueix la fletxa daurada i el feix de llum: sempre et porten a l\'objectiu.'}<br>• ${es ? 'Los enemigos marcan sus ataques fuertes con círculos rojos en el suelo: ¡apártate!' : 'Els enemics marquen els atacs forts amb cercles vermells a terra: aparta\'t!'}<br>
  • ${es ? 'Enciende hogueras (E): descansas, guardas y puedes viajar a ellas desde el mapa.' : 'Encén fogueres (E): descanses, deses i hi pots viatjar des del mapa.'}<br>• ${es ? 'La antorcha ilumina, pero los enemigos te ven desde más lejos.' : 'La torxa il·lumina, però els enemics et veuen de més lluny.'}<br>
  • ${es ? 'Mejora el arma en la fragua de Bruno y compra pociones a Lía (aldea de Brumaval).' : 'Millora l\'arma a la farga del Bruno i compra pocions a la Lia (aldea de Bromavall).'}<br><br>
  <b>${es ? 'Rarezas' : 'Rareses'}</b><br>${RAR.map((r, i) => `<span style="color:${rcol(i)}">${stars(i)} ${tr(r[0])}</span>`).join(' · ')}</div>`;
}
/* ===== AJUSTOS CENTRALITZATS (un sol apartat amb categories) ===== */
const SETC = [
  ['gfx', ['Gràfics', 'Gráficos'], [['q', ['Qualitat gràfica', 'Calidad gráfica'], 's', [['Baixa', 'Baja'], ['Mitjana', 'Media'], ['Alta', 'Alta']]], ['res', ['Resolució de renderitzat', 'Resolución de renderizado'], 's', [['50 %', '50 %'], ['75 %', '75 %'], ['100 %', '100 %']], [.5, .75, 1]],
    ['shd', ['Ombres', 'Sombras'], 'b'], ['dist', ['Distància de dibuix', 'Distancia de dibujo'], 'r', .7, 1.4, .05], ['bloom', ['Efectes de resplendor', 'Efectos de resplandor'], 'b'], ['weather', ['Clima dinàmic (pluja i tempestes)', 'Clima dinámico (lluvia y tormentas)'], 'b'], ['autoq', ['Ajust automàtic si va lent', 'Ajuste automático si va lento'], 'b'],
    ['fov', ['Camp de visió', 'Campo de visión'], 'r', 50, 95, 1], ['bri', ['Brillantor', 'Brillo'], 'r', .6, 1.8, .05]]],
  ['aud', ['Àudio', 'Audio'], [['mst', ['Volum general', 'Volumen general'], 'r', 0, 1, .05], ['mus', ['Música', 'Música'], 'r', 0, 1, .05], ['vol', ['Efectes', 'Efectos'], 'r', 0, 1, .05], ['mute', ['Silenciar', 'Silenciar'], 'b']]],
  ['ctl', ['Controls', 'Controles'], [['sens', ['Sensibilitat del ratolí', 'Sensibilidad del ratón'], 'r', .3, 2.5, .1], ['inv', ['Invertir eix vertical', 'Invertir eje vertical'], 'b'], ['touch', ['Controls tàctils', 'Controles táctiles'], 'b'], ['keys', ['Tecles', 'Teclas'], 'k']]],
  ['game', ['Joc', 'Juego'], [['lang', ['Idioma', 'Idioma'], 's', ['Català', 'Castellano']], ['dif', ['Dificultat', 'Dificultad'], 's', [['Fàcil', 'Fácil'], ['Normal', 'Normal'], ['Difícil', 'Difícil']]], ['czoom', ['Distància de la càmera', 'Distancia de la cámara'], 'r', 4, 13, .5],
    ['guide', ['Guia: fletxa i feix de llum', 'Guía: flecha y haz de luz'], 'b'], ['dmg', ['Números de dany', 'Números de daño'], 'b'], ['shake', ['Sacseig de càmera', 'Sacudida de cámara'], 'b']]],
  ['acc', ['Accessibilitat', 'Accesibilidad'], [['ui', ['Escala de la interfície', 'Escala de la interfaz'], 's', [['Normal', 'Normal'], ['Gran', 'Grande'], ['Molt gran', 'Muy grande']], [1, 1.2, 1.4]], ['hc', ['Text d\'alt contrast', 'Texto de alto contraste'], 'b'],
    ['noflash', ['Reduir flaixos i aberració', 'Reducir destellos y aberración'], 'b'], ['cb', ['Mode daltònic (rareses amb estrelles)', 'Modo daltónico (rarezas con estrellas)'], 'b'], ['fps', ['Mostrar FPS', 'Mostrar FPS'], 'b']]],
  ['save', ['Partida', 'Partida'], []],
];
// Tecles remapejables: acció → tecla per defecte
const KEYACT = [['KeyW', ['Avançar', 'Avanzar']], ['KeyS', ['Retrocedir', 'Retroceder']], ['KeyA', ['Esquerra', 'Izquierda']], ['KeyD', ['Dreta', 'Derecha']], ['Space', ['Esquivar', 'Esquivar']], ['ShiftLeft', ['Bloquejar', 'Bloquear']],
  ['KeyJ', ['Atac', 'Ataque']], ['KeyK', ['Atac fort (mantén per carregar)', 'Ataque fuerte (mantén para cargar)']], ['KeyQ', ['Habilitat', 'Habilidad']], ['KeyR', ['Suprema', 'Suprema']], ['KeyE', ['Interactuar', 'Interactuar']], ['Tab', ['Fixar enemic', 'Fijar enemigo']],
  ['Digit1', ['Menjar', 'Comer']], ['KeyT', ['Torxa', 'Antorcha']], ['KeyI', ['Inventari', 'Inventario']], ['KeyM', ['Mapa', 'Mapa']], ['KeyN', ['Talents', 'Talentos']], ['KeyL', ['Diari', 'Diario']], ['KeyC', ['Còdex', 'Códex']]];
const keyName = c => c.replace(/^Key|^Digit/, '').replace('ShiftLeft', 'Shift').replace('Space', OPT.lang === 'es' ? 'Espacio' : 'Espai');
const physKey = def => OPT.keys[def] || def;
const keyFromPhys = code => { for (const d in OPT.keys) if (OPT.keys[d] === code) return d; return Object.values(OPT.keys).includes(code) ? null : code; };
let setCat = 'gfx', rebind = null;
function renderSet(B) {
  const cat = SETC.find(c => c[0] === setCat), val = (k, opts) => k === 'lang' ? (OPT.lang === 'es' ? 1 : 0) : opts ? Math.max(0, opts.indexOf(OPT[k])) : k === 'mute' ? +AU.mute : OPT[k];
  let body = '';
  if (setCat === 'save') {
    const sv = loadSave();
    body = `<p class="sub">${OPT.lang === 'es' ? 'La partida se guarda sola en este navegador. Puedes exportarla para hacer una copia o pasarla a otro ordenador.' : 'La partida es desa sola en aquest navegador. La pots exportar per fer-ne una còpia o passar-la a un altre ordinador.'}</p>
    <div class="r"><span>${sv ? saveInfo(sv) : '—'}</span><span><button id="bExp" ${sv || P ? '' : 'disabled'}>${_('exportS')}</button> <button id="bImp">${_('importS')}</button><input type="file" id="fImp" accept=".json" hidden></span></div>
    ${sv ? `<div class="r" style="flex-direction:column;align-items:stretch"><span class="sub">${OPT.lang === 'es' ? 'Borrar la partida guardada (no se puede deshacer)' : 'Esborrar la partida desada (no es pot desfer)'}</span><div id="slDel"></div></div>` : ''}`;
  } else body = (setCat === 'gfx' ? presetRow() : '') + cat[2].map(([k, n, t, a, b, c]) => {
    if (t === 'k') return `<div class="r" style="flex-direction:column;align-items:stretch"><span>${tr(n)} <small>${OPT.lang === 'es' ? '(toca para cambiar)' : '(toca per canviar)'}</small></span><div class="keys">${KEYACT.map(([d, nn]) => `<button data-rb="${d}" style="min-height:34px;padding:4px 10px">${rebind === d ? '…' : keyName(physKey(d))}</button><span>${tr(nn)}</span>`).join('')}</div><button id="kReset" style="margin-top:8px;align-self:flex-start">${OPT.lang === 'es' ? 'Teclas por defecto' : 'Tecles per defecte'}</button></div>`;
    return `<div class="r"><span>${tr(n)}</span>` + (t === 'r' ? `<input type="range" data-k="${k}" min="${a}" max="${b}" step="${c}" value="${OPT[k]}">` : t === 's' ? `<select data-k="${k}">${a.map((x, i) => `<option value="${i}"${val(k, b) == i ? ' selected' : ''}>${tr(x)}</option>`).join('')}</select>` : `<input type="checkbox" data-k="${k}"${val(k) ? ' checked' : ''}>`) + '</div>';
  }).join('');
  B.innerHTML = `<div class="setw"><div class="tabs">${SETC.map(c => `<button data-cat="${c[0]}" class="${c[0] === setCat ? 'on' : ''}">${tr(c[1])}</button>`).join('')}</div><div>${body}</div></div>`;
  B.onclick = e => { const t = e.target.closest('[data-cat],[data-rb],#kReset,[data-pre]'); if (!t) return; if (t.dataset.pre) { applyPreset(t.dataset.pre); AU.p('ui'); } else if (t.dataset.cat) { setCat = t.dataset.cat; rebind = null; AU.p('ui'); } else if (t.id === 'kReset') { OPT.keys = {}; saveOpt(); } else { rebind = t.dataset.rb; } renderSet(B); };
  B.oninput = B.onchange = e => { const i = e.target, k = i.dataset.k; if (!k) return; const def = cat[2].find(x => x[0] === k); let v = i.type === 'checkbox' ? +i.checked : +i.value;
    if (k === 'lang') v = v ? 'es' : 'ca'; else if (def && def[4] && def[2] === 's') v = def[4][v];
    if (k === 'mute') { AU.mute = v; AU.vol(); return; } const relang = k === 'lang' && OPT.lang !== v; OPT[k] = v; if (k === 'czoom') czoom = v; applyOpt(); if (relang) { renderPanel(); refreshTexts(); } };
  if ($('bExp')) $('bExp').onclick = async () => {
    const s = (P && mode !== 'title' ? autosave() : null) || loadSave(); if (!s) return; const txt = JSON.stringify(s), fn = 'grymbel-partida.json';
    try { navigator.clipboard.writeText(txt).catch(() => {}); } catch (e) {}
    let dl = null; try { if (window.claude && window.claude.use) dl = await window.claude.use('downloads'); } catch (e) {}
    if (dl) { try { await dl.save({ filename: fn, data: txt }); say(_('expOk'), 2.5); } catch (e) { say(_('copied'), 3); } return; }
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = fn; a.click(); } catch (e) {} say(_('copied'), 3);
  };
  if ($('bImp')) { $('bImp').onclick = () => $('fImp').click(); $('fImp').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const s = migrateSave(JSON.parse(t)); if (!s) throw 0; store.set(SAVE_KEY, s); say(_('importOk'), 2); refreshTexts(); renderSet(B); } catch (x) { say(_('importBad'), 2); } }); }; }
  if ($('slDel')) slider($('slDel'), _('delSave'), () => { store.del(SAVE_KEY); store.del('vm3d_save'); say(_('delDone'), 2); toTitle(); });
}
// captura de tecla per remapejar
addEventListener('keydown', e => { if (!rebind) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.code !== 'Escape') { for (const d in OPT.keys) if (OPT.keys[d] === e.code) delete OPT.keys[d]; if (e.code === rebind) delete OPT.keys[rebind]; else OPT.keys[rebind] = e.code; saveOpt(); } rebind = null; if (PNL && PNL.k === 'set') renderPanel(); }, true);
function saveInfo(s) { const C = CL[s.cls]; return `<b style="font-family:var(--fh)">${C ? tr(C.n) : '?'}</b> · ${_('level')} ${s.lvl} · ${Math.floor((s.playT || 0) / 60)} min · ${new Date(s.date || Date.now()).toLocaleDateString(OPT.lang === 'es' ? 'es' : 'ca')}`; }
function slider(el, label, fn) {
  el.innerHTML = `<div class="slide"><div class="kn">›</div><span>${label}</span></div>`; const s = el.firstChild, k = s.firstChild; let x0 = null, dx = 0;
  k.onpointerdown = e => { x0 = e.clientX; k.setPointerCapture(e.pointerId); };
  k.onpointermove = e => { if (x0 === null) return; dx = clamp(e.clientX - x0, 0, s.clientWidth - 52); k.style.left = 3 + dx + 'px'; };
  k.onpointerup = () => { if (dx > s.clientWidth - 62) fn(); x0 = null; dx = 0; k.style.left = '3px'; };
}
function applyOpt() {
  saveOpt(); document.documentElement.style.setProperty('--ui', OPT.ui); document.documentElement.lang = OPT.lang; document.body.classList.toggle('hc', !!OPT.hc);
  setupRender(); if (P && DAWN.v) applyDawn(DAWN.v); AU.vol(); $('touch').hidden = !(OPT.touch && (mode === 'play' || mode === 'panel' || mode === 'pause')); document.body.classList.toggle('touchui', !!OPT.touch);
}
/* ===== Transició entre pantalles ===== */
function fadeTo(fn, ms = 420) { const f = $('fade'); f.classList.add('on'); setTimeout(() => { try { fn(); } finally { setTimeout(() => f.classList.remove('on'), 60); } }, ms); }

/* ===== PAUSA ===== */
function navHTML(items) { return items.map(([id, t, s, big]) => `<button id="${id}" class="${big ? 'big' : ''}">${t}${s ? `<small>${s}</small>` : ''}</button>`).join(''); }
function renderPause() {
  const es = OPT.lang === 'es'; $('psT').textContent = _('pause');
  $('psB').innerHTML = navHTML([['rs', _('resume'), '', 1], ['pi', _('inv'), 'I'], ['pm', _('map'), 'M'], ['pt', _('talents'), P.tp ? `✦ ${P.tp} ${es ? 'puntos libres' : 'punts lliures'}` : 'N'], ['pj', _('journal'), 'L'], ['pcx', _('codex'), 'C'], ['pst', _('settings'), ''], ['psv', _('save'), ''], ['pfs', _('full'), ''], ['pmn', _('menu'), es ? 'La partida se guarda' : 'La partida es desa']]);
  $('rs').onclick = () => pause(); $('pi').onclick = () => openPanel('inv'); $('pm').onclick = () => openPanel('map'); $('pt').onclick = () => openPanel('tal'); $('pj').onclick = () => openPanel('journal'); $('pcx').onclick = () => openPanel('codex');
  $('psv').onclick = () => { autosave(); say(_('saved'), 2); AU.p('quest'); }; $('pst').onclick = () => openPanel('set'); $('pfs').onclick = fullscreen; $('pmn').onclick = () => { autosave(); fadeTo(toTitle); };
  const C = CLS(), z = zoneAt(P.x, P.z); $('psInfo').innerHTML = `<b>${tr(C.n)}</b>${C.ep ? tr(C.ep) + ' · ' : ''}${_('level')} ${P.lvl}<br>${tr(z.n)}<br>${objLines()[0]}<br><span class="sub">${Math.floor(P.playT / 60)} min · ${P.kills} ${es ? 'enemigos' : 'enemics'} · ◆ ${P.gold}</span>`;
}
function pause() {
  if (PNL) return closePanel();
  if (mode === 'play') { mode = 'pause'; renderPause(); $('pause').hidden = false; unlockMouse(); AU.p('ui'); AU.duck(1); }
  else if (mode === 'pause') { mode = 'play'; $('pause').hidden = true; lockMouse(); AU.duck(0); }
}
function fullscreen() { try { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else { const r = d.documentElement.requestFullscreen(); if (r && r.catch) r.catch(() => say(_('noFull'), 2)); } } catch (e) { say(_('noFull'), 2); } }

/* ===== MENÚ PRINCIPAL ===== */
const SEL = { cls: 'arcont', skin: 'clase' };
const SKINS = [['clase', S.classLook], ['caballero_ardiente', ['Cavaller ardent', 'Caballero ardiente']], ['bruja', ['Bruixa', 'Bruja']], ['duende', ['Follet', 'Duende']], ['troll', ['Trol violeta', 'Troll violeta']]];
function refreshTexts() {
  const es = OPT.lang === 'es', sv = loadSave();
  $('tTag').textContent = _('tag'); $('tCred').textContent = _('credit'); $('ltx').textContent = _('loading');
  $('tNav').innerHTML = navHTML([['mNew', _('newGame'), es ? 'Elige a tu héroe' : 'Tria el teu heroi', 1], ['mCont', _('cont'), sv ? saveInfo(sv).replace(/<[^>]+>/g, '') : (es ? 'No hay ninguna partida guardada' : 'No hi ha cap partida desada')], ['mCodex', _('codex'), es ? 'Bestiario, héroes y leyendas' : 'Bestiari, herois i llegendes'], ['mSet', _('settings'), es ? 'Gráficos, audio, controles, accesibilidad' : 'Gràfics, àudio, controls, accessibilitat'], ['mCred', _('about'), es ? 'Controles, historia y créditos' : 'Controls, història i crèdits']]);
  $('mCont').disabled = !sv;
  $('mNew').onclick = () => { AU.init(); AU.p('ui'); fadeTo(openSelect); };
  $('mCont').onclick = () => { AU.init(); const s = loadSave(); if (s) fadeTo(() => startGame(s)); };
  $('mCodex').onclick = () => { AU.init(); openPanel('codex'); }; $('mSet').onclick = () => { AU.init(); openPanel('set'); }; $('mCred').onclick = () => { AU.init(); openPanel('help'); };
  for (const b of document.querySelectorAll('.mnav button')) b.onmouseenter = () => AU.p('hover');
  $('deadT').textContent = _('died'); $('deadS').textContent = _('diedS'); $('bRe').textContent = _('respawn'); $('bDM').textContent = _('menu'); $('hint').textContent = hintText();
  if ($('sel') && !$('sel').hidden) renderSelect();
  if (P && mode !== 'title' && mode !== 'select') { buildActionBar(); }
}
function hintText() { const k = d => keyName(physKey(d)); return OPT.lang === 'es' ? `${k('KeyW')}${k('KeyA')}${k('KeyS')}${k('KeyD')} mover · Ratón cámara · Clic atacar · Clic derecho/${k('KeyK')} fuerte (mantén = cargar) · ${k('ShiftLeft')} bloquear · ${k('Space')} esquivar · ${k('KeyQ')}/${k('KeyR')} habilidades · ${k('Tab')} fijar · ${k('KeyE')} interactuar · ${k('KeyI')} inventario · ${k('KeyM')} mapa · Esc pausa`
  : `${k('KeyW')}${k('KeyA')}${k('KeyS')}${k('KeyD')} moure · Ratolí càmera · Clic atacar · Clic dret/${k('KeyK')} fort (mantén = carregar) · ${k('ShiftLeft')} bloquejar · ${k('Space')} esquivar · ${k('KeyQ')}/${k('KeyR')} habilitats · ${k('Tab')} fixar · ${k('KeyE')} interactuar · ${k('KeyI')} inventari · ${k('KeyM')} mapa · Esc pausa`; }
$('bRe').onclick = respawn; $('bDM').onclick = () => { $('dead').hidden = true; fadeTo(toTitle); };
let SHOW = null;
function toTitle() {
  mode = 'title'; $('title').hidden = false; $('sel').hidden = true; setView(sc, cam);
  ['hud', 'mmw', 'obj', 'act', 'hint', 'boss', 'prompt', 'tut', 'touch', 'pause', 'dlg', 'dead', 'end', 'chg'].forEach(i => $(i).hidden = true); $('pnl').hidden = true; PNL = null; DLG.on = 0;
  if (PM) { sc.remove(PM.root); PM = null; } E.forEach(e => sc.remove(e.I.root)); E = []; PR.forEach(p => sc.remove(p.m)); PR = []; clearTele(); clearAllies(); BOSS.e = null; BEAM.visible = false; lockT = null;
  if (SHOW) { SHOW.forEach(m => sc.remove(m.root)); SHOW = null; }
  unlockMouse(); refreshTexts(); AU.music('title'); AU.duck(0); applyDawn(0); skyU.uCurse.value = 1; CASTLE.orb.visible = CASTLE.orbH.visible = true;
}
