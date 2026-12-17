// Vendor de Mestres d'Aixa: el mateix Three.js del motor (engine/vendor.js) + el carregador GLTF i els models
// dels protagonistes (Quaternius, CC0; vegeu models/LLICENCIA.txt) incrustats com a bytes. build.js el compila amb esbuild.
import '../../engine/vendor.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSk } from 'three/examples/jsm/utils/SkeletonUtils.js';
import roba from './models/roba_pages.glb';
import cap from './models/cap_home.glb';
import barba from './models/hair_beard.glb';
import llarg from './models/hair_long.glb';
import rapat from './models/hair_buzzed.glb';
import curt from './models/hair_simpleparted.glb';
import anim1 from './models/anim1.glb';
import anim2 from './models/anim2.glb';
Object.assign(window.TX, { GLTFLoader, cloneSk });
window.GLB = { roba, cap, barba, llarg, rapat, curt, anim1, anim2 };
