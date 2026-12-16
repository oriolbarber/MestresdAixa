// Compila la prova dels protagonistes 3D en un sol HTML sense connexió (els .glb hi van incrustats).
// Ús (des de l'arrel del repositori): npm install && node prototips/protagonistes-3d/build.js
// Resultat: prototips/protagonistes-3d/protagonistes-3d.html
const fs = require('fs'), path = require('path');
const dir = __dirname;
const js = require('esbuild').buildSync({ entryPoints: [path.join(dir, 'visor.js')], bundle: true, minify: true, format: 'iife', write: false, legalComments: 'none', charset: 'utf8', loader: { '.glb': 'binary' } }).outputFiles[0].text;
if (/<\/script/i.test(js)) throw new Error('</script dins del codi');
const html = fs.readFileSync(path.join(dir, 'plantilla.html'), 'utf8').replace('/*JS*/', () => js);
fs.writeFileSync(path.join(dir, 'protagonistes-3d.html'), html);
console.log('ok protagonistes-3d.html', (html.length / 1024 | 0) + 'KB');
