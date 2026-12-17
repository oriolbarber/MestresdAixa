/* ==========================================================================
   MESTRES D'AIXA · DADES: fusta i tala (T7)
   Cada espècie: cops bons de destral per tombar-la, amplada de la zona bona del minijoc (0–1), velocitat de l'agulla,
   mides del tronc (m, a escala 1 de l'arbre), colors i com pesa quan s'arrossega (multiplica la velocitat).
   ========================================================================== */
const FUSTA = {
  pi: { n: ['Pi', 'Pino'], tronc: ['Tronc de pi', 'Tronco de pino'], planco: ['plançó de pi', 'plantón de pino'], cops: 4, zona: .2, vel: .85, llarg: 4.6, r: .21, escorca: 0x8a4e32, cor: 0xe0c08a, pes: .72 },
  roure: { n: ['Roure', 'Roble'], tronc: ['Tronc de roure', 'Tronco de roble'], planco: ['plançó de roure', 'plantón de roble'], cops: 6, zona: .14, vel: 1.05, llarg: 3.4, r: .28, escorca: 0x5e554a, cor: 0xcaa274, pes: .58 },
};
// fusta que cal portar a la drassana per fer el rai (disseny §7: 6 troncs; el mestre hi vol dos travessers de roure)
const RAI_FUSTA = { pi: 6, roure: 2 };
// només es talen els arbres madurs (escala ≥ MADUR): el mestre els ha marcat amb una anella blanca. N'hi ha uns 40 pins i 20 roures.
const MADUR = 1.2;
// un plançó creix mentre es fa feina (sense rellotge): cada tronc portat a la drassana és una feina
const CREIX = { jove: 4, madur: 10 };
// minijoc: amplada de la zona bona segons l'opció «Precisió dels minijocs» (fàcil, normal, exigent)
const MINI_ZONA = [1.7, 1, .7];
// pendents (T8): arrossegar costa més pujant (× 1 − pendent·puja, mínim «minim») i va una mica més de pressa baixant (fins a «baixa»).
// Un tronc a terra de través en un pendent de més de «rodola» (desnivell per metre) rodola avall sense lliscar, com un cilindre:
// acceleració = g·sinus(pendent)/1,5 − «frec» (m/s²), fins a «vmax» m/s. Arrossegant-lo en un vessant, la cua se'n va cap avall («deriva»).
const PENDENT = { puja: 2.4, minim: .4, baixa: 1.25, rodola: .2, frec: .5, vmax: 7, deriva: 1.4 };
