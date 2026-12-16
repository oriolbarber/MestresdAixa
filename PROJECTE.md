# GRYMBEL · Mapa del projecte

> **Llegeix això primer.** Aquest fitxer és el punt d'entrada per a qualsevol sessió nova (persona o IA).
> Explica com està fet el joc, on és cada cosa i què toca fer després, perquè no calgui tornar a analitzar tot el codi.
>
> Altres documents: `AGENTS.md` (regles per a agents de codi) · `TASQUES.md` (tasques per ordre) · `disseny/mestres-daixa.md` (joc de fusteria).

**Què és:** RPG d'acció 3D de fantasia fosca, en català i castellà, fet amb Three.js.
Neix del *Vhal-Morn 3D* d'un alumne de l'Institut Els Tres Turons (Arenys de Mar).
**Lliurament:** un sol fitxer `dist/grymbel.html` (~1,3 MB) que funciona sense connexió.
**Versió actual:** 1.1 (desembre 2026).
**Repositori:** `github.com/oriolbarber/MestresdAixa` · **Web:** GitHub Pages des de la carpeta `docs/` (`docs/index.html` portada, `docs/grymbel/` el joc).

---

## 1. Com es treballa

```bash
./scripts/setup.sh   # una sola vegada: dependències, Playwright i primera compilació
node build.js grymbel   # munta dist/grymbel.html i docs/grymbel/index.html (sense paràmetre també fa grymbel)
```

- **No editis mai `dist/`**: es regenera sencer. El codi és a `engine/`, `modules/` i `games/`.
- El codi està repartit en tres carpetes (fase 2, T3 i T3b):
  - `engine/` · **motor** (`template.html`, `style.css`, `vendor.js` i els `gNN_*.js` del nucli).
  - `modules/combat/` · **mòdul de combat** (`g05_armor`, `g06_combat`, `g07_death`, `g08_ui`, `g10_lock`).
  - `games/grymbel/` · **contingut de GRYMBEL** (`g03`–`g08`, `g10`: les parts de joc de cada fitxer; `g11`–`g13`) i el seu `game.json`.
- Un mateix número `gNN` pot tenir fins a tres trossos: `engine/gNN_*.js` → `modules/combat/gNN_*.js` → `games/grymbel/gNN_*.js`,
  carregats en aquest ordre i un darrere l'altre (T3b). Ex.: `engine/g03_world.js` fa el terreny i `games/grymbel/g03_world.js`
  hi posa els llocs, les zones i la forma del mapa de GRYMBEL.
- `games/<joc>/game.json` diu quins mòduls carrega (`modules`), la plantilla, l'estil, les tipografies i
  **l'ordre exacte de càrrega** (`load`). `build.js` els concatena per aquest ordre dins d'un sol bloc
  `(() => { 'use strict'; … })()`. Tots comparteixen el mateix àmbit: una constant de `g03` es veu des de `g13`.
- Per afegir un fitxer nou: crea'l a la carpeta que toqui i afegeix-lo a `load` del `game.json`.
  `build.js` s'atura si un `.js` del motor, d'un mòdul carregat o del joc no surt a `load`.
- **Dades del joc (T4):** les taules de contingut són a `games/<joc>/data/` i es carreguen **abans** del motor
  (`game.json`, al principi de `load`): `joc.js` (claus de desat i d'opcions: `SAVE_KEY`, `SAVE_OLD`, `OPT_KEY`, `OPT_OLD`,
  `EXPORT_FILE`), `objectes.js` (`IT`, `BOSS_LOOT`, `NEWIT`…), `classes.js` (`CL`), `enemics.js` (`EN`, `BOSS_SUB`),
  `zones.js` (`LOC`, `ZONES`, `ASH`, `CRYPT`…), `talents.js` (`TAL`, `BRANCH`), `codex.js` (`BEST`, `LORE`) i `missions.js`
  (`npcMark`, `objLines`, `target`). L'única excepció és `textos.js`, que va just després d'`engine/g01_core.js` i afegeix a `S`
  els textos propis del joc. Els noms globals són els mateixos d'abans. Al motor ja no hi ha cap nom propi de GRYMBEL;
  el títol i la descripció de l'HTML surten de `game.json` (`{{title}}`, `{{htmlTitle}}`, `{{description}}` a la plantilla).
