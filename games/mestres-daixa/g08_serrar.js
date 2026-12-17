/* ==========================================================================
   g08b · MESTRES D'AIXA: assecar la fusta, serrar als cavallets amb la serra de dos, escairar amb l'aixa i el Còdex (T8)
   - La fusta de la pila s'asseca amb la feina feta (ASSECA feines), sense rellotge. Es pot serrar verda, però la peça perd qualitat.
   - Receptes (data/serrar.js): de cada tronc en surt una peça. El tronc es posa als cavallets i es fan els talls amb la
     serra de dos (el mestre estira l'altra punta) i, si cal, s'escaira amb l'aixa.
   - Minijoc de la serra (disseny §12.3): cadascú només estira. Quan la serra arriba a la punta del mestre, estires tu
     (← / A); quan arriba a la teva, la deixes anar perquè estiri ell (→ / D). Fer-ho a temps = tall recte.
   - Minijoc de l'aixa: seguir la línia marcada (← → / A D). Si l'aixa se'n va cap a la contraveta, la fusta s'esberla.
   - Animacions: els models de Quaternius no en tenen de serrar ni d'aixa. Es fan amb codi sobre la postura de repòs:
     IK de dos ossos (braç i avantbraç) que porta les mans als mànecs, i el tronc una mica inclinat.
   Estat desat (P): peces [{ r, sp, q, v }] · banc (peça a mig fer als cavallets) · fusta[].f (feina en què va arribar a la pila)
   ========================================================================== */
hook('newPlayer', p => Object.assign(p, { peces: [], banc: null }));

/* ----- Assecar: cada tronc de la pila és verd fins que s'han fet ASSECA feines més ----- */
function asseca(callat) {
  let n = 0; for (const f of P.fusta) if (f.v && P.feina - (f.f ?? 0) >= ASSECA) { f.v = 0; n++; }
  if (n) { fesPila(); if (!callat) say(tr(n > 1 ? [n + ' troncs de la pila ja són secs', n + ' troncos de la pila ya están secos'] : ['Un tronc de la pila ja és sec', 'Un tronco de la pila ya está seco']), 3); }
}
const secs = sp => P.fusta.filter(f => f.sp === sp && !f.v).length, verds = sp => P.fusta.filter(f => f.sp === sp && f.v).length;
const fetes = r => (P.peces || []).filter(p => p.r === r).length;
const pecesFetes = () => Object.keys(RECEPTES).every(r => fetes(r) >= RECEPTES[r].cal);
const algunSec = () => P.fusta.some(f => !f.v);

/* ----- Els cavallets de serrar (g04: dos cavallets davant la pila de taulons) i les peces acabades ----- */
const CAV = { x: DRP.taulons.x, z: DRP.taulons.z + 3 }; CAV.y = H(CAV.x, CAV.z) + .8;
const PECES = { x: DRP.grada.x - 4.4, z: DRP.grada.z0 + 3.5 };
const BANC = { g: null, trossos: [], serra: null, peces: null };
MIRAR.push({ x: CAV.x, z: CAV.z - 1.6, r: 2.2, n: ['Cavallets', 'Caballetes'], t: ['Dos cavallets de serrar. S\'hi posa el tronc a bona alçada per escapçar-lo amb la serra de dos.', 'Dos caballetes de serrar. Se pone el tronco a buena altura para despuntarlo con la sierra de dos.'] });
// travesser: tronc escairat (una cara plana, a dalt); la resta, tronc rodó
function pecaMesh(sp, l, escairat, verda) {
  const g = troncMesh(sp, l, verda); if (!escairat) return g;
  const F = FUSTA[sp], c = new THREE.Mesh(new THREE.BoxGeometry(l * .98, .02, F.r * 1.4), matF(corF(F, verda))); c.position.y = F.r * .84; g.add(c);
  g.children[0].scale.set(.9, 1, 1); return g;
}
function fesBanc() {
  if (BANC.g) sc.remove(BANC.g); BANC.g = null; const b = P.banc; if (!b) return;
  const R = RECEPTES[b.r], r = FUSTA[b.sp].r, esc = b.aixa >= 1;
  BANC.g = pecaMesh(b.sp, b.xb - b.xa, esc, b.v); BANC.g.position.set(CAV.x + (b.xa + b.xb) / 2, CAV.y + r, CAV.z); sc.add(BANC.g); void R;
}
function fesPeces() {
  if (BANC.peces) sc.remove(BANC.peces); BANC.peces = new THREE.Group(); sc.add(BANC.peces);
  const y0 = H(PECES.x, PECES.z); let it = 0, iv = 0;
  for (const p of P.peces || []) {
    const R = RECEPTES[p.r], g = pecaMesh(p.sp, R.llarg, !!R.aixa, p.v); g.rotation.y = PI / 2;
    if (R.aixa) g.position.set(PECES.x - 2.1, y0 + FUSTA[p.sp].r + iv++ * .5, PECES.z);
    else g.position.set(PECES.x + (it % 4) * .44, y0 + FUSTA[p.sp].r + Math.floor(it++ / 4) * .4, PECES.z + (Math.floor(it / 4) % 2) * .2);
    BANC.peces.add(g);
  }
}
function aplicaBanc() {
  for (const f of P.fusta) if (f.v && f.f == null) f.f = 0; // partides de la T7: el tronc va arribar abans de comptar-ho
  P.peces = P.peces || []; asseca(true); fesBanc(); fesPeces(); fesPila();
}
function netejaBanc() { PAS.t = 0; aturaSerra(); aturaAixa(); for (const t of BANC.trossos) sc.remove(t.g); BANC.trossos = []; if (BANC.g) sc.remove(BANC.g); BANC.g = null; tornaMestre(); }
hook('reset', netejaBanc);

