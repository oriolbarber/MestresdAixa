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

### [x] T3b · Partir els fitxers mixtos *(proposada a la T3)*
> La T3 només ha mogut fitxers sencers (pas a de `disseny/fase2-inventari.md` §3). Ara parteix els fitxers mixtos
> seguint l'inventari: `g06` → `engine/` + `modules/combat/`; parts de GRYMBEL de `g03`, `g04`, `g05`, `g07`, `g08`, `g10`
> → `games/grymbel/`. Mou blocs sencers de codi, no reescriguis la lògica. Mantén l'ordre de càrrega a `game.json`.

**Fet quan:** `modules/combat/` només té combat, `games/grymbel/` té tots els llocs, models i història de GRYMBEL;
a `dist/grymbel.js` només canvien l'ordre dels blocs i les capçaleres, no el contingut; `test/load.py` i els escenaris passen.
→ **Fet** (16/12/2026): 19 fitxers (`engine/`, `modules/combat/`, `games/grymbel/`). `dist/grymbel.js` té les mateixes línies
que abans llevat de les capçaleres; cada tros de joc o de combat es carrega just després del seu tros de motor. Queden per a la T4
les funcions mixtes i les taules de `g01`, `g02` i `g09` (vegeu `PROJECTE.md` §1).

### [x] T4 · Treure dades del codi
> Mou les taules de contingut de GRYMBEL (`IT`, `CL`, `EN`, `ZONES`, `LORE`, `BEST`, `TAL`, missions) a fitxers
> de dades dins `games/grymbel/data/`. El motor les rep, no les defineix. Mantén els noms de variable globals
> perquè la resta del codi no canviï.

**Fet quan:** al motor no queda cap nom propi de GRYMBEL (cerca «Aldric», «Morgana», «Ignàrok»… a `engine/`).
→ **Fet** (16/12/2026): 9 fitxers a `games/grymbel/data/` (`joc`, `objectes`, `classes`, `enemics`, `zones`, `talents`,
`codex`, `missions`, `textos`), carregats abans del motor (`textos.js`, just després de `g01`). Els afegits de la 1.0 (`g13`)
s'han fusionat a cada taula en el mateix ordre. Les taules resultants són idèntiques a les d'abans (comprovat al navegador).
Títol i descripció de l'HTML a `game.json`. Queden al motor les funcions mixtes (ganxos del §2 de l'inventari), necessàries per a la T5.

### [x] T5 · Joc buit de prova
> Crea `games/buit/` amb el mínim per arrencar el motor: un terreny pla, el jugador que camina, menú, ajustos
> i desar. Sense combat. Serveix per comprovar que el motor és independent.

**Fet quan:** `node build.js buit` genera un HTML que s'obre sense errors i on es pot caminar.
→ **Fet** (16/12/2026): `games/buit/` (4 fitxers, sense `modules/`): prada amb arbres, caminant, menú, ajustos, desar i continuar.
Per arribar-hi, les funcions mixtes del motor (`updPlayer`, `tick`, `init`, `hud`, `interact`, `newPlayer`, mapa, panells, pausa…)
criden ganxos (`hook(nom, fn)`) i el que era de GRYMBEL o del combat s'ha mogut a `games/grymbel/` i `modules/combat/`.
El motor només demana al joc les dades i funcions del «Contracte del joc» (`PROJECTE.md` §2). GRYMBEL es juga igual.

---