- **Atenció:** a `engine/` encara queden lògica de GRYMBEL i de combat dins de funcions mixtes (`newPlayer`, `hud`,
  `updPlayer`, `tick`, `init`, `interact`, la recollida dels fragments de lluna…), la lluna i l'alba de `g02` i l'ambient de `g09`.
  Això són els ganxos del §2 de `disseny/fase2-inventari.md` (pendent; caldrà per a la T5).
- `engine/template.html` té l'HTML (menús, HUD, panells). `engine/style.css` té tot l'estil. `/*FONTS*/` s'hi substitueix per les tipografies que diu `game.json`.
- La primera compilació genera `dist/vendor.min.js` (Three.js r160 + postprocessat) amb esbuild.

### Regles d'or
1. **Canvis petits i localitzats.** Toca el mòdul que cal, no reescriguis fitxers sencers.
2. **Dades abans que codi.** Un enemic, un objecte o una classe nova és una entrada a una taula, no una funció nova (vegeu §3).
3. **No trenquis les partides desades.** Si afegeixes camps al jugador, posa'ls a `newPlayer()` *i* a `migrateSave()` (`g07`).
4. **Res decoratiu sense funció.** Cada botó ha de fer alguna cosa.
5. **Català primer.** Tot text visible és un parell `['català', 'castellà']` i es mostra amb `tr()`; els textos curts d'interfície van a `T` (`g01`) i es llegeixen amb `_('clau')`.

---

## 2. Mapa dels mòduls (`engine/`, `modules/combat/`, `games/grymbel/`)

On és cada fitxer (T3b): la taula descriu cada `gNN` sencer, però està repartit així:

| `gNN` | `engine/` (motor) | `modules/combat/` | `games/grymbel/` |
|---|---|---|---|
| `g01`, `g02`, `g09`, `g14`, `g99` | tot | — | — |
| `g03` | terreny, aigua, obstacles, vegetació, herba, boira | — | `LOC`, `ZONES`, `PATHS`, `rawH`, `CLEAR`, colors de biomes, bolets, cuques de llum |
| `g04` | kit de peces (`placer`, `flame`, `house`, `lamp`…) | — | fogueres, `buildPlaces`, poble, castell |
| `g05` | `Rig`, `MB`, `hum`, `cape`, `weapon`, cofres | `armorPiece` | tots els `MB.*` de classes, enemics i NPC |
| `g06` | `g06_actor`: estat, FX, jugador base, animació, XP, botí a terra | `g06_combat`: atacs, dany, habilitats, enemics, caps | `TAL`, `BRANCH`, `genSpawns`, `dropFrag` |
| `g07` | diàlegs, NPC, cofres, interacció, objectius, desar | `die`, `respawn` | `STORY`, `talk*`, fogueres, porta, rei, alba, `migrateSave` |
| `g08` | HUD, mapa, panells, inventari, ajustos, pausa, menú | barra d'habilitats, farga, talents | `eat`, `torch`, ajuda, `SEL`, `SKINS` |
| `g10` | bucle, entrada, càmera, `resetWorld`, `init` | `toggleLock` | embarcador, tutorial, plans del títol, `startGame` |
| `g11`–`g13` | — | — | tot |


