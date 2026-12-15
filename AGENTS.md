# AGENTS.md · Instruccions per a agents de codi (Codex, Claude…)

## Abans de res
1. **Llegeix `PROJECTE.md`** (mapa dels mòduls, ganxos d'extensió, receptes, full de ruta). No analitzis tot el codi.
2. Si la tasca és del joc nou de fusteria, llegeix també `disseny/mestres-daixa.md`.
3. La llista de tasques i el seu ordre és a `TASQUES.md`. Fes **una sola tasca per vegada**.

## Entorn
- Configuració: `./scripts/setup.sh` (npm ci, Playwright + Chromium, compilació).
- Compilar: `node build.js grymbel` → genera `dist/grymbel.html` i `docs/grymbel/index.html`. L'ordre de càrrega és a `games/grymbel/game.json`.
- Prova mínima: `python3 test/load.py` ha d'imprimir `[..., True, True]` sense `pageerror`.
- Escenaris amb captures: `python3 test/multi.py test/escenaris/<fitxer>.json` (les captures van a `test/*.png`, que no es pugen).

## Regles
- Idioma: tota la interfície en **català** (i castellà com a segona llengua: parells `['ca', 'es']` amb `tr()`). Comentaris del codi en català.
- Edita només `engine/`, `modules/`, `games/` (i els documents). El motor (`engine/`) no ha de nomenar res d'un joc concret. **No editis `dist/`**. `docs/grymbel/index.html` sí que es puja, però només el genera `build.js`.
- Canvis petits i localitzats. No reescriguis fitxers sencers ni canviïs l'estil del codi existent (compacte, sense framework, ES2020, tot dins d'un IIFE).
- Contingut nou com a **dades** (`IT`, `EN`, `CL`, `ZONES`, `LORE`…) i **ganxos** (`EAI`, `EACT`, `HSK`, `HUL`, `BOSSX`, `POSEX`…), no com a codi nou al nucli.
- **No trenquis les partides desades**: camps nous a `newPlayer()` i a `migrateSave()` (`engine/g07_story.js`).
- Res que necessiti connexió: sense CDN, sense fonts externes, sense peticions de xarxa. El resultat ha de ser **un sol HTML que funcioni sense connexió**.
- Cap botó decoratiu: tot el que es veu ha de funcionar.
- Accions destructives (esborrar partida, etc.) sempre amb confirmació lliscant (`slider()`).
- No afegeixis dependències noves sense justificar-ho a la PR.

## En acabar una tasca
- `node build.js grymbel` i `python3 test/load.py` sense errors.
- Marca la tasca a `TASQUES.md` i, si canvia l'arquitectura, actualitza `PROJECTE.md`.
- Missatge de commit i descripció de la PR en català: què canvia, abans/després, decisions de disseny preses.
