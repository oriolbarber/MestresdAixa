# Fase 2 · Inventari de `src/`: motor, combat i contingut de GRYMBEL

> Document de la tasca **T2** (`TASQUES.md`). No canvia cap codi: és la base per a la **T3** (moure fitxers) i la **T4** (treure dades del codi).
> Estat del codi analitzat: GRYMBEL 1.1, `src/g01`…`g99` (≈3.600 línies, ≈ 450 declaracions de primer nivell).

## 0. Com s'ha fet i com llegir-lo

- S'han llistat **totes les declaracions de primer nivell** de cada `src/gNN_*.js` (funcions, constants, taules, classes i els models `MB.*`) amb un analitzador de JavaScript, i per a cadascuna quins noms globals d'**altres fitxers** fa servir. D'aquí surten les dependències creuades del §2.
- Cada element té una de tres etiquetes:
  - **M · motor**: reutilitzable per qualsevol joc 3D en tercera persona (també Mestres d'Aixa, que no té combat).
  - **C · combat**: mòdul opcional. Només el carrega un joc amb lluita.
  - **G · GRYMBEL**: contingut propi d'aquest joc (dades, llocs, història, personatges, aspecte).
- **M\*** = motor però **mixt**: la funció és genèrica, però dins hi ha noms o regles de GRYMBEL o de combat que caldrà treure (es diu què a la nota i al §2).
- Els noms petits auxiliars (`_v`, `_q`, `_up`…) van amb la funció a qui serveixen.
- `src/template.html` i `src/style.css` es classifiquen al §1.16.

### Resum per fitxer

| Fitxer | M | C | G | Comentari |
|---|---|---|---|---|
| `g01_core` | utilitats, opcions, idioma | `RAR`, `roll`, `BOSS_LOOT` | `IT`, `CL`, `EN`, `BOSS_SUB`, textos de `S` | Barreja total: utilitats + totes les taules de GRYMBEL |
| `g02_engine` | gairebé tot | — | lluna, alba, colors de boira | El fitxer més «motor» |
| `g03_world` | terreny, aigua, vegetació, obstacles | — | `LOC`, `ZONES`, `PATHS`, forma de `rawH` | La forma del mapa està escrita dins el codi del terreny |
| `g04_places` | kit de peces (`placer`, `flame`, `lamp`…) | — | `buildPlaces`, `buildCastle`, `VILLAGE`, `CASTLE`, fogueres | |
| `g05_models` | `Rig`, `hum`, `cape`, registre `MB` | `weapon`, `armorPiece` (mixt) | gairebé tots els `MB.*` | |
| `g06_game` | estat global, FX base, animació | la major part | `TAL`, `BRANCH`, fragments | El nucli del combat |
| `g07_story` | diàlegs, NPC, cofres, desar | `die`, `respawn` | `STORY`, `talk*`, porta, rei, alba | |
| `g08_ui` | panells, ajustos, mapa, pausa | `renderTal`, `renderSmith`, parts del HUD | `SEL`, `SKINS`, `toTitle` (mixt) | |
| `g09_audio` | `AU` (síntesi) | sons de cop | ambient de nit, fogueres | |
| `g10_main` | bucle, entrada, càmera, `init` | parts d'`updPlayer` | `startGame`, `SHOTS`, `onPier` | `tick`, `init` i `startGame` ho criden tot |
| `g11_heroes` | `later` | gairebé tot | els 5 herois | |
| `g12_select` | (escena de selecció, mixta) | barres d'estadístiques | `CLX`, `SEL_ORDER` | |
| `g13_content` | clima, llegibles, Còdex (mixt) | ganxos `EAI`/`EACT`/`BOSSX`… | quasi tot | Contingut 1.0 + ganxos |
| `g14_perf` | tot | — | — | |
| `g99_boot` | tot | — | — | |

---

## 1. Inventari per fitxer

### 1.1 `g01_core.js` (utilitats, opcions, textos i taules)

| Element | Classe | Nota |
|---|---|---|
| `THREE`, `EffectComposer`, `RenderPass`, `UnrealBloomPass`, `OutputPass`, `ShaderPass`, `mergeGeometries` | M | Importacions de `vendor.js` |
| `TEST` | M | Mode de prova `?test` |
| `$`, `clamp`, `lerp`, `rr`, `ri`, `pick`, `smooth`, `angd`, `hyp`, `mulberry`, `R`, `sleep` | M | Utilitats matemàtiques i de DOM |
| `store` | M | `localStorage` segur |
| `IS_TOUCH` | M | |
| `OPT`, `FIRST_RUN`, `saveOpt` | M\* | Les claus `grym_opt` i `vm3d_opt` són de GRYMBEL; opcions de combat dins (`dif`, `dmg`, `shake`) |
| `tr`, `_` | M | Idioma `['ca','es']` |
| `S` (textos curts) | M\* | ≈150 claus. Unes 40 són d'interfície genèrica (`newGame`, `settings`, `pause`, `save`, `back`…); la resta són de GRYMBEL o de combat (`tag` «El regne de Grymbel…», `frag`, `bonfireLit`, `parry`, `crit`, `ultLock`…). Cal partir-la en dues taules |
| `RAR`, `RAR_CB`, `rcol`, `stars` | M\* | Raresa d'objectes: útil també per a fustes (qualitat), però els noms («Llegendari», «Mític») són de GRYMBEL |
| `IT` | G | Objectes de GRYMBEL (armes, armadures, menjar, torxes, materials) |
| `BOSS_LOOT`, `POOL`, `roll` | C | Botí aleatori dels enemics i caps |
| `ICON`, `icon` | M\* | Mecanisme genèric; les icones concretes són de GRYMBEL |
| `CL` | G | Classes (amb estadístiques de combat) |
| `EN` | G | Enemics (dades de combat de GRYMBEL) |
| `BOSS_SUB` | G | Subtítols dels caps |

### 1.2 `g02_engine.js` (render, llums, cel, materials, partícules)

| Element | Classe | Nota |
|---|---|---|
| `ren`, `sc`, `cam` | M | |
| `FOGC`, `FOG_NIGHT`, `FOG_DAWN` | M\* | Colors de la nit eterna i de l'alba de GRYMBEL |
| `MOON_DIR`, `SUN_DIR`, `hemi`, `moonL`, `torchL` | M\* | Llum principal = lluna; `torchL` és la torxa del jugador (mecànica de GRYMBEL) |
| `LPOOL`, `EMIT`, `emit`, `updLights` | M | Llums puntuals reciclades |
| `canvasTex`, `GLOW` | M | |
| `MOONTEX`, `moonM`, `moonHalo` | G | Lluna dibuixada |
| `skyU`, `sky` | M\* | Shader de cel; els colors de nit/alba són de GRYMBEL |
| `GradeShader`, `composer`, `bloomP`, `gradeP`, `setupRender` | M\* | Postprocés; `uHurt` (vinyeta de ferida) i `uCA` són de combat |
| `ATM`, `setFog`, `VIEW`, `setView`, `FAR_VIS` | M | `setFog` llegeix `DAWN` |
| `DAWN` | G | Estat de l'alba (final del joc) |
| `renderFrame` | M | Llegeix `time` de `g06` |
| `MAT`, `makeEnv` | M | `makeEnv(dawn)` té colors de GRYMBEL |
| `_m4`, `_q`, `_e`, `_v`, `_s`, `_c`, `G`, `prep`, `xf`, `GB` | M | Geometria i fusió (`GB`) |
| `PN`, `PART`, `partG`, `partU`, `partM`, `partP`, `spark`, `burst`, `updParts` | M | Partícules |

### 1.3 `g03_world.js` (terreny, aigua, vegetació)

| Element | Classe | Nota |
|---|---|---|
| `W`, `CELL`, `GN`, `GV`, `WL` | M\* | Mida del món i nivell de l'aigua: haurien de venir del joc |
| `LOC` | G | Coordenades dels llocs de GRYMBEL |
| `ZONES`, `ZONE_FOREST`, `ZONE_MOUNT` | G | Zones amb nom |
| `PATHS`, `SEGS`, `pathDist` | M\* | `pathDist` és genèric; `PATHS` són els camins de GRYMBEL |
| `SIMPLEX`, `fbm`, `baseH`, `edgeE` | M | Soroll i vores |
| `VH`, `RH` | G | Alçades del poble i les ruïnes |
| `rawH` | G | **Forma del mapa de GRYMBEL** (campament, poble, pantà, llac, cau, Erm de Cendra, castell). Ha de ser una funció que dona el joc |
| `HG`, `BIO`, `H`, `inWater`, `GY`, `wet`, `bioAt`, `zoneAt` | M | Consultes d'alçada, aigua, bioma i zona |
| `TG`, `OBS_ALL`, `obst`, `push`, `blocked` | M | Obstacles i col·lisions |
| `genHeight` | M\* | Bucle genèric, però l'assignació de biomes (lava, cementiri, ruïnes…) és de GRYMBEL |
| `BCOL`, `GDENS`, `GTINT` | G | Colors i densitat d'herba per bioma |
| `VISCH`, `buildTerrain` | M | |
| `WATER`, `waterMat`, `buildWater` | M | Shader d'aigua (útil per al mar de Mestres d'Aixa) |
| `WIND`, `swayMat`, `grassMat`, `vegGeo`, `instChunks` | M | Vent i vegetació instanciada |
| `CLEAR`, `isClear` | M\* | Mecanisme genèric; les clarianes concretes són de GRYMBEL |
| `TREE_N`, `buildVegetation` | M\* | Repartiment genèric; espècies (pi, roure, mort, salze…) i proporcions són de GRYMBEL |
| `MUSH` | G | Bolets brillants |
| `GRASS`, `buildGrass`, `updGrass` | M | |
| `FF_N`, `ffPos`… `ffP`, `updFireflies` | G | Cuques de llum (ambient de nit) |
| `MIST`, `buildMist` | M\* | Boira baixa; les posicions són de GRYMBEL |

