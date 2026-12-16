// Compila el visor dels protagonistes en un sol HTML que funciona sense connexió (doble clic).
// Ús (des de l'arrel del repositori): npm install && node prototips/protagonistes/build.js
// Resultat: prototips/protagonistes/protagonistes.html (Three.js i el codi queden dins del fitxer).
const fs = require('fs'), path = require('path');
const dir = __dirname;
const js = require('esbuild').buildSync({ entryPoints: [path.join(dir, 'visor.js')], bundle: true, minify: true, format: 'iife', write: false, legalComments: 'none', charset: 'utf8' }).outputFiles[0].text;
if (/<\/script/i.test(js)) throw new Error('</script dins del codi');
const html = fs.readFileSync(path.join(dir, 'plantilla.html'), 'utf8').replace('/*JS*/', () => js);
fs.writeFileSync(path.join(dir, 'protagonistes.html'), html);
console.log('ok protagonistes.html', (html.length / 1024 | 0) + 'KB');
