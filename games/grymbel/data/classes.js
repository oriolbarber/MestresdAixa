/* ==========================================================================
   GRYMBEL · DADES: classes (CL). Els herois llegendaris són a games/grymbel/g11_heroes.js
   ========================================================================== */
/* ===== CLASSES =====
   sk (Q): t b explosió · v ventall · h cura · d escomesa   ·   ul (R, nivell 5) */
const CL = {
  caballero: { n: ['Cavaller', 'Caballero'], d: ['Vida i defensa. Escut i espasa.', 'Vida y defensa. Escudo y espada.'], hp: 140, mp: 30, sp: 100, v: 5.6, dm: 1, w: 'espada', a: 'cuero', c: 0x9db4d6,
    sk: { n: ['Envestida', 'Embestida'], t: 'b', mp: 12, cd: 6, r: 7, m: 2 }, ul: { n: ['Ègida', 'Égida'], t: 'aegis', mp: 30, cd: 28 } },
  guerrero: { n: ['Guerrer', 'Guerrero'], d: ['Armes pesades, cops brutals.', 'Armas pesadas, golpes brutales.'], hp: 125, mp: 25, sp: 105, v: 5.4, dm: 1.25, w: 'hacha', c: 0xc9773f,
    sk: { n: ['Crit de guerra', 'Grito de guerra'], t: 'b', mp: 12, cd: 7, r: 9, m: 2.4 }, ul: { n: ['Fúria', 'Furia'], t: 'fury', mp: 25, cd: 30 } },
  arquero: { n: ['Arquer', 'Arquero'], d: ['Distància i velocitat.', 'Distancia y velocidad.'], hp: 90, mp: 40, sp: 120, v: 6.3, dm: 1, w: 'arco', c: 0x7fc06a,
    sk: { n: ['Pluja de fletxes', 'Lluvia de flechas'], t: 'v', mp: 14, cd: 6, r: 0, m: .9 }, ul: { n: ['Fletxa de lluna', 'Flecha de luna'], t: 'moonarrow', mp: 35, cd: 24 } },
  mago: { n: ['Mag', 'Mago'], d: ['Encanteris devastadors, fràgil.', 'Hechizos devastadores, frágil.'], hp: 75, mp: 110, sp: 90, v: 5.7, dm: 1.1, w: 'baston', c: 0xa77bf0,
    sk: { n: ['Nova arcana', 'Nova arcana'], t: 'b', mp: 25, cd: 5, r: 10, m: 3 }, ul: { n: ['Meteor', 'Meteoro'], t: 'meteor', mp: 60, cd: 26 } },
  picaro: { n: ['Murri', 'Pícaro'], d: ['Molt ràpid, cops crítics.', 'Muy rápido, golpes críticos.'], hp: 85, mp: 40, sp: 135, v: 7, dm: 1, w: 'daga', c: 0xd6c24e, crit: .25,
    sk: { n: ['Cop fantasma', 'Golpe fantasma'], t: 'd', mp: 10, cd: 5, r: 0, m: 3 }, ul: { n: ['Dansa d\'ombres', 'Danza de sombras'], t: 'shadow', mp: 35, cd: 26 } },
  druida: { n: ['Druida', 'Druida'], d: ['Màgia natural i curació.', 'Magia natural y curación.'], hp: 100, mp: 90, sp: 100, v: 5.7, dm: .95, w: 'baston', c: 0x4fd6a0,
    sk: { n: ['Saba vital', 'Savia vital'], t: 'h', mp: 22, cd: 8, r: 0, m: .4 }, ul: { n: ['Arrels del bosc', 'Raíces del bosque'], t: 'roots', mp: 40, cd: 26 } },
};