### 1.4 `g04_places.js` (llocs construïts)

| Element | Classe | Nota |
|---|---|---|
| `_up`, `_dv`, `_qq`, `_ee`, `segR`, `placer`, `wl` | M | Kit per col·locar peces en un `GB` |
| `FLAMES`, `FIRE_MAT`, `flame` | M | Foc animat |
| `house`, `lamp`, `stoneLantern`, `brazier`, `barrel`, `crate`, `tent`, `column` | M\* | Peces reutilitzables (una drassana en necessita: cobert, bótes, caixes…). Estètica de GRYMBEL però sense noms propis |
| `BONF`, `mkBonfire` | G | Fogueres (punts de descans i viatge de GRYMBEL) |
| `buildPlaces` | G | Campament, poble, ruïnes, pantà, cementiri, ponts |
| `VILLAGE`, `SWAMP_CAUL` | G | |
| `CASTLE`, `buildCastle` | G | Castell de Vhal-Morn i la seva porta |

### 1.5 `g05_models.js` (models procedurals)

| Element | Classe | Nota |
|---|---|---|
| `Rig` | M | Esquelet de pivots |
| `MB`, `MODELS`, `getModel`, `inst` | M | Registre i instàncies de models |
| `PI` | M | |
| `hum`, `cape` | M | Humanoide i capa genèrics |
| `MB.caballero`, `guerrero`, `arquero`, `mago`, `picaro`, `druida` | G | Models de les classes |
| `goblin`, `witch`, `knight`, `troll`, `wolf`, `bowIn`, `staffIn` | G | Cossos base d'enemics/NPC de GRYMBEL |
| `MB.duende`, `goblinE`, `bruja`, `witchE`, `caballero_ardiente`, `knightE`, `troll`, `trollE`, `wolf`, `alpha`, `spider`, `skeleton`, `orc`, `ghost` | G | Enemics |
| `MB.pip`, `morgana`, `aldric`, `king`, `marta`, `bruno`, `lia`, `runa`, `elyra`, `vil1`, `vil2` | G | Personatges i NPC amb nom |
| `WEAP`, `weapon` | C\* | Armes a la mà. **Mestres d'Aixa el necessita per a les eines** (destral, serra, aixa): convé que el constructor sigui motor («objecte a la mà») i les armes, dades |
| `armorPiece` | C | Peces d'armadura sobre el model |
| `mkChestModel`, `MB.chest`, `MB.chestL` | M | Cofre (contenidor genèric) |

