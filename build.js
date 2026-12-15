// GRYMBEL · munta dist/grymbel.html (un sol fitxer, sense connexió) a partir de src/
// Ús: npm install && node build.js
const fs=require('fs');
const t=fs.readFileSync('src/template.html','utf8');
const F='node_modules/@fontsource/';
const ff=(fam,file,w,st='normal')=>`@font-face{font-family:'${fam}';font-style:${st};font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(F+file).toString('base64')}) format('woff2')}`;
const fonts=[ff('Cinzel','cinzel/files/cinzel-latin-500-normal.woff2',500),ff('Cinzel','cinzel/files/cinzel-latin-700-normal.woff2',600),ff('Cinzel','cinzel/files/cinzel-latin-700-normal.woff2',700),
 ff('Cinzel Decorative','cinzel-decorative/files/cinzel-decorative-latin-900-normal.woff2',900),ff('EB Garamond','eb-garamond/files/eb-garamond-latin-400-normal.woff2',400),
 ff('EB Garamond','eb-garamond/files/eb-garamond-latin-400-italic.woff2',400,'italic'),ff('EB Garamond','eb-garamond/files/eb-garamond-latin-600-normal.woff2',600)].join('\n')+'\n/* Tipografies Cinzel, Cinzel Decorative i EB Garamond: SIL Open Font License 1.1 */';
const css=fs.readFileSync('src/style.css','utf8').replace('/*FONTS*/',()=>fonts);
if(!fs.existsSync('dist'))fs.mkdirSync('dist');
if(!fs.existsSync('dist/vendor.min.js')) require('esbuild').buildSync({entryPoints:['src/vendor.js'],bundle:true,minify:true,format:'iife',outfile:'dist/vendor.min.js',legalComments:'none'});
const vendor=fs.readFileSync('dist/vendor.min.js','utf8');
const files=fs.readdirSync('src').filter(f=>/^g\d\d_.*\.js$/.test(f)).sort();
const game="(()=>{'use strict';\n"+files.map(f=>'/* ===== '+f+' ===== */\n'+fs.readFileSync('src/'+f,'utf8')).join('\n')+"\n})();";
for(const [n,s] of [['vendor',vendor],['game',game]]) if(/<\/script/i.test(s)) throw new Error('</script in '+n);
const out=t.replace('/*CSS*/',()=>css).replace('/*VENDOR*/',()=>vendor).replace('/*GAME*/',()=>game);
fs.writeFileSync('dist/grymbel.html',out);
// còpia per a GitHub Pages (carpeta docs/)
fs.mkdirSync('docs/grymbel',{recursive:true}); fs.writeFileSync('docs/grymbel/index.html',out);
fs.writeFileSync('dist/game.js',game);
console.log('ok',(out.length/1024|0)+'KB',files.join(','));
