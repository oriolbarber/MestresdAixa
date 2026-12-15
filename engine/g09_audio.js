/* ==========================================================================
   g09 · SO: sintetitzador WebAudio (efectes, ambient nocturn i música generativa)
   ========================================================================== */
const AU = {
  c: null, mute: 0, mood: 'title', next: 0, step: 0, last: {}, ch: 0,
  init() {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; }
    try {
      const c = this.c = new (window.AudioContext || window.webkitAudioContext)();
      this.m = c.createGain(); this.m.connect(c.destination); this.sfx = c.createGain(); this.sfx.connect(this.m); this.mus = c.createGain(); this.mus.connect(this.m);
      const L = c.sampleRate * 2.6 | 0, b = c.createBuffer(2, L, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 2.6); }
      this.rev = c.createConvolver(); this.rev.buffer = b; this.revG = c.createGain(); this.revG.gain.value = .32; this.rev.connect(this.revG); this.revG.connect(this.m);
      this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const nd = this.nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      const w = c.createBufferSource(); w.buffer = this.nb; w.loop = true; const wf = c.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 380; const wg = c.createGain(); wg.gain.value = .05; const lf = c.createOscillator(), lg = c.createGain(); lf.frequency.value = .07; lg.gain.value = .035; lf.connect(lg); lg.connect(wg.gain); w.connect(wf); wf.connect(wg); wg.connect(this.sfx); w.start(); lf.start(); this.wind = wg;
      this.vol(); this.next = c.currentTime + .2; setInterval(() => this.tick(), 90);
    } catch (e) { this.c = null; }
  },
  vol() { if (!this.c) return; this.sfx.gain.value = this.mute ? 0 : OPT.vol * .9; this.mus.gain.value = this.mute ? 0 : OPT.mus * .55; },
  env(g, t, a, d, v) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); },
  tone(f, type, t, a, d, v, o = {}) { const c = this.c, os = c.createOscillator(), g = c.createGain(); os.type = type; os.frequency.setValueAtTime(f, t); if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, t + a + d); if (o.det) os.detune.value = o.det; this.env(g, t, a, d, v); let n = os; if (o.lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; os.connect(fl); n = fl; } n.connect(g); g.connect(o.dest || this.sfx); if (o.rv) g.connect(this.rev); os.start(t); os.stop(t + a + d + .05); },
  noise(t, d, v, ft, f, o = {}) { const c = this.c, s = c.createBufferSource(); s.buffer = this.nb; const fl = c.createBiquadFilter(); fl.type = ft; fl.frequency.setValueAtTime(f, t); if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t + d); fl.Q.value = o.q || 1; const g = c.createGain(); this.env(g, t, o.a || .004, d, v); s.connect(fl); fl.connect(g); g.connect(o.dest || this.sfx); if (o.rv) g.connect(this.rev); s.start(t, Math.random() * .5); s.stop(t + d + .1); },
  p(n) {
    if (!this.c || this.mute) return; const t = this.c.currentTime; if (this.last[n] && t - this.last[n] < .035) return; this.last[n] = t; const T = (f, ty, a, d, v, o) => this.tone(f, ty, t + (o && o.at || 0), a, d, v, o), N = (d, v, ft, f, o) => this.noise(t + (o && o.at || 0), d, v, ft, f, o);
    switch (n) {
      case 'swing': N(.16, .22, 'bandpass', 900, { f2: 2800, q: 2 }); break; case 'swingH': N(.28, .3, 'bandpass', 500, { f2: 1800, q: 1.5 }); break; case 'whoosh': N(.12, .08, 'bandpass', 1500, { f2: 900 }); break;
      case 'hit': T(140, 'sine', .002, .12, .5, { f2: 50 }); N(.08, .35, 'lowpass', 2200); break; case 'crit': T(160, 'sine', .002, .16, .6, { f2: 45 }); N(.1, .4, 'lowpass', 3000); T(1600, 'square', .001, .12, .06, { rv: 1 }); break;
      case 'block': T(620, 'square', .001, .1, .12, { f2: 420 }); T(930, 'square', .001, .08, .08); N(.06, .25, 'highpass', 3000); break;
      case 'parry': T(1240, 'triangle', .001, .5, .25, { rv: 1 }); T(1860, 'sine', .001, .7, .15, { rv: 1 }); N(.05, .3, 'highpass', 4000); break;
      case 'hurt': T(110, 'sawtooth', .005, .2, .18, { f2: 60, lp: 900 }); N(.15, .25, 'lowpass', 700); break;
      case 'die': T(220, 'sine', .01, .6, .15, { f2: 70, rv: 1 }); N(.4, .12, 'bandpass', 600, { f2: 200 }); break;
      case 'magic': T(440, 'sine', .02, .5, .2, { f2: 1320, rv: 1 }); T(660, 'triangle', .02, .4, .1, { f2: 1760, rv: 1 }); break;
      case 'magic2': T(300, 'sawtooth', .02, .4, .07, { f2: 900, lp: 1600, rv: 1 }); break;
      case 'ult': T(220, 'sawtooth', .05, 1.2, .15, { f2: 880, lp: 2000, rv: 1 }); T(330, 'sine', .05, 1.2, .2, { f2: 1320, rv: 1 }); N(1, .2, 'bandpass', 400, { f2: 3000, rv: 1 }); break;
      case 'boom': T(90, 'sine', .002, .5, .7, { f2: 30 }); N(.5, .45, 'lowpass', 900, { f2: 120 }); break;
      case 'lvl': [523, 659, 784, 1047].forEach((f, i) => T(f, 'triangle', .01, .6, .18, { at: i * .09, rv: 1 })); break;
      case 'quest': [392, 523, 659].forEach((f, i) => T(f, 'triangle', .01, .7, .16, { at: i * .14, rv: 1 })); break;
      case 'frag': [659, 784, 988, 1319, 1568].forEach((f, i) => T(f, 'sine', .01, 1.4, .16, { at: i * .12, rv: 1 })); N(1.5, .08, 'highpass', 6000, { rv: 1 }); break;
      case 'coin': T(1318, 'square', .001, .06, .05); T(1760, 'square', .001, .12, .05, { at: .05 }); break;
      case 'pick': T(880, 'triangle', .005, .12, .12); T(1320, 'triangle', .005, .15, .1, { at: .06 }); break;
      case 'epic': [523, 784, 1047, 1568].forEach((f, i) => T(f, 'triangle', .01, .8, .14, { at: i * .07, rv: 1 })); break;
      case 'chest': T(140, 'sawtooth', .02, .35, .08, { f2: 90, lp: 600 }); [784, 988, 1175].forEach((f, i) => T(f, 'triangle', .01, .5, .12, { at: .3 + i * .08, rv: 1 })); break;
      case 'equip': N(.08, .2, 'bandpass', 2500, { q: 3 }); T(400, 'square', .001, .06, .06); break; case 'eat': N(.15, .15, 'bandpass', 900, { q: 4 }); N(.12, .12, 'bandpass', 1200, { q: 4, at: .15 }); break;
      case 'fireup': N(.8, .3, 'lowpass', 300, { f2: 3000, a: .2 }); break; case 'rest': [392, 494, 587].forEach((f, i) => T(f, 'sine', .3, 1.6, .12, { at: i * .25, rv: 1 })); break;
      case 'travel': T(200, 'sine', .3, 1, .2, { f2: 1600, rv: 1 }); N(1, .15, 'bandpass', 500, { f2: 4000, rv: 1 }); break;
      case 'gate': T(60, 'sawtooth', .3, 2.8, .2, { lp: 300 }); N(3, .3, 'lowpass', 400, { a: .3 }); break;
      case 'deny': T(200, 'square', .001, .12, .08); T(150, 'square', .001, .15, .08, { at: .1 }); break; case 'ui': T(700, 'sine', .001, .05, .06); break; case 'page': N(.08, .05, 'highpass', 3000); break;
      case 'blip': T(500 + Math.random() * 120, 'square', .001, .03, .02, { lp: 1500 }); break; case 'dodge': N(.2, .2, 'bandpass', 600, { f2: 300 }); break;
      case 'bite': N(.1, .3, 'bandpass', 1200, { q: 2 }); T(300, 'sawtooth', .005, .1, .08, { f2: 150, lp: 1000 }); break; case 'bow': T(180, 'triangle', .001, .12, .15, { f2: 90 }); N(.1, .1, 'highpass', 2500); break;
      case 'alert': T(240, 'sawtooth', .01, .2, .05, { f2: 180, lp: 800 }); break;
      case 'howl': T(380, 'sine', .4, 1.8, .14, { f2: 620, rv: 1 }); T(390, 'sine', .4, 1.8, .08, { f2: 640, rv: 1 }); break;
      case 'roar': T(80, 'sawtooth', .05, 1.2, .3, { f2: 50, lp: 700, rv: 1 }); N(1.2, .3, 'bandpass', 300, { f2: 120, rv: 1 }); break;
      case 'death': T(196, 'sawtooth', .1, 2.5, .18, { f2: 49, lp: 800, rv: 1 }); T(233, 'sine', .1, 2.5, .15, { f2: 58, rv: 1 }); break;
      case 'anvil': T(1400, 'square', .001, .25, .1, { rv: 1 }); T(2100, 'sine', .001, .4, .08, { rv: 1 }); N(.05, .3, 'highpass', 5000); break;
      /* interfície GRYMBEL */
      case 'hover': T(1800, 'sine', .001, .05, .025, { f2: 2200 }); break;
      case 'select': N(.5, .18, 'bandpass', 400, { f2: 2400, a: .02, rv: 1 }); T(196, 'sine', .01, 1.2, .16, { rv: 1 }); T(294, 'triangle', .01, 1.2, .08, { rv: 1, at: .05 }); break;
      case 'charged': T(880, 'sine', .005, .3, .12, { f2: 1760, rv: 1 }); T(1320, 'triangle', .005, .25, .06, { at: .05 }); break;
      case 'lore': [440, 554, 659].forEach((f, i) => T(f, 'sine', .05, 1.6, .08, { at: i * .18, rv: 1 })); N(1.2, .05, 'bandpass', 3000, { rv: 1 }); break;
      case 'thunder': N(2.8, .55, 'lowpass', 180, { f2: 60, a: .05 }); N(.25, .35, 'lowpass', 1200, { f2: 300 }); T(45, 'sine', .02, 2.4, .25, { f2: 30 }); break;
      case 'teleport': N(.3, .3, 'bandpass', 3000, { f2: 400 }); T(1200, 'sine', .002, .25, .1, { f2: 200 }); break;
      case 'summon': T(110, 'sawtooth', .2, 1.2, .1, { f2: 55, lp: 600, rv: 1 }); T(165, 'sawtooth', .2, 1.2, .06, { f2: 82, lp: 600, rv: 1 }); break;
      case 'lava': N(.6, .18, 'lowpass', 500, { f2: 150 }); T(60, 'sine', .02, .6, .2, { f2: 40 }); break;
      case 'screech': T(1600, 'sawtooth', .01, .35, .05, { f2: 700, lp: 3000 }); T(1900, 'square', .01, .3, .03, { f2: 900, lp: 2500 }); break;
      /* herois: habilitat (Q) i suprema (U) */
      case 'arcQ': T(660, 'sine', .01, .6, .14, { f2: 330, rv: 1 }); T(990, 'triangle', .01, .5, .07, { rv: 1 }); N(.4, .08, 'bandpass', 4000, { rv: 1 }); break;
      case 'arcU': [262, 330, 392, 523].forEach((f, i) => T(f, 'triangle', .05, 1.8, .1, { at: i * .1, rv: 1 })); T(131, 'sine', .2, 2, .2, { rv: 1 }); break;
      case 'arcHit': T(1047, 'sine', .001, .3, .1, { rv: 1 }); N(.2, .2, 'highpass', 3000); break;
      case 'warQ': N(.5, .35, 'lowpass', 600, { f2: 200 }); T(70, 'sawtooth', .01, .4, .2, { f2: 45, lp: 500 }); break;
      case 'warU': T(55, 'sawtooth', .3, 1.2, .25, { f2: 35, lp: 400, rv: 1 }); N(1, .35, 'lowpass', 300, { a: .3 }); break;
      case 'lifeQ': T(523, 'sine', .1, 1.2, .1, { rv: 1 }); T(784, 'sine', .15, 1.2, .07, { rv: 1 }); N(.8, .06, 'bandpass', 1500, { a: .2 }); break;
      case 'lifeU': [392, 494, 587, 784].forEach((f, i) => T(f, 'sine', .1, 2, .08, { at: i * .15, rv: 1 })); N(1.6, .12, 'lowpass', 500, { a: .4 }); break;
      case 'hexQ': T(220, 'sawtooth', .01, .5, .08, { f2: 880, lp: 2400, rv: 1 }); N(.3, .2, 'bandpass', 2000, { f2: 600 }); break;
      case 'hexU': T(110, 'sawtooth', .4, 1.6, .12, { f2: 330, lp: 1200, rv: 1 }); T(116, 'sawtooth', .4, 1.6, .1, { f2: 349, lp: 1200, rv: 1 }); N(1.5, .15, 'bandpass', 800, { a: .5, rv: 1 }); break;
      case 'umbQ': N(.25, .3, 'bandpass', 5000, { f2: 500 }); T(400, 'sine', .002, .2, .1, { f2: 80 }); break;
      case 'umbU': T(73, 'sawtooth', .5, 2.2, .18, { f2: 49, lp: 500, rv: 1 }); [587, 554, 523].forEach((f, i) => T(f, 'sine', .05, 1, .05, { at: .3 + i * .25, rv: 1 })); break;
    }
  },
  music(m) { if (this.mood === m) return; this.mood = m; this.step = 0; },
  // abaixa la música (pausa, diàlegs) i la torna a pujar
  duck(on) { if (!this.c) return; const t = this.c.currentTime; this.mus.gain.cancelScheduledValues(t); this.mus.gain.setTargetAtTime(this.mute ? 0 : OPT.mus * .55 * (on ? .3 : 1), t, .15); },
  tick() {
    if (!this.c || this.c.state !== 'running') return; const c = this.c, now = c.currentTime;
    // ambient: grills, òliba, cruixit del foc
    if (!this.mute && P && mode === 'play') {
      if (!DAWN.v && Math.random() < .06) { const f = 4200 + Math.random() * 600; for (let i = 0; i < 3; i++) this.tone(f, 'sine', now + i * .06, .005, .03, .012); }
      if (!DAWN.v && Math.random() < .004) { this.tone(390, 'sine', now, .05, .35, .05, { rv: 1, f2: 360 }); this.tone(330, 'sine', now + .5, .05, .5, .05, { rv: 1, f2: 310 }); }
      if (DAWN.v && Math.random() < .05) this.tone(2400 + Math.random() * 1200, 'sine', now, .01, .08, .03, { f2: 3000 + Math.random() * 800 });
      let bd = 99; for (const b of BONF) if (b.lit) bd = Math.min(bd, hyp(b.x - P.x, b.z - P.z)); if (bd < 14 && Math.random() < .5) this.noise(now + Math.random() * .08, .02, .12 * (1 - bd / 14), 'highpass', 2500);
      this.wind.gain.value = .04 + (P.y > 15 ? .05 : 0) + (typeof WTH !== 'undefined' ? WTH.r * .07 : 0);
      if (typeof WTH !== 'undefined' && WTH.r > .05) for (let i = 0; i < 3; i++) this.noise(now + Math.random() * .09, .03, .05 * WTH.r, 'highpass', 3500 + Math.random() * 3000);
    }
    // música generativa
    const m = this.mood, boss = m === 'boss', dawn = m === 'dawn', ash = m === 'ash', crypt = m === 'crypt', sel = m === 'select', bt = boss ? .21 : ash ? .42 : crypt ? .6 : sel ? .55 : .5;
    const prog = ash ? [[45, 48, 52], [44, 48, 51], [41, 45, 48], [40, 44, 47]] : crypt ? [[47, 50, 54], [48, 51, 55], [43, 47, 50], [42, 46, 49]] : sel ? [[50, 53, 57], [55, 58, 62], [46, 50, 53], [45, 49, 52]] : boss ? [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]] : dawn ? [[50, 54, 57], [45, 49, 52], [47, 50, 54], [43, 47, 50]] : [[50, 53, 57], [46, 50, 53], [41, 45, 48], [48, 52, 55]];
    const hz = n => 440 * Math.pow(2, (n - 69) / 12);
    while (this.next < now + .35) {
      const t = this.next, s = this.step, bar = (s / 16 | 0) % 4, ch = prog[bar], D = this.mus;
      if (s % 16 === 0) { ch.forEach((n, i) => { this.tone(hz(n), 'sawtooth', t, boss ? .2 : 1.6, boss ? 3 : 7, boss ? .035 : .028, { lp: boss ? 1400 : 800, det: (i - 1) * 7, dest: D, rv: 1 }); }); this.tone(hz(ch[0] - 24), 'sine', t, .5, boss ? 3 : 7, .09, { dest: D }); }
      if (!boss && (s % 2 === 0) && Math.random() < (dawn ? .55 : .32)) { const n = ch[Math.random() * 3 | 0] + (Math.random() < .5 ? 12 : 24); this.tone(hz(n), dawn ? 'sine' : 'triangle', t, .005, dawn ? 1.6 : 1.2, .045, { dest: D, rv: 1 }); }
      if (ash && s % 8 === 0) this.tone(55, 'sine', t, .01, .5, .22, { f2: 35, dest: D }); if (ash && s % 8 === 6) this.noise(t, .12, .1, 'bandpass', 900, { dest: D });
      if (crypt && s % 16 === 8) this.tone(hz(ch[2] + 24), 'sine', t, .3, 3, .02, { dest: D, rv: 1 }); if (sel && s % 32 === 0) this.tone(hz(ch[0] - 12), 'sine', t, 1, 6, .08, { dest: D, rv: 1 });
      if (boss) { if (s % 4 === 0) this.tone(110, 'sine', t, .002, .25, .4, { f2: 40, dest: D }); if (s % 8 === 4) this.noise(t, .18, .22, 'bandpass', 1800, { dest: D }); if (s % 2 === 0) this.tone(hz(ch[0] - 12), 'sawtooth', t, .005, .18, .06, { lp: 900, dest: D }); if (s % 16 === 14) this.noise(t, .1, .12, 'highpass', 5000, { dest: D }); }
      this.next += bt / 2; this.step++;
    }
  }
};
