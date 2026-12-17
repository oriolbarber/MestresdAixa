/* ==========================================================================
   g08c · MESTRES D'AIXA: reparar barques dels pescadors, diners, la botiga del mestre i el mestre que revisa (T9)
   - Reparacions (data/botiga.js, FEINES): cada barca té unes fases (raspar, canviar una post, calafatar). Cada fase és un
     minijoc en un panell amb el costat del buc dibuixat:
       raspar   · gest net (disseny §13.2): arrossegar el rascador; de llarg (a favor de veta) neteja, de través ratlla la fusta
       calafatar· cada junta s'omple d'estopa a cops de maceta: picar quan l'agulla és a la zona bona
       post     · serrar la post nova a la marca (ni llarga ni curta) i clavar-la amb claus drets
   - El mestre revisa la feina (✔ / ~ / ✘ amb explicació, §12.1) i paga el que ha deixat el pescador. Les barques són seves:
     un cop adobades se les emporten a pescar i tornen a necessitar feina al cap d'unes quantes feines (sense rellotge).
   - Botiga a l'armari del cobert: materials que es gasten (P.mat) i eines que fan les feines més fàcils (P.eines).
   - El mestre també revisa cada peça serrada (g08_serrar.js crida revisaPeca): ✘ vol dir que s'ha de refer amb un altre tronc.
   Estat desat (P): gold (pessetes) · mat {corda, claus, estopa} · eines [] · compres · rep {id: { f: fase, qs: [{k, q, m}], n: cops cobrada, tf: feina }}
   ========================================================================== */
hook('newPlayer', p => Object.assign(p, { mat: {}, eines: [], rep: {}, compres: 0 }));
function millora(k) { return P && (P.eines || []).includes(k) ? MILLORA[k] : 1; }
const pta = n => n + ' ' + tr(MONEDA);
const repDe = id => { P.rep = P.rep || {}; return P.rep[id] || (P.rep[id] = { f: 0, qs: [], n: 0, tf: 0 }); };
const barcaDe = id => BARQUES.find(B => B.id === id);
const nomBarca = id => tr(barcaDe(id).n);
const fasesDe = id => repDe(id).n ? ['raspar', 'calafatar'] : FEINES[id].fases;
const calDe = id => repDe(id).n ? { estopa: 1 } : FEINES[id].cal;
const pagaDe = id => Math.round(FEINES[id].paga * (repDe(id).n ? REPARA.repeteix : 1));
const juntesDe = id => repDe(id).n ? 4 : FEINES[id].juntes;
const FASE_N = { raspar: ['raspar el buc', 'raspar el casco'], calafatar: ['calafatar les juntes', 'calafatear las juntas'], post: ['canviar la post podrida', 'cambiar la tabla podrida'] };
// estat d'una barca: no (encara no hi ha feina) · fora (el pescador l'ha portat a pescar) · feina · cobrar (acabada, falta que el mestre la revisi)
function estatBarca(id) {
  if (!P || (P.encarrec || 0) < 5) return 'no';
  if (id === 'blanca' && !repDe('blava').n) return 'no'; // el mestre la dona quan has cobrat la primera
  const r = repDe(id); if (r.n && P.feina - r.tf < REPARA.torna) return 'fora';
  return r.f >= fasesDe(id).length ? 'cobrar' : 'feina';
}
const barcaPerCobrar = () => P && (P.encarrec || 0) >= 5 ? BARQUES.map(B => B.id).find(id => estatBarca(id) === 'cobrar') : null;
const llestT9 = () => (P.mat.corda || 0) >= 1 && repDe('blava').n > 0 && repDe('blanca').n > 0;
// materials que falten per a una feina (es gasten quan el mestre la paga)
const falta = id => Object.keys(calDe(id)).filter(k => (P.mat[k] || 0) < calDe(id)[k]);

/* ----- Com es veu cada barca: bruta abans de raspar, la post podrida o la nova, o fora (pescant) ----- */
const BRUT = new THREE.Color(0x4f5a38);
function aspecteBarca(B) {
  const e = estatBarca(B.id), r = P ? repDe(B.id) : { f: 0, n: 0 }, fs = P ? fasesDe(B.id) : [], ir = fs.indexOf('raspar'), ip = fs.indexOf('post');
  const fora = e === 'fora'; B.g.visible = !fora; for (const o of B.o) o[3] = fora ? 1 : 0;
  const brut = e === 'no' ? .6 : ir >= 0 && r.f <= ir && e === 'feina' ? 1 : 0;
  B.mat.color.set(B.c).lerp(BRUT, brut * .55);
  if (B.id !== 'blanca') return;
  if (!B.podrida) { // la post: una franja del folre del costat de babord, a mitja alçada
    const mk = c => { const m = new THREE.Mesh(new THREE.BoxGeometry(.05, .17, 2), new THREE.MeshLambertMaterial({ color: c, flatShading: true })); m.position.set(.66, .5, -.25); m.rotation.z = .42; B.g.add(m); return m; };
    B.podrida = mk(0x3a2c1e); B.nova = mk(0xd8b880);
  }
  const postFeta = r.n > 0 || (ip >= 0 && r.f > ip);
  B.podrida.visible = !postFeta; B.nova.visible = postFeta;
}
let barquesSig = '';
hook('playLate', () => { const s = BARQUES.map(B => estatBarca(B.id) + (P ? repDe(B.id).f : 0)).join(); if (s !== barquesSig) { barquesSig = s; BARQUES.forEach(aspecteBarca); } });
hook('reset', () => { barquesSig = ''; });

