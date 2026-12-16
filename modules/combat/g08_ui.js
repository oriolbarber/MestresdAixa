/* ==========================================================================
   g08 · COMBAT: barra d'habilitats, comparar armes, farga i talents (de engine/g08_ui.js)
   ========================================================================== */

/* ===== Barra d'habilitats (Q/R) ===== */
function buildActionBar() {
  const C = CLS(), cc = '#' + C.c.toString(16).padStart(6, '0');
  $('act').innerHTML = [['Q', '◆', tr(C.sk.n), cc, 'sQ'], ['R', '✦', tr(C.ul.n), cc, 'sR'], ['1', '❦', _('food'), '#7fffb0', 's1'], ['T', '✹', _('lights'), '#ffb060', 'sT']].map(([k, ic, lb, c, id]) => `<div class="slot" id="${id}" style="--c:${c}"><span class="k">${k}</span><span class="ic">${ic}</span><span class="lb">${lb}</span><span class="n"></span><div class="cdv"></div></div>`).join('');
}
const statTxt = id => { const i = IT[id]; if (!i) return ''; const u = upg(id), us = u ? ` <span class="gold">+${u}</span>` : '';
  return i.t === 'w' ? `${_('dmg')} ${Math.round(i.d * (1 + .12 * u))}${us} · ${_('spd')} ${(1 / i.s).toFixed(1)}× · ${_('reach')} ${i.rg ? _('ranged') : i.r + ' m'}${i.x ? '<br>✦ ' + tr(i.x) : ''}` : i.t === 'a' ? `${_('def')} ${Math.round(i.df * (1 + .15 * u))}${us} · ${_('move')} ${Math.round(i.sp * 100)}%` : i.t === 'am' || i.t === 'an' ? accTxt(i) : i.t === 'm' ? tr(i.x) : i.t === 'f' ? [i.h ? '+' + i.h + ' ' + _('life') : '', i.m ? '+' + i.m + ' ' + _('mana') : '', i.st ? '+' + i.st + ' ' + _('stam') : ''].filter(Boolean).join(' · ') : `${_('lightR')} ${i.L} m · ${_('dur')} ${i.f > 1e8 ? _('eternal') : i.f + ' s'}`; };
function cmp(id) { const i = IT[id]; if (i.t !== 'w' && i.t !== 'a') return ''; const cur = IT[i.t === 'w' ? P.eq.w : P.eq.a]; if (!cur || cur.id === id) return ''; const a = i.t === 'w' ? i.d * (1 + .12 * upg(id)) : i.df * (1 + .15 * upg(id)), b = i.t === 'w' ? cur.d * (1 + .12 * upg(cur.id)) : cur.df * (1 + .15 * upg(cur.id)), dd = Math.round(a - b); return dd ? `<div class="${dd > 0 ? 'up' : 'dn'}">${dd > 0 ? '▲ +' : '▼ '}${dd} ${i.t === 'w' ? _('dmg') : _('def')} (${OPT.lang === 'es' ? 'vs equipado' : 'vs equipat'})</div>` : ''; }
const matNeed = u => ({ f: u >= 2 ? u - 1 : 0, e: u >= 4 ? 1 : 0 });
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

