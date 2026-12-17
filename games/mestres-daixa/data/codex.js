/* ==========================================================================
   MESTRES D'AIXA · DADES: el Còdex (glossari de fusteria de ribera, disseny §8)
   Fustes (les dades de joc són a FUSTA; aquí, la fitxa), eines i mots de l'ofici.
   obre: quan apareix l'entrada · 0 = després de parlar amb el mestre · n = des de l'encàrrec n (1 talar, 2 assecar, 3 serrar, 5 adobar barques)
   Les fustes s'obren quan les mires de prop al bosc (P.vistos).
   ========================================================================== */
// valors de 0 a 5 (disseny §4): duresa, flexibilitat, resistència a l'aigua, pes
const CX_FUSTA = {
  pi: { lati: 'Pinus pinea', v: [2, 3, 3, 2],
    rec: ['Pi pinyer: copa ampla i plana com un para-sol, escorça rogenca a plaques i pinyes grosses.', 'Pino piñonero: copa ancha y plana como un parasol, corteza rojiza en placas y piñas grandes.'],
    us: ['Fusta lleugera i amb resina: sura bé i no es podreix de seguida. Folre, coberta, pals i, a Sant Biel, els troncs del rai.', 'Madera ligera y con resina: flota bien y no se pudre enseguida. Forro, cubierta, palos y, en Sant Biel, los troncos de la balsa.'] },
  roure: { lati: 'Quercus pubescens', v: [5, 2, 4, 5],
    rec: ['Roure martinenc: copa rodona de fulla clara i lobulada, escorça grisa i clivellada.', 'Roble pubescente: copa redonda de hoja clara y lobulada, corteza gris y agrietada.'],
    us: ['Fusta dura i pesant, que aguanta l\'aigua: quilla, roda, codast i quadernes. Al rai, els travessers.', 'Madera dura y pesada, que aguanta el agua: quilla, roda, codaste y cuadernas. En la balsa, los travesaños.'] },
};
const CX_VALORS = [['Duresa', 'Dureza'], ['Flexibilitat', 'Flexibilidad'], ['Resistència a l\'aigua', 'Resistencia al agua'], ['Pes', 'Peso']];
// eines manuals de l'illa 1 (disseny §5); us: com es fa servir al joc (o «més endavant»)
const CX_EINES = {
  destral: { n: ['Destral', 'Hacha'], obre: 1, d: ['Fulla de tall paral·lela al mànec. Per tombar arbres i desbrancar-los.', 'Hoja de corte paralela al mango. Para tumbar árboles y desramarlos.'], us: ['Talar els arbres marcats amb l\'anella blanca.', 'Talar los árboles marcados con el anillo blanco.'] },
  serra_dos: { n: ['Serra de dos', 'Sierra de dos'], obre: 3, d: ['Fulla llarga amb un mànec a cada punta. Dues persones l\'estiren per torns: cadascú només estira, mai no empeny.', 'Hoja larga con un mango en cada punta. Dos personas tiran por turnos: cada uno solo tira, nunca empuja.'], us: ['Escapçar troncs als cavallets, amb el mestre a l\'altra punta.', 'Despuntar troncos en los caballetes, con el maestro en la otra punta.'] },
  aixa: { n: ['Aixa', 'Azuela'], obre: 3, d: ['L\'eina que dona nom a l\'ofici: fulla corbada i travessera al mànec. Es pica de dalt a baix per desbastar i escairar.', 'La herramienta que da nombre al oficio: hoja curvada y transversal al mango. Se golpea de arriba abajo para desbastar y escuadrar.'], us: ['Escairar la cara del travesser que toca els troncs.', 'Escuadrar la cara del travesaño que toca los troncos.'] },
  serra_ma: { n: ['Serra de mà', 'Serrucho'], obre: 3, d: ['Serra d\'una sola persona, per a talls curts i peces petites.', 'Sierra de una sola persona, para cortes cortos y piezas pequeñas.'], us: ['Més endavant: peces petites del bot.', 'Más adelante: piezas pequeñas del bote.'] },
  enformador: { n: ['Enformador', 'Formón'], obre: 3, d: ['Fulla plana d\'acer amb mànec. Es pica amb la maceta per obrir caixes i encaixos.', 'Hoja plana de acero con mango. Se golpea con la maceta para abrir cajas y encajes.'], us: ['Més endavant: encaixos de les peces.', 'Más adelante: encajes de las piezas.'] },
  maceta: { n: ['Maceta', 'Maceta'], obre: 3, d: ['Mall petit de fusta dura per picar l\'enformador sense esberlar-ne el mànec.', 'Mazo pequeño de madera dura para golpear el formón sin rajar el mango.'], us: ['Més endavant, amb l\'enformador.', 'Más adelante, con el formón.'] },
  barrina: { n: ['Barrina', 'Barrena'], obre: 3, d: ['Broca de mà amb mànec en creu. Fa els forats on van les clavilles.', 'Broca de mano con mango en cruz. Hace los agujeros donde van las clavijas.'], us: ['Més endavant: foradar per clavillar.', 'Más adelante: agujerear para enclavijar.'] },
  garlopa: { n: ['Garlopa', 'Garlopa'], obre: 3, d: ['Ribot llarg que deixa una cara plana i recta.', 'Cepillo largo que deja una cara plana y recta.'], us: ['Més endavant: allisar posts.', 'Más adelante: alisar tablas.'] },
  rascador: { n: ['Rascador', 'Rascador'], obre: 5, d: ['Fulla d\'acer amb mànec per treure pintura vella, algues i brutícia del buc. Es passa de llarg, seguint la fusta.', 'Hoja de acero con mango para quitar pintura vieja, algas y suciedad del casco. Se pasa a lo largo, siguiendo la madera.'], us: ['Raspar el buc de les barques dels pescadors.', 'Raspar el casco de las barcas de los pescadores.'] },
  ferro_calafat: { n: ['Ferro de calafat', 'Hierro de calafate'], obre: 5, d: ['Cisell de punta ampla i roma que fica l\'estopa dins la junta sense tallar-la.', 'Cincel de punta ancha y roma que mete la estopa en la junta sin cortarla.'], us: ['Calafatar les juntes, a cops de maceta.', 'Calafatear las juntas, a golpes de maceta.'] },
  maceta: { n: ['Maceta', 'Maceta'], obre: 5, d: ['Mall petit de fusta dura. La de calafat té el cap allargat.', 'Mazo pequeño de madera dura. La de calafate tiene la cabeza alargada.'], us: ['Picar el ferro de calafat.', 'Golpear el hierro de calafate.'] },
  martell: { n: ['Martell i claus', 'Martillo y clavos'], obre: 5, d: ['A la ribera es fan servir claus galvanitzats o de coure, que la sal no rovella tan de pressa.', 'En la ribera se usan clavos galvanizados o de cobre, que la sal no oxida tan deprisa.'], us: ['Clavar una post nova al folre.', 'Clavar una tabla nueva en el forro.'] },
  sargent: { n: ['Sargent', 'Sargento'], obre: 3, d: ['Premsa de ferro que subjecta les peces mentre s\'encolen o es claven.', 'Prensa de hierro que sujeta las piezas mientras se encolan o se clavan.'], us: ['Més endavant: muntar peces.', 'Más adelante: montar piezas.'] },
};
const CX_MOTS = {
  mestre: { n: ['Mestre d\'aixa', 'Carpintero de ribera'], obre: 0, d: ['L\'artesà que fa i adoba vaixells de fusta. L\'ofici pren el nom de l\'aixa.', 'El artesano que hace y repara barcos de madera. En catalán, el oficio toma el nombre de la azuela (aixa).'] },
  drassana: { n: ['Drassana', 'Astillero'], obre: 0, d: ['El lloc, vora el mar, on es construeixen i es reparen les embarcacions.', 'El lugar, junto al mar, donde se construyen y reparan las embarcaciones.'] },
  grada: { n: ['Grada d\'avarar', 'Grada de varar'], obre: 0, d: ['Rampa amb carrils que baixa a l\'aigua. S\'hi munta el vaixell i, acabat, s\'hi fa lliscar fins al mar (avarar).', 'Rampa con carriles que baja al agua. Se monta el barco encima y, acabado, se desliza hasta el mar (varar).'] },
  rai: { n: ['Rai', 'Balsa'], obre: 0, d: ['Embarcació plana feta de troncs lligats l\'un al costat de l\'altre.', 'Embarcación plana hecha de troncos atados uno al lado del otro.'] },
  soca: { n: ['Soca', 'Tocón'], obre: 1, d: ['La part del tronc que queda a terra, amb les arrels, quan es tala un arbre.', 'La parte del tronco que queda en el suelo, con las raíces, cuando se tala un árbol.'] },
  planco: { n: ['Plançó', 'Plantón'], obre: 1, d: ['Arbre petit que es planta perquè el bosc no s\'acabi.', 'Árbol pequeño que se planta para que el bosque no se acabe.'] },
  verda: { n: ['Fusta verda', 'Madera verde'], obre: 2, d: ['Fusta acabada de tallar, encara plena de saba. Si es treballa així, es torça i s\'obre en assecar-se.', 'Madera recién cortada, todavía llena de savia. Si se trabaja así, se tuerce y se abre al secarse.'] },
  escapcar: { n: ['Escapçar', 'Despuntar'], obre: 3, d: ['Tallar el cap d\'un tronc o d\'una peça per deixar-la a la mida.', 'Cortar la punta de un tronco o de una pieza para dejarla a medida.'] },
  escairar: { n: ['Escairar', 'Escuadrar'], obre: 3, d: ['Fer cares planes i en angle recte a una peça rodona.', 'Hacer caras planas y en ángulo recto a una pieza redonda.'] },
  travesser: { n: ['Travesser', 'Travesaño'], obre: 3, d: ['Peça que va de través i lliga les altres. Al rai, aguanta els troncs junts.', 'Pieza que va de través y une las otras. En la balsa, mantiene los troncos juntos.'] },
  cavallet: { n: ['Cavallet', 'Caballete'], obre: 3, d: ['Suport de quatre potes on es posen els troncs per serrar-los a bona alçada.', 'Soporte de cuatro patas donde se ponen los troncos para serrarlos a buena altura.'] },
  veta: { n: ['Veta i contraveta', 'Veta y contraveta'], obre: 3, d: ['La veta és la direcció de les fibres. Si l\'aixa entra a contraveta, la fusta s\'esberla en lloc de tallar-se net.', 'La veta es la dirección de las fibras. Si la azuela entra a contraveta, la madera se astilla en lugar de cortarse limpia.'] },
  buc: { n: ['Buc', 'Casco'], obre: 5, d: ['El cos de l\'embarcació, sense el pal ni la vela.', 'El cuerpo de la embarcación, sin el palo ni la vela.'] },
  folre: { n: ['Folre', 'Forro'], obre: 5, d: ['Les posts que tanquen el buc per fora, clavades a les quadernes.', 'Las tablas que cierran el casco por fuera, clavadas a las cuadernas.'] },
  post: { n: ['Post i traca', 'Tabla y traca'], obre: 5, d: ['Una post és una taula llarga i prima. Al folre, cada filera de posts de proa a popa és una traca.', 'Una tabla larga y delgada. En el forro, cada hilera de tablas de proa a popa es una traca.'] },
  junta: { n: ['Junta', 'Junta'], obre: 5, d: ['L\'escletxa entre dues posts del folre. S\'omple d\'estopa perquè no hi entri l\'aigua.', 'La rendija entre dos tablas del forro. Se llena de estopa para que no entre el agua.'] },
  calafatar: { n: ['Calafatar', 'Calafatear'], obre: 5, d: ['Ficar estopa a les juntes a cops de maceta i tapar-la amb quitrà. Ho fa el calafat.', 'Meter estopa en las juntas a golpes de maceta y taparla con alquitrán. Lo hace el calafate.'] },
  estopa: { n: ['Estopa i quitrà', 'Estopa y alquitrán'], obre: 5, d: ['L\'estopa és fibra de cànem o de lli; el quitrà, una pasta negra de resina de pi que la protegeix de l\'aigua.', 'La estopa es fibra de cáñamo o de lino; el alquitrán, una pasta negra de resina de pino que la protege del agua.'] },
  adobar: { n: ['Adobar', 'Arreglar'], obre: 5, d: ['Reparar una barca: raspar-la, canviar-li posts, calafatar-la. A la drassana és la feina de cada dia.', 'Reparar una barca: rasparla, cambiarle tablas, calafatearla. En el astillero es el trabajo de cada día.'] },
  serradures: { n: ['Serradures i estelles', 'Serrín y astillas'], obre: 3, d: ['El que cau quan es serra (serradures) i quan es pica amb l\'aixa (estelles).', 'Lo que cae al serrar (serrín) y al golpear con la azuela (astillas).'] },
};
