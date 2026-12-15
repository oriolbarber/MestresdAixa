# Mestres d'Aixa · Document de disseny (esborrany 0.1)

> Estat: **en disseny**. Les dades tècniques de fusteria (fustes, usos, eines, peces) són una primera proposta
> i **les ha de validar l'Oriol** abans de programar-les. Marcades amb ⚑ les que cal revisar especialment.

## 1. Idea en una frase
Ets aprenent en una drassana de la costa: tales arbres, treballes la fusta, aconsegueixes eines i construeixes vaixells
cada cop millors, fins a armar un llaüt de vela llatina.

## 2. Objectius
- **Joc:** un cicle tranquil i satisfactori de *recollir → transformar → construir → provar al mar*.
- **Aula (MP07 · Mecanització d'elements de fusteria de ribera):** que l'alumnat aprengui, jugant,
  - quina fusta va a cada peça i per què,
  - el nom i l'ús de les eines tradicionals i actuals,
  - les parts del buc i l'ordre de construcció,
  - vocabulari de la fusteria de ribera en català.
- **Sense combat.** La dificultat ve de triar bé els materials i les eines, no de lluitar.

## 3. Cicle de joc
```
BOSC ──tala──▶ TRONCS ──serrar──▶ TAULONS / PECES ──assecar──▶ FUSTA A PUNT
                                                                    │
   MAR ◀──avarar i provar── VAIXELL ◀──muntar a la drassana─────────┘
    │
    └─▶ resultat de la prova (velocitat, estabilitat, estanqueïtat) ─▶ diners, reputació, encàrrecs nous
```
1. **Tala.** Cada arbre és d'una espècie. Es reconeix per la forma, l'escorça i el fullatge (el Còdex ensenya a identificar-los).
2. **Transport.** Els troncs pesen: cal carro o arrossegar-los (més endavant: bou o mula).
3. **Serrar.** A la serradora o amb serra de dos: tronc → taulons, llistons o peces corbes (si l'arbre té la forma adequada).
4. **Assecar.** La fusta verda es deforma. Assecar-la porta temps de joc (dies del calendari intern).
5. **Treballar peces.** Minigames senzills: aixa per desbastar, ribot per allisar, barrina per foradar.
6. **Muntar a la drassana.** Ordre real: quilla → roda i codast → quadernes → folre → coberta → calafatar → pal i vela.
7. **Avarar i provar.** Una prova curta al mar. El vaixell té estadístiques que depenen de les fustes i de la feina feta.
8. **Encàrrecs.** Pescadors i patrons del poble encarreguen vaixells amb condicions («que sigui lleuger», «que duri molts anys»…).

## 4. Fustes (proposta ⚑)
Cada fusta té quatre valors de 0 a 5. El joc no inventa propietats: s'han de validar.

| Fusta | Duresa | Flexibilitat | Resistència a l'aigua | Pes | Ús típic al joc |
|---|---|---|---|---|---|
| Pi (pinastre / pinyer) | 2 | 3 | 3 | 2 | Folre, coberta, pal |
| Roure | 5 | 2 | 4 | 5 | Quilla, roda, codast, quadernes |
| Alzina | 5 | 1 | 3 | 5 | Peces corbes petites, clavilles ⚑ |
| Om | 3 | 3 | 5 | 3 | Peces sempre submergides, quilla ⚑ |
| Faig | 4 | 3 | 1 | 4 | Rems, mànecs d'eina (no per al buc) ⚑ |
| Freixe | 3 | 5 | 2 | 3 | Rems, timó, mànecs ⚑ |
| Iroko / teca (importada, cara) | 4 | 2 | 5 | 4 | Millores de gamma alta ⚑ |

**Regla de joc:** una peça feta amb la fusta adequada dona bonificació; amb una d'inadequada, el vaixell perd qualitat o fa aigua amb el temps.

## 5. Eines (proposta ⚑)
| Eina | Per a què | Com s'aconsegueix |
|---|---|---|
| Destral | Talar i esbrancar | Inici |
| Serra de dos (serra de serrar troncs) | Fer taulons | Inici (dues persones = més lent sol) |
| Aixa | Desbastar peces corbes (quadernes, roda) | Primer encàrrec |
| Ribot / garlopa | Allisar taulons del folre | Botiga |
| Barrina | Foradar per a clavilles i claus | Botiga |
| Escarpra i maça | Encaixos | Encàrrec |
| Ferros de calafat i maceta | Calafatar amb estopa i quitrà | Mestre calafat |
| Serra de cinta (taller) | Serrar molt més de pressa | Millora de la drassana |

Les eines tenen **qualitat** (es poden millorar a la farga) i fan més ràpides i precises les feines.

## 6. Parts del vaixell (vocabulari que ha d'aparèixer)
Quilla · roda (proa) · codast (popa) · quadernes · sobrequilla · folre · regala · coberta · bancades · escalamots ·
timó · pal · antena · vela llatina · calafat. ⚑ (afegir-ne o treure'n segons el que es treballi a classe)

## 7. Progressió de vaixells
| Nivell | Vaixell | Novetat que ensenya | Peces |
|---|---|---|---|
| 1 | **Rai** | Flotabilitat, lligar troncs | 6 troncs + corda |
| 2 | **Bot de rems** | Quilla, roda, codast, folre senzill | ~20 peces |
| 3 | **Llagut** | Quadernes corbes, calafat | ~40 peces |
| 4 | **Llaüt amb vela llatina** | Pal, antena, vela, timó | ~60 peces |
| 5 (opcional) | Embarcació gran per encàrrec | Tot el procés, temps i equip | — |

Estadístiques del vaixell: **velocitat**, **estabilitat**, **estanqueïtat**, **durabilitat**, **valor**.

## 8. Què es reaprofita de GRYMBEL
| Ja existeix | Es fa servir per a |
|---|---|
| Terreny, aigua, vegetació instanciada | Bosc, costa, platja de la drassana |
| `Rig` / `GB` / models procedurals | Personatges, eines, peces i vaixells (construïts peça a peça) |
| Inventari, botiga, farga, materials | Fustes, eines, millores |
| NPC, diàlegs, missions, diari | Mestres, patrons, encàrrecs |
| Còdex | **Glossari de fusteria de ribera** i identificació d'arbres |
| Desar/carregar, ajustos, rendiment, menús | Igual |
| Física del simulador de patí de vela (projecte a part) | Prova del vaixell al mar |

**No es fa servir:** combat, enemics, caps, talents de combat.

## 9. Abast del primer prototip (MVP)
Només això, i ben fet:
- Un bosc petit amb **3 espècies** (pi, roure, om).
- Talar → tronc → serrar → **taulons i peces**.
- Construir **un rai** i **un bot de rems** a la drassana (muntatge per passos, peça a peça).
- Provar el bot al mar: flota / fa aigua / va recte.
- Còdex amb les 3 fustes, 4 eines i les parts del bot.
- Tot en català, en un sol HTML, sense connexió.

**Fora de l'MVP:** assecat amb temps real, encàrrecs, vela llatina, multijugador.

## 10. Preguntes obertes (per decidir amb l'Oriol)
1. Personatge en tercera persona (com GRYMBEL) o vista de drassana des de dalt?
2. Hi ha d'haver diners i botiga, o només encàrrecs?
3. Nivell de detall del muntatge: peça a peça o per fases?
4. Ubicació: costa del Maresme real (Arenys, el Masnou) o un lloc inventat inspirat en ella?
5. Es vol avaluar l'alumnat amb el joc (registre de partides) o és només de pràctica?