## Fase 3 · Mestres d'Aixa (MVP: dues illes)
Llegeix abans `disseny/mestres-daixa.md` (esborrany 0.4: §9 MVP, §11 personatges, §12 com es juga, §14 arc d'illes).
L'MVP són **dues illes**: de la illa 1 (**Sant Biel**) se surt amb el **rai** i de la illa 2 (**Santa Emi**) amb el **bot de rems**. Tot sense combat i sense rellotge.
Les dades de fusteria noves (receptes, valors de les fustes) les ha de validar l'Oriol abans de la PR.

### [x] T6 · Illa 1 (Sant Biel): món i personatges
> A partir de `games/buit/`, crea `games/mestres-daixa/` amb la **illa 1**: bosc, platja i una drassana sense electricitat
> (cobert, grada d'avarar, banc de treball). Arbres de 2 espècies (pi i roure) que es distingeixen a simple vista.
> Protagonista en tercera persona amb nom i **4 models** a triar (§11.1). El **mestre d'aixa** és a la drassana i parla.

**Fet quan:** `node build.js mestres-daixa` genera un HTML que s'obre sense errors; es tria model, es camina per la illa
i es parla amb el mestre.
→ **Fet** (17/12/2026): `games/mestres-daixa/` (a partir del joc buit). Illa de Sant Biel de dia: platja, pineda (pi de copa
plana i tronc rogenc), roureda (copa rodona i clara, tronc gris), camí i drassana (cobert de teula, banc de treball, grada d'avarar,
troncs, taulons i barques). Es tria un dels 4 protagonistes de Quaternius (els del visor aprovat) i el nom; el mestre d'aixa
(barretina, barba blanca) parla i dona el primer objectiu. Amb `E` es miren de prop els arbres i les peces de la drassana.
Els models són a `games/mestres-daixa/models/` i el joc té el seu propi vendor (`"vendor"` a `game.json`) amb el carregador GLTF.

### [x] T7 · Tala, troncs i replantar
> Talar amb la destral (minijoc d'un gest, la precisió compta, §12.3): l'arbre cau i queda un tronc de la seva espècie
> que es porta a la drassana. Inventari de fustes (espècie, quantitat, verda/seca). El **bosc s'esgota**: es pot plantar
> un plançó, que creix mentre es fan altres tasques (sense rellotge).

**Fet quan:** es pot talar, recollir i replantar; la illa 1 dona prou fusta per al rai; la partida desa i carrega l'inventari.
→ **Fet** (17/12/2026): quan ja distingeixes pins i roures, el mestre et dona la **destral** i l'encàrrec: 6 troncs de pi i 2 de roure
per al rai. Només es talen els arbres **madurs**, marcats amb una anella blanca (41 pins i 22 roures). Minijoc d'un gest: una agulla va i ve
i cal picar a la zona verda (4 cops nets per a un pi, 6 per a un roure, que té la zona més estreta); la precisió decideix la qualitat del
tronc i cap on cau l'arbre (lluny teu o de través). El tronc es lliga amb una corda i **s'arrossega** (més a poc a poc) fins a la pila
de la drassana. A cada soca s'hi pot **plantar un plançó**, que creix amb la feina feta (cada tronc a la pila; 10 per ser madur), sense rellotge.
Inventari propi (tecla I): eines, fusta per espècie (verda/seca, qualitat), troncs a terra i arbres que queden. Ajust «Precisió dels minijocs».
Dades a `data/fusta.js`; codi a `g08_tala.js`. Prova: `JOC=mestres-daixa python3 test/multi.py test/escenaris/t7-tala.json`.

### [x] T8 · Serrar, peces i Còdex
> Al banc: tronc → taulons o peces, amb la serra de dos (el mestre fa l'altra punta) i eines manuals (§5).
> Receptes com a dades. La fusta verda s'asseca mentre es fan altres tasques. Còdex amb fitxa de cada fusta i eina.

**Fet quan:** es poden fer les peces del rai; el Còdex mostra el pi, el roure i les eines manuals de la illa 1.
→ **Fet** (17/12/2026): la fusta de la pila **s'asseca amb la feina** (3 feines des que arriba: cada tronc portat i cada peça feta).
Quan hi ha algun tronc sec, el mestre dona l'encàrrec de serrar. Als **cavallets** (davant de la pila de taulons) es tria la peça:
**6 troncs del rai** (pi, 4 m, escapçats pels dos caps) i **2 travessers** (roure, 3 m, un tall i escairats amb l'aixa). Receptes a
`data/serrar.js`. Minijoc de la **serra de dos**: el mestre agafa l'altra punta; cadascú només estira (a la seva punta estires tu, ←/A;
a la teva, la deixes anar, →/D; E, espai o clic fan el que toca). Fer-ho a temps = tall recte; si no, el tall es torça. Minijoc de
l'**aixa**: seguir la línia (←→); cap a la contraveta la fusta s'esberla. Es pot serrar fusta verda, però la peça perd qualitat.
Qualitat de la peça = tronc + feina − fusta verda, i el joc diu què ha fallat. **Animacions de serrar i d'aixa fetes amb codi** (IK del braç
sobre el clip de repòs: els models de Quaternius no en porten). **Còdex** (tecla C): fustes (pi, roure: valors del §4, com reconèixer-les,
usos), 9 eines manuals de l'illa 1 i 13 mots de l'ofici (`data/codex.js`). Les peces acabades queden apilades al costat de la grada.
Codi a `g08_serrar.js`. Prova: `JOC=mestres-daixa python3 test/multi.py test/escenaris/t8-serrar.json`.
Ajustos després de provar-ho l'Oriol: el tronc arrossegat no travessa la pila; **córrer amb Maj** amb barra d'energia (arrossegant, només
una mica més ràpid); la guia (llum) només marca el primer cop de cada pas; **pendents**: arrossegar costa més pujant, va més de pressa
baixant, la cua se'n va cap avall i un tronc deixat de través en un vessant **rodola** (`PENDENT` a `data/fusta.js`, `CORRE` a `data/joc.js`).
Clip nou `Sprint_Loop` a `anim1.glb`. Prova: `test/escenaris/t8-ajustos.json`.

### [x] T9 · Tasques del mestre, diners i botiga
> El mestre dona la feina següent i revisa la peça (✔ / ~ / ✘ amb explicació, §12.1). Reparar barques de pescadors
> (raspar, canviar una post, calafatar) dona diners; les barques no són del jugador. Botiga amb eines manuals i materials.

**Fet quan:** es pot fer una reparació, cobrar-la i comprar una eina; el mestre explica per què una peça està malament.
→ **Fet** (17/12/2026): quan les peces del rai són fetes, el mestre explica que la **corda de cànem** costa 30 pessetes i dona la primera
feina: **la Marieta** (barca blava d'en Pau): **raspar** el buc i **calafatar** 4 juntes (l'estopa d'aquesta vegada la posa ell). Quan l'ha
cobrada, dona **l'Estrella** (barca blanca de la Tona): **canviar una post podrida** (serrar-la a la marca i clavar 6 claus) i calafatar les
2 juntes de la post nova; els claus i l'estopa s'han de comprar. Minijocs en un panell amb el costat del buc dibuixat: raspar és el **gest net**
(§13.2: arrossegar el rascador amb el ratolí, el dit o les fletxes; de llarg neteja, de través ratlla la fusta; percentatge net); calafatar i
clavar, picar a la zona bona. El **mestre revisa** (✔ ≥ 75 · ~ ≥ 50 · ✘ s'ha de refer) i explica què ha fallat; amb ✔ paga sencer, amb ~ menys,
amb ✘ cal refer aquella fase. Les barques **són dels pescadors**: un cop cobrades se les emporten a pescar i tornen al cap de 4 feines amb una
feina nova (60 % de la paga). **Botiga** a l'armari del cobert: corda, claus, estopa i quitrà, i 3 eines manuals que fan les feines més fàcils
(rascador d'acer, maceta de calafat, destral nova). Diners al HUD (pta). El mestre també **revisa cada peça serrada**: una peça ✘ no serveix i
cal un altre tronc. En tenir la corda i les dues barques cobrades, el mestre dona el pas al muntatge (T10). Còdex: 4 eines i 7 mots nous.
Codi a `g08_repara.js` i `data/botiga.js`. Prova: `JOC=mestres-daixa python3 test/multi.py test/escenaris/t9-barques.json`.

### T10 · El rai i el viatge a Santa Emi
> A la grada, muntar el **rai per fases** (§10, preg. 3). La fusta i la feina fan les estadístiques. Avarar-lo i fer el
> viatge a la illa 2: és la prova al mar. Si fa aigua o no va recte, es torna a la platja sense perdre res.
> (Es pot reaprofitar la física del simulador de patí de vela.)

**Fet quan:** un rai ben fet arriba a la illa 2; un de mal fet torna a la platja i el mestre diu què ha fallat.

### T11 · Illa 2 (Santa Emi): món nou i primeres electroportàtils
> Segona illa amb **alzina i om** (decidit per l'Oriol), electricitat i primeres eines **electroportàtils** (§5, §14).
> Amb el rai es pot tornar a la illa 1. Cada illa, collint i replantant, dona tota la fusta del seu vaixell.

**Fet quan:** s'arriba a la illa 2, s'hi pot treballar amb una electroportàtil i es pot tornar a la illa 1 i venir.

### T12 · El bot de rems i el final de l'MVP
> Muntar el **bot de rems per fases** en l'ordre real (quilla → roda i codast → quadernes → folre). Cada fase es veu al
> model 3D. Viatge de sortida de la illa 2 (prova al mar) i pantalla de final de l'MVP («continuarà…»).

**Fet quan:** es pot jugar d'inici a final de l'MVP (illa 1 → rai → illa 2 → bot) sense errors, i `python3 test/load.py` passa.

---

## Com escriure tasques noves
- Un objectiu, petit, que es pugui provar.
- Diu **què** cal fer i **com saber que està fet**, no com programar-ho.
- Si toca dades de fusteria, que l'Oriol les validi abans.
