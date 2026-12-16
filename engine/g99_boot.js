// ganxos de prova (?test): el que és del motor; el joc i els mòduls hi afegeixen el seu amb hook('vm', () => ({ … }))
window.VM = { get PRL() { return PR; }, autosave, LOOT: () => LOOT, inst, weapon, MB, poseBi, hemi, moonL, tick, startGame, toTitle, openPanel, closePanel, get P() { return P; }, get E() { return E; }, get mode() { return mode; }, set mode(v) { mode = v; }, H, cam, sc, ren, OPT, applyOpt, setCam: (x, y, z, lx, ly, lz) => { cam.position.set(x, y, z); cam.lookAt(lx, ly, lz); }, setYaw: v => { cyaw = v; camSnap = 1; }, setPitch: v => cpitch = v, renderFrame, updWorldVis, NPCS, CH, Q: () => Q, interact, advDlg, DLG, AU, ZONES, give, TELE, PR, IT, CL, use, pause, applyPreset, PERF, HOOK };
for (const f of HOOK.vm || []) Object.defineProperties(window.VM, Object.getOwnPropertyDescriptors(f()));
/* ===== ARRENCADA (sempre l'últim fitxer) ===== */
init().catch(err => { console.error(err); $('ltx').textContent = 'Error: ' + err.message; });
