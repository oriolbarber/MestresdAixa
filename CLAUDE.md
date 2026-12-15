# Instruccions per a Claude

- **Llegeix primer `PROJECTE.md`**: hi ha el mapa dels mòduls, els ganxos d'extensió, les receptes i el full de ruta. No cal analitzar tot el codi.
- Respon en **català**, de manera directa i concisa. Avisa de les decisions de disseny i, quan canviïs alguna cosa visible, explica-ho amb un abans/després breu.
- Edita només `src/`. Compila amb `node build.js` (genera `dist/grymbel.html` i `docs/grymbel/index.html`).
- Canvis petits i localitzats: toca només el mòdul necessari, no reescriguis fitxers sencers.
- Contingut nou com a dades (`IT`, `EN`, `CL`, `LORE`…) i ganxos (`EAI`, `EACT`, `HSK`…), no com a codi nou al nucli.
- No trenquis les partides desades: camps nous a `newPlayer()` i a `migrateSave()`.
- Proves: `python3 test/multi.py test/escenaris/<fitxer>.json` (Playwright + Chrome). Fes captures només del que canvia.