/* ----- Començar una peça: el tronc va de la pila als cavallets ----- */
// talls d'una recepta: posicions al llarg del tronc (0 = centre dels cavallets). Dos talls: un a cada cap; un tall: el tronc
// recolza a l'esquerra i es talla a la dreta (sempre fora dels cavallets, perquè el tros caigui)
const tallsDe = R => R.talls === 2 ? [R.llarg / 2, -R.llarg / 2] : [R.llarg / 2];
function triaTronc(sp, verda) { // el millor tronc sec (o verd, si es tria) de l'espècie
  let b = -1; P.fusta.forEach((f, i) => { if (f.sp === sp && !!f.v === !!verda && (b < 0 || f.q > P.fusta[b].q)) b = i; }); return b;
}
function comencaPeca(r, verda) {
  const R = RECEPTES[r], i = triaTronc(R.sp, verda); if (i < 0) return;
  const f = P.fusta.splice(i, 1)[0], l = f.l, xa = R.talls === 2 ? -l / 2 : -R.llarg / 2;
  P.banc = { r, sp: f.sp, q: f.q, v: f.v, l, xa, xb: xa + l, fets: 0, aixa: 0, qs: [] };
  fesPila(); fesBanc(); AU.p('pick'); autosave();
  if (verda) say(tr(['El mestre arrufa el nas: «Aquesta fusta encara és verda. Es torçarà quan s\'assequi.»', 'El maestro arruga la nariz: «Esta madera todavía está verde. Se torcerá cuando se seque.»']), 5);
  seguentPas();
}
// què toca ara amb la peça dels cavallets: un tall, escairar o acabar
function seguentPas() {
  const b = P.banc; if (!b) return; const R = RECEPTES[b.r], T = tallsDe(R);
  while (b.fets < T.length && !(T[b.fets] > b.xa + .05 && T[b.fets] < b.xb - .05)) { b.fets++; b.qs.push(1); } // el tronc ja és prou curt per aquell cap
  if (b.fets < T.length) comencaSerra(T[b.fets]);
  else if (R.aixa && !b.aixa) comencaAixa();
  else acabaPeca();
}
function acabaPeca() {
  const b = P.banc, R = RECEPTES[b.r], feina = b.qs.reduce((s, x) => s + x, 0) / b.qs.length;
  const q = clamp(Math.round(b.q * PES_Q.tronc + feina * 100 * PES_Q.feina - (b.v ? VERDA_Q : 0)), 0, 100);
  // el mestre la revisa (T9): ✘ vol dir que no serveix i s'ha de refer amb un altre tronc; el que ha fallat, ho explica ell
  const ns = b.qs.length - (R.aixa ? 1 : 0), serra = b.qs.slice(0, ns).reduce((s, x) => s + x, 0) / Math.max(1, ns), ok = q >= REVISA.mal;
  if (ok) P.peces.push({ r: b.r, sp: b.sp, q, v: b.v });
  P.banc = null; fesBanc(); fesPeces(); P.feina++; creixBosc(); asseca();
  banner(tr(R.n) + ' ' + nota(q), tr(['Qualitat ', 'Calidad ']) + q + ' · ' + (ok ? '' : tr(['s\'ha de refer · ', 'hay que rehacerla · '])) + fetes(b.r) + ' / ' + R.cal, 4); AU.p(ok && pecesFetes() ? 'quest' : 'pick');
  revisaPeca(R, q, { v: b.v, serra, aixa: R.aixa ? b.qs[ns] : 1, ak: b.ak, tronc: b.q });
  if (pecesFetes() && P.encarrec === 3) setTimeout(() => say(tr(['Ja tens totes les peces del rai. Digues-ho al mestre.', 'Ya tienes todas las piezas de la balsa. Díselo al maestro.']), 5), 800);
  autosave();
}

/* ----- El mestre a l'altra punta de la serra ----- */
const MESTRE_CASA = { x: 0, z: 0, a: 0 }, PAS = { t: 0 }; // PAS: pausa curta entre un tall i el pas següent
function mestreAlCavallet(cx) {
  const n = npc('mestre'); if (!n) return; if (!MESTRE_CASA.on) Object.assign(MESTRE_CASA, { on: 1, x: n.x, z: n.z, a: n.a });
  n.x = cx - .2; n.z = CAV.z + 1.05; n.y = H(n.x, n.z); n.a = -PI / 2; n.I.act = 'quiet';
}
function tornaMestre() {
  const n = npc('mestre'); if (!n || !MESTRE_CASA.on) return; MESTRE_CASA.on = 0;
  n.x = MESTRE_CASA.x; n.z = MESTRE_CASA.z; n.y = H(n.x, n.z); n.a = MESTRE_CASA.a; n.I.act = 'bracos'; n.I.ik = null;
}

/* ----- Peces 3D: la serra de dos (fulla al llarg de Z, un mànec a cada punta) ----- */
function serraMesh() {
  const g = new THREE.Group(), fe = new THREE.MeshStandardMaterial({ color: 0xb8bcc0, roughness: .35, metalness: .85, side: THREE.DoubleSide }), fu = matF(0x8a5a32);
  const sh = new THREE.Shape(); sh.moveTo(-.65, .14); sh.lineTo(.65, .14); sh.lineTo(.65, .06); sh.quadraticCurveTo(0, -.04, -.65, .06); sh.lineTo(-.65, .14);
  const f = new THREE.Mesh(new THREE.ShapeGeometry(sh), fe); f.rotation.y = PI / 2; g.add(f); // fulla: el tall (corbat) a sota, y = 0
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .26, 8), fu); m.position.set(0, .2, s * .67); g.add(m); }
  g.traverse(o => { o.castShadow = true; }); return g;
}

