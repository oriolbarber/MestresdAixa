// Prepara els models de Quaternius (CC0) per incrustar-los al joc i al visor: textures a 512 px en JPEG,
// només les animacions que fem servir i sense el maniquí de les animacions.
// Ús: node prepara.mjs <carpeta amb els .glb originals> <carpeta de sortida>
// Dependències (fora del projecte): npm i @gltf-transform/core @gltf-transform/functions @gltf-transform/extensions sharp
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, textureCompress, dedup, resample } from '@gltf-transform/functions';
import sharp from 'sharp';
const [src, out] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const tex = textureCompress({ encoder: sharp, targetFormat: 'jpeg', resize: [512, 512], quality: 85 });
async function fes(fitxer, nom, f = []) {
  const doc = await io.read(`${src}/${fitxer}`);
  for (const p of f) await p(doc);
  await doc.transform(dedup(), prune(), tex);
  await io.write(`${out}/${nom}`, doc);
}
const nomesClips = noms => async doc => {
  const r = doc.getRoot();
  for (const a of r.listAnimations()) if (!noms.includes(a.getName())) { a.listChannels().forEach(c => c.dispose()); a.listSamplers().forEach(x => x.dispose()); a.dispose(); }
  for (const n of r.listNodes()) if (n.getMesh()) { n.getMesh().dispose(); n.setMesh(null); n.setSkin(null); }
  for (const s of r.listSkins()) s.dispose();
  // només rotacions (i la translació del maluc): l'escala i la resta de translacions no canvien
  for (const a of r.listAnimations()) for (const c of a.listChannels()) {
    const n = c.getTargetNode()?.getName();
    if (c.getTargetPath() === 'scale' || (c.getTargetPath() === 'translation' && n !== 'pelvis' && n !== 'root')) { const x = c.getSampler(); c.dispose(); x.dispose(); }
  }
  await doc.transform(resample({ tolerance: 2e-4 }));
  for (const x of r.listAccessors()) if (x.listParents().every(p => p === r)) x.dispose();
};
await fes('outfits/Male_Peasant.glb', 'roba_pages.glb');
await fes('characters/Superhero_Male.glb', 'cap_home.glb');
for (const h of ['Hair_Beard', 'Hair_Long', 'Hair_Buzzed', 'Hair_SimpleParted']) await fes(`hair/${h}.glb`, h.toLowerCase() + '.glb');
await fes('animations/UAL1.glb', 'anim1.glb', [nomesClips(['Idle_Loop', 'Walk_Loop', 'Fixing_Kneeling', 'Jog_Fwd_Loop', 'Idle_Talking_Loop', 'Sprint_Loop'])]);
await fes('animations/UAL2.glb', 'anim2.glb', [nomesClips(['TreeChopping_Loop', 'Farm_Harvest', 'Idle_FoldArms_Loop', 'Farm_PlantSeed'])]);
console.log('fet');