/* ===== Ganxos de la interfície del motor (engine/g08_ui.js) ===== */
hook('hud', () => {
  setTxt('hTp', P.tp ? '✦ ' + P.tp + ' (N)' : '');
  const cd = (id, v, mxv, n, off) => { const s = $(id); if (!s) return; s.querySelector('.cdv').style.setProperty('--p', (v > 0 ? 100 * v / mxv : 0) + '%'); s.querySelector('.n').textContent = n; s.classList.toggle('off', !!off); };
  const C = CLS(); cd('sQ', P.skcd, C.sk.cd * cdMul(), P.skcd > 0 ? Math.ceil(P.skcd) : '', P.mp < C.sk.mp); cd('sR', P.ulcd, C.ul.cd * cdMul(), P.lvl < 5 ? '5' : P.ulcd > 0 ? Math.ceil(P.ulcd) : '', P.lvl < 5 || P.mp < C.ul.mp);
  cd('s1', 0, 1, Object.keys(P.inv).filter(k => IT[k] && IT[k].t === 'f').reduce((a, k) => a + P.inv[k], 0)); cd('sT', P.eq.t ? 1 - P.fuel / IT[P.eq.t].f : 0, 1, P.eq.t ? (P.fuel > 1e8 ? '∞' : Math.ceil(P.fuel)) : Object.keys(P.inv).filter(k => IT[k] && IT[k].t === 'l').reduce((a, k) => a + P.inv[k], 0));
  if (BOSS.e) { setTxt('bossN', tr(BOSS.e.d.n).toUpperCase()); setW('bossB', 100 * BOSS.e.hp / BOSS.e.mx); setW('bossT', 100 * BOSS.e.hp / BOSS.e.mx); }
});
// barres de vida dels enemics i marca de l'enemic fixat
const EB = [];
for (let i = 0; i < 14; i++) { const d = document.createElement('div'); d.className = 'eb'; d.innerHTML = '<i></i><s></s>'; d.hidden = true; $('fx').appendChild(d); EB.push(d); }
hook('overlays', () => {
  let k = 0;
  for (const e of E) { if (k >= EB.length) break; if (e.dying || e.d.boss || !e.I.root.visible) continue; if (!(e.aggro || e.hp < e.mx) || hyp(e.x - P.x, e.z - P.z) > 32) continue;
    const p = proj(e.x, e.y + 2.3 * e.s + .2, e.z); if (!p) continue; const b = EB[k++]; b.hidden = false; b.style.left = p[0] + 'px'; b.style.top = p[1] + 'px'; b.firstChild.style.width = 100 * e.hp / e.mx + '%';
    const el = e.tier >= 1.8 || ['troll', 'caballero_ardiente', 'orco'].includes(e.t); b.classList.toggle('el', el); b.lastChild.textContent = el ? tr(e.d.n) : ''; }
  for (; k < EB.length; k++) EB[k].hidden = true;
  const lk = $('lock'); if (lockT && !lockT.dying) { const p = proj(lockT.x, lockT.y + 1.3 * lockT.s, lockT.z); lk.hidden = !p; if (p) { lk.style.left = p[0] + 'px'; lk.style.top = p[1] + 'px'; } } else lk.hidden = true;
});
hook('mapIcons', (g, s, full, ex, dot) => {
  if (!full) for (const e of E) if (!e.dying && hyp(e.x - P.x, e.z - P.z) < 90) dot(e.x, e.z, e.d.boss ? 5 : 2.6, e.d.boss ? '#ff2a2a' : e.aggro ? '#ff5a4a' : '#b04040');
});
hook('itemInfo', id => `<div class="d">${statTxt(id)}</div>${cmp(id)}`);
hook('charInfo', () => `${_('dmg')} ${Math.round(dmgBase())} · ${_('def')} ${Math.round(defense())} · ${OPT.lang === 'es' ? 'Crítico' : 'Crític'} ${Math.round(critCh() * 100)}%<br>`);
setOpt('game', ['dif', ['Dificultat', 'Dificultad'], 's', [['Fàcil', 'Fácil'], ['Normal', 'Normal'], ['Difícil', 'Difícil']]], 'lang');
setOpt('game', ['dmg', ['Números de dany', 'Números de daño'], 'b']); setOpt('game', ['shake', ['Sacseig de càmera', 'Sacudida de cámara'], 'b']);
PANELS.smith = { t: 'smith', r: B => renderSmith(B) };
PANELS.tal = { t: 'talents', r: B => renderTal(B), key: 'KeyN', o: 3, id: 'pt', sub: () => P.tp ? `✦ ${P.tp} ${OPT.lang === 'es' ? 'puntos libres' : 'punts lliures'}` : 'N' };
KEYACT.push(['Space', ['Esquivar', 'Esquivar'], 5], ['ShiftLeft', ['Bloquejar', 'Bloquear'], 6], ['KeyJ', ['Atac', 'Ataque'], 7], ['KeyK', ['Atac fort (mantén per carregar)', 'Ataque fuerte (mantén para cargar)'], 8],
  ['KeyQ', ['Habilitat', 'Habilidad'], 9], ['KeyR', ['Suprema', 'Suprema'], 10], ['Tab', ['Fixar enemic', 'Fijar enemigo'], 12], ['KeyN', ['Talents', 'Talentos'], 17]);
hook('hint', () => { const k = d => keyName(physKey(d)); return OPT.lang === 'es' ? `${k('KeyW')}${k('KeyA')}${k('KeyS')}${k('KeyD')} mover · Ratón cámara · Clic atacar · Clic derecho/${k('KeyK')} fuerte (mantén = cargar) · ${k('ShiftLeft')} bloquear · ${k('Space')} esquivar · ${k('KeyQ')}/${k('KeyR')} habilidades · ${k('Tab')} fijar · ${k('KeyE')} interactuar · ${k('KeyI')} inventario · ${k('KeyM')} mapa · Esc pausa`
  : `${k('KeyW')}${k('KeyA')}${k('KeyS')}${k('KeyD')} moure · Ratolí càmera · Clic atacar · Clic dret/${k('KeyK')} fort (mantén = carregar) · ${k('ShiftLeft')} bloquejar · ${k('Space')} esquivar · ${k('KeyQ')}/${k('KeyR')} habilitats · ${k('Tab')} fixar · ${k('KeyE')} interactuar · ${k('KeyI')} inventari · ${k('KeyM')} mapa · Esc pausa`;});
hook('texts', () => {
  $('deadT').textContent = _('died'); $('deadS').textContent = _('diedS'); $('bRe').textContent = _('respawn'); $('bDM').textContent = _('menu');
  if (P && mode !== 'title' && mode !== 'select') { buildActionBar(); }
});
hook('title', () => { clearTele(); BOSS.e = null; });
$('bRe').onclick = respawn; $('bDM').onclick = () => { $('dead').hidden = true; fadeTo(toTitle); };