/* ----- Minijoc de la serra de dos ----- */
const SR = { on: 0, cx: 0, x: 1, mou: 0, t: 0, w: 0, tard: 0, cops: 0, qs: [], desv: 0, costat: 1, prof: 0, ml: 0 };
const mini = (id, html) => { const e = document.createElement('div'); e.id = id; e.className = 'mini'; e.hidden = true; e.innerHTML = html; document.body.appendChild(e); return e; };
const sUIel = mini('serra', '<div class="tt"></div><div class="bar"><span class="qui">TU</span><i class="z0"></i><i class="z1"></i><b></b><span class="qui dr"></span></div><div class="fons"><canvas width="64" height="64"></canvas><div class="ts"></div></div>');
const aUIel = mini('aixa', '<div class="tt"></div><div class="bar"><i></i><b></b></div><div class="prog"><u></u></div><div class="ts"></div>');
const miniCss = document.createElement('style');
miniCss.textContent = `.mini{position:fixed;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:5;width:calc(420px*var(--ui));padding:12px 16px 10px;background:#1a140ecc;border:1px solid #c8a35a88;border-radius:10px;text-align:center;pointer-events:none;font-family:var(--fb);color:#f1e6cc}
.mini .tt{font:700 calc(15px*var(--ui)) var(--fh);letter-spacing:.12em;color:#f4e3b8;margin-bottom:8px}
.mini .bar{position:relative;height:calc(24px*var(--ui));background:linear-gradient(90deg,#5a3a24,#7a5634 50%,#5a3a24);border-radius:5px;overflow:hidden;box-shadow:inset 0 0 6px #000}
.mini .bar i{position:absolute;top:0;bottom:0;background:#8fc46a55;border-left:2px solid #d9f2b866;border-right:2px solid #d9f2b866;transition:background .1s}
.mini .bar i.on{background:#8fc46acc;border-color:#d9f2b8}.mini .bar i.tard{background:#e0904acc;border-color:#ffc890}
.mini .bar b{position:absolute;top:-2px;bottom:-2px;width:4px;margin-left:-2px;background:#fff;box-shadow:0 0 6px #fff}
.mini .qui{position:absolute;z-index:1;left:6px;top:50%;transform:translateY(-50%);font:700 calc(11px*var(--ui)) var(--fh);color:#f4e3b8;letter-spacing:.1em;text-shadow:0 0 3px #000}.mini .qui.dr{left:auto;right:6px}
.mini .fons{display:flex;align-items:center;gap:10px;margin-top:7px}.mini canvas{width:calc(52px*var(--ui));height:calc(52px*var(--ui));flex:none}
.mini .ts{flex:1;font-size:calc(14px*var(--ui));margin-top:7px;color:#e0d2b0;min-height:1.3em}.mini .fons .ts{margin-top:0;text-align:left}.mini .ts.bo{color:#b8ec8a}.mini .ts.mal{color:#f0a070}
.minijoc #prompt{display:none!important}.mini .prog{height:5px;margin-top:6px;background:#0006;border-radius:3px;overflow:hidden}.mini .prog u{display:block;height:100%;width:0;background:#c8a35a}`;
document.head.appendChild(miniCss);
const sUI = { tt: sUIel.querySelector('.tt'), z: [...sUIel.querySelectorAll('i')], ag: sUIel.querySelector('b'), qui: sUIel.querySelector('.dr'), ts: sUIel.querySelector('.ts'), cv: sUIel.querySelector('canvas') };
const ZONA_S = .14; // amplada de cada punta de la barra (on la serra «arriba»)
sUI.z[0].style.left = '0'; sUI.z[0].style.width = ZONA_S * 100 + '%'; sUI.z[1].style.right = '0'; sUI.z[1].style.width = ZONA_S * 100 + '%';
function textSerra(msg, cls) {
  const b = P.banc, R = RECEPTES[b.r], T = tallsDe(R).length;
  sUI.tt.textContent = (tr(['Serra de dos · ', 'Sierra de dos · ']) + tr(R.n) + ' · ' + tr(['tall ', 'corte ']) + (b.fets + 1) + ' / ' + T).toUpperCase();
  sUI.qui.textContent = tr(['MESTRE', 'MAESTRO']);
  sUI.ts.textContent = msg || (OPT.touch ? tr(['Toca el botó d\'acció quan la serra arribi a una punta', 'Toca el botón de acción cuando la sierra llegue a una punta'])
    : tr(['Serra a la punta del mestre: estira (← o A). A la teva: deixa-la anar (→ o D). També E, espai o clic.', 'Sierra en la punta del maestro: tira (← o A). En la tuya: suéltala (→ o D). También E, espacio o clic.']));
  sUI.ts.className = 'ts ' + (cls || '');
}
// el tall vist de cara: la línia baixa per la secció del tronc, i es torça si es perd el ritme
function dibuixaTall() {
  const g = sUI.cv.getContext('2d'), F = FUSTA[P.banc.sp]; g.clearRect(0, 0, 64, 64);
  g.fillStyle = '#' + F.cor.toString(16).padStart(6, '0'); g.strokeStyle = '#' + F.escorca.toString(16).padStart(6, '0'); g.lineWidth = 5;
  g.beginPath(); g.arc(32, 32, 26, 0, PI * 2); g.fill(); g.stroke();
  g.strokeStyle = '#4a2a14'; g.lineWidth = 1; for (let r = 6; r < 24; r += 5) { g.beginPath(); g.arc(32, 32, r, 0, PI * 2); g.stroke(); }
  g.strokeStyle = '#111'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(32, 4); g.lineTo(32 + SR.desv * 14 * SR.prof, 4 + SR.prof * 56); g.stroke();
}
function comencaSerra(cx) {
  const b = P.banc, sp = b.sp;
  Object.assign(SR, { on: 1, cx, wx: CAV.x + cx, x: 1, mou: 0, t: 0, w: 0, tard: 0, cops: 0, qs: [], desv: 0, costat: Math.random() < .5 ? -1 : 1, prof: 0, ml: M.l, n: SERRA[sp].cops });
  P.x = SR.wx + .2; P.z = CAV.z - 1.05; P.a = PI / 2; cyaw = P.a + 1.05; cpitch = .3;
  mestreAlCavallet(SR.wx); if (!BANC.serra) BANC.serra = serraMesh(); sc.add(BANC.serra);
  if (PM.Q) PM.Q.ax.visible = false; PM.act = null;
  textSerra(); dibuixaTall(); sUIel.hidden = false; document.body.classList.add('minijoc'); AU.p('equip');
}
function aturaSerra() { if (!SR.on) return; SR.on = 0; sUIel.hidden = true; document.body.classList.remove('minijoc'); if (BANC.serra) sc.remove(BANC.serra); if (PM) PM.ik = null; const n = npc('mestre'); if (n) n.I.ik = null; }
// so de la serra: un fregament de dents (soroll filtrat) que puja i baixa amb la passada
function soSerra(d, bo) { if (!AU.c || AU.mute) return; const t = AU.c.currentTime; AU.noise(t, d * .9, bo ? .22 : .3, 'bandpass', bo ? 2600 : 1500, { f2: bo ? 3600 : 900, q: bo ? 4 : 2 }); }
// estirar (d = -1, cap a tu) o deixar anar (d = 1, cap al mestre); d = 0: el que toqui
function estira(d) {
  if (!SR.on || DLG.on) return;
  const toca = SR.x > .5 ? -1 : 1; if (!d) d = toca;
  if (SR.mou) { SR.qs.push(0); SR.desv += .25 * SR.costat; so('rellisca'); textSerra(tr(['Massa d\'hora: la serra s\'encalla', 'Demasiado pronto: la sierra se atasca']), 'mal'); dibuixaTall(); return; }
  if (d !== toca) { SR.qs.push(0); SR.desv += .25 * SR.costat; so('rellisca'); textSerra(d < 0 ? tr(['A destemps: és el torn del mestre, deixa-la anar (→)', 'A destiempo: es el turno del maestro, suéltala (→)']) : tr(['A destemps: ara estires tu (←)', 'A destiempo: ahora tiras tú (←)']), 'mal'); dibuixaTall(); return; }
  const mg = SERRA[P.banc.sp].marge * MINI_ZONA[OPT.mini ?? 1], p = SR.tard ? .25 : clamp(1 - .5 * SR.w / mg, .5, 1);
  SR.qs.push(p); SR.desv += (1 - p) * .35 * SR.costat; SR.desv *= .96; // un bon ritme redreça una mica el tall
  Object.assign(SR, { mou: 1, dir: d, t: 0, w: 0, tard: 0 });
  soSerra(SERRA[P.banc.sp].temps, p > .7);
  textSerra(p > .9 ? tr(['Bon ritme!', '¡Buen ritmo!']) : p > .6 ? tr(['Bé', 'Bien']) : tr(['Tard: el mestre t\'esperava', 'Tarde: el maestro te esperaba']), p > .6 ? 'bo' : 'mal');
}
function updSerra(dt) {
  const b = P.banc, S = SERRA[b.sp], mg = S.marge * MINI_ZONA[OPT.mini ?? 1];
  if (SR.mou) {
    SR.t += dt / S.temps; const e = SR.t >= 1 ? 1 : .5 - Math.cos(SR.t * PI) / 2; SR.x = SR.dir < 0 ? 1 - e : e;
    const yb = CAV.y + 2 * FUSTA[b.sp].r * (1 - SR.prof); // serradures que cauen a banda i banda
    if (Math.random() < dt * 30) spark(SR.wx + rr(-.05, .05), yb - .05, CAV.z + rr(-.35, .35), rr(-.4, .4), rr(-.2, .3), rr(-.4, .4), FUSTA[b.sp].cor, rr(.03, .06), rr(.6, 1), 6, 1);
    if (SR.t >= 1) { SR.mou = 0; SR.cops++; SR.prof = Math.min(1, SR.cops / SR.n); dibuixaTall(); if (SR.cops >= SR.n) return fiTall(); }
  } else {
    SR.w += dt; if (SR.w > mg && !SR.tard) { SR.tard = 1; textSerra(SR.x > .5 ? tr(['Estira! (← o A)', '¡Tira! (← o A)']) : tr(['Deixa-la anar! (→ o D)', '¡Suéltala! (→ o D)']), 'mal'); }
  }
  sUI.z.forEach((z, i) => { const on = !SR.mou && (i === 1) === (SR.x > .5); z.className = on ? (SR.tard ? 'tard' : 'on') : ''; }); // la punta on toca estirar
  sUI.ag.style.left = (ZONA_S / 2 + SR.x * (1 - ZONA_S)) * 100 + '%';
  posaSerra();
}
function posaSerra() {
  const b = P.banc, r = FUSTA[b.sp].r, s = lerp(-.25, .25, SR.x);
  BANC.serra.position.set(SR.wx, CAV.y + 2 * r * (1 - SR.prof) - .02, CAV.z + s); BANC.serra.rotation.set(0, 0, SR.desv * .25 * SR.prof);
}
// tall acabat: el tros cau dels cavallets i el tronc queda més curt
function fiTall() {
  const b = P.banc, q = SR.qs.reduce((s, x) => s + x, 0) / SR.qs.length, recte = Math.abs(SR.desv) < .35, c = SR.cx;
  b.qs.push(clamp(q - Math.abs(SR.desv) * .15, 0, 1)); b.fets++;
  const [ta, tb] = c > 0 ? [c, b.xb] : [b.xa, c]; if (c > 0) b.xb = c; else b.xa = c;
  const g = troncMesh(b.sp, tb - ta, b.v); g.position.set(CAV.x + (ta + tb) / 2, CAV.y + FUSTA[b.sp].r, CAV.z); sc.add(g);
  BANC.trossos.push({ g, vy: 0, w: (c > 0 ? -1 : 1) * rr(1.5, 2.5), t: 0 }); so('terra');
  aturaSerra(); fesBanc(); autosave();
  say(tr(['Tall ', 'Corte ']) + (recte ? tr(['recte', 'recto']) : tr(['una mica tort', 'un poco torcido'])) + ' · ' + tr(['ritme ', 'ritmo ']) + Math.round(q * 100), 3);
  PAS.t = .9;
}
function updTrossos(dt) {
  for (const t of BANC.trossos.slice()) {
    t.t += dt; const y0 = H(t.g.position.x, t.g.position.z) + .15;
    if (t.g.position.y > y0) { t.vy -= 9.8 * dt; t.g.position.y = Math.max(y0, t.g.position.y + t.vy * dt); t.g.rotation.z = clamp(t.g.rotation.z + t.w * dt, -.9, .9); if (t.g.position.y <= y0) so('terra'); }
    if (t.t > 8) { sc.remove(t.g); BANC.trossos.splice(BANC.trossos.indexOf(t), 1); } // els trossos van al feix de llenya
  }
}