### 1.6 `g06_game.js` (jugador, combat, enemics, caps)

| Element | Classe | Nota |
|---|---|---|
| `mode`, `time`, `P`, `Q`, `PM` | M | Estat global. `Q` (missions) té camps de GRYMBEL |
| `E`, `PR`, `TELE`, `SPAWNS` | C | Enemics, projectils, avisos, punts d'aparició |
| `LOOT`, `CH`, `FXL`, `NPCS` | M | Objectes a terra, cofres, efectes, NPC |
| `cyaw`, `cpitch`, `czoom`, `shake`, `msgT` | M | Càmera i missatges |
| `hitStop`, `slowMo`, `lockT`, `combatT` | C | |
| `K`, `M`, `TOUCH`, `say` | M | Entrada i missatge curt |
| `fxMat`, `addFX`, `updFX`, `drape`, `ringFX`, `beamFX` | M | Efectes visuals genèrics (anell, feix de llum) |
| `slashFX`, `tele`, `teleRect`, `clearTele` | C | Tall d'arma, avisos d'atac |
| `TAL`, `BRANCH`, `tl` | G | Talents (de combat) de GRYMBEL; el sistema de talents com a tal podria ser motor |
| `CLS` | M\* | «Classe actual»: genèric, però llegeix `CL` |
| `upg` | C | Millores de farga |
| `mx`, `need` | M\* | Màxims (vida, mana…) i XP necessària; criden `ACC` (`g13`) |
| `dmgBase`, `defense`, `critCh`, `cdMul`, `skMul`, `hasShield` | C | |
| `speed` | M\* | Velocitat del jugador; llegeix l'armadura |
| `newPlayer` | M\* | Estructura del jugador plena de camps de GRYMBEL (`frag`, `bonf`, `gate`, `dawn`, `bossDead`…) |
| `rt`, `buildPlayerModel` | M | |
| `setGear` | M\* | Equip visible; inclou armes i armadura |
| `ease`, `base`, `poseBi`, `poseQuad`, `poseSpider`, `pose` | M | Animació procedural (bípede, quadrúpede, aranya) amb el ganxo `POSEX` |
| `flash` | C | Parpelleig d'enemic ferit |
| `spawnE`, `genSpawns`, `updSpawns`, `killE`, `hitE`, `softTarget` | C | `genSpawns` té les posicions de GRYMBEL (G) |
| `attack`, `attackHit`, `shoot`, `explode`, `updProj`, `hurt`, `HURTV` | C | |
| `skill`, `ultimate`, `vines`, `dodge` | C | |
| `gainXP` | M\* | Experiència i nivell; avui va lligada a matar |
| `COIN_G`, `COIN_M`, `dropGold`, `drop`, `give`, `updLoot` | M | Objectes a terra i inventari |
| `dropFrag` | G | Fragments del segell |
| `flashScreen` | M | |
| `updEnemy`, `wind`, `eAct`, `blink` | C | IA d'enemics (ganxos `EAI`, `EACT`, `EPOST`) |
| `BOSS`, `bossIntro`, `bossAI`, `bossAct`, `waveFX`, `poolFX`, `bossDown` | C | Caps (ganxos `BOSSX`, `BACT`). `bossDown` crida `kingDown` (G) |

