# Tasques

Una tasca = una sessió = una PR. Fes-les **per ordre**. Cada tasca té un **encàrrec** que es pot enganxar tal qual a l'agent.
Marca amb `[x]` en acabar.

---

## Fase 1 · Consolidar
- [x] **T0** · Repositori, `PROJECTE.md`, `AGENTS.md`, mode de rendiment
- [ ] **T1** · Correccions de les proves a classe *(l'Oriol hi afegeix la llista)*

---

## Fase 2 · Separar motor i contingut

### [x] T2 · Inventari del que és «motor» i el que és «GRYMBEL»
> Llegeix `PROJECTE.md`. Sense canviar cap codi, fes un document `disseny/fase2-inventari.md` que classifiqui
> cada funció i taula de `src/` en: **motor** (reutilitzable per qualsevol joc), **combat** (mòdul opcional)
> o **contingut de GRYMBEL**. Indica les dependències creuades problemàtiques (el motor que crida coses de GRYMBEL).
> Acaba amb una proposta d'estructura de carpetes. No toquis `src/`.

**Fet quan:** el document existeix i l'Oriol l'ha revisat.
→ **Fet** (15/12/2026): `disseny/fase2-inventari.md`, revisat per l'Oriol.

### [x] T3 · Estructura de carpetes i build per joc
> Segons `disseny/fase2-inventari.md`, reorganitza en `engine/`, `modules/combat/` i `games/grymbel/`
> (mou fitxers, no reescriguis la lògica). Adapta `build.js` perquè funcioni com `node build.js grymbel`
> i generi `dist/grymbel.html` i `docs/grymbel/index.html` com ara. Cada joc té un `game.json` que diu quins
> mòduls carrega i en quin ordre.

**Fet quan:** `node build.js grymbel` produeix un joc **idèntic en comportament**; `python3 test/load.py` passa;
els escenaris de `test/escenaris/` funcionen.

### T3b · Partir els fitxers mixtos *(proposada a la T3)*
> La T3 només ha mogut fitxers sencers (pas a de `disseny/fase2-inventari.md` §3). Ara parteix els fitxers mixtos
> seguint l'inventari: `g06` → `engine/` + `modules/combat/`; parts de GRYMBEL de `g03`, `g04`, `g05`, `g07`, `g08`, `g10`
> → `games/grymbel/`. Mou blocs sencers de codi, no reescriguis la lògica. Mantén l'ordre de càrrega a `game.json`.

**Fet quan:** `modules/combat/` només té combat, `games/grymbel/` té tots els llocs, models i història de GRYMBEL;
a `dist/grymbel.js` només canvien l'ordre dels blocs i les capçaleres, no el contingut; `test/load.py` i els escenaris passen.

### T4 · Treure dades del codi
> Mou les taules de contingut de GRYMBEL (`IT`, `CL`, `EN`, `ZONES`, `LORE`, `BEST`, `TAL`, missions) a fitxers
> de dades dins `games/grymbel/data/`. El motor les rep, no les defineix. Mantén els noms de variable globals
> perquè la resta del codi no canviï.

**Fet quan:** al motor no queda cap nom propi de GRYMBEL (cerca «Aldric», «Morgana», «Ignàrok»… a `engine/`).

### T5 · Joc buit de prova
> Crea `games/buit/` amb el mínim per arrencar el motor: un terreny pla, el jugador que camina, menú, ajustos
> i desar. Sense combat. Serveix per comprovar que el motor és independent.

**Fet quan:** `node build.js buit` genera un HTML que s'obre sense errors i on es pot caminar.

---

## Fase 3 · Mestres d'Aixa (MVP)
Llegeix abans `disseny/mestres-daixa.md`. **Abans de T6, l'Oriol ha de respondre les preguntes obertes del §10.**

### T6 · Món: bosc, platja i drassana
> A partir de `games/buit/`, crea `games/mestres-daixa/`: un tros de costa amb bosc, platja i una drassana
> (cobert, grada d'avarar, banc de treball). Arbres de 3 espècies (pi, roure, om) que es distingeixen a simple vista.

### T7 · Tala i troncs
> Interacció amb els arbres amb la destral: l'arbre cau, queda un tronc de l'espècie corresponent que es pot recollir.
> Inventari de fustes (espècie, quantitat, estat: verda/seca).

### T8 · Serrar i fer peces
> Al banc de serrar: tronc → taulons o peces. Receptes com a dades. Còdex amb fitxa de cada fusta i eina.

### T9 · Muntatge del rai i del bot
> A la grada, muntatge per passos en l'ordre real (quilla → roda i codast → quadernes → folre). Cada peça es veu
> col·locada al model 3D. La fusta triada afecta les estadístiques del vaixell.

### T10 · Prova al mar
> Avarar el vaixell i fer una prova curta: flota, va recte, fa aigua o no, segons les estadístiques.
> (Es pot reaprofitar la física del simulador de patí de vela.)

---

## Com escriure tasques noves
- Un objectiu, petit, que es pugui provar.
- Diu **què** cal fer i **com saber que està fet**, no com programar-ho.
- Si toca dades de fusteria, que l'Oriol les validi abans.
