const fs=require('fs')
function bundle(source,template,file,define={}){
 const js='/*'+fs.readFileSync('THREE-LICENSE.txt','utf8')+'*/'+require('esbuild').buildSync({entryPoints:[source],bundle:true,minify:true,write:false,define,legalComments:'inline'}).outputFiles[0].text
 const html=fs.readFileSync(template,'utf8').replace('/*GAME*/',()=>js.replace(/<\/script/gi,'<\\/script'))
 fs.writeFileSync(file,html);return html
}
const arcade=bundle('game.js','base.html','Orbita.html')
bundle('vigo.js','vigo-base.html','Vigo.html',{ARCADE_HTML:JSON.stringify(arcade)})
fs.writeFileSync('index.html','<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Vigo Quest</title><meta http-equiv="refresh" content="0;url=VigoReal.html"><a href="VigoReal.html">Entrar en Vigo Quest</a></html>')