| Fitxer | Línies | Què hi ha |
|---|---|---|
| `g01_core.js` | 80 | Utilitats (`rr`, `hyp`, `lerp`, `clamp`, `smooth`), `OPT` (opcions), textos `S`, raresa `RAR`, botí `roll()`. Les taules `IT`, `CL`, `EN` són a `games/grymbel/data/` (T4) |
| `g02_engine.js` | 215 | Renderitzador, escena, càmera, llums, boira (`setFog`), materials compartits `MAT`, cel, aigua, partícules, postprocessat (bloom + gradació), `setView()` |
| `g03_world.js` | 331 | **Terreny** (`rawH`, `genHeight`, `H(x,z)`), biomes `BIO`, aigua (`wet`, `GY`), obstacles (`obst`, `push`, `blocked`), vegetació instanciada, herba |
| `g04_places.js` | 236 | Llocs construïts: campament, poble, ruïnes, castell, cementiri, ponts, fogueres. `LOC` (coordenades), `ZONES` |
| `g05_models.js` | 288 | **Models 3D procedurals**: `Rig` (esquelet de pivots), `GB` (fusió de geometries), `hum()` (humanoide), `MB.*` (constructors de models), armes `weapon()` |
| `g06_game.js` | 515 | **Jugador** (`newPlayer`, `mx`, dany, defensa), atacs, habilitats, projectils, **IA dels enemics** (`updEnemy`, `eAct`), **caps** (`bossAI`, `bossAct`), botí, talents `TAL` |
| `g07_story.js` | 230 | NPC i diàlegs, missions (`P.Q`), cofres, interacció (`nearInteract`), **desar/carregar** (`autosave`, `loadSave`, `migrateSave`), mort i alba (final) |
| `g08_ui.js` | 290 | Panells (inventari, botiga, farga, talents, mapa, diari), **ajustos** `SETC`, pausa, menú principal, navegació entre pantalles |
| `g09_audio.js` | 106 | So 100 % sintetitzat amb WebAudio (`AU.p('nom')`), ambient i música generativa per estats (`AU.music('calm'|'boss'|'ash'…)`) |
| `g10_main.js` | 220 | `init()` (passos de càrrega), bucle `frame/tick`, control del jugador, càmera de joc i de títol, entrada (teclat, ratolí, tàctil), `startGame` |
| `g11_heroes.js` | 215 | Els 5 herois originals: fitxes `CL`, models, atacs (`HERO_ATK`), habilitats (`HSK`), supremes (`HUL`), camps màgics, ombres aliades, malediccions |
| `g12_select.js` | 109 | Pantalla de selecció amb escena 3D pròpia; fitxes descriptives de les classes originals |
| `g13_content.js` | 384 | Contingut de GRYMBEL 1.0: Erm de Cendra (lava), cementiri, enemics i caps nous, joies i materials, talents de Mestria, inscripcions (`LORE`), **Còdex**, clima, atmosfera per zona |
| `g14_perf.js` | 39 | Perfils de gràfics (Institut / Equilibrat / Màxim), detecció d'ordinadors febles, ajust automàtic segons FPS |
| `g99_boot.js` | 3 | Arrencada (`init()`) i ganxos de prova `window.VM` |

### Ganxos d'extensió (afegir sense tocar el nucli)
Ja existeixen i és **la manera recomanada d'afegir contingut**:

| Ganxo | On s'usa | Per a què |
|---|---|---|
| `EAI[ai](e,dt,d,ux,uz,sp)` → `[vx,vz]` | `updEnemy` | Moviment i decisió d'un tipus d'IA nou |
| `EACT[clau](e,d,ux,uz)` | `eAct` | Executar un atac preparat amb `wind(e, temps, 'clau')` |
| `EPOST[ai](e,dt,d)` | `updEnemy` | Ajustos per fotograma (alçada de vol, efectes) |
| `EDIE[tipus](e)` | `killE` | Efecte en morir |
| `BOSSX[tipus]` / `BACT[clau]` | `bossAI` / `bossAct` | Cap nou i els seus atacs |
| `POSEX[kind](I,s)` | `pose` | Animació d'un esquelet nou (p. ex. `'bat'`) |
| `HERO_ATK` / `HSK` / `HUL` | `attackHit` / `skill` / `ultimate` | Atac bàsic, habilitat i suprema d'una classe |
| `heroDmgMod`, `heroOnHit`, `takenMul`, `projBlock` | `hitE`, `hurt`, `updProj` | Modificadors de dany i defensa |
| `ACC('clau')` | `mx`, `dmgBase`, … | Bonificacions de joies (amulet + anell) |
| `later(t, fn)` | `updHeroes` | Accions amb retard que respecten la pausa (no facis servir `setTimeout`) |

---

## 3. Receptes ràpides

**Objecte nou** (`IT`, a `games/grymbel/data/objectes.js`): `{ n: ['Nom', 'Nombre'], t: 'w'|'a'|'am'|'an'|'f'|'l'|'m', q: 0-5, … }`
- arma `w`: `d` dany, `s` velocitat, `r` abast, `k` model (`sword`, `axe`, `hammer`, `spear`, `staff`, `bow`, `tome`…), `rg: 1` si és a distància
- armadura `a`: `df`, `sp`; joia `am`/`an`: `hp`, `mp`, `dm`, `df`, `cr`, `ls`, `cd` (en tant per u)
- material `m`: només s'acumula (s'usa a la farga)
- Si s'ha de poder trobar en cofres i botí, afegeix-lo a `POOL` (es reconstrueix a `g13`).

**Enemic nou** (`EN`, a `games/grymbel/data/enemics.js`): `{ n, hp, v, dm, xp, r, ai, cd, mk, g: [or mín, màx], guard?, mat?, matP? }` + model `MB[mk]` + descripció a `BEST` (bestiari) + punt d'aparició a `genSpawns()` amb `add(x, z, 'tipus', quantitat, nivell)`.