/* ----- Minijoc de l'aixa: seguir la línia marcada per escairar el travesser ----- */
const AX = { on: 0, t: 0, cur: .5, c: .5, poc: 0, contra: 0, ph: 0, cop: 0, esb: 0, f1: 0, f2: 0 };
const aUI = { tt: aUIel.querySelector('.tt'), zona: aUIel.querySelector('i'), ag: aUIel.querySelector('b'), prog: aUIel.querySelector('u'), ts: aUIel.querySelector('.ts') };
function textAixa(msg, cls) {
  aUI.tt.textContent = (tr(['Escairar amb l\'aixa · ', 'Escuadrar con la azuela · ']) + tr(RECEPTES[P.banc.r].n)).toUpperCase();
  aUI.ts.textContent = msg || (OPT.touch ? tr(['Mou el joystick per seguir la línia', 'Mueve el joystick para seguir la línea']) : tr(['Segueix la línia amb ← → (o A D). A la dreta hi ha la contraveta: no t\'hi passis!', 'Sigue la línea con ← → (o A D). A la derecha está la contraveta: ¡no te pases!']));
  aUI.ts.className = 'ts ' + (cls || '');
}
const aixaHW = () => AIXA.zona * MINI_ZONA[OPT.mini ?? 1] / 2;
function comencaAixa() {
  Object.assign(AX, { on: 1, t: 0, cur: .5, c: .5, poc: 0, contra: 0, ph: 0, cop: 0, esb: 0, f1: rr(0, 6), f2: rr(0, 6) });
  P.z = CAV.z - 1.05; P.a = PI / 2; cyaw = P.a + 1.05; cpitch = .3; posaAixaP();
  if (PM.Q) { PM.Q.ax.visible = false; eina(PM.Q, 'aixa').visible = true; } PM.act = null;
  aUI.zona.style.width = aixaHW() * 200 + '%'; textAixa(); aUIel.hidden = false; document.body.classList.add('minijoc'); AU.p('equip'); fesBanc();
}
function aturaAixa() { if (!AX.on) return; AX.on = 0; aUIel.hidden = true; document.body.classList.remove('minijoc'); if (PM) { PM.ik = null; if (PM.Q && PM.Q.eines && PM.Q.eines.aixa) PM.Q.eines.aixa.visible = false; } }
const posaAixaP = () => { const b = P.banc; P.x = lerp(b.xa + .45, b.xb - .45, clamp(AX.t / AIXA.temps, 0, 1)) + CAV.x; };
function updAixa(dt) {
  const hw = aixaHW(), b = P.banc;
  AX.t += dt; posaAixaP();
  // la línia es belluga (dues ones): com la veta d'una peça de debò, no és mai del tot recta
  AX.c = .5 + AIXA.ona * (Math.sin(AX.t * AIXA.vel * 2.1 + AX.f1) * .65 + Math.sin(AX.t * AIXA.vel * 3.7 + AX.f2) * .35);
  const mv = (K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0) + (OPT.touch ? clamp(TOUCH.mx, -1, 1) : 0);
  AX.cur = clamp(AX.cur + mv * .55 * dt, 0, 1);
  const d = AX.cur - AX.c, contra = d > hw, poc = d < -hw;
  if (contra) { AX.contra += dt; if (!AX.esb) { AX.esb = 1; so('rellisca'); textAixa(tr(['Contraveta! La fusta s\'esberla', '¡Contraveta! La madera se astilla']), 'mal'); } }
  else if (poc) { AX.poc += dt; AX.esb = 0; if (aUI.ts.className !== 'ts mal') textAixa(tr(['Massa poc: hi queda fusta per treure', 'Demasiado poco: queda madera por quitar']), 'mal'); }
  else if (aUI.ts.className !== 'ts bo') { AX.esb = 0; textAixa(tr(['Bé: segueixes la veta', 'Bien: sigues la veta']), 'bo'); }
  aUI.zona.style.left = (AX.c - hw) * 100 + '%'; aUI.ag.style.left = AX.cur * 100 + '%'; aUI.prog.style.width = clamp(AX.t / AIXA.temps, 0, 1) * 100 + '%';
  // cops d'aixa: a cada cop, estelles (més grosses si esberla)
  AX.ph = (AX.ph + dt / .9) % 1; const cop = AX.ph > .66;
  if (cop && !AX.cop) { so('cop'); const F = FUSTA[b.sp]; for (let i = 0; i < (contra ? 10 : 5); i++) spark(P.x - .2 + rr(-.1, .1), CAV.y + 2 * F.r, CAV.z - .1, rr(-.8, .8), rr(1, 2.2), rr(-1.4, -.3), F.cor, contra ? rr(.08, .14) : rr(.04, .08), rr(.6, 1), 9, .5); }
  AX.cop = cop;
  if (AX.t >= AIXA.temps) {
    const q = clamp(1 - (AX.poc * .5 + AX.contra * 1.2) / AIXA.temps, 0, 1);
    b.qs.push(q); b.ak = AX.contra > AX.poc ? 'contra' : 'poc'; b.aixa = 1; aturaAixa(); fesBanc();
    say(tr(['Travesser escairat · ', 'Travesaño escuadrado · ']) + (AX.contra > 1 ? tr(['s\'ha esberlat en algun punt', 'se ha astillado en algún punto']) : tr(['cara neta', 'cara limpia'])) + ' · ' + Math.round(q * 100), 3);
    PAS.t = .7;
  }
}

