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
- **El motor no depèn de cap joc (T5):** `engine/` no crida cap funció de GRYMBEL ni del combat. On abans ho feia, ara
  crida **ganxos** (vegeu més avall) i el joc i el mòdul de combat s'hi enganxen. Ho prova `games/buit/` (`node build.js buit`):
  un joc sense combat, sense contingut i sense cap fitxer de `modules/`, on es camina, es desa i es tornen a carregar les partides.
  Encara són del motor la nit amb lluna i l'alba de `g02` (aspecte per defecte) i les estadístiques de personatge (`hp`, `mp`, `sp`, `lvl`).
- **Mestres d'Aixa (T6):** `games/mestres-daixa/` (`node build.js mestres-daixa`), sense `modules/`. Fa de dia (`applyDay()` a
  `g03_world.js`: cel propi, sol alt, aigua blava), té la seva illa, la drassana (`g04_places.js`) i personatges de Quaternius (CC0):
  un model buit de tipus `'qt'` (`MB.aprenent`, `MB.mestre`) que porta a dins el personatge muntat per `construeix()` (`g05_models.js`)
  i s'anima amb `POSEX.qt` (clips reals: quiet, caminar, córrer, parlar…). Els `.glb` són a `games/mestres-daixa/models/`; els incrusta
  el **vendor propi del joc** (`"vendor": "games/mestres-daixa/vendor.js"` a `game.json`: Three.js + `GLTFLoader` + models com a bytes).
  El visor `prototips/protagonistes-3d/` fa servir els mateixos `.glb`. Proves: `JOC=mestres-daixa python3 test/load.py`
  i `JOC=mestres-daixa python3 test/multi.py test/escenaris/t6-mestres.json`.
  **Tala (T7):** `g08_tala.js` (carregat després de `engine/g08_ui.js` perquè substitueix `PANELS.inv`) i `data/fusta.js` (`FUSTA`, `RAI_FUSTA`,
  `MADUR`, `CREIX`). Els arbres són instàncies: `instChunks` (motor) deixa a cada element `it.m`/`it.i` per poder-ne amagar un; `ARBRES[k]`
  porta `it`, `o` (obstacle) i `mk` (anella). Estat desat a `P`: `encarrec`, `talats`, `troncs`, `arr`, `fusta`, `feina`; `aplicaBosc()` el
  posa al món en començar (`startGame`). Clips nous: `destral` i `planta` (una vegada per `I.cop`), `I.lent` quan s'arrossega.
  **Serrar i Còdex (T8):** `g08_serrar.js` (després de `g08_tala.js`), `data/serrar.js` (`RECEPTES`, `SERRA`, `AIXA`, `ASSECA`) i `data/codex.js`
  (`CX_FUSTA`, `CX_EINES`, `CX_MOTS`; `obre` = encàrrec a partir del qual surt l'entrada). Estat a `P`: `peces`, `banc` (peça a mig fer
  als cavallets) i `fusta[].f` (feina en què va arribar a la pila; `asseca()` la passa a seca). Postures fetes amb codi: `POSEX.qt` crida
  `I.ik(I)` després del mesclador; `postura()` fa IK de dos ossos per a cada braç (`ik2`) i orienta la mà perquè l'eina quedi ben agafada.
  `PANELS.codex` (C) i `PANELS.serrar` (els cavallets). Durant un minijoc, `NEAR` té primer l'acció del minijoc (el mestre és a tocar).
  **Barques, diners i botiga (T9):** `g08_repara.js` (després de `g08_serrar.js`) i `data/botiga.js` (`BOTIGA`, `MILLORA`, `FEINES`, `REPARA`,
  `RASPAR`, `CALAFAT`, `CLAVAR`, `REVISA`). Les barques són `BARQUES` (`g04_places.js`, el buc és una malla a part per veure-la bruta, la post
  podrida o nova, o amagar-la quan és a pescar). Estat a `P`: `gold` (pessetes), `mat`, `eines`, `compres`, `rep[id]` (`f` fase, `qs`, `n` cops cobrada,
  `tf` feina). Minijocs dins `PANELS.repara` (canvas propi i bucle `updRep`, que en mode de prova es crida a mà). El mestre revisa amb `nota(q)`
  (✔ / ~ / ✘) a `revisaRep` i `revisaPeca`. Encàrrecs: 4 = peces fetes, 5 = barques i corda, 6 = a punt per muntar el rai (T10).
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

### Contracte del joc: què ha de donar `games/<joc>/` al motor (T5)
El joc buit (`games/buit/`, 4 fitxers) és l'exemple mínim. Tot es pot deixar buit (`[]`, `{}`) si el joc no ho fa servir.
- **Dades** (abans de `g01`): `SAVE_KEY`, `SAVE_OLD`, `OPT_KEY`, `OPT_OLD`, `EXPORT_FILE`; objectes `IT`, `BOSS_LOOT`, `LEG_LOOT`, `SHOP`;
  classes `CL` (`n`, `hp`, `mp`, `sp`, `v` velocitat, `w`/`a` equip inicial); zones `ZONES`, `ZONE_FOREST`, `ZONE_MOUNT`; camins `PATHS`, `SEGS`;
  aigües `WATERS` (`{x, z, r, c, op, dy, map}`); clarianes `CLEAR`; colors i herba per bioma `BCOL`, `GDENS`, `GTINT`;
  textos `S.tag`, `S.credit`, `S.newGameS`, `S.aboutS`.