/* ----- Diners al HUD ----- */
const hDin = document.createElement('span'); hDin.id = 'hDin'; hDin.style.cssText = 'color:var(--gold2);font-family:var(--fh)'; $('hGold').after(hDin);
hook('hud', () => { const on = (P.encarrec || 0) >= 5 || P.gold > 0; hDin.style.display = on ? '' : 'none'; if (on) setTxt('hDin', '● ' + pta(P.gold)); });

/* ----- El panell de la reparació: un dibuix del costat del buc, la barra dels cops i els botons ----- */
S.repara = ['Reparar una barca', 'Reparar una barca'];
const repCss = document.createElement('style');
repCss.textContent = `#rep{text-align:center;font-family:var(--fb);color:#f1e6cc}#rep .rt{font:700 calc(15px*var(--ui)) var(--fh);letter-spacing:.12em;color:#f4e3b8;margin-bottom:6px}
#rep canvas{width:100%;max-width:760px;aspect-ratio:720/300;display:block;margin:0 auto;border-radius:8px;box-shadow:inset 0 0 0 1px #ffffff22;touch-action:none;cursor:crosshair;background:#d9c79c}
#rep .bar{position:relative;max-width:520px;margin:8px auto 0;height:calc(24px*var(--ui));background:linear-gradient(90deg,#5a3a24,#7a5634 50%,#5a3a24);border-radius:5px;overflow:hidden;box-shadow:inset 0 0 6px #000}
#rep .bar i{position:absolute;top:0;bottom:0;background:#8fc46aaa;border-left:2px solid #d9f2b8;border-right:2px solid #d9f2b8}#rep .bar b{position:absolute;top:-2px;bottom:-2px;width:4px;margin-left:-2px;background:#fff;box-shadow:0 0 6px #fff}
#rep .ts{font-size:calc(15px*var(--ui));margin-top:8px;min-height:1.4em;color:#e0d2b0}#rep .ts.bo{color:#b8ec8a}#rep .ts.mal{color:#f0a070}#rep .pg{font-size:calc(13px*var(--ui));opacity:.8;margin-top:2px}
#rep .rb{margin-top:8px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap}`;
document.head.appendChild(repCss);
const REP = { on: 0, id: null, k: null, cv: null, g: null, el: {}, t: 0, x: 0, dir: 1, c: .5, hw: .1, sw: 0, ml: 0 };
const RCW = 720, RCH = 300, X0 = 70, X1 = 655;
// costat del buc vist de babord: proa a la dreta. u = 0 popa · 1 proa. dalt(u) = regala, fons(u) = quilla
const dalt = u => 92 - 26 * u ** 3 - 10 * (1 - u) ** 3, fondo = u => 140 * (1 - u ** 2.4) ** .6 * (.8 + .2 * Math.sin(PI * Math.min(u * 1.4, 1))), fons = u => dalt(u) + fondo(u);
const ux = u => X0 + (X1 - X0) * u, xu = x => (x - X0) / (X1 - X0);
const traca = (u, k) => dalt(u) + fondo(u) * k / 5; // línia entre tracas (k = 1..4: juntes)
const POST = { k: 2, ua: .24, ub: .62 }; // la post que es canvia: la tercera traca, entre aquestes u
function camiBuc(g) { g.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60; g.lineTo(ux(u), dalt(u)); } for (let i = 60; i >= 0; i--) { const u = i / 60; g.lineTo(ux(u), fons(u)); } g.closePath(); }
const hex = c => '#' + new THREE.Color(c).getHexString();
function dibuixaBuc(g, B) {
  const id = B.id, r = repDe(id), fs = fasesDe(id), ip = fs.indexOf('post'), postFeta = r.n > 0 || (ip >= 0 && (r.f > ip || (REP.k === 'post' && REP.post && REP.post.fet)));
  g.clearRect(0, 0, RCW, RCH);
  const cel = g.createLinearGradient(0, 0, 0, RCH); cel.addColorStop(0, '#9cc4d4'); cel.addColorStop(.3, '#cfe0d8'); cel.addColorStop(.31, '#d9c79c'); cel.addColorStop(1, '#c4ad80'); g.fillStyle = cel; g.fillRect(0, 0, RCW, RCH);
  g.fillStyle = '#00000022'; g.beginPath(); g.ellipse(ux(.45), fons(.4) + 10, 300, 14, 0, 0, PI * 2); g.fill(); // ombra a la sorra
  g.save(); camiBuc(g); g.clip();
  for (let k = 0; k < 5; k++) { // tracas: cada una d'un to una mica diferent
    g.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60; g.lineTo(ux(u), traca(u, k)); } for (let i = 60; i >= 0; i--) { const u = i / 60; g.lineTo(ux(u), traca(u, k + 1)); }
    g.fillStyle = hex(new THREE.Color(B.c).multiplyScalar(1 - k * .04)); g.fill();
  }
  // la post: podrida (fosca, esquerdada), forat (treta) o nova (fusta clara)
  if (B.id === 'blanca' && (ip >= 0 || r.n)) {
    const cam = () => { g.beginPath(); for (let i = 0; i <= 20; i++) { const u = lerp(POST.ua, POST.ub, i / 20); g.lineTo(ux(u), traca(u, POST.k)); } for (let i = 20; i >= 0; i--) { const u = lerp(POST.ua, POST.ub, i / 20); g.lineTo(ux(u), traca(u, POST.k + 1)); } g.closePath(); };
    cam();
    if (postFeta) { g.fillStyle = '#d8b880'; g.fill(); }
    else if (REP.k === 'post') { g.fillStyle = '#2a2018'; g.fill(); } // ja l'has arrencada: es veuen les quadernes
    else { g.fillStyle = '#3a2c1e'; g.fill(); g.strokeStyle = '#1a120a'; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const u = lerp(POST.ua, POST.ub, (i + .5) / 6), y = (traca(u, POST.k) + traca(u, POST.k + 1)) / 2; g.beginPath(); g.moveTo(ux(u) - 14, y - 2); g.lineTo(ux(u) + 3, y + 3); g.lineTo(ux(u) + 18, y - 1); g.stroke(); } }
  }
  // juntes
  g.strokeStyle = '#00000055'; g.lineWidth = 2; for (let k = 1; k < 5; k++) { g.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60; g.lineTo(ux(u), traca(u, k)); } g.stroke(); }
  g.restore();
  camiBuc(g); g.strokeStyle = '#2a1e14'; g.lineWidth = 3; g.stroke();
}