/* ----- L'aixa a la mà: fulla corbada travessera al mànec (mànec al llarg de +Y, el tall cap a +X) ----- */
EINES.aixa = () => {
  const g = new THREE.Group(), fusta = qmat('#8a5a32', { roughness: .8 }), fe = qmat('#8f8f8f', { roughness: .3, metalness: .9 });
  qmesh(new THREE.CylinderGeometry(.016, .019, .62, 10), fusta, g, [0, .24, 0]);
  qmesh(new THREE.BoxGeometry(.05, .06, .05), fe, g, [0, .55, 0]);
  const fulla = new THREE.Shape([[-.03, -.02], [.13, -.045], [.16, -.035], [.16, .035], [.13, .045], [-.03, .02]].map(a => new THREE.Vector2(...a)));
  const m = qmesh(new THREE.ExtrudeGeometry(fulla, { depth: .008, bevelEnabled: false }), fe, g, [.0, .55, 0]); m.rotation.set(PI / 2, 0, 0); m.rotation.z = -.25; // la fulla, plana i travessera
  return g;
};
function ossos(Q) {
  if (Q.os) return Q.os; let sk; Q.root.traverse(o => { if (o.isSkinnedMesh && !sk) sk = o.skeleton; });
  Q.os = {}; for (const b of sk.bones) Q.os[b.name] = b; return Q.os;
}
function eina(Q, nom) { Q.eines = Q.eines || {}; if (!Q.eines[nom]) { Q.eines[nom] = agafa(nom, ossos(Q).hand_r); Q.eines[nom].visible = false; } return Q.eines[nom]; }