**Zona nova:** forma del terreny a `rawH()` (`g03`), bioma a `genHeight()`, colors a `BCOL/GDENS/GTINT`, entrada a `ZONES` (`games/grymbel/data/zones.js`), decorat a `buildContent()`.

**Text llegible al món** (`LORE`, a `games/grymbel/data/codex.js`): `{ id, k: 'stele'|'book'|'letter', x, z, cat: 'his'|'leg'|'loc', t: [títol], x2: [text] }`.

---

## 4. Proves

El joc té un **mode de prova**: `grymbel.html?test` no arrenca el bucle d'animació i exposa `window.VM` (estat i funcions) per avançar el temps a voluntat (`VM.tick(.05)`).
Les proves fetes fins ara s'han fet amb Playwright + Chrome amb renderitzat per programari (`--use-angle=swiftshader`).

Comprovació mínima abans de lliurar:
1. Carrega sense errors de consola.
2. Menú → Començar → selecció → partida, amb una classe original i un heroi.
3. Habilitat (Q) i suprema (R) d'allò que s'hagi tocat.
4. Desar, sortir al menú i Continuar.
5. Una captura de la part modificada (només d'aquesta).

⚠️ **Les proves automàtiques no substitueixen jugar-hi.** L'equilibri (dany, vida, recàrregues) encara s'ha d'afinar amb partides reals a classe.

---

## 5. Decisions preses

- **Herois originals.** El 2026 es va demanar basar cinc personatges en polítics reals. Es van fer arquetips de fantasia originals, sense trets identificables (Arcont, Cabdill de Ferro, Guardiana, Bruixa Violeta, Emperador de l'Eclipsi).
- **El regne és Grymbel; el castell manté el nom de Vhal-Morn**, en homenatge al joc original de l'alumne.
- **Nit eterna.** No hi ha cicle de dia i nit: l'alba és el final del joc.
- **Equip:** arma, armadura, amulet i anell (no hi ha casc, guants ni botes).
- **Partides:** clau `grymbel_save` (v3). Les del Vhal-Morn (`vm3d_save`, v2) es converteixen soles.
- **Rendiment:** al primer inici, si l'ordinador és feble, s'aplica el perfil *Institut*. Durant la partida, si els FPS es mantenen per sota de 26, la qualitat baixa pas a pas i s'avisa el jugador.

---

## 6. Full de ruta

### Fase 1 · Consolidar ✅ (v1.1)
- [x] `PROJECTE.md`, repositori i compilació autònoma
- [x] Mode de rendiment
- [ ] **Jugar-hi a classe** i recollir una llista curta: què falla, què és massa fàcil o difícil, què avorreix

### Fase 2 · Separar motor i contingut
Objectiu: que el mateix motor serveixi per a altres jocs.
- [ ] `engine/` (render, terreny, models, entrada, UI base, desar, ajustos, àudio) vs `games/grymbel/` (dades, zones, història) · *carpetes fetes (T3) i fitxers mixtos partits per blocs (T3b); taules a `data/` (T4); falten les funcions mixtes (ganxos)*
- [x] Les taules `IT`, `CL`, `EN`, `ZONES`, `LORE`, missions → fitxers de dades per joc (T4)
- [x] `build.js` rep el joc com a paràmetre: `node build.js grymbel` (T3)
- [ ] El combat passa a ser un mòdul opcional

### Fase 3 · Joc de fusteria de ribera (nom provisional: *Drassana*)
Joc **sense combat**: recol·lectar, transformar, construir i navegar. Vinculat a l'MP07.
- [ ] **Tala:** arbres amb espècie real (pi, roure, alzina, om, faig…), cada una amb propietats (duresa, flexibilitat, resistència a l'aigua)
- [ ] **Transformació:** tronc → serrat → assecat → peces (taulons, costelles)
- [ ] **Eines:** destral, serra, aixa, ribot, barrina… Es milloren i obren receptes noves
- [ ] **Taller / drassana:** muntatge per peces (quilla, roda, codast, quadernes, folre, coberta). Les fustes ben triades fan un vaixell millor
- [ ] **Navegació:** provar el vaixell a l'aigua (es pot aprofitar la física del simulador de patí de vela)
- [ ] **Progressió de vaixells:** rai → bot → llagut → embarcació de vela llatina
- [ ] **Còdex → glossari de fusteria de ribera**, amb vocabulari real

### Idees pendents per a GRYMBEL
- Casc, guants i botes · més missions secundàries · editor de mapes · mode cooperatiu local · traduccions noves