/* ----- Començar i acabar una fase ----- */
function comencaFase(id) {
  const r = repDe(id), k = fasesDe(id)[r.f];
  if (k === 'post' && (P.mat.claus || 0) < 1) { say(tr(['Et cal una capsa de claus per clavar la post nova: compra-la a la botiga (l\'armari del cobert).', 'Te hace falta una caja de clavos para clavar la tabla nueva: cómprala en la tienda (el armario del cobertizo).']), 5); return; }
  if (k === 'calafatar' && (P.mat.estopa || 0) < 1) { say(tr(['Et cal estopa i quitrà per calafatar: compra\'n a la botiga (l\'armari del cobert).', 'Te hace falta estopa y alquitrán para calafatear: cómpralos en la tienda (el armario del cobertizo).']), 5); return; }
  Object.assign(REP, { on: 1, id, k, t: 0, sw: 0, fi: 0, x: 0, dir: 1, hw: 0, post: null, txt: '', cls: '' });
  if (k === 'raspar') iniRaspar(); else if (k === 'calafatar') iniCalafat(); else iniPost();
  openPanel('repara'); AU.p('equip');
}
function acabaFase(q, m) {
  const id = REP.id, r = repDe(id), k = REP.k; q = clamp(Math.round(q), 0, 100);
  r.qs[r.f] = { k, q, m }; r.f++; REP.on = 0; closePanel();
  const fs = fasesDe(id), fet = r.f >= fs.length;
  banner(tr(FASE_N[k]).replace(/^./, c => c.toUpperCase()), tr(['Qualitat ', 'Calidad ']) + q + ' · ' + r.f + ' / ' + fs.length, 3.5); AU.p(fet ? 'quest' : 'pick');
  if (fet) setTimeout(() => say(tr(['Ja està: digues al mestre que vingui a mirar ', 'Ya está: dile al maestro que venga a mirar ']) + nomBarca(id) + '.', 5), 1200);
  barquesSig = ''; autosave();
}
// deixar la fase a mitges (tancar el panell): es torna a començar
function deixaFase() { if (!REP.on) return; REP.on = 0; say(tr(['Ho deixes per més tard: la propera vegada tornaràs a començar aquesta feina.', 'Lo dejas para más tarde: la próxima vez volverás a empezar este trabajo.']), 3.5); }
function textRep(msg, cls) { REP.txt = msg; REP.cls = cls || ''; if (REP.el.ts) { REP.el.ts.textContent = msg; REP.el.ts.className = 'ts ' + REP.cls; } }

/* ----- Raspar: gest net. Graella de cel·les de brutícia dins el buc ----- */
const RC = 8; // mida d'una cel·la (px del dibuix)
function iniRaspar() {
  const off = document.createElement('canvas').getContext('2d'); camiBuc(off);
  const nx = RCW / RC, ny = RCH / RC, cel = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = i * RC + RC / 2, y = j * RC + RC / 2; if (!off.isPointInPath(x, y)) continue;
    const n = fbm(x * .02, y * .03, 3), a = fbm(x * .05 + 9, y * .05, 2); // algues verdes a sota, pintura vella escrostonada a dalt
    const baix = y > traca(xu(x), 3.2);
    cel.push({ x: i * RC, y: j * RC, d: clamp(.75 + n * .5, .55, 1), c: baix ? (a > 0 ? '#3e5a2a' : '#56602e') : (a > .1 ? '#8a8676' : '#6a5a44'), r: 0 });
  }
  REP.cel = cel; REP.cx = RCW / 2; REP.cy = RCH / 2; REP.px = null; REP.rat = 0;
}
const netRas = () => REP.cel.filter(c => c.d < .08).length / REP.cel.length;
// una passada del rascador de (x0, y0) a (x1, y1): de llarg (horitzontal) neteja millor; de través, sobre fusta neta, la ratlla
function raspa(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, L = hyp(dx, dy); if (L < .5) return;
  const f = Math.abs(dx) / (Math.abs(dx) + Math.abs(dy)), R = RASPAR.r * millora('rascador'), passos = Math.ceil(L / 4);
  let brut = 0;
  for (let s = 1; s <= passos; s++) {
    const px = x0 + dx * s / passos, py = y0 + dy * s / passos;
    for (const c of REP.cel) {
      if (Math.abs(c.x + RC / 2 - px) > R || Math.abs(c.y + RC / 2 - py) > R || hyp(c.x + RC / 2 - px, c.y + RC / 2 - py) > R) continue;
      if (c.d > .02) { c.d = Math.max(0, c.d - (.1 + .14 * f)); brut = 1; }
      else if (f < .45 && !c.r && Math.random() < .25) { c.r = 1; REP.rat++; }
    }
  }
  if (REP.sw <= 0) { if (brut || f < .45) so(f < .45 && !brut ? 'rellisca' : 'rasca'); REP.sw = .16; }
  if (f < .45) textRep(tr(['De través! Així ratlles la fusta. Rasca de llarg, a favor de veta.', '¡De través! Así rayas la madera. Rasca a lo largo, a favor de veta.']), 'mal');
  else if (brut) textRep(tr(['Bé: de llarg, a favor de veta', 'Bien: a lo largo, a favor de veta']), 'bo');
}
const qRaspar = () => 100 * netRas() - RASPAR.ratlla * 100 * REP.rat / REP.cel.length;
function dibuixaRaspar(g, B) {
  dibuixaBuc(g, B);
  for (const c of REP.cel) { if (c.d > .02) { g.globalAlpha = Math.min(1, c.d * 1.15); g.fillStyle = c.c; g.fillRect(c.x, c.y, RC, RC); } }
  g.globalAlpha = 1; g.strokeStyle = '#2a1a0ecc'; g.lineWidth = 1.2;
  for (const c of REP.cel) if (c.r) { g.beginPath(); g.moveTo(c.x + 2, c.y); g.lineTo(c.x + 5, c.y + RC); g.stroke(); }
  // el rascador
  const R = RASPAR.r * millora('rascador'); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(REP.cx - R, REP.cy - 3, 2 * R, 6);
  g.fillStyle = '#8a5a32'; g.fillRect(REP.cx - 4, REP.cy - 26, 8, 22);
}