/* ----- IK de dos ossos i postures fetes amb codi (sobre el clip de repòs) ----- */
const _iv = [...Array(10)].map(() => new THREE.Vector3()), _iq = [...Array(4)].map(() => new THREE.Quaternion()), _im = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
// gira un os en coordenades del món (premultiplica la seva orientació)
function giraMon(b, q) { b.parent.getWorldQuaternion(_iq[0]); b.getWorldQuaternion(_iq[1]); _iq[1].premultiply(q); b.quaternion.copy(_iq[0].invert().multiply(_iq[1])); b.updateMatrixWorld(true); }
function ik2(a, b, c, T, pole) {
  const A = a.getWorldPosition(_iv[0]), B = b.getWorldPosition(_iv[1]), C = c.getWorldPosition(_iv[2]);
  const l1 = A.distanceTo(B), l2 = B.distanceTo(C), dir = _iv[3].subVectors(T, A), d = clamp(dir.length(), Math.abs(l1 - l2) + .01, l1 + l2 - .005); dir.normalize();
  const ca = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
  const pv = _iv[4].subVectors(pole, A); pv.addScaledVector(dir, -pv.dot(dir)).normalize();
  const Bd = _iv[5].copy(A).addScaledVector(dir, l1 * ca).addScaledVector(pv, l1 * sa);
  giraMon(a, _iq[2].setFromUnitVectors(_iv[6].subVectors(B, A).normalize(), _iv[7].subVectors(Bd, A).normalize()));
  b.getWorldPosition(B); c.getWorldPosition(C);
  giraMon(b, _iq[2].setFromUnitVectors(_iv[6].subVectors(C, B).normalize(), _iv[7].subVectors(T, B).normalize()));
}
// orienta la mà perquè l'eina que hi ha agafada (QT.PUNY) quedi amb el mànec al llarg de Y i el tall cap a X (món)
function orientaMa(h, X, Y) {
  _im.makeBasis(X, Y, _iv[8].crossVectors(X, Y)); _iq[3].setFromRotationMatrix(_im).multiply(_iq[2].copy(QT.PUNY.q).invert());
  h.parent.getWorldQuaternion(_iq[0]); h.quaternion.copy(_iq[0].invert().multiply(_iq[3])); h.updateMatrixWorld(true);
}
// inclina el cos endavant (f = cap on mira) i porta les mans a R i L (si n'hi ha)
function postura(I, f, incl, R, L, oriX, oriY) {
  const o = ossos(I.Q); I.root.updateMatrixWorld(true);
  giraMon(o.spine_02, _iq[2].setFromAxisAngle(_iv[9].crossVectors(UP, f).normalize(), incl));
  const dreta = _iv[9].crossVectors(f, UP).normalize().clone(), pol = (os, s) => os.getWorldPosition(new THREE.Vector3()).addScaledVector(UP, -.7).addScaledVector(dreta, .45 * s).addScaledVector(f, -.25);
  if (R) {
    ik2(o.upperarm_r, o.lowerarm_r, o.hand_r, R, pol(o.upperarm_r, 1));
    if (oriX) { // el canell no és el puny: es corregeix perquè el centre del puny (on hi ha el mànec) caigui a R
      orientaMa(o.hand_r, oriX, oriY); const g = o.hand_r.localToWorld(QT.PUNY.c.clone());
      ik2(o.upperarm_r, o.lowerarm_r, o.hand_r, R.clone().add(R).sub(g), pol(o.upperarm_r, 1)); orientaMa(o.hand_r, oriX, oriY);
    }
  }
  if (L) ik2(o.upperarm_l, o.lowerarm_l, o.hand_l, L, pol(o.upperarm_l, -1));
}
const fDe = a => new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
// serrar: la mà dreta al mànec de la seva punta (s = -1 jugador, 1 mestre); l'esquerra, recolzada al tronc
function ikSerra(I, s) {
  const b = P.banc; if (!b || !SR.on) return; const r = FUSTA[b.sp].r, f = new THREE.Vector3(0, 0, -s);
  const m = BANC.serra.position, R = new THREE.Vector3(m.x, m.y + .2, m.z + s * .67); // el mànec de la seva punta
  const L = new THREE.Vector3(SR.wx + (SR.cx > 0 ? -.4 : .4), CAV.y + 2 * r + .03, CAV.z + s * .3); // la mà esquerra, al tronc que queda
  postura(I, f, .28 + SR.prof * .15, R, L, f, UP);
}
// aixa: aixecar a poc a poc, baixar de cop sobre la cara del travesser (on ha d'entrar el tall), tornar
function ikAixa(I) {
  const b = P.banc; if (!b || !AX.on) return; const f = fDe(P.a), r = FUSTA[b.sp].r, p = AX.ph;
  const th = p < .55 ? lerp(1.4, -.2, ease(p / .55)) : p < .66 ? lerp(-.2, 1.45, ((p - .55) / .11) ** 2) : lerp(1.45, 1.4, (p - .66) / .34);
  const Y = UP.clone().multiplyScalar(Math.cos(th)).addScaledVector(f, Math.sin(th)).normalize(), X = UP.clone().multiplyScalar(-Math.sin(th)).addScaledVector(f, Math.cos(th)).normalize();
  const tall = new THREE.Vector3(P.x - .2, CAV.y + 2 * r - .02, CAV.z - .08), cop = tall.clone().addScaledVector(Y, -.55).addScaledVector(X, -.16);
  const alt = new THREE.Vector3(P.x - .15, P.y + 1.55, P.z).addScaledVector(f, .22), k = clamp((th + .2) / 1.65, 0, 1), R = alt.lerp(cop, k);
  postura(I, f, .1 + k * .35, R, R.clone().addScaledVector(Y, .24), X, Y);
}