### 1.7 `g07_story.js` (història, NPC, cofres, desar)

| Element | Classe | Nota |
|---|---|---|
| `STORY` | G | Tots els diàlegs |
| `DLG`, `startDlg`, `advDlg`, `updDlg`, `renderDlg` | M | Sistema de diàlegs |
| `MARK_G`, `mkNPC`, `npc`, `npcMark`, `updNPCs` | M | NPC genèrics (marca «!»/«?»; `npcMark` llegeix camps de `Q`) |
| `buildNPCs`, `talkMarta`, `talkPip`, `talkRuna`, `talkBruno`, `talkLia`, `talkElyra` | G | |
| `questBanner`, `doneBanner` | M | |
| `mkChest`, `openChest`, `updChests` | M\* | Cofre genèric; `openChest` fa servir `roll` (botí, C) |
| `genChests` | G | Posicions de GRYMBEL |
| `lightBonfire`, `rest` | G | Fogueres (podria ser un «punt de control» genèric) |
| `nearInteract`, `interact` | M\* | Interacció amb «E»; coneix fogueres, llegibles (`LORES`) i la porta |
| `openGate`, `kingDown`, `startDawn`, `applyDawn`, `showEnd`, `FRAG_AT` | G | Trama i final |
| `objLines`, `target` | M\* | Objectiu actual i fletxa guia; el contingut és la trama de GRYMBEL |
| `die`, `respawn` | C | Mort i tornar a la foguera |
| `EXPN`, `EXP`, `markExplored` | M | Boira de guerra del mapa |
| `autosave`, `loadSave` | M\* | Llista de camps a desar fixa (de GRYMBEL) |
| `SAVE_KEY` | G | `'grymbel_save'` |
| `migrateSave` | G | Conversió Vhal-Morn → GRYMBEL; llegeix `CL` |

### 1.8 `g08_ui.js` (interfície)

