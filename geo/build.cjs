const fs=require('fs'),path=require('path')
const code=require('esbuild').buildSync({entryPoints:[path.join(__dirname,'real.js')],define:{ARCADE_HTML:JSON.stringify(fs.readFileSync(path.join(__dirname,"../Orbita.html"),"utf8"))},bundle:true,minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
const license=fs.readFileSync(path.join(__dirname,'../THREE-LICENSE.txt'),'utf8')
fs.writeFileSync(path.join(__dirname,'../VigoReal.html'),fs.readFileSync(path.join(__dirname,'real.html'),'utf8').replace('/*GAME*/',()=> '/*'+license+'*/'+code.replace(/<\/script/gi,'<\\/script')))