/* ----- Calafatar: cada junta en uns quants trams; un cop de maceta al ferro per tram ----- */
function iniCalafat() {
  const id = REP.id, n = juntesDe(id), post = id === 'blanca' && !repDe(id).n;
  // juntes: les quatre entre tracas o, si s'ha canviat la post, les dues de la post (només on hi ha la post nova)
  REP.j = (post ? [POST.k, POST.k + 1] : [1, 2, 3, 4]).slice(0, n).map(k => ({ k, ua: post ? POST.ua : .06, ub: post ? POST.ub : .9, t: [] }));
  REP.ji = 0; novaZonaRep(CALAFAT.zona * millora('maceta'));
}
function novaZonaRep(z) { REP.hw = z * MINI_ZONA[OPT.mini ?? 1] / 2; REP.c = rr(.15 + REP.hw, .85 - REP.hw); if (REP.el.zona) { REP.el.zona.style.left = (REP.c - REP.hw) * 100 + '%'; REP.el.zona.style.width = REP.hw * 200 + '%'; } }
function picaRep() {
  if (!REP.on || REP.sw > 0) return;
  if (REP.k === 'calafatar') {
    const d = Math.abs(REP.x - REP.c), bo = d <= REP.hw, q = bo ? 1 - .5 * d / REP.hw : 0, J = REP.j[REP.ji];
    J.t.push(q); REP.sw = .3; so(bo ? 'cop' : 'rellisca');
    textRep(bo ? (q > .9 ? tr(['Cop net: l\'estopa entra ben premsada', 'Golpe limpio: la estopa entra bien prensada']) : tr(['Bé', 'Bien'])) : tr(['Cop desviat: l\'estopa queda fluixa', 'Golpe desviado: la estopa queda floja']), bo ? 'bo' : 'mal');
    if (J.t.length >= REPARA.segments) REP.ji++;
    if (REP.ji >= REP.j.length) { REP.fi = .7; return; }
    novaZonaRep(CALAFAT.zona * millora('maceta'));
  } else if (REP.k === 'post') picaPost();
}
const qCalafat = () => { const t = REP.j.flatMap(J => J.t); return t.reduce((s, x) => s + x, 0) / t.length * 100; };
function dibuixaCalafat(g, B) {
  dibuixaBuc(g, B);
  REP.j.forEach((J, ji) => {
    const n = REPARA.segments;
    for (let s = 0; s < n; s++) {
      const u0 = lerp(J.ua, J.ub, s / n), u1 = lerp(J.ua, J.ub, (s + 1) / n), q = J.t[s];
      g.beginPath(); for (let i = 0; i <= 8; i++) { const u = lerp(u0, u1, i / 8); g.lineTo(ux(u), traca(u, J.k) + (q != null && q < .3 ? Math.sin(i * 2) * 2 : 0)); }
      if (q == null) { g.strokeStyle = ji === REP.ji ? '#ffe9a0' : '#00000088'; g.lineWidth = ji === REP.ji ? 3 : 2; g.setLineDash(ji === REP.ji ? [6, 4] : []); }
      else { g.strokeStyle = q < .3 ? '#c8b48a' : '#141210'; g.lineWidth = q < .3 ? 3 : 5; g.setLineDash([]); }
      g.stroke(); g.setLineDash([]);
    }
  });
  // el ferro de calafat i la maceta, al tram que toca
  const J = REP.j[Math.min(REP.ji, REP.j.length - 1)], s = Math.min(J.t.length, REPARA.segments - 1), u = lerp(J.ua, J.ub, (s + .5) / REPARA.segments), x = ux(u), y = traca(u, J.k);
  const cop = REP.sw > .15 ? (REP.sw - .15) / .15 : 0;
  g.fillStyle = '#8f8f8f'; g.fillRect(x - 3, y - 34, 6, 32); g.fillStyle = '#5a5e62'; g.fillRect(x - 5, y - 40, 10, 7);
  g.save(); g.translate(x + 26, y - 50); g.rotate(-.9 + cop * .9); g.fillStyle = '#6a4a2e'; g.fillRect(-26, -9, 30, 18); g.fillStyle = '#8a6a48'; g.fillRect(4, -3, 40, 6); g.restore();
}

