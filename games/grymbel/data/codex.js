/* ==========================================================================
   GRYMBEL · DADES: còdex (bestiari BEST i inscripcions LORE)
   ========================================================================== */
const BEST = {
  lobo: ['Caça en grup. Si n\'esquives un, en ve un altre pel costat.', 'Caza en grupo. Si esquivas a uno, viene otro por el lado.'],
  duende: ['Ràpid i covard: ataca i s\'aparta. Molt pesat en grup.', 'Rápido y cobarde: ataca y se aparta. Muy pesado en grupo.'],
  arana: ['Salta de lluny i llança teranyines que alenteixen.', 'Salta de lejos y lanza telarañas que ralentizan.'],
  esqueleto: ['Arquer que manté la distància. Apropa-t\'hi.', 'Arquero que mantiene la distancia. Acércate.'],
  orco: ['Molt fort i lent. Marca els cops a terra: aparta\'t.', 'Muy fuerte y lento. Marca los golpes en el suelo: apártate.'],
  bruja: ['Llança encanteris triples i es teletransporta si t\'hi acostes.', 'Lanza hechizos triples y se teletransporta si te acercas.'],
  espectro: ['Travessa els altres enemics i es cura quan et fereix.', 'Atraviesa a otros enemigos y se cura cuando te hiere.'],
  caballero_ardiente: ['Combos de dos cops amb foc. Para el segon.', 'Combos de dos golpes con fuego. Para el segundo.'],
  troll: ['El seu cop no es pot bloquejar. Esquiva.', 'Su golpe no se puede bloquear. Esquiva.'],
  golem: ['Guarda una zona i s\'hi torna si te\'n vas. Bloca pel davant: trenca-li la guàrdia amb un cop fort o ataca\'l mentre es recupera.', 'Guarda una zona y vuelve a ella si te vas. Bloquea por delante: rómpele la guardia con un golpe fuerte o atácalo mientras se recupera.'],
  murcielago: ['Vola en cercles i es llança en picat. Els atacs a distància hi van molt bé.', 'Vuela en círculos y se lanza en picado. Los ataques a distancia van muy bien.'],
  asesino: ['Esquiva els teus cops, apareix a la teva esquena i fuig quan està ferit.', 'Esquiva tus golpes, aparece a tu espalda y huye cuando está herido.'],
  nigromante: ['Invoca esquelets i llança ombres que alenteixen. Si cau, els esquelets s\'esfondren.', 'Invoca esqueletos y lanza sombras que ralentizan. Si cae, los esqueletos se derrumban.'],
  esqueleto_escudo: ['Bloca pel davant i avisa els companys. Envolta\'l o fes un cop fort.', 'Bloquea por delante y avisa a sus compañeros. Rodéalo o da un golpe fuerte.'],
  alfa: ['El llop més gran del bosc. Udola per cridar la manada.', 'El lobo más grande del bosque. Aúlla para llamar a la manada.'],
  aldric: ['Antic cavaller del rei. Envestides i anells de foc.', 'Antiguo caballero del rey. Embestidas y anillos de fuego.'],
  morgana: ['Bruixa reina del pantà. Pluja de verí i invocacions.', 'Bruja reina del pantano. Lluvia de veneno e invocaciones.'],
  rey: ['El Rei de Cendra. Tres maneres de cremar-te.', 'El Rey de Ceniza. Tres maneras de quemarte.'],
  ignarok: ['Gòlem de magma. Té tres fases: a la segona crida gòlems, a la tercera el terra es converteix en lava.', 'Gólem de magma. Tiene tres fases: en la segunda llama gólems, en la tercera el suelo se convierte en lava.'],
  vesper: ['Liche del cementiri. Es fa immune mentre els seus servents viuen i et xucla la vida si et quedes a prop.', 'Liche del cementerio. Se hace inmune mientras sus siervos viven y te chupa la vida si te quedas cerca.'],
};
const LORE = [
  { id: 'fundacio', k: 'stele', x: 14, z: -16, cat: 'his', t: ['La fundació de Grymbel', 'La fundación de Grymbel'], x2: ['Set famílies van creuar les Muntanyes Grises fugint de l\'hivern etern. On van encendre el primer foc hi van posar una pedra. Aquesta pedra.', 'Siete familias cruzaron las Montañas Grises huyendo del invierno eterno. Donde encendieron el primer fuego pusieron una piedra. Esta piedra.'] },
  { id: 'corona', k: 'book', x: 104, z: 52, cat: 'his', t: ['Crònica de la corona', 'Crónica de la corona'], x2: ['El rei Aldaran va forjar la corona amb un fragment de lluna caiguda. Va brillar tant que la nit es va fer més fosca al seu voltant.', 'El rey Aldaran forjó la corona con un fragmento de luna caída. Brilló tanto que la noche se hizo más oscura a su alrededor.'] },
  { id: 'ithar', k: 'stele', x: -98, z: -48, cat: 'loc', t: ['El temple d\'Ithar', 'El templo de Ithar'], x2: ['Aquí es pregava a la Dama de la Lluna. Quan la corona es va enfosquir, els sacerdots van segellar les portes des de dins.', 'Aquí se rezaba a la Dama de la Luna. Cuando la corona se oscureció, los sacerdotes sellaron las puertas desde dentro.'] },
  { id: 'aldric', k: 'letter', x: -128, z: -72, cat: 'leg', t: ['Carta de Sir Aldric', 'Carta de Sir Aldric'], x2: ['«Si llegiu això, no em mireu als ulls quan torni. El foc ja no és meu: és seu.» — A.', '«Si leéis esto, no me miréis a los ojos cuando vuelva. El fuego ya no es mío: es suyo.» — A.'] },
  { id: 'ullal', k: 'stele', x: 98, z: -112, cat: 'leg', t: ['Marques d\'urpes', 'Marcas de garras'], x2: ['Algú ha gravat a la pedra: «L\'Alfa no és un llop. És el que queda del guardabosc que va voler domar la manada.»', 'Alguien ha grabado en la piedra: «El Alfa no es un lobo. Es lo que queda del guardabosques que quiso domar a la manada.»'] },
  { id: 'morgana', k: 'book', x: -100, z: 108, cat: 'leg', t: ['Diari de Morgana', 'Diario de Morgana'], x2: ['«El pantà em parla. Diu que, si li dono la meva veu, mai no tindré fred. Avui li he donat la veu.»', '«El pantano me habla. Dice que, si le doy mi voz, nunca tendré frío. Hoy le he dado la voz.»'] },
  { id: 'lluna', k: 'stele', x: 82, z: 128, cat: 'loc', t: ['El Llac de la Lluna', 'El Lago de la Luna'], x2: ['Diuen que la lluna hi baixa a beure cada nit. Per això l\'aigua no es glaça mai, encara que el món s\'hi glaci al voltant.', 'Dicen que la luna baja a beber cada noche. Por eso el agua nunca se hiela, aunque el mundo se hiele alrededor.'] },
  { id: 'cendra', k: 'stele', x: -178, z: 52, cat: 'loc', t: ['L\'Erm de Cendra', 'El Yermo de Ceniza'], x2: ['Aquí hi havia la farga reial. Ignàrok va néixer del metall fos que el rei va llençar quan va voler una corona més gran.', 'Aquí estaba la forja real. Ignarok nació del metal fundido que el rey tiró cuando quiso una corona más grande.'] },
  { id: 'desertor', k: 'letter', x: -170, z: 8, cat: 'leg', secret: 1, t: ['Carta d\'un desertor', 'Carta de un desertor'], x2: ['«He amagat el que vaig robar de la farga a l\'est del pont trencat, sota l\'arbre mort que sembla una mà. Que ho trobi algú que ho mereixi.»', '«He escondido lo que robé de la forja al este del puente roto, bajo el árbol muerto que parece una mano. Que lo encuentre alguien que lo merezca.»'] },
  { id: 'vesper', k: 'book', x: -14, z: -180, cat: 'leg', t: ['Llibre de difunts', 'Libro de difuntos'], x2: ['L\'última pàgina és en blanc excepte un nom escrit mil vegades: Vèsper. El conseller que va prometre al rei que mai no moriria.', 'La última página está en blanco salvo un nombre escrito mil veces: Vésper. El consejero que prometió al rey que nunca moriría.'] },
  { id: 'elyra', k: 'letter', x: 18, z: -205, cat: 'his', t: ['Nota de l\'Elyra', 'Nota de Elyra'], x2: ['«Pare, la corona no et protegeix. Et menja. Si algú troba aquesta nota: no tingueu por de la foscor, tingueu por de la llum que no escalfa.»', '«Padre, la corona no te protege. Te devora. Si alguien encuentra esta nota: no temáis a la oscuridad, temed a la luz que no calienta.»'] },
  { id: 'herois', k: 'stele', x: -16, z: 28, cat: 'his', t: ['La pedra dels herois', 'La piedra de los héroes'], x2: ['Cinc noms gravats i ratllats: un arcont, un cabdill, una guardiana, una bruixa i un emperador. Algú hi ha afegit a sota: «Tornaran».', 'Cinco nombres grabados y tachados: un arconte, un caudillo, una guardiana, una bruja y un emperador. Alguien ha añadido debajo: «Volverán».'] },
];
