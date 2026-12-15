/* ==========================================================================
   g14 · RENDIMENT
   Perfils de gràfics, detecció d'ordinadors febles al primer inici i
   ajust automàtic de la qualitat quan els FPS es mantenen baixos.
   ========================================================================== */
const PRESETS = {
  inst: { n: ['Institut', 'Instituto'], d: ['Per a ordinadors modestos', 'Para ordenadores modestos'], o: { q: 0, res: .75, shd: 0, bloom: 0, dist: .8, weather: 0 } },
  eq: { n: ['Equilibrat', 'Equilibrado'], d: ['Bon aspecte i fluïdesa', 'Buen aspecto y fluidez'], o: { q: 1, res: 1, shd: 1, bloom: 1, dist: 1, weather: 1 } },
  max: { n: ['Màxim', 'Máximo'], d: ['Ordinadors potents', 'Ordenadores potentes'], o: { q: 2, res: 1, shd: 1, bloom: 1, dist: 1.3, weather: 1 } },
};
const curPreset = () => Object.keys(PRESETS).find(k => Object.entries(PRESETS[k].o).every(([o, v]) => OPT[o] === v)) || null;
function presetRow() { const c = curPreset();
  return `<div class="r pre"><span>${OPT.lang === 'es' ? 'Perfil' : 'Perfil'}${c ? '' : ` <small>(${OPT.lang === 'es' ? 'personalizado' : 'personalitzat'})</small>`}</span><span class="pres">${Object.entries(PRESETS).map(([k, p]) => `<button data-pre="${k}" class="${c === k ? 'on' : ''}"><b>${tr(p.n)}</b><small>${tr(p.d)}</small></button>`).join('')}</span></div>`; }
function applyPreset(k) { Object.assign(OPT, PRESETS[k].o); PERF.steps = 0; applyOpt(); }
/* ordinador feble? (renderitzat per programari o GPU integrada antiga) */
function weakGPU() { try { const gl = ren.getContext(), ex = gl.getExtension('WEBGL_debug_renderer_info'), s = ex ? gl.getParameter(ex.UNMASKED_RENDERER_WEBGL) : '';
  return /swiftshader|llvmpipe|software|microsoft basic|mali-4|adreno \(tm\) [34]\d\d|intel\(r\) (hd|uhd) graphics( [2-6]\d\d\b)?$/i.test(s) || (navigator.hardwareConcurrency || 4) <= 2; } catch (e) { return false; } }
if (FIRST_RUN && !TEST && weakGPU()) Object.assign(OPT, PRESETS.inst.o);
/* ajust automàtic: mesura els FPS reals en finestres de 6 s mentre es juga */
const PERF = { n: 0, t: 0, wait: 10, steps: 0 };
const PERF_STEPS = [
  [() => OPT.bloom, () => OPT.bloom = 0, ['efectes de resplendor', 'efectos de resplandor']],
  [() => OPT.q > 1, () => OPT.q = 1, ['qualitat mitjana', 'calidad media']],
  [() => OPT.shd, () => OPT.shd = 0, ['ombres', 'sombras']],
  [() => OPT.q > 0, () => OPT.q = 0, ['qualitat baixa', 'calidad baja']],
  [() => OPT.weather, () => OPT.weather = 0, ['clima dinàmic', 'clima dinámico']],
  [() => OPT.res > .75, () => OPT.res = .75, ['resolució al 75 %', 'resolución al 75 %']],
  [() => OPT.dist > .8, () => OPT.dist = .8, ['distància de dibuix', 'distancia de dibujo']],
  [() => OPT.res > .5, () => OPT.res = .5, ['resolució al 50 %', 'resolución al 50 %']],
];
function perfTick(realDt) {
  if (!OPT.autoq || mode !== 'play' || document.hidden || realDt > 1.5) return;
  if (PERF.wait > 0) { PERF.wait -= realDt; return; }
  PERF.n++; PERF.t += realDt; if (PERF.t < 6) return;
  const fps = PERF.n / PERF.t; PERF.n = PERF.t = 0; if (fps >= 26) return;
  const st = PERF_STEPS.find(s => s[0]()); if (!st) return;
  st[1](); PERF.steps++; PERF.wait = 4; applyOpt(); saveOpt();
  say(OPT.lang === 'es' ? `Va lento (${Math.round(fps)} fps): he bajado ${st[2][1]}. Puedes cambiarlo en Ajustes → Gráficos.` : `Va lent (${Math.round(fps)} fps): he baixat ${st[2][0]}. Ho pots canviar a Ajustos → Gràfics.`, 5);
}