/* ----- Canviar una post: serrar-la a la marca i clavar-la ----- */
function iniPost() { REP.post = { fase: 'serrar', m: rr(.58, .78), tries: 0, qm: 1, claus: [], fet: 0 }; REP.x = 0; REP.dir = 1; textRep(''); }
function picaPost() {
  const S = REP.post;
  if (S.fase === 'serrar') {
    const d = REP.x - S.m, mg = SERRA_POST.marge * MINI_ZONA[OPT.mini ?? 1]; REP.sw = .4;
    if (d > mg) { S.tries++; so('rellisca'); textRep(tr(['Massa llarga: no hi entra. Torna-la a mesurar i escapça-la una mica.', 'Demasiado larga: no entra. Vuelve a medirla y despúntala un poco.']), 'mal'); REP.x = 0; REP.dir = 1; return; }
    S.qm = d >= -mg ? 1 - .4 * Math.abs(d) / mg - S.tries * .08 : Math.max(0, .45 - (-d - mg) * 4); so('terra');
    textRep(d >= -mg ? tr(['Bona mida: la post entra justa al forat', 'Buena medida: la tabla entra justa en el hueco']) : tr(['Massa curta: hi queda una escletxa al cap', 'Demasiado corta: queda una rendija en la punta']), d >= -mg ? 'bo' : 'mal');
    S.fase = 'clavar'; S.fet = 1; novaZonaRep(CLAVAR.zona);
  } else {
    const d = Math.abs(REP.x - REP.c), bo = d <= REP.hw, q = bo ? 1 - .5 * d / REP.hw : 0; S.claus.push(q); REP.sw = .3; so(bo ? 'cop' : 'rellisca');
    textRep(bo ? tr(['Clau ben dret', 'Clavo bien recto']) : tr(['Clau tort: s\'ha doblegat', 'Clavo torcido: se ha doblado']), bo ? 'bo' : 'mal');
    if (S.claus.length >= REPARA.clausPost) REP.fi = .7; else novaZonaRep(CLAVAR.zona);
  }
}
const qPost = () => { const S = REP.post, c = S.claus.length ? S.claus.reduce((s, x) => s + x, 0) / S.claus.length : 0; return (S.qm * .4 + c * .6) * 100; };
function dibuixaPost(g, B) {
  dibuixaBuc(g, B); const S = REP.post;
  if (S.fase === 'serrar') { // la post nova, a sota del buc, amb la marca de llapis i la serra que hi va
    const x0 = 120, x1 = 600, y = 262; g.fillStyle = '#d8b880'; g.fillRect(x0, y - 12, x1 - x0, 24); g.strokeStyle = '#a8885a'; g.strokeRect(x0, y - 12, x1 - x0, 24);
    const xm = lerp(x0, x1, S.m), xs = lerp(x0, x1, REP.x); g.strokeStyle = '#1a1a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(xm, y - 16); g.lineTo(xm, y + 16); g.stroke();
    g.fillStyle = '#b8bcc0'; g.fillRect(xs - 2, y - 40, 4, 34); g.fillStyle = '#8a5a32'; g.fillRect(xs - 10, y - 52, 20, 12);
    g.fillStyle = '#1a1a1a'; g.font = '14px serif'; g.fillText(tr(['marca', 'marca']), xm + 6, y - 16);
  } else S.claus.forEach((q, i) => { // claus al llarg de la post nova
    const u = lerp(POST.ua + .03, POST.ub - .03, (i + .5) / REPARA.clausPost), x = ux(u), y = (traca(u, POST.k) + traca(u, POST.k + 1)) / 2;
    g.fillStyle = '#3a3a3a'; g.beginPath(); g.arc(x, y, 3.5, 0, PI * 2); g.fill(); if (q < .3) { g.strokeStyle = '#3a3a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 7, y - 6); g.stroke(); }
  });
}

/* ----- Panell i bucle del minijoc ----- */
PANELS.repara = { t: 'repara', r: B => {
  const id = REP.id, k = REP.k, bar = k !== 'raspar';
  B.innerHTML = `<div id="rep"><div class="rt">${(nomBarca(id) + ' · ' + tr(FASE_N[k])).toUpperCase()}</div><canvas width="${RCW}" height="${RCH}"></canvas>
    ${bar ? '<div class="bar"><i></i><b></b></div>' : ''}<div class="ts"></div><div class="pg"></div>
    <div class="rb">${k === 'raspar' ? `<button data-a="prou" disabled>${tr(['Ja està prou net', 'Ya está bastante limpio'])}</button>` : `<button data-a="pica">${k === 'post' ? tr(['Serrar', 'Serrar']) : tr(['Picar', 'Golpear'])}</button>`}<button data-a="deixa">${tr(['Deixar-ho per més tard', 'Dejarlo para más tarde'])}</button></div></div>`;
  const cv = B.querySelector('canvas'); Object.assign(REP, { cv, g: cv.getContext('2d') });
  REP.el = { ts: B.querySelector('.ts'), pg: B.querySelector('.pg'), zona: B.querySelector('.bar i'), ag: B.querySelector('.bar b'), prou: B.querySelector('[data-a="prou"]') };
  if (bar && REP.hw) { REP.el.zona.style.left = (REP.c - REP.hw) * 100 + '%'; REP.el.zona.style.width = REP.hw * 200 + '%'; }
  if (k === 'post' && REP.post.fase === 'serrar' && REP.el.zona) REP.el.zona.style.display = 'none';
  textRep(REP.txt || (k === 'raspar' ? tr(['Arrossega el rascador pel buc (ratolí, dit o fletxes). De llarg, a favor de veta: de través, ratlles la fusta.', 'Arrastra el rascador por el casco (ratón, dedo o flechas). A lo largo, a favor de veta: de través, rayas la madera.'])
    : k === 'calafatar' ? tr(['Pica (espai, E o clic) quan l\'agulla és a la zona verda: cada cop fica l\'estopa dins la junta.', 'Golpea (espacio, E o clic) cuando la aguja está en la zona verde: cada golpe mete la estopa en la junta.'])
    : tr(['Serra la post just a la marca (espai, E o clic): ni llarga ni curta.', 'Sierra la tabla justo en la marca (espacio, E o clic): ni larga ni corta.'])), REP.cls);
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * RCW, (e.clientY - r.top) / r.height * RCH]; };
  cv.onpointerdown = e => { if (k !== 'raspar') return picaRep(); cv.setPointerCapture(e.pointerId); [REP.cx, REP.cy] = pos(e); REP.px = [REP.cx, REP.cy]; };
  cv.onpointermove = e => { if (k !== 'raspar') return; [REP.cx, REP.cy] = pos(e); if (REP.px && e.buttons) { raspa(REP.px[0], REP.px[1], REP.cx, REP.cy); REP.px = [REP.cx, REP.cy]; } };
  cv.onpointerup = () => { REP.px = null; };
  B.onclick = e => { const a = e.target.closest('[data-a]'); if (!a || a.disabled) return; if (a.dataset.a === 'pica') picaRep(); else if (a.dataset.a === 'prou') acabaFase(qRaspar(), 'raspar'); else if (a.dataset.a === 'deixa') { deixaFase(); closePanel(); } };
  if (!REP.loop && !TEST) { REP.loop = 1; let t0 = performance.now(); const f = now => { if (!(PNL && PNL.k === 'repara')) { REP.loop = 0; if (REP.on) deixaFase(); return; } updRep(Math.min(.05, (now - t0) / 1000)); t0 = now; requestAnimationFrame(f); }; requestAnimationFrame(f); }
  updRep(0);
} };
// tecles mentre el panell és obert (el motor no passa les tecles al joc fora de «play»)
addEventListener('keydown', e => {
  if (!(PNL && PNL.k === 'repara' && REP.on) || e.repeat) return;
  if (['Space', 'KeyE', 'Enter'].includes(e.code) && REP.k !== 'raspar') { e.preventDefault(); picaRep(); }
});
function updRep(dt) {
  if (!REP.on || !REP.g) return; const B = barcaDe(REP.id), g = REP.g; REP.sw -= dt;
  if (REP.k === 'raspar') {
    const mx = (K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0), my = (K.ArrowDown || K.KeyS ? 1 : 0) - (K.ArrowUp || K.KeyW ? 1 : 0);
    if (mx || my) { const x0 = REP.cx, y0 = REP.cy; REP.cx = clamp(REP.cx + mx * 260 * dt, 0, RCW); REP.cy = clamp(REP.cy + my * 200 * dt, 0, RCH); raspa(x0, y0, REP.cx, REP.cy); }
    const n = netRas(); REP.el.pg.textContent = tr(['Net: ', 'Limpio: ']) + Math.round(n * 100) + ' %' + (REP.rat ? ' · ' + tr(['ratllades: ', 'rayas: ']) + REP.rat : '');
    if (REP.el.prou) REP.el.prou.disabled = n < RASPAR.prou;
    dibuixaRaspar(g, B);
    if (n >= RASPAR.acaba) acabaFase(qRaspar(), 'raspar');
    return;
  }
  // barra d'un cop (calafatar, clavar) o serra que va i ve (mida de la post)
  const serrar = REP.k === 'post' && REP.post.fase === 'serrar', vel = serrar ? SERRA_POST.vel : REP.k === 'post' ? CLAVAR.vel : CALAFAT.vel;
  if (REP.fi > 0) { REP.fi -= dt; if (REP.fi <= 0) { REP.fi = 0; return acabaFase(REP.k === 'post' ? qPost() : qCalafat(), REP.k); } }
  else if (REP.sw <= 0) { REP.x += REP.dir * vel * dt; if (REP.x > 1) { REP.x = 2 - REP.x; REP.dir = -1; } if (REP.x < 0) { REP.x = -REP.x; REP.dir = 1; } }
  if (REP.el.ag) { REP.el.ag.style.left = REP.x * 100 + '%'; if (REP.el.zona) REP.el.zona.style.display = serrar ? 'none' : ''; }
  if (REP.k === 'calafatar') REP.el.pg.textContent = tr(['Juntes ', 'Juntas ']) + Math.min(REP.ji, REP.j.length) + ' / ' + REP.j.length;
  else { const bt = REP.cv.parentNode.querySelector('[data-a="pica"]'); if (bt) bt.textContent = serrar ? tr(['Serrar', 'Serrar']) : tr(['Clavar', 'Clavar']); }
  if (REP.k === 'post') REP.el.pg.textContent = serrar ? tr(['Mida de la post', 'Medida de la tabla']) : tr(['Claus ', 'Clavos ']) + REP.post.claus.length + ' / ' + REPARA.clausPost;
  (REP.k === 'post' ? dibuixaPost : dibuixaCalafat)(g, B);
}

