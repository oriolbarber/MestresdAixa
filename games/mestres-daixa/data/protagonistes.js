/* ==========================================================================
   MESTRES D'AIXA · DADES: els 4 protagonistes (disseny §11.1) i el mestre d'aixa
   Models low-poly de Quaternius (CC0), una sola malla amb esquelet; ulleres, trena, barba llarga i barrets es fan amb codi
   (games/mestres-daixa/g05_models.js). Colors i mides: els valors que l'Oriol va triar al visor (exportats el 2026-12-16).
   cabell: null (calb) | 'rapat' | 'curt' | 'llarg' · barba: false | true | 'llarga' · ulleres: null | 'posades' | 'diadema'
   ========================================================================== */
const PROTA = {
  A: { n: ['Calb i ulleres', 'Calvo y gafas'], curt: 'A', cabell: null, barba: false, ulleres: 'posades', trena: false,
    d: ['Calb, amb ulleres grans. Armilla de cuir i faixa negra.', 'Calvo, con gafas grandes. Chaleco de cuero y faja negra.'],
    c: { pell: '#c68f6a', cabell: '#1c1612', camisa: '#f1ece0', ratlles: null, armilla: '#4a3626', faixa: '#1f1d1c', pantalons: '#4a3626', barret: 'cap', cuir: 0.55, alcada: 1, cos: 0.99 } },
  B: { n: ['Trena i barba llarga', 'Trenza y barba larga'], curt: 'B', cabell: 'rapat', cresta: true, barba: 'llarga', ulleres: null, trena: true,
    d: ['Laterals rapats, trena viking i barba llarga. Camisa blava i faixa blava.', 'Laterales rapados, trenza vikinga y barba larga. Camisa azul y faja azul.'],
    c: { pell: '#c68f6a', cabell: '#3b2618', camisa: '#5d7896', ratlles: null, armilla: null, faixa: '#2c4a7a', pantalons: '#3a3d42', barret: 'cap', cuir: 0.85, alcada: 1.03, cos: 1.08 } },
  C: { n: ['Cabell curt', 'Pelo corto'], curt: 'C', cabell: 'curt', barba: false, ulleres: null, trena: false,
    d: ['Cabell curt, sense barba ni ulleres. Gorra, camisa de ratlles i faixa vermella.', 'Pelo corto, sin barba ni gafas. Gorra, camisa de rayas y faja roja.'],
    c: { pell: '#a8714c', cabell: '#1c1612', camisa: '#d9c7a0', ratlles: '#a8282a', armilla: null, faixa: '#a8282a', pantalons: '#1f1d1c', barret: 'gorra', cuir: 1.15, alcada: 0.92, cos: 0.97 } },
  D: { n: ['Melena, barba i ulleres', 'Melena, barba y gafas'], curt: 'D', cabell: 'llarg', barba: true, ulleres: 'diadema', trena: false,
    d: ['Mitja melena, barba i les ulleres posades com una diadema.', 'Media melena, barba y las gafas puestas como una diadema.'],
    c: { pell: '#c68f6a', cabell: '#3b2618', camisa: '#d9c7a0', ratlles: '#1f1d1c', armilla: null, faixa: '#1f1d1c', pantalons: '#a8957a', barret: 'cap', cuir: 0.75, alcada: 0.96, cos: 0.9 } },
};
// el mestre d'aixa de Sant Biel: gran, cabell i barba blancs, barretina
const MESTRE_LOOK = { cabell: 'curt', barba: true, ulleres: null, trena: false,
  c: { pell: '#b98563', cabell: '#d8d4cc', camisa: '#e9e2d0', ratlles: null, armilla: '#24201d', faixa: '#a8282a', pantalons: '#3a3d42', barret: 'barretina', cuir: 0.6, alcada: 0.97, cos: 1.06 } };
