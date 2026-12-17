/* ==========================================================================
   MESTRES D'AIXA · DADES: serrar i fer peces (T8)
   Una recepta diu de quina fusta surt la peça, a quina llargada es deixa, quants talls de serra de dos calen
   i si després s'escaira amb l'aixa. Les peces del rai: 6 troncs de pi escapçats i 2 travessers de roure.
   ========================================================================== */
const RECEPTES = {
  tronc_rai: { n: ['Tronc del rai', 'Tronco de la balsa'], sp: 'pi', llarg: 4, talls: 2, aixa: 0, cal: 6,
    d: ['Un tronc de pi escapçat pels dos caps: tots han de fer quatre metres perquè el rai quedi quadrat.', 'Un tronco de pino despuntado por los dos extremos: todos tienen que medir cuatro metros para que la balsa quede cuadrada.'] },
  travesser: { n: ['Travesser', 'Travesaño'], sp: 'roure', llarg: 3, talls: 1, aixa: 1, cal: 2,
    d: ['Una peça de roure de tres metres que va de través i lliga els troncs. S\'escaira amb l\'aixa la cara que toca els troncs.', 'Una pieza de roble de tres metros que va de través y une los troncos. Se escuadra con la azuela la cara que toca los troncos.'] },
};
// serra de dos (disseny §12.3): cops per tall, temps d'una passada (s) i marge per estirar a temps (s, × «Precisió dels minijocs»)
const SERRA = { pi: { cops: 8, temps: .55, marge: .42 }, roure: { cops: 11, temps: .7, marge: .36 } };
// aixa: durada d'una passada al llarg de la peça (s), amplada de la línia que cal seguir (0–1) i com es belluga
const AIXA = { temps: 9, zona: .2, ona: .28, vel: .45 };
// la fusta verda s'asseca amb la feina feta (sense rellotge): feines que cal fer des que el tronc arriba a la pila
const ASSECA = 3;
// qualitat que es perd si es treballa fusta verda (es torça en assecar-se) i pes de cada part en la qualitat de la peça
const VERDA_Q = 25, PES_Q = { tronc: .4, feina: .6 };