/* ----- El mestre revisa (✔ / ~ / ✘) ----- */
const nota = q => q >= REVISA.bo ? '✔' : q >= REVISA.mal ? '~' : '✘';
// per què una fase no ha quedat bé (el mestre sempre ho explica, §11.4)
function motiuFase(f) {
  if (f.q >= REVISA.bo) return { raspar: ['Buc ben net, i sense ratllar la fusta.', 'Casco bien limpio, y sin rayar la madera.'], calafatar: ['Juntes ben plenes: no hi passarà ni una gota.', 'Juntas bien llenas: no pasará ni una gota.'], post: ['La post ajusta bé i els claus són drets.', 'La tabla ajusta bien y los clavos están rectos.'] }[f.k];
  return { raspar: ['Hi queda brutícia, o has rascat de través i la fusta és ratllada. El rascador, sempre de llarg, a favor de veta.', 'Queda suciedad, o has rascado de través y la madera está rayada. El rascador, siempre a lo largo, a favor de veta.'],
    calafatar: ['Hi ha trams amb l\'estopa fluixa: al mar faran aigua. Pica quan el ferro és al lloc, sense pressa.', 'Hay tramos con la estopa floja: en el mar harán agua. Golpea cuando el hierro está en su sitio, sin prisa.'],
    post: ['La post no ajusta bé o hi ha claus torts. Mesura dues vegades i talla una; i el martell, ben dret.', 'La tabla no ajusta bien o hay clavos torcidos. Mide dos veces y corta una; y el martillo, bien recto.'] }[f.k];
}
function revisaRep(id, fi) {
  const r = repDe(id), B = barcaDe(id), fs = r.qs, mal = fs.findIndex(f => f.q < REVISA.mal), patro = FEINES[id].patro;
  const L = [[`A veure com ha quedat ${tr(B.n)}...`, `A ver cómo ha quedado ${tr(B.n)}...`]];
  for (const f of fs) { const m = motiuFase(f); L.push([nota(f.q) + ' ' + tr(FASE_N[f.k]).replace(/^./, c => c.toUpperCase()) + ' (' + f.q + '). ' + m[0], nota(f.q) + ' ' + FASE_N[f.k][1].replace(/^./, c => c.toUpperCase()) + ' (' + f.q + '). ' + m[1]]); }
  if (mal >= 0) {
    L.push([`Això així no es pot tornar: s\'ha de refer (${FASE_N[fs[mal].k][0]}). Fins que no estigui bé, ${patro[0]} no paga.`, `Así no se puede devolver: hay que rehacerlo (${FASE_N[fs[mal].k][1]}). Hasta que no esté bien, ${patro[1]} no paga.`]);
    return startDlg(L, MESTRE_N, () => { r.f = mal; r.qs.length = mal; barquesSig = ''; autosave(); questBanner(); fi(); });
  }
  const mitja = fs.reduce((s, f) => s + f.q, 0) / fs.length, tot = fs.every(f => f.q >= REVISA.bo), paga = Math.round(pagaDe(id) * (tot ? 1 : .7 + .3 * mitja / 100));
  L.push(tot ? [`Feina ben feta. Té: ${pta(paga)}, el que ha deixat ${patro[0]}.`, `Trabajo bien hecho. Toma: ${pta(paga)}, lo que ha dejado ${patro[1]}.`]
    : [`Servirà. Però ${patro[0]} se n\'adonarà: en lloc de ${pta(pagaDe(id))}, te\'n dona ${pta(paga)}.`, `Servirá. Pero ${patro[1]} se dará cuenta: en lugar de ${pta(pagaDe(id))}, te da ${pta(paga)}.`]);
  L.push([`La barca és seva: ja se l\'emporta a pescar. Quan torni a estar bruta, ens la tornarà a portar.`, `La barca es suya: ya se la lleva a pescar. Cuando vuelva a estar sucia, nos la volverá a traer.`]);
  const primer = id === 'blava' && !r.n;
  if (primer) L.push(...ambNom(DIALEG_MESTRE.estrella));
  startDlg(L, MESTRE_N, () => {
    for (const k in calDe(id)) P.mat[k] = (P.mat[k] || 0) - calDe(id)[k];
    P.gold += paga; r.n++; r.f = 0; r.qs = []; P.feina++; r.tf = P.feina; creixBosc(); asseca(); barquesSig = '';
    AU.p('coin'); banner(tr(['Cobrat', 'Cobrado']), '+ ' + pta(paga) + ' · ' + tr(['tens ', 'tienes ']) + pta(P.gold), 3.5); autosave(); questBanner(); fi();
  });
}
// cada peça que surt dels cavallets (g08_serrar.js): el mestre és a l'altra punta de la serra i la mira
function revisaPeca(R, q, d) {
  const n = nota(q), L = [];
  const motius = [];
  if (d.v) motius.push(['La fusta encara era verda: en assecar-se es torçarà.', 'La madera todavía estaba verde: al secarse se torcerá.']);
  if (d.serra < .6) motius.push(['Has perdut el ritme de la serra i el tall ha sortit tort. Estira només quan la serra arriba a la meva punta.', 'Has perdido el ritmo de la sierra y el corte ha salido torcido. Tira solo cuando la sierra llega a mi punta.']);
  if (d.aixa < .6) motius.push(d.ak === 'contra' ? ['Amb l\'aixa has anat a contraveta: la cara és plena d\'estelles.', 'Con la azuela has ido a contraveta: la cara está llena de astillas.'] : ['Amb l\'aixa t\'has quedat curt: la cara no és prou plana.', 'Con la azuela te has quedado corto: la cara no es bastante plana.']);
  if (d.tronc < 60) motius.push(['El tronc ja venia esquerdat de la tala. Al bosc, pica sempre al lloc bo.', 'El tronco ya venía agrietado de la tala. En el bosque, golpea siempre en el sitio bueno.']);
  const nom = tr(R.n).toLowerCase();
  if (n === '✔') L.push([`✔ Bon ${nom} (${q}).` + (motius.length ? ' ' + motius[0][0] : ' Així m\'agrada.'), `✔ Buen ${R.n[1].toLowerCase()} (${q}).` + (motius.length ? ' ' + motius[0][1] : ' Así me gusta.')]);
  else if (n === '~') L.push([`~ Aquest ${nom} servirà, però just (${q}).`, `~ Este ${R.n[1].toLowerCase()} servirá, pero justo (${q}).`], ...motius.slice(0, 2));
  else L.push([`✘ Aquest ${nom} no serveix (${q}): s\'ha de refer amb un altre tronc. Aquest, per a llenya.`, `✘ Este ${R.n[1].toLowerCase()} no sirve (${q}): hay que rehacerlo con otro tronco. Este, para leña.`], ...motius.slice(0, 2));
  startDlg(L, MESTRE_N, () => {});
}

