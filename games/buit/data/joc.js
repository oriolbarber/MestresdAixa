/* ==========================================================================
   JOC BUIT · DADES: tot el que el motor demana al joc (vegeu PROJECTE.md, «Contracte del joc»)
   Un joc de prova sense combat ni contingut: un caminant, cap objecte i un món pla.
   ========================================================================== */
const SAVE_KEY = 'buit_save', SAVE_OLD = 'buit_save_old', OPT_KEY = 'buit_opt', OPT_OLD = 'buit_opt_old', EXPORT_FILE = 'joc-buit-partida.json';
const IT = {}, BOSS_LOOT = [], LEG_LOOT = [], SHOP = []; // objectes, botí i botiga: cap
const CL = { caminant: { n: ['Caminant', 'Caminante'], hp: 100, mp: 0, sp: 100, v: 6, c: 0x7fa8d0 } };
// món: sense zones amb nom, camins, aigua ni clarianes
const ZONES = [], PATHS = [], SEGS = [], WATERS = [], CLEAR = [];
const ZONE_FOREST = { n: ['La Prada', 'La Pradera'], s: ['Un món buit per provar el motor', 'Un mundo vacío para probar el motor'] }, ZONE_MOUNT = ZONE_FOREST;
// missions: cap
const npcMark = () => false, objLines = () => [], target = () => null;
const migrateSave = s => s && s.v === 3 && CL[s.cls] ? s : null;