/* ----- Control: mentre se serra o s'escaira, el jugador no camina ----- */
hook('player', dt => {
  if (!SR.on && !AX.on) return false;
  const surt = !DLG.on && (K.KeyW || K.KeyS || K.ArrowUp || K.ArrowDown || (OPT.touch && SR.on && Math.abs(TOUCH.mz) > .5));
  if (surt) { // la peça es queda als cavallets: es pot continuar més tard
    if (SR.on) aturaSerra(); if (AX.on) aturaAixa(); say(tr(['Deixes la feina a mitges: la peça es queda als cavallets.', 'Dejas el trabajo a medias: la pieza se queda en los caballetes.']), 3); return false;
  }
  if (SR.on) { updSerra(dt); if (M.l && !SR.ml && !DLG.on) estira(0); SR.ml = M.l; PM.ik = I => ikSerra(I, -1); const n = npc('mestre'); if (n) { mestreAlCavallet(SR.wx); n.I.ik = I => ikSerra(I, 1); } }
  else { updAixa(dt); PM.ik = ikAixa; }
  P.mv = 0; P.ph += dt * 2; PM.root.position.set(P.x, P.y = H(P.x, P.z), P.z); PM.root.rotation.y = -P.a + PI / 2; pose(PM, { t: time, mv: 0, ph: P.ph });
  return true;
});
hook('key', c => {
  if (!SR.on) return;
  if (c === 'ArrowLeft' || c === 'KeyA') estira(-1); else if (c === 'ArrowRight' || c === 'KeyD') estira(1); else if (c === 'Space') estira(0);
});
hook('playLate', dt => {
  updTrossos(dt); if (PAS.t > 0 && (PAS.t -= dt) <= 0 && P.banc && !SR.on && !AX.on) seguentPas();
  // el mestre torna al banc quan ja no se serra i el jugador se n'ha anat
  if (MESTRE_CASA.on && !SR.on && !AX.on && hyp(P.x - CAV.x, P.z - CAV.z) > 6) tornaMestre();
});

/* ----- Panell dels cavallets: receptes i troncs de la pila ----- */
S.serrar = ['Serrar als cavallets', 'Serrar en los caballetes'];
PANELS.serrar = { t: 'serrar', r: B => {
  const es = OPT.lang === 'es', est = v => v ? (es ? 'verde' : 'verd') : (es ? 'seco' : 'sec');
  const fila = r => {
    const R = RECEPTES[r], fs = fetes(r), s = triaTronc(R.sp, 0), v = triaTronc(R.sp, 1), prou = fs >= R.cal;
    const feina = R.talls + (es ? (R.talls > 1 ? ' cortes' : ' corte') : (R.talls > 1 ? ' talls' : ' tall')) + (es ? ' con la sierra de dos' : ' amb la serra de dos') + (R.aixa ? (es ? ' y escuadrar con la azuela' : ' i escairar amb l\'aixa') : '');
    return `<div style="padding:10px 12px;margin-bottom:8px;background:#0b0c10c8;box-shadow:inset 0 0 0 1px #ffffff14"><b style="font-size:1.1em">${tr(R.n)}</b> · ${fs} / ${R.cal}${prou ? ' ✔' : ''}<br>
      <span class="sub">${tr(R.d)}</span><br><small>${es ? 'Madera' : 'Fusta'}: ${tr(FUSTA[R.sp].n).toLowerCase()} · ${R.llarg} m · ${feina}.<br>
      ${es ? 'En la pila' : 'A la pila'}: ${secs(R.sp)} ${es ? 'secos' : 'secs'}, ${verds(R.sp)} ${es ? 'verdes' : 'verds'}</small><br>
      <button data-r="${r}" data-v="0" ${s < 0 || prou ? 'disabled' : ''}>${es ? 'Serrar un tronco seco' : 'Serrar un tronc sec'}${s >= 0 ? ' (' + (es ? 'calidad ' : 'qualitat ') + P.fusta[s].q + ')' : ''}</button>
      <button data-r="${r}" data-v="1" ${v < 0 || prou ? 'disabled' : ''}>${es ? 'Con madera verde' : 'Amb fusta verda'}${v >= 0 ? ' (' + P.fusta[v].q + ')' : ''}</button></div>`;
  };
  B.innerHTML = `<div class="help" style="line-height:1.5">${Object.keys(RECEPTES).map(fila).join('')}
    <small>${es ? 'La madera verde se tuerce al secarse: la pieza pierde calidad. La de la pila se seca mientras trabajas (cada tronco traído y cada pieza hecha cuentan).' : 'La fusta verda es torça en assecar-se: la peça perd qualitat. La de la pila s\'asseca mentre treballes (cada tronc portat i cada peça feta compten).'}
    ${es ? 'Antes de cada pieza, ' : 'Abans de cada peça, '}${tr(MESTRE_N).toLowerCase()} ${es ? 'viene a coger la otra punta de la sierra.' : 've a agafar l\'altra punta de la serra.'}</small></div>`;
  B.onclick = e => { const t = e.target.closest('[data-r]'); if (!t || t.disabled) return; closePanel(); comencaPeca(t.dataset.r, t.dataset.v === '1'); };
} };

/* ----- Què es pot fer a prop (E) ----- */
// durant els minijocs, E és l'acció del minijoc (abans que «parlar», perquè el mestre és just a l'altra banda)
NEAR.unshift(() => SR.on ? { k: 'serra', o: null, l: tr(['Estirar la serra', 'Tirar de la sierra']), fn: () => estira(0) } : AX.on ? { k: 'aixa', o: null, l: tr(['Escairant…', 'Escuadrando…']), fn: () => {} } : null);
NEAR.push(() => {
  if (!P || P.encarrec < 3 || P.arr || hyp(P.x - CAV.x, P.z - (CAV.z - .4)) > 2.8) return null;
  if (P.banc) { const R = RECEPTES[P.banc.r]; return { k: 'cav', o: null, l: tr(['Continuar', 'Continuar']) + ' · ' + tr(R.n), fn: seguentPas }; }
  return { k: 'cav', o: null, l: tr(['Serrar', 'Serrar']) + ' · ' + tr(['peces del rai', 'piezas de la balsa']), fn: () => openPanel('serrar') };
});