/* ----- La botiga del mestre (l'armari del cobert) ----- */
S.botiga = ['Botiga del mestre', 'Tienda del maestro'];
const teBot = k => BOTIGA[k].t === 'eina' ? ((P.eines || []).includes(k) ? 1 : 0) : (P.mat[k] || 0);
function compra(k) {
  const I = BOTIGA[k]; if (P.gold < I.v || teBot(k) >= I.max) return false;
  P.gold -= I.v; P.compres = (P.compres || 0) + 1; if (I.t === 'eina') P.eines.push(k); else P.mat[k] = (P.mat[k] || 0) + 1;
  AU.p('coin'); say(tr(['Has comprat: ', 'Has comprado: ']) + tr(I.n).toLowerCase() + '. ' + tr(I.us), 4); autosave(); return true;
}
PANELS.botiga = { t: 'botiga', r: B => {
  const es = OPT.lang === 'es', fila = k => { const I = BOTIGA[k], te = teBot(k), ple = te >= I.max;
    return `<div style="padding:10px 12px;margin-bottom:8px;background:#0b0c10c8;box-shadow:inset 0 0 0 1px #ffffff14;display:flex;gap:12px;align-items:center"><div style="flex:1"><b style="font-size:1.05em">${tr(I.n)}</b> · ${pta(I.v)}${te ? ` · <span class="sub">${I.t === 'eina' ? (es ? 'ya la tienes' : 'ja la tens') : (es ? 'tienes ' : 'en tens ') + te}</span>` : ''}<br>
      <span class="sub">${tr(I.d)}</span><br><small>${tr(I.us)}</small></div><button data-k="${k}" ${P.gold < I.v || ple ? 'disabled' : ''}>${ple ? (es ? 'No necesitas más' : 'No te\'n cal més') : (es ? 'Comprar' : 'Comprar')}</button></div>`; };
  const ks = Object.keys(BOTIGA);
  B.innerHTML = `<div class="help" style="line-height:1.45"><div style="text-align:right;margin-bottom:6px"><b>${es ? 'Dinero' : 'Diners'}: ${pta(P.gold)}</b></div>
    <b>${es ? 'Materiales' : 'Materials'}</b>${ks.filter(k => BOTIGA[k].t === 'mat').map(fila).join('')}
    <b>${es ? 'Herramientas manuales' : 'Eines manuals'}</b>${ks.filter(k => BOTIGA[k].t === 'eina').map(fila).join('')}
    <small>${es ? 'El dinero se gana reparando las barcas de los pescadores. Las herramientas se quedan; los materiales se gastan en cada trabajo.' : 'Els diners es guanyen reparant les barques dels pescadors. Les eines es queden; els materials es gasten a cada feina.'}</small></div>`;
  B.onclick = e => { const t = e.target.closest('[data-k]'); if (!t || t.disabled) return; if (compra(t.dataset.k)) renderPanel(); };
} };

