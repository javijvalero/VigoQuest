import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const renderer=new T.WebGLRenderer({antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.1,230)
document.body.prepend(renderer.domElement)
scene.fog=new T.FogExp2(0x8651ed,.016)
camera.position.set(0,4.6,9)
camera.lookAt(0,1,-14)
const rnd=Math.random, group=()=>new T.Group()
function mesh(parent,geo,col,x,y,z,lit=false){
 const obj=new T.Mesh(geo,lit?new T.MeshStandardMaterial({color:col,flatShading:true}):new T.MeshBasicMaterial({color:col}))
 parent.add(obj);obj.position.set(x,y,z);return obj
}
const box=(p,c,x,y,z,w,h,d,l)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z,l)
scene.add(new T.HemisphereLight(0xffefff,0x7656ff,1.7))
const sun=new T.DirectionalLight(0xffb6ef,2.7);sun.position.set(-5,8,-4);scene.add(sun)
function sky(){
 const c=document.createElement('canvas'),w=c.width=innerWidth*1.5,h=c.height=innerHeight*1.5,g=c.getContext('2d')
 const fill=(f)=>{g.fillStyle=f;g.fillRect(0,0,w,h)}
 const grad=g.createLinearGradient(0,0,0,h*.54)
 ;['#050925','#14134e','#482084','#ab4abf','#ff9983'].forEach((a,i)=>grad.addColorStop(i/4,a));fill(grad)
 for(let i=0;i<w*1.6;i++){
 let x=rnd()*w,y=rnd()*h*.5,s=rnd()**6*2+.45
 g.fillStyle='rgba(220,242,255,'+rnd()+')';g.fillRect(x,y,s,s)
 if(s>2.35){g.fillRect(x-4,y+.7,10,1);g.fillRect(x+.7,y-4,1,10)}
 }
 const r=Math.min(w*.135,h*.172)
 g.translate(w*(w<h?.79:.716),h*.26)
 g.rotate(-.23)
 const halo=g.createRadialGradient(0,0,r*.8,0,0,r*2)
 halo.addColorStop(0,'#ff738f99');halo.addColorStop(1,'#ff68c000');g.fillStyle=halo;g.fillRect(-2*r,-2*r,4*r,4*r)
 function ring(front){
 for(let [size,color,line] of [[1.63,'#ff90d4',.023],[1.84,'#ffb3da',.094],[2,'#ff9bb9',.013],[2.12,'#f878ba',.008]]){
 g.beginPath();g.ellipse(0,0,r*size,r*.21*size,0,front?0:Math.PI,front?Math.PI:Math.PI*2);g.strokeStyle=color;g.lineWidth=r*line;g.stroke()
 }}
 ring(false);g.save();g.beginPath();g.arc(0,0,r,0,7);g.clip()
 const planet=g.createLinearGradient(-r*.4,-r,r*.28,r)
 ;['#ffef9a','#ff936c','#fa477b','#9c268a','#391778'].forEach((a,i)=>planet.addColorStop(i/4,a));g.fillStyle=planet;g.fillRect(-r,-r,r*2,r*2)
 for(let i=0;i<60;i++){g.fillStyle=rnd()<.5?'#ffcd931e':'#8c268517';g.fillRect(-r,(rnd()*2-1)*r,r*2,rnd()**3*r*.08)}
 g.restore();ring(true)
 scene.background?.dispose();scene.background=new T.CanvasTexture(c);scene.background.colorSpace=T.SRGBColorSpace
}
const road=group(),ship=group(),rocks=[],hazards=[]
scene.add(ship,road)
box(road,0x131441,0,-.16,-46,14,.3,134)
for(let i=-6;i<=6;i++)box(road,0x44378a,i,.002,-46,.016,.01,134)
for(let i=0;i<68;i++)box(road,0x49348a,0,0,20-i*2,14,.01,.025)
for(let side of [-1,1]){
 for(let [x,c,w] of [[2,0x818aff,.045],[6,0x21eaff,.11],[6.4,0x3168fa,.06],[6.85,0xf746ff,.14]])box(road,c,x*side,.02,-46,w,.04,134)
 for(let i=0;i<33;i++){
 let z=16-i*4
 box(road,0x262351,side*7,.16,z,.5,.5,3.8,true)
 box(road,0xff55c5,side*6.73,.28,z,.04,.12,2.9)
 if(i%2===0){box(road,0x282258,side*7,.8,z,.36,1.8,.46,true);box(road,0x65ffff,side*7,1.6,z,.4,.6,.48)}
 }
 for(let i=0;i<145;i++){
 let s=2+rnd()*7
 let rock=mesh(scene,new T.DodecahedronGeometry(s),[0x20184f,0x31165b,0x14173c][i%3],side*(8+s+rnd()*28),-3,10-rnd()*112,true)
 rock.scale.y=.5+rnd()*1.7;rock.rotation.z=rnd()-.5
 }
 for(let i=0;i<25;i++){
 let a=mesh(scene,new T.IcosahedronGeometry(.2+rnd()*1.45,0),0x392659,side*(9+rnd()*22),4+rnd()*13,-rnd()*52,true)
 rocks.push(a)
 }
}
// Combine static track geometry by material.
const batches={}
for(const m of road.children){
 m.updateMatrix();const key=m.material.type+m.material.color.getHex()
 const batch=batches[key]??={mat:m.material,parts:[]}
 batch.parts.push(m.geometry.applyMatrix4(m.matrix))
}
road.clear()
for(const b of Object.values(batches))road.add(new T.Mesh(mergeGeometries(b.parts),b.mat))
function hull(points,c){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
 geo.setIndex([0,1,2,0,2,3,0,3,1,1,3,2]);geo.computeVertexNormals()
 let a=mesh(ship,geo,c,0,0,0,true);a.material.side=T.DoubleSide
}
const engines=[]
for(let s of [-1,1]){
 hull([[0,.18,-2.6],[s*.55,0,1],[0,.66,.65],[0,-.29,1.1]],0xe4eeff)
 hull([[s*.22,0,-1.7],[s*2.35,-.18,1.25],[s*.32,.24,.68],[s*.45,-.22,.91]],0xe4f6ff)
 hull([[s*.72,.12,-.66],[s*1.94,-.07,1.12],[s*1.36,.1,1],[s*1,.04,.34]],0x2353bd)
 hull([[s*.62,0,-.27],[s*1.26,1,1.19],[s*.91,0,1.1],[s*.6,.05,1]],0x305bba)
 box(ship,0x57ffff,s*2.12,-.09,1,.09,.08,.68)
 box(ship,0x15224a,s*.68,.03,.61,.65,.51,1.1,true)
 box(ship,0x2981ff,s*.68,.06,1.18,.56,.4,.1)
 box(ship,0x9fffff,s*.68,.06,1.25,.42,.26,.1)
 let jet=mesh(ship,new T.ConeGeometry(.21,1.8,8),0x38dfff,s*.68,.06,2.15)
 jet.rotation.x=Math.PI/2;jet.material.transparent=true;jet.material.opacity=.67;engines.push(jet)
}
let glass=mesh(ship,new T.SphereGeometry(1,10,8),0x1051a3,0,.41,-.36,true);glass.scale.set(.36,.34,1.02)
box(ship,0xff396c,0,.2,1.06,.54,.08,.06)
for(let i=0;i<6;i++)hazards.push(mesh(scene,new T.DodecahedronGeometry(1.35),0xa63c48,0,1,0,true))
let mode='home',lane=0,stage=0,dist=0,last=0,hit=0,muted=false,ctx
function resize(){
 let w=innerWidth,h=innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(w,h)
 camera.setViewOffset(w,h,mode==='home'?(w<600?-.19:-.215)*w:0,mode==='home'&&w<600?-.10*h:0,w,h)
 camera.fov=Math.max(54,2*Math.atan((mode==="home"?.34:.62)*h/w)*180/Math.PI);camera.updateProjectionMatrix()
}
window.onresize=()=>{resize();sky()};sky()
const lessons=[
['El mapa de los reales','Los reales ℝ se dividen en racionales e irracionales. Un racional ℚ puede escribirse como fracción de enteros con denominador distinto de cero. Su decimal termina o acaba repitiendo un patrón.','Enteros ℤ ⊂ Racionales ℚ ⊂ Reales ℝ<br>−3 = −3/1 · 0,75 = 3/4 · 0,333… = 1/3','¿Qué valor equivale a una fracción de enteros?',['π','0,272727…','√3'],1,'Busca un bloque de cifras que se repita indefinidamente. π y √3 tienen decimales infinitos sin período.','El bloque 27 se repite. Si x = 0,272727…, entonces 100x − x = 27. Así, x = 27/99 = 3/11.'],
['Señales irracionales','Un irracional es real y no se puede escribir como fracción de enteros. La raíz cuadrada de un entero positivo es irracional si el entero no es un cuadrado perfecto.','√25 = 5 es racional. En cambio, 3² < 11 < 4² y √11 es irracional.','¿Qué señal es irracional?',['√49','−5/2','√18'],2,'Comprueba qué radicando está entre 4² y 5². Una fracción de enteros como −5/2 ya es racional.','16 < 18 < 25. Como 18 no es un cuadrado perfecto, √18 es irracional. En cambio, √49 = 7.'],
['Impulso de potencias','Para multiplicar potencias de la misma base, suma los exponentes. Para dividirlas, réstalos. Un exponente negativo indica el inverso de una potencia. Usa bases distintas de cero.','(2³ × 2²) ÷ 2⁶ = 2⁽³⁺²⁻⁶⁾ = 2⁻¹ = 1/2','Calcula (3⁴ × 3²) ÷ 3⁸',['1/9','9','1/3'],0,'Conserva el 3 como base. Primero calcula 4 + 2 − 8. Si el resultado es negativo, invierte la potencia.','4 + 2 − 8 = −2. Por tanto, 3⁻² = 1/3² = 1/9.'],
['Coordenadas científicas','La notación científica expresa una cantidad positiva como a × 10ⁿ, con 1 ≤ a < 10 y n entero. Para un número menor que 1, el exponente es negativo.','0,00052 = 5,2 × 10⁻⁴. La coma se desplaza cuatro lugares a la derecha para obtener 5,2.','Escribe 0,0038 en notación científica',['3,8 × 10³','3,8 × 10⁻³','3,8 × 10⁻⁴'],1,'Cuenta los saltos de la coma hasta situarla detrás del 3. El número inicial es menor que 1.','Al desplazar tres lugares la coma obtenemos 3,8. Para recuperar el valor inicial dividimos entre 1000.'],
['Carga del reactor','Multiplica los coeficientes y suma los exponentes de 10. Si el coeficiente alcanza 10, divide ese coeficiente entre 10 y aumenta el exponente en uno.','(4 × 10²) × (3 × 10³) = 12 × 10⁵ = 1,2 × 10⁶','Calcula (6 × 10⁵) × (5 × 10⁻²)',['3 × 10³','3 × 10⁷','3 × 10⁴'],2,'Multiplica 6 por 5 y suma 5 + (−2). Al convertir 30 en 3 debes compensar con otro factor 10.','30 × 10³ = 3 × 10⁴. El reactor recibe 30 000 unidades.'],
['Salto final','Al sumar o restar en notación científica, iguala primero los exponentes. Después opera solo con los coeficientes y normaliza el resultado.','2 × 10⁴ − 3 × 10³ = (2 − 0,3) × 10⁴ = 1,7 × 10⁴','¿Cuánto es 4,2 × 10⁶ + 9 × 10⁵?',['5,1 × 10⁶','1,32 × 10⁷','5,1 × 10¹¹'],0,'Escribe 9 × 10⁵ como 0,9 × 10⁶. En una suma con la misma potencia de 10, conserva esa potencia.','(4,2 + 0,9) × 10⁶ = 5,1 × 10⁶. Ya tienes las coordenadas del salto.']
]
import {variaciones} from './arcade-retos'
let round=Math.floor(Math.random()*50000)
try{round=Number(localStorage.getItem('orbita-round')??round)}catch{}
function fresh(){
 variaciones(lessons,++round)
 try{localStorage.setItem('orbita-round',round)}catch{}
}
fresh()
const ui=document.querySelector('main'),head=document.querySelector('header'),key='orbita-eso-01'
let saved=0,idle=false
try{saved=Number(localStorage.getItem(key))||0}catch{idle=true}
const icon=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>',arrow=icon('M4 12h16m-7-7 7 7-7 7'),lock=icon('M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3')
const btn=(a,t,c='')=>'<button class="'+c+'" data-a="'+a+'">'+t+'</button>',go=(a,t)=>btn(a,t+arrow,'cta')
function bar(){
 head.innerHTML='<div class="logo">'+icon('M2 19 14 3l8 16-10-5z M2 13l19-5')+'ÓRBITA</div><small>Matemáticas · 4.º ESO</small>'+
 (mode==='home'?'':btn('home','Inicio'))+btn('sound',icon('M3 9h4l5-5v16l-5-5H3z '+(muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q6 7 0 14')))+btn('full',icon('M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'))
 for(const [a,t] of [['sound',muted?'Activar sonido':'Silenciar'],['full','Pantalla completa']])head.querySelector('[data-a='+a+']').ariaLabel=t
}
function show(m,content){
 mode=m;ui.className=m==='home'?'':'play';ui.innerHTML=content;ui.scrollTop=0;bar();resize()
}
function home(){
 lane=0
 show('home','<section class="hero"><div class="tag">Misión 01 &nbsp; / &nbsp; Sector Orión</div><h1>Números<br><em>reales</em></h1><p>Pilota la nave, esquiva asteroides y resuelve seis retos para conseguir la clave del sector.</p><div class="row">'+go('start',saved===6?'Ver clave':saved?'Continuar · '+saved+'/6':'Iniciar misión')+(saved?btn('replay','Repetir'):'')+'</div></section><nav><small>Mapa de misiones</small><footer>'+['Números reales','Radicales','Logaritmos','Polinomios','Ecuaciones'].map((n,i)=>'<div title="'+(i?'En preparación':'Disponible')+'"><small>0'+(i+1)+'</small>'+n+(i?lock:'')+'</div>').join('')+'</footer></nav>')
}
const tag=()=>'<div class="tag">Sector Orión &nbsp; / &nbsp; Reto 0'+(stage+1)+' de 06</div>'
function panel(m,s){show(m,'<section class="center"><article>'+s+'</article></section>')}
function lesson(){
 if(stage===6&&parent!==window)parent.postMessage('orbita-done','*')
 if(stage===6)return panel('end','<div class="tag">Misión 01 completada · 6/6</div><h2>Clave del sector</h2><h2><b>ORI-REAL-510</b></h2><p>Guarda esta clave para el próximo desbloqueo. '+(idle?'El navegador no permite guardar el progreso.':'Puedes volver a consultarla desde Inicio.')+'</p>'+go('home','Volver al mapa'))
 const [t,p,e]=lessons[stage]
 panel('lesson',tag()+'<h2>'+t+'</h2><p>'+p+'</p><div class="example">'+e+'</div><p>Esquiva las rocas rojas con ← y → o los botones de vuelo. Después elige una ruta y confírmala.</p>'+go('fly','Despegar'))
}
function fly(){
 lane=0;dist=0;hit=0
 hazards.forEach((a,i)=>{a.position.x=4*((i+stage)%3-1);a.visible=true;a.userData.hit=false})
 show('flight','<div class="dash">'+tag()+'<h2 id="msg">Esquiva los asteroides</h2></div><div id="flight">'+btn('left','←')+'<small id="meter"></small>'+btn('right','→')+'</div>')
}
function question(){
 const q=lessons[stage]
 show('question','<div class="dash">'+tag()+'<h2>'+q[3]+'</h2></div><div class="answer"><div class="row">'+q[4].map((t,i)=>btn(i,t,i===lane+1?'selected':'')).join('')+'</div>'+btn('review','Repasar')+' '+btn('check','Confirmar ruta','cta')+'</div>')
}
function check(){
 const q=lessons[stage],ok=lane+1===q[5]
 beep(ok?840:155)
 panel('feedback',tag()+'<h2>'+(ok?'¡Ruta correcta!':'Revisa tu ruta')+'</h2><div class="example">'+q[3]+'<br>Tu elección · <b>'+q[4][lane+1]+'</b></div><p>'+q[ok?7:6]+'</p>'+go(ok?'next':'retry',ok?(stage===5?'Recibir clave':'Siguiente reto'):'Volver a intentar'))
 if(ok){saved=Math.max(saved,stage+1);try{localStorage.setItem(key,saved)}catch{idle=true}}
}
function beep(f){
 if(muted||!window.AudioContext)return
 ctx??=new AudioContext()
 const osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=f;osc.connect(gain);gain.connect(ctx.destination);gain.gain.value=.05;gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.22);osc.start();osc.stop(ctx.currentTime+.23)
}
function move(d){
 lane=T.MathUtils.clamp(lane+d,-1,1);if(mode==='question')question()
}
document.onclick=e=>{
 const a=e.target.closest('button')?.dataset.a;if(!a)return
 if(a==='sound'){muted=!muted;bar()}
 if(a==='full')return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 beep(450)
 switch(a){
 case 'home':home();break
 case 'start':stage=saved;lesson();break
 case 'replay':fresh();stage=0;lesson();break
 case 'next':stage++;lesson();break
 case 'review':panel('review',tag()+'<h2>'+lessons[stage][0]+'</h2><p>'+lessons[stage][1]+'</p><div class="example">'+lessons[stage][2]+'</div>'+go('retry','Volver'));break
 case 'fly':fly();break
 case 'retry':question();break
 case 'left':move(-1);break
 case 'right':move(1);break
 case 'check':check();break
 default:lane=Number(a)-1;question()
 }
}
document.onkeydown=e=>{
 if(!['flight','question'].includes(mode))return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(!e.repeat)move(e.key==='ArrowLeft'?-1:1)}
 if(mode==='question'&&e.key==='Enter'&&document.activeElement===document.body&&!e.repeat)check()
}
home()
function frame(t){
 const dt=Math.min(.12,(t-last)/1000);last=t
 const flying=mode==='flight',menu=mode==='home'
 if(flying){
 dist+=dt*16;hit-=dt
 document.querySelector('#meter').textContent=Math.floor(dist)+' / 110 m'
 document.querySelector('#msg').textContent=hit>0?'Impacto · Escudo activado': 'Esquiva los asteroides'
 if(dist>=110)question()
 }
 hazards.forEach((a,i)=>{
 a.position.z=dist-34-i*15;a.visible=!a.userData.hit&&flying&&a.position.z<6;a.rotation.x+=dt
 if(a.visible&&Math.abs(a.position.z-1)<.55&&Math.abs(a.position.x-ship.position.x)<1.8){
 a.userData.hit=true;hit=.75;beep(90);dist=Math.max(0,dist-5)
 }
 })
 road.position.z=(flying?dist:t*.0015)%8
 ship.position.x+=(lane*4-ship.position.x)*Math.min(1,dt*11)
 ship.position.y=(menu?1.65:1.55)+Math.sin(t*.002)*.085
 ship.position.z=menu?-.45:0
 ship.rotation.z=(ship.position.x-lane*4)*.11+Math.sin(t*.0016)*.045
 ship.rotation.y=menu?-.18:0
 ship.scale.setScalar(menu?.93:.74)
 engines.forEach(e=>e.scale.y=.85+rnd()*.23)
 rocks.forEach(r=>r.rotation.y+=dt*.15)
 renderer.render(scene,camera)
}
renderer.setAnimationLoop(frame)