/* ----- Còdex: fustes, eines i mots de l'ofici ----- */
const obert = o => o === 0 ? !!P.parlat : (P.encarrec || 0) >= o;
let cxSel = { tab: 'fusta', id: null };
function renderCodexM(B) {
  const es = OPT.lang === 'es', T = cxSel.tab, tabs = [['fusta', es ? 'Maderas' : 'Fustes'], ['eina', es ? 'Herramientas' : 'Eines'], ['mot', es ? 'Palabras del oficio' : 'Mots de l\'ofici']];
  let items;
  if (T === 'fusta') items = Object.keys(CX_FUSTA).map(k => ({ id: k, n: tr(FUSTA[k].n), on: P.vistos.includes(k) }));
  else if (T === 'eina') items = Object.keys(CX_EINES).map(k => ({ id: k, n: tr(CX_EINES[k].n), on: obert(CX_EINES[k].obre) }));
  else items = Object.keys(CX_MOTS).map(k => ({ id: k, n: tr(CX_MOTS[k].n), on: obert(CX_MOTS[k].obre) }));
  if (!items.find(i => i.id === cxSel.id)) cxSel.id = (items.find(i => i.on) || items[0]).id;
  const id = cxSel.id, sel = items.find(i => i.id === id), punts = v => '●'.repeat(v) + '<span style="opacity:.3">' + '●'.repeat(5 - v) + '</span>';
  let det = `<h3>???</h3><p class="sub">${T === 'fusta' ? (es ? 'Mira el árbol de cerca en el bosque (E).' : 'Mira l\'arbre de prop al bosc (E).') : (es ? 'El maestro todavía no te lo ha enseñado.' : 'El mestre encara no te l\'ha ensenyat.')}</p>`;
  if (sel.on && T === 'fusta') { const C = CX_FUSTA[id];
    det = `<h3>${tr(FUSTA[id].n)}</h3><div class="sub"><i>${C.lati}</i></div><p>${tr(C.rec)}</p><p>${tr(C.us)}</p>
      <p class="sub" style="line-height:1.7">${CX_VALORS.map((n, i) => tr(n) + ' ' + punts(C.v[i])).join('<br>')}</p>
      <p class="sub">${es ? 'En el astillero' : 'A la drassana'}: ${secs(id) + verds(id)} ${es ? 'troncos' : 'troncs'} (${verds(id)} ${es ? 'verdes' : 'verds'}) · ${(P.peces || []).filter(p => p.sp === id).length} ${es ? 'piezas hechas' : 'peces fetes'}</p>`; }
  else if (sel.on && T === 'eina') { const E = CX_EINES[id]; det = `<h3>${tr(E.n)}</h3><div class="sub">${es ? 'Manual · isla 1, Sant Biel' : 'Manual · illa 1, Sant Biel'}</div><p>${tr(E.d)}</p><p class="sub">${es ? 'En el juego' : 'Al joc'}: ${tr(E.us)}</p>`; }
  else if (sel.on) det = `<h3>${tr(CX_MOTS[id].n)}</h3><p>${tr(CX_MOTS[id].d)}</p>`;
  B.innerHTML = `<div class="cx"><div class="tabs">${tabs.map(([k, n]) => `<button data-tab="${k}" class="${T === k ? 'on' : ''}">${n}</button>`).join('')}<span class="sub" style="margin-left:auto">${items.filter(i => i.on).length}/${items.length}</span></div>
   <div class="cxb"><div class="cxl">${items.map(i => `<button data-id="${i.id}" class="${i.id === id ? 'on' : ''}${i.on ? '' : ' lk'}">${i.on ? i.n : '???'}</button>`).join('')}</div><div class="cxd">${det}</div></div></div>`;
  B.onclick = e => { const t = e.target.closest('[data-tab],[data-id]'); if (!t) return; if (t.dataset.tab) cxSel = { tab: t.dataset.tab, id: null }; else cxSel.id = t.dataset.id; AU.p('ui'); renderCodexM(B); };
}
PANELS.codex = { t: 'codex', r: renderCodexM, key: 'KeyC', o: 5, id: 'pcx', sub: () => 'C' };

/* ----- Inventari: s'hi afegeixen les peces fetes i la que hi ha als cavallets ----- */
const invT7 = PANELS.inv.r;
PANELS.inv.r = B => {
  invT7(B); if (P.encarrec < 3 && !P.peces.length) return;
  const es = OPT.lang === 'es', d = B.querySelector('.help');
  const fila = r => { const l = P.peces.filter(p => p.r === r), q = l.length ? Math.round(l.reduce((s, p) => s + p.q, 0) / l.length) : 0, v = l.filter(p => p.v).length;
    return `<tr><td><b>${tr(RECEPTES[r].n)}</b></td><td>${l.length} / ${RECEPTES[r].cal}</td><td>${l.length ? q : '—'}</td><td>${v ? v + (es ? ' de madera verde' : ' de fusta verda') : ''}</td></tr>`; };
  d.insertAdjacentHTML('beforeend', `<br><br><b>${es ? 'Piezas de la balsa' : 'Peces del rai'}</b><table style="width:100%;border-collapse:collapse;margin:4px 0 2px;text-align:left"><tr style="opacity:.7"><td>${es ? 'Pieza' : 'Peça'}</td><td>${es ? 'Hechas' : 'Fetes'}</td><td>${es ? 'Calidad' : 'Qualitat'}</td><td></td></tr>${Object.keys(RECEPTES).map(fila).join('')}</table>
    ${P.banc ? `<small>${es ? 'En los caballetes' : 'Als cavallets'}: ${tr(RECEPTES[P.banc.r].n)} (${es ? 'a medias' : 'a mig fer'})</small><br>` : ''}<small>${es ? 'Còdex: pulsa C.' : 'Còdex: prem C.'}</small>`);
};