/* ----- Què es pot fer a prop (E): reparar una barca, la botiga ----- */
NEAR.push(() => {
  if (!P || P.arr || (P.encarrec || 0) < 5) return null;
  if (DRP.armari && hyp(P.x - DRP.armari.x, P.z - DRP.armari.z) < 1.9) return { k: 'botiga', o: null, l: tr(['Botiga del mestre', 'Tienda del maestro']), fn: () => openPanel('botiga') };
  for (const B of BARQUES) {
    if (hyp(P.x - B.x, P.z - B.z) > 3.4) continue; const e = estatBarca(B.id);
    if (e === 'feina') { const r = repDe(B.id), k = fasesDe(B.id)[r.f]; return { k: 'repara', o: B, l: tr(['Reparar', 'Reparar']) + ' · ' + tr(B.n) + ' · ' + tr(FASE_N[k]) + ' (' + (r.f + 1) + '/' + fasesDe(B.id).length + ')', fn: () => comencaFase(B.id) }; }
    if (e === 'cobrar') return { k: 'mirar', o: B, l: tr(['Mirar', 'Mirar']) + ' · ' + tr(B.n), fn: () => say(tr(['Ja està adobada. Digues al mestre que la vingui a revisar.', 'Ya está reparada. Dile al maestro que venga a revisarla.']), 4) };
  }
  return null;
});

/* ----- Inventari: diners, materials i eines comprades ----- */
const invT8 = PANELS.inv.r;
PANELS.inv.r = B => {
  invT8(B); if ((P.encarrec || 0) < 5 && !P.gold) return;
  const es = OPT.lang === 'es', d = B.querySelector('.help'), mats = Object.keys(BOTIGA).filter(k => BOTIGA[k].t === 'mat');
  d.insertAdjacentHTML('afterbegin', `<b>${es ? 'Dinero' : 'Diners'}</b>: ${pta(P.gold)}<br>${mats.map(k => tr(BOTIGA[k].n) + ': ' + (P.mat[k] || 0)).join(' · ')}<br>
    ${(P.eines || []).length ? (es ? 'Herramientas compradas: ' : 'Eines comprades: ') + P.eines.map(k => tr(BOTIGA[k].n).toLowerCase()).join(', ') + '<br>' : ''}<br>`);
};