- **Funcions:** `rawH(x, z)` alçada, `rawB(x, z, h)` bioma, `npcMark(n)`, `objLines()`, `target()` (o `null`), `migrateSave(s)`,
  `startGame(sv)`, `openSelect()`, `titleCam(dt)`, `helpHTML()` i un model `MB[clau de classe]` per al jugador.

### Ganxos del motor: `hook(nom, fn)` (T5)
El joc i els mòduls hi registren funcions; el motor les crida en ordre de càrrega (`runHook`), en pren la primera resposta
(`askHook`), les multiplica (`mulHook`) o en concatena el text (`txtHook`). També hi ha registres que s'omplen directament:
`PANELS` (panells i el seu lloc al menú de pausa), `KEYACT` (tecles remapejables), `setOpt()` (ajustos), `MODES` (pantalles pròpies),
`NEAR` (coses amb què interactuar), `MIST` (boira) i `POSEX`.

| Ganxo | On el crida el motor | Qui l'usa ara |
|---|---|---|
| `build` | `init`: passos de càrrega del món | GRYMBEL (llocs, vegetació, NPC, cofres, contingut, enemics), buit (arbres) |
| `player` (dt) → cert | `updPlayer`: substitueix el control bàsic de caminar | GRYMBEL (combat, torxa, embarcador) |
| `newPlayer` (p, C), `mx` (k), `speed`, `playerScale` (k), `gear` (PM) | jugador nou, màxims, velocitat, model, equip visible | GRYMBEL, combat |
| `play`, `playLate`, `slow` (.5 s), `noSave`, `camZoom` | `tick` i `updCamera` | combat (enemics, ferides), GRYMBEL (clima, alba, guia) |
| `titleTick`, `worldVis`, `ambient` | títol, decorat animat, sons d'ambient | GRYMBEL (clima, castell, cuques de llum, foc, pluja) |
| `floor` (x, z) → alçada | `walkable` i alçada del jugador | GRYMBEL (embarcador) |
| `near` → `{k, o, l, fn}` | `nearInteract` / `interact` | GRYMBEL (fogueres, inscripcions, porta) |
| `key` (codi), `touch` (botó) | teclat i botons tàctils | combat (Q, R, esquivar, fixar), GRYMBEL (menjar, torxa) |
| `hud`, `overlays`, `mapImage`, `mapIcons`, `mapClick` | HUD, rètols, minimapa i mapa | combat, GRYMBEL |
| `itemInfo`, `charInfo`, `journal`, `journalStats`, `pauseStats`, `menu`, `hint`, `texts` | inventari, diari, pausa, menú, textos | combat, GRYMBEL |
| `reset`, `title`, `opt`, `vm` | `resetWorld`, `toTitle`, `applyOpt`, `window.VM` de prova | combat, GRYMBEL |

### Ganxos del combat (afegir contingut sense tocar el nucli)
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
- [x] `engine/` (render, terreny, models, entrada, UI base, desar, ajustos, àudio) vs `games/grymbel/` (dades, zones, història) · *carpetes (T3), fitxers mixtos partits (T3b), taules a `data/` (T4), funcions mixtes convertides en ganxos (T5)*
- [x] Les taules `IT`, `CL`, `EN`, `ZONES`, `LORE`, missions → fitxers de dades per joc (T4)
- [x] `build.js` rep el joc com a paràmetre: `node build.js grymbel` (T3)
- [x] El combat passa a ser un mòdul opcional (T5: `games/buit/` no el carrega)

### Fase 3 · Joc de fusteria de ribera (nom provisional: *Drassana*)
Joc **sense combat**: recol·lectar, transformar, construir i navegar. Vinculat a l'MP07.
- [x] **Illa 1 i personatges** (T6): Sant Biel, drassana, 4 protagonistes de Quaternius, mestre d'aixa que parla
- [x] **Tala** (T7): pi i roure a l'illa 1, minijoc de destral, arrossegar troncs, replantar (les altres espècies, a les illes següents)
- [x] **Transformació** (T8, illa 1): tronc → assecat → serrat → peces del rai (taulons i costelles, amb el bot)
- [ ] **Eines:** destral, serra, aixa, ribot, barrina… Es milloren i obren receptes noves
- [x] **Diners i botiga** (T9): reparar barques dels pescadors (raspar, canviar una post, calafatar), el mestre revisa i paga; botiga amb materials i eines manuals
- [ ] **Taller / drassana:** muntatge per peces (quilla, roda, codast, quadernes, folre, coberta). Les fustes ben triades fan un vaixell millor
- [ ] **Navegació:** provar el vaixell a l'aigua (es pot aprofitar la física del simulador de patí de vela)
- [ ] **Progressió de vaixells:** rai → bot → llagut → embarcació de vela llatina
- [x] **Còdex → glossari de fusteria de ribera** (T8): fustes, eines manuals i mots de l'ofici de l'illa 1

### Idees pendents per a GRYMBEL
- Casc, guants i botes · més missions secundàries · editor de mapes · mode cooperatiu local · traduccions noves
