/* ==========================================================================
   MESTRES D'AIXA · DADES: diners, botiga i reparacions de barques (T9)
   Els diners són pessetes (època tradicional). La botiga la porta el mestre (disseny §12.6): l'armari del cobert.
   ========================================================================== */
const MONEDA = ['pta', 'pta'];
// t: 'mat' material que es gasta (P.mat[k] = quantitat) · 'eina' eina que es queda (P.eines) i fa una feina més fàcil
// v: preu · max: quantes se'n poden tenir · us: per a què serveix al joc (es mostra a la botiga)
const BOTIGA = {
  corda: { t: 'mat', v: 30, max: 1, n: ['Corda de cànem', 'Cuerda de cáñamo'],
    d: ['Un rotlle de corda gruixuda de cànem. Aguanta l\'aigua de mar sense podrir-se de seguida.', 'Un rollo de cuerda gruesa de cáñamo. Aguanta el agua de mar sin pudrirse enseguida.'],
    us: ['Per lligar els troncs i els travessers del rai.', 'Para atar los troncos y los travesaños de la balsa.'] },
  claus: { t: 'mat', v: 8, max: 3, n: ['Capsa de claus', 'Caja de clavos'],
    d: ['Claus de ferro galvanitzat, que no s\'oxiden tan de pressa amb la sal.', 'Clavos de hierro galvanizado, que no se oxidan tan deprisa con la sal.'],
    us: ['Una capsa serveix per clavar una post nova al folre.', 'Una caja sirve para clavar una tabla nueva en el forro.'] },
  estopa: { t: 'mat', v: 6, max: 3, n: ['Estopa i quitrà', 'Estopa y alquitrán'],
    d: ['Un manoll de fibra de cànem (estopa) i un pot de quitrà per tapar-la.', 'Un manojo de fibra de cáñamo (estopa) y un bote de alquitrán para taparla.'],
    us: ['Calafatar les juntes d\'una barca.', 'Calafatear las juntas de una barca.'] },
  rascador: { t: 'eina', v: 25, max: 1, n: ['Rascador d\'acer', 'Rascador de acero'],
    d: ['Fulla d\'acer ampla i esmolada, amb mànec de fusta.', 'Hoja de acero ancha y afilada, con mango de madera.'],
    us: ['Raspar el buc va més de pressa: rasca una franja més ampla.', 'Raspar el casco va más deprisa: rasca una franja más ancha.'] },
  maceta: { t: 'eina', v: 30, max: 1, n: ['Maceta de calafat', 'Mazo de calafate'],
    d: ['Maceta de fusta dura amb el cap allargat, feta per picar el ferro de calafat.', 'Mazo de madera dura con la cabeza alargada, hecho para golpear el hierro de calafate.'],
    us: ['Calafatar és més fàcil: la zona bona de cada cop és més ampla.', 'Calafatear es más fácil: la zona buena de cada golpe es más ancha.'] },
  destral: { t: 'eina', v: 35, max: 1, n: ['Destral nova', 'Hacha nueva'],
    d: ['Una destral de fulla forjada i ben esmolada, amb mànec de freixe.', 'Un hacha de hoja forjada y bien afilada, con mango de fresno.'],
    us: ['Talar és més fàcil: la zona bona de cada cop és més ampla.', 'Talar es más fácil: la zona buena de cada golpe es más ancha.'] },
};
// quant ajuda cada eina comprada (multiplica l'amplada de la zona o del rascador)
const MILLORA = { rascador: 1.6, maceta: 1.4, destral: 1.3 };

// feines de reparació (disseny §13.2 i §14): fases que cal fer, què paga el pescador i quins materials s'hi gasten.
// La primera vegada el mestre posa l'estopa i el quitrà. Quan la barca està adobada, el pescador se l'emporta;
// torna a necessitar feina al cap de «torna» feines i aleshores paga «repeteix» (× paga), amb raspar i calafatar.
const FEINES = {
  blava: { fases: ['raspar', 'calafatar'], paga: 30, cal: { estopa: 1 }, juntes: 5, patro: ['en Pau', 'Pau'] },
  blanca: { fases: ['post', 'calafatar'], paga: 45, cal: { claus: 1, estopa: 1 }, juntes: 2, patro: ['la Tona', 'Tona'] },
};
const REPARA = { torna: 4, repeteix: .6, segments: 4, clausPost: 6 };
// minijocs de la reparació: raspar (mida del rascador en píxels del dibuix), calafatar i clavar (amplada de la zona bona, 0–1)
const RASPAR = { r: 15, acaba: .96, prou: .75, ratlla: 3 };
const CALAFAT = { zona: .2, vel: 1.1 }, CLAVAR = { zona: .18, vel: 1.25 }, SERRA_POST = { vel: .22, marge: .03 };
// el mestre revisa (disseny §12.1): ✔ a partir de «bo», ~ a partir de «mal», ✘ per sota (s'ha de refer)
const REVISA = { bo: 75, mal: 50 };
