// Munta un joc en un sol HTML (sense connexió) a partir de engine/, modules/<m>/ i games/<joc>/
// Ús: npm install && node build.js grymbel   (sense paràmetre: grymbel)
// games/<joc>/game.json diu quins mòduls carrega ("modules") i l'ordre exacte dels fitxers ("load").
// Opcional: "vendor" (p. ex. games/mestres-daixa/vendor.js) substitueix engine/vendor.js per a aquest joc.
// Les dades del joc (taules de contingut) són a games/<joc>/data/. A la plantilla, {{title}}, {{htmlTitle}} i {{description}}
// es substitueixen pels camps del mateix nom de game.json.
const fs=require('fs'),path=require('path');
const joc=process.argv[2]||'grymbel';
const gdir='games/'+joc;
if(!fs.existsSync(gdir+'/game.json')){
  const jocs=fs.existsSync('games')?fs.readdirSync('games').filter(d=>fs.existsSync('games/'+d+'/game.json')):[];
  throw new Error('No existeix '+gdir+'/game.json. Jocs disponibles: '+jocs.join(', '));
}
const G=JSON.parse(fs.readFileSync(gdir+'/game.json','utf8'));
const out=G.out||joc, mods=G.modules||[];
// carpetes permeses: el motor, els mòduls declarats i el joc
const dirs=['engine',...mods.map(m=>'modules/'+m),gdir,...(fs.existsSync(gdir+'/data')?[gdir+'/data']:[])];
for(const m of mods) if(!fs.existsSync('modules/'+m)) throw new Error('Mòdul desconegut a '+gdir+'/game.json: '+m);
const load=G.load||[];
for(const f of load){
  if(!fs.existsSync(f)) throw new Error('Falta el fitxer '+f+' (game.json)');
  if(!dirs.includes(path.dirname(f))) throw new Error(f+' no és ni del motor, ni d\'un mòdul declarat, ni de '+gdir);
}
// cap .js de codi oblidat: tot el que hi ha a les carpetes ha de sortir a "load"
const oblidats=dirs.flatMap(d=>fs.readdirSync(d).filter(f=>f.endsWith('.js')&&f!=='vendor.js').map(f=>d+'/'+f)).filter(f=>!load.includes(f));
if(oblidats.length) throw new Error('Fitxers que no surten a "load" de '+gdir+'/game.json: '+oblidats.join(', '));
const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const t=fs.readFileSync(G.template||'engine/template.html','utf8').replace(/\{\{(\w+)\}\}/g,(m,k)=>{ if(G[k]==null) throw new Error('Falta "'+k+'" a '+gdir+'/game.json (plantilla)'); return esc(G[k]); });
const F='node_modules/@fontsource/';
const ff=(fam,file,w,st='normal')=>`@font-face{font-family:'${fam}';font-style:${st};font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(F+file).toString('base64')}) format('woff2')}`;
const fonts=(G.fonts||[]).map(a=>ff(...a)).join('\n')+(G.fontsNote?'\n/* '+G.fontsNote+' */':'');
const css=fs.readFileSync(G.style||'engine/style.css','utf8').replace('/*FONTS*/',()=>fonts);
if(!fs.existsSync('dist'))fs.mkdirSync('dist');
if(!fs.existsSync('dist/vendor.min.js')) require('esbuild').buildSync({entryPoints:['engine/vendor.js'],bundle:true,minify:true,format:'iife',outfile:'dist/vendor.min.js',legalComments:'none'});
// un joc pot portar el seu propi vendor ("vendor" a game.json): Three.js + extres (carregador GLTF) i models .glb incrustats
const vfile=G.vendor?'dist/vendor-'+out+'.min.js':'dist/vendor.min.js';
if(G.vendor) require('esbuild').buildSync({entryPoints:[G.vendor],bundle:true,minify:true,format:'iife',outfile:vfile,legalComments:'none',loader:{'.glb':'binary'}});
const vendor=fs.readFileSync(vfile,'utf8');
const game="(()=>{'use strict';\n"+load.map(f=>'/* ===== '+f+' ===== */\n'+fs.readFileSync(f,'utf8')).join('\n')+"\n})();";
for(const [n,s] of [['vendor',vendor],['game',game]]) if(/<\/script/i.test(s)) throw new Error('</script in '+n);
const html=t.replace('/*CSS*/',()=>css).replace('/*VENDOR*/',()=>vendor).replace('/*GAME*/',()=>game);
fs.writeFileSync('dist/'+out+'.html',html);
// còpia per a GitHub Pages (carpeta docs/)
fs.mkdirSync('docs/'+out,{recursive:true}); fs.writeFileSync('docs/'+out+'/index.html',html);
fs.writeFileSync('dist/'+out+'.js',game);
console.log('ok',joc,(html.length/1024|0)+'KB',load.join(','));