| Element | Classe | Nota |
|---|---|---|
| `_pv`, `proj`, `ft`, `banT`, `banner`, `setTxt`, `setW` | M | `ft` = text flotant (també serveix fora del combat) |
| `buildActionBar` | C | Barra d'habilitats Q/R |
| `hud` | M\* | Barreja vida, mana, aguant, or, fragments, barra del cap… |
| `BEAM` | M | Feix de llum guia |
| `EB`, `NL`, `overlays` | M\* | Barres de vida d'enemics (C) i noms d'NPC (M) |
| `MAPC`, `MAP_S`, `buildMapImage`, `wm`, `drawArrow`, `minimap` | M | `buildMapImage` dibuixa `LOC` i `PATHS` |
| `drawIcons`, `drawFullMap` | M\* | Icones de fogueres, fragments, cofres… |
| `travel` | M\* | Viatge ràpid entre fogueres |
| `PNL`, `invTab`, `invSel`, `openPanel`, `closePanel`, `renderPanel` | M | Marc de panells; `renderPanel` crida `renderCodex` (`g13`) |
| `statTxt`, `cmp` | C | Comparar estadístiques d'armes |
| `renderInv`, `use`, `isEq` | M\* | Inventari genèric amb estadístiques de combat a dins |
| `eat`, `torch` | G | Menjar i torxa |
| `matNeed`, `TORD`, `renderSmith` | C | Farga (millora d'armes) |
| `renderTal` | C | Talents |
| `renderJournal` | M\* | Diari; mostra fragments i fogueres |
| `helpHTML` | G | «Com es juga» de GRYMBEL |
| `SETC` | M\* | Ajustos; inclou opcions de combat (dificultat, números de dany) |
| `KEYACT`, `keyName`, `physKey`, `keyFromPhys`, `setCat`, `rebind` | M\* | Tecles remapejables; algunes accions són de combat |
| `renderSet`, `saveInfo`, `slider`, `applyOpt`, `fadeTo`, `navHTML`, `fullscreen`, `hintText` | M | `saveInfo` llegeix `CL` |
| `renderPause`, `pause` | M | |
| `SEL`, `SKINS` | G | Selecció de classe i aparences |
| `refreshTexts` | M\* | Menú principal (crida la selecció de classe) |
| `SHOW` | M | |
| `toTitle` | M\* | Torna al títol i neteja: toca `CASTLE`, `clearAllies` (`g11`), `applyDawn` |

### 1.9 `g09_audio.js`

| Element | Classe | Nota |
|---|---|---|
| `AU.init`, `vol`, `env`, `tone`, `noise`, `duck` | M | Síntesi WebAudio |
| `AU.p` (sons) | M\* | Catàleg de sons amb nom: ui, passos… (M) i cops, parades, caps (C) |
| `AU.music` | M\* | Música per estats; els estats `boss`, `ash` són de GRYMBEL |
| `AU.tick` (ambient) | G\* | Ocells de nit, crepitar de fogueres (`BONF`), vent segons `P.y`, pluja (`WTH`) |

### 1.10 `g10_main.js` (bucle, entrada, càmera, arrencada)

| Element | Classe | Nota |
|---|---|---|
| `camSnap`, `zoneCur`, `zoneT`, `saveT`, `expT`, `mmT`, `spT`, `last`, `fpsEl`, `fpsN`, `fpsT`, `hint`, `rzT` | M | Temporitzadors |
| `tut`, `tutY`, `TUT`, `updTut` | G | Tutorial de GRYMBEL (atacar, esquivar…) |
| `onPier` | G | Embarcador del llac |
| `walkable` | M | |
| `updPlayer` | M\* | Moviment (M) + atac, càrrega, esquiva, torxa, fogueres (C/G) |
| `toggleLock` | C | Fixar objectiu |
| `_ct`, `camD`, `camBlock`, `updCamera` | M | `updCamera` llegeix `BOSS` |
| `updWorldVis` | M\* | Cel, llums, partícules, herba; també `CASTLE`, `SWAMP_CAUL`, `MIST` |
| `frame`, `tick` | M\* | Bucle; crida **per nom** totes les actualitzacions (combat, herois, contingut, clima, atmosfera, alba) |
| `SHOTS`, `shotI`, `shotT`, `titleCam` | G | Plans de càmera del títol |
| `updNPCsTitle` | M | |
| `locked`, `wantLock`, `lockMouse`, `unlockMouse`, oients de teclat/ratolí/tàctil | M\* | Entrada; les tecles criden `skill`, `ultimate`, `dodge`, `eat`, `torch` |
| `resetWorld` | M\* | Neteja de tot (aliats, enemics, castell, fogueres…) |
| `startGame` | G\* | Crea la partida: fogueres, cofres, porta, alba, `contentStart` |
| `init` | M\* | Passos de càrrega; crida tots els `build*` de GRYMBEL |

### 1.11 `g11_heroes.js` (5 herois)

| Element | Classe | Nota |
|---|---|---|
| Afegits a `IT` (armes d'heroi) i a `CL` (5 classes) | G | |
| `MB.arcont`, `cabdill`, `guardiana`, `bruixa_v`, `emperador` | G | |
| `later`, `TQ` | M | Accions amb retard que respecten la pausa. **És motor però viu aquí** |
| `FIELDS`, `field`, `ALLY`, `clearAllies`, `shadowClone`, `lightning`, `ECL`, `MAT_SH`, `chest3`, `curse` | C | Mecàniques de les habilitats |
| `heroDmgMod`, `heroOnHit`, `takenMul`, `projBlock` | C | Modificadors de dany (ganxos) |
| `HERO_ATK`, `aimPoint`, `HSK`, `HUL`, `updHeroes` | C | Atacs, habilitats i supremes (dades de GRYMBEL sobre el mòdul de combat) |

### 1.12 `g12_select.js` (selecció de personatge)

| Element | Classe | Nota |
|---|---|---|
| `CLX` | G | Fitxes descriptives de les classes |
| `SELS`, `buildSelScene`, `selResize`, `updSelect`, `openSelect`, `closeSelect` | M\* | Escena de selecció 3D: genèrica, decorat de GRYMBEL |
| `SEL_ORDER`, `selModelKey`, `selShow`, `selPick` | G | |
| `statBar`, `renderSelect` | C\* | Mostra dany, defensa, abast… |

### 1.13 `g13_content.js` (contingut 1.0 i ganxos)

| Element | Classe | Nota |
|---|---|---|
| `ASH`, `CRYPT` (+ afegits a `ZONES`, `BCOL`, `GDENS`, `GTINT`) | G | Erm de Cendra i cripta |
| Afegits a `RAR`, `RAR_CB`, `POOL`, `ICON` | G | Raresa «Mític» |
| `NEWIT`, `MYTH_BOSS`, `HERO_W` | G | Objectes nous |
| `ACC`, `accTxt` | C | Bonificacions de joies |
| Afegits a `BRANCH`, `TAL` | G | Talents de Mestria |
| Afegits a `EN`, `BOSS_SUB`; `SCALE_X`, `BEST` | G | Enemics, caps i bestiari |
| `golemBody`, `skelBody`, `MB.golemE`, `ignarok`, `batE`, `assassinE`, `necroE`, `skelShield`, `vesper` | G | Models |
| `POSEX` | M | Ganxo d'animació (avui només el ratpenat, G) |
| `EAN`, `alertGroup`, `EAI`, `EPOST`, `EACT`, `EDIE`, `enemyGuard` | C | Ganxos d'IA i les entrades de GRYMBEL |
| `BOSSX`, `vblink`, `BACT`, `spikes` | C | Caps de GRYMBEL sobre el mòdul de combat |
| `LAVA`, `lavaMat`, `lavaRibbon`, `lavaPool`, `segD`, `onLava` | G | Rius de lava (`segD` és una utilitat M) |
| `LORE`, `SECRET` | G | Textos llegibles i secret |
| `LORES`, `findDry`, `buildLore`, `readLore`, `revealSecret`, `addSecretChest` | M\* | Sistema d'objectes llegibles (estela, llibre, carta) útil per a Mestres d'Aixa; el secret és G |
| `codexSel`, `renderCodex` | M\* | Còdex: marc genèric, pestanyes de GRYMBEL (bestiari, herois, zones) |
| `WTH`, partícules de pluja, `updWeather` | M\* | Clima; llegeix `zoneCur` i fa llamps (`lightning`, C) |
| `ATM_T`, `FOG_ASH`, `FOG_CRYPT`, `FOG_RAIN`, `stT`, `lavaT`, `updAtmos` | G | Atmosfera per zona; fa mal a la lava |
| `hudStatus` | C | Estats (escut, eclipsi, aliats) |
| `updContent`, `contentStart`, `buildContent` | G | |

### 1.14 `g14_perf.js`

`PRESETS`, `curPreset`, `presetRow`, `applyPreset`, `weakGPU`, `PERF`, `PERF_STEPS`, `perfTick`: **M** tots.

### 1.15 `g99_boot.js`

`window.VM` (ganxos de prova) i `init()`: **M**. `VM` exposa noms de combat (`E`, `spawnE`, `PRL`): s'haurà d'ampliar per mòdul.

### 1.16 `template.html`, `style.css`, `vendor.js`

- `vendor.js` (Three.js + postprocés): **M**.
- `template.html`: **M\***. L'esquelet (càrrega, títol, panells, pausa, diàleg, missatges, tàctil) és motor. Són **C**: `#boss…`, `#act`, `#chg`, `#lock`, `#dead…` i la barra de mana `#bm` (l'aguant `#bs` pot ser motor si un joc fa córrer o remar). Són **G**: `#sigil`, `#runes`, `#hFrag`, `#end`, els textos del títol.
- `style.css`: **M\***. Les tipografies Cinzel/EB Garamond i la paleta fosca són l'aspecte de GRYMBEL; convé passar els colors a variables CSS que cada joc defineixi.

---

## 2. Dependències creuades problemàtiques

Ara tot funciona perquè tots els fitxers comparteixen el mateix àmbit i les funcions es criden després de carregar-ho tot. En separar motor i joc, aquestes crides **es trencarien**. Ordenades de més a menys greus:

### 2.1 Motor → contingut de GRYMBEL (cal invertir-les)

| # | Qui (motor) | Què crida o llegeix (GRYMBEL) | Proposta |
|---|---|---|---|
| 1 | `rawH`, `genHeight` (`g03`) | `LOC`, `ASH` (definit a `g13`, **després**), zones de bioma | El joc dona `GAME.height(x,z)` i `GAME.biome(x,z)`; el motor només fa la malla |
| 2 | `tick` (`g10`) | `updHeroes`, `updContent`, `updAtmos`, `updWeather`, `applyDawn`, `updEnemy`, `updProj` | Llista d'actualitzacions registrables: `onTick(fn)` |
| 3 | `init` (`g10`) | `buildPlaces`, `buildNPCs`, `genChests`, `buildContent`, `genSpawns` | Llista de passos de càrrega registrables: `onBuild(fn)` |
| 4 | `startGame`, `resetWorld`, `toTitle` | `CASTLE`, `BONF`, `openGate`, `lightBonfire`, `contentStart`, `clearAllies`, `applyDawn` | Ganxos `onStart` / `onReset` |
| 5 | `updWorldVis` (`g10`) | `CASTLE`, `SWAMP_CAUL`, `FLAMES`, `MIST` | Ganxo `onWorldVis` |
| 6 | `nearInteract`, `interact` (`g07`) | `BONF`, `LORES`, porta del castell | Registre d'interactius: `{x, z, r, label(), act()}` |
| 7 | `renderPanel` (`g08`) | `renderCodex` (`g13`) | Registre de panells per nom |
| 8 | `newPlayer`, `autosave`, `migrateSave`, `SAVE_KEY` | camps de GRYMBEL, `CL`, `SEL` | El joc dona `GAME.newPlayer()`, la llista de camps i la clau; el motor desa el que li diuen |
| 9 | `AU.tick` (`g09`) | `BONF`, `WTH`, `DAWN` | Ambient definit pel joc |
| 10 | Cel i llums (`g02`) | `DAWN`, lluna, colors de nit | Paràmetres d'atmosfera: `GAME.sky = {…}`. Mestres d'Aixa és de dia |
| 11 | `S`, `OPT`, `store` | textos i claus `grym_*` | Separar `S` en textos de motor i de joc; prefix de claus per joc |
| 12 | `mx`, `need` (`g06`) | `ACC` (`g13`) | Modificadors registrables (`statMod`) |
| 13 | `pose` (`g06`) | `POSEX` (`g13`) | Ja és un ganxo: només cal que el motor el **declari buit** i el joc l'ompli |

### 2.2 Motor → combat (el motor ha d'arrencar sense el mòdul)

| # | Qui (motor) | Què fa servir (combat) | Proposta |
|---|---|---|---|
| 14 | `updPlayer` (`g10`) | `attack`, `attackHit`, `hitE`, `slashFX`, `lockT`, `combatT` | Partir: moviment al motor; accions de botó com a ganxos (`onAction('attack')`) que posa el combat |
| 15 | Oients de tecles i tàctil (`g10`) | `skill`, `ultimate`, `dodge`, `toggleLock` | Mateix registre d'accions; `KEYACT` el completa cada mòdul |
| 16 | `hud`, `overlays` (`g08`) | `BOSS`, `E`, `cdMul`, barra del cap, barres d'enemics | HUD per peces: el motor pinta vida/missatges; el combat afegeix les seves |
| 17 | `updCamera` (`g10`) | `BOSS`, `lockT` | Ganxo de «punt d'interès» per a la càmera |
| 18 | `renderInv`, `statTxt`, `cmp`, `setGear` | `dmgBase`, `defense`, `critCh`, `armorPiece` | L'inventari mostra les estadístiques que li passi cada tipus d'objecte |
| 19 | `openChest` (`g07`) | `roll` (botí) | El cofre rep una funció de contingut |
| 20 | `GradeShader` (`g02`) | `uHurt` (vinyeta de ferida), llegit a `tick` | Deixar l'uniforme al motor a 0; el combat l'actualitza |
| 21 | `SETC`, `OPT` | dificultat, números de dany, sacseig | Seccions d'ajustos registrables |

### 2.3 Combat → contingut de GRYMBEL (menys greu, però s'ha de saber)

- `bossAI`/`bossIntro` criden `startDlg(STORY…)`; `bossDown` crida `kingDown` (final del joc).
- `hurt` crida `die` (`g07`), que porta a la foguera (`BONF`).
- `spawnE` llegeix `SCALE_X` (`g13`); `genSpawns` llegeix `LOC`, `ASH`, `CRYPT`.
- `killE` llegeix `EDIE`; `hitE` crida `heroDmgMod`/`heroOnHit` (`g11`); `updEnemy` crida `EAN`/`EAI`/`EPOST` (`g13`).
- `updAtmos` (G) crida `hurt` (lava) i llegeix `ECL` (`g11`).

La solució és la mateixa: el mòdul de combat **declara** els ganxos buits (`EAI = {}`, `heroDmgMod = d => d`…) i GRYMBEL els omple.

### 2.4 Ordre de càrrega

Avui `g03` (terreny) fa servir `ASH`, que es defineix a `g13`. Funciona només perquè `rawH` es crida a `init()`, quan ja s'ha carregat tot. Amb l'ordre **motor → mòduls → joc**, qualsevol referència del motor a un nom del joc fora d'una funció petarà. Regla per a la T3: **el motor no pot nomenar res del joc**; tot el que necessita del joc ho llegeix d'un objecte `GAME` (o de ganxos) que el joc omple abans d'`init()`.

### 2.5 Utilitats de motor mal situades

- `later` / `TQ` són a `g11_heroes` però les fa servir tot el combat: passar-les al motor.
- `segD` (`g13`), `drape`, `fxMat`, `addFX`, `ringFX`, `beamFX` (`g06`) són utilitats genèriques dins de fitxers de joc/combat.
- `weapon()` és el constructor de «qualsevol cosa a la mà»: Mestres d'Aixa el necessita per a les eines.

---

## 3. Proposta d'estructura de carpetes

```
engine/                      ← motor (cap nom propi de cap joc)
  e01_core.js                utilitats, store, OPT, tr, textos d'interfície, raresa genèrica
  e02_render.js              ren, escena, càmera, llums, cel parametritzat, postprocés, MAT, GB, partícules
  e03_terrain.js             malla de terreny, H/GY/wet, aigua, obstacles, vegetació, herba, boira baixa
  e04_props.js               placer, flame, lamp, barrel, crate, tent, house… (kit de peces)
  e05_models.js              Rig, hum, cape, registre MB, inst, objectes a la mà (weapon → hold)
  e06_actor.js               estat global, jugador base, animació (pose + POSEX), FX genèrics, inventari, objectes a terra, later
  e07_world.js               diàlegs, NPC, cofres, interactius, llegibles, exploració, desar/carregar
  e08_ui.js                  panells, HUD base, mapa, inventari, ajustos, tecles, pausa, títol, Còdex (marc)
  e09_audio.js               AU (síntesi, catàleg de sons, música per estats)
  e10_main.js                bucle amb registres (onTick, onBuild, onStart…), entrada, càmera, init
  e11_weather.js             clima (pluja, boira) parametritzat
  e14_perf.js                perfils de gràfics
  e99_boot.js
  template.html, style.css   esquelet i estil base amb variables CSS

modules/
  combat/
    c01_stats.js             dany, defensa, crític, ACC, millores
    c02_combat.js            atacs, projectils, hurt, die/respawn, esquiva, habilitats, fixar objectiu
    c03_enemies.js           spawnE, updEnemy, eAct, ganxos EAI/EACT/EPOST/EDIE buits, botí (roll)
    c04_boss.js              BOSS, bossAI, bossAct, ganxos BOSSX/BACT buits
    c05_ui.js                barra d'accions, barra del cap, talents, farga, estats
    c06_fx.js                slashFX, tele, waveFX, poolFX
    combat.html              trossos de HUD del combat (#boss, #act, #chg, #lock, #dead…)
  (en el futur: modules/vela/ per a la física del patí de vela)

games/
  grymbel/
    game.json                { "modules": ["combat"], "title": "GRYMBEL", "saveKey": "grymbel_save", … }
    data/                    (T4) IT, CL, EN, ZONES, LOC, PATHS, LORE, BEST, TAL, STORY, S de joc…
    g01_world.js             rawH, biomes, colors, LOC/ZONES/PATHS (fins a la T4)
    g02_places.js            buildPlaces, castell, fogueres, poble
    g03_models.js            tots els MB.* de GRYMBEL
    g04_story.js             STORY, talk*, porta, rei, alba, final, migrateSave
    g05_heroes.js            els 5 herois (avui g11)
    g06_select.js            selecció de classe
    g07_content.js           Erm de Cendra, cripta, enemics i caps nous, lava, LORE, atmosfera
    g08_sky.js               nit eterna, lluna, alba, ambient sonor
    style.css                tipografies i paleta de GRYMBEL
  buit/                      (T5)
  mestres-daixa/             (T6…)

build.js                     node build.js <joc>: engine/ + modules/ que digui game.json + games/<joc>/
```

**Ordre de muntatge:** `engine/*` → `modules/<m>/*` (per ordre de `game.json`) → `games/<joc>/*` → `engine/e99_boot.js` (l'últim). Tot dins el mateix IIFE, com ara, perquè no calgui reescriure la lògica.

### Decisions de disseny que proposo (per validar)

1. **Mantenir un sol àmbit compartit** (concatenació dins un IIFE) i no passar a mòduls ES. Així la T3 és moure fitxers, no reescriure. La separació la garanteixen les regles (el motor no nomena el joc) i una prova: a la T5, `node build.js buit` ha de funcionar.
2. **Ganxos declarats al motor amb valor per defecte** (`const EAI = {}`, `let heroDmgMod = d => d`, registres `onTick`/`onBuild`…), i el joc o el mòdul els omplen. Ja és el patró que fa servir GRYMBEL.
3. **Un objecte `GAME`** amb el que el motor necessita del joc: alçada, biomes, cel, jugador nou, camps a desar, clau de desar, textos.
4. **La T3 pot fer-se en dos passos** si es vol prudència: (a) moure fitxers sencers tal com són (un `gNN` a la carpeta que més li toqui) i comprovar que el joc és idèntic; (b) partir els fitxers mixtos (`g01`, `g06`, `g07`, `g08`, `g10`, `g13`) i invertir les dependències del §2.1–2.2. El pas (b) és el que té risc.
5. **Classificar `weapon()` com a motor** («objecte a la mà») i les armes com a dades: el necessita Mestres d'Aixa per a les eines.

### Mapatge suggerit per a la T3 (pas a): on va cada fitxer actual

| Actual | Destí | Per què |
|---|---|---|
| `g01_core` | `engine/e01_core.js` (les taules `IT`, `CL`, `EN`, `BOSS_SUB` es queden temporalment al joc; vegeu la nota) | Utilitats |
| `g02_engine` | `engine/e02_render.js` | |
| `g03_world` | `engine/e03_terrain.js` + `games/grymbel/g01_world.js` (`LOC`, `ZONES`, `PATHS`, `rawH`, colors) | |
| `g04_places` | `engine/e04_props.js` (kit) + `games/grymbel/g02_places.js` | |
| `g05_models` | `engine/e05_models.js` (`Rig`, `hum`, `cape`, `MB`, `weapon`) + `games/grymbel/g03_models.js` | |
| `g06_game` | `engine/e06_actor.js` + `modules/combat/c0x_*.js` | Fitxer més barrejat |
| `g07_story` | `engine/e07_world.js` + `games/grymbel/g04_story.js` | |
| `g08_ui` | `engine/e08_ui.js` + `modules/combat/c05_ui.js` | |
| `g09_audio` | `engine/e09_audio.js` | |
| `g10_main` | `engine/e10_main.js` | Cal afegir-hi els registres |
| `g11_heroes` | `games/grymbel/g05_heroes.js` (`later` → motor) | |
| `g12_select` | `games/grymbel/g06_select.js` | |
| `g13_content` | `games/grymbel/g07_content.js` (clima → `engine/e11_weather.js`, ganxos buits → combat) | |
| `g14_perf` | `engine/e14_perf.js` | |
| `g99_boot` | `engine/e99_boot.js` | |

Nota: si al pas (a) les taules de `g01` (`IT`, `CL`, `EN`) se separen del motor, cal vigilar l'ordre: `g05` (`weapon`) i `g06` (`newPlayer`) les llegeixen dins de funcions, així que n'hi ha prou que el joc les defineixi abans d'`init()`.

---

## 4. Riscos i coses a comprovar a la T3

- **Comportament idèntic:** comparar `dist/game.js` abans i després del pas (a) (només haurien de canviar l'ordre i els comentaris de fitxer) i passar `test/load.py` i els escenaris de `test/escenaris/`.
- **Partides desades:** no tocar la clau `grymbel_save` ni el format v3.
- **Ordre dels `push` a taules** (`ZONES.push`, `RAR.push`, `POOL`…): `g13` reconstrueix `POOL` després d'afegir objectes; si canvia l'ordre de càrrega, canvia el botí.
- **`mulberry` amb llavors fixes:** vegetació, cofres i punts d'aparició depenen de l'ordre de les crides; moure codi no ho canvia, però afegir crides al mig sí.
- **`window.VM`** (proves) nomena funcions de combat: s'ha de muntar segons els mòduls carregats.
