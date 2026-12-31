import {retos} from '../retos.js'
export let persistent=true
export function read(key,fallback){
 try{return JSON.parse(localStorage.getItem(key))??fallback}catch{persistent=false;return fallback}
}
const old=read('vigo1',{})
export const profile={id:Math.floor(Math.random()*50000),stage:0,coins:0,codes:[],picked:[],arcade:false,...old}
export const progress=read('vigo-distrito-v1',{sol:null,carral:null,won:{}})
export function save(){
 try{
  localStorage.setItem('vigo1',JSON.stringify(profile))
  localStorage.setItem('vigo-distrito-v1',JSON.stringify(progress))
 }catch{persistent=false}
}
export const missions=[
 ['Sol','Luces de Porta do Sol','Radicales · A pie',300,-138,182,'SOL-3R'],
 ['Carral','Bajada de Carral','Notación científica · Ruta',200,-91,-15,'RÍA-23'],
 ['Cargo','El contenedor perdido','Potencias · Parkour y BMX',500,-125,-188,''],
 ['Arcade','Órbita','Números reales · Recreativa',150,-151,118,'ORI-REAL-510']
]
export const won=i=>i===2?profile.codes.length>0:i===3?profile.arcade:!!progress.won[i]
export function reward(i){
 if(i!==2&&won(i))return 0
 if(i===2){
  profile.codes.push('VGO-'+(100000+profile.id++).toString(36).toUpperCase())
  profile.stage=0;profile.pending=false;profile.picked=[]
 }else if(i===3)profile.arcade=true
 else progress.won[i]=true
 const amount=missions[i][3]
 profile.coins+=amount
 save()
 return amount
}
export function migrate(sol){
 if(sol)reward(0)
 if(read('orbita-eso-01',0)===6)reward(3)
}
export const records=()=>[...profile.codes,...missions.flatMap((m,i)=>won(i)&&m[6]?[m[6]]:[])]
export function phone({menu,tab=0,active,launch,leave,photo,streets,pos,dusk,toggle}){
 const $=s=>document.querySelector(s)
 const reopen=t=>phone({menu,tab:t,active,launch,leave,photo,streets,pos,dusk,toggle})
 const stages=['Aceptar encargo','Señal','Lector','Carga','Albarán']
 const n=read('orbita-eso-01',0)
 const resume=[progress.sol?'Paso '+(progress.sol.step+1)+'/3':'',progress.carral?'Control '+Math.min(5,progress.carral.step+1)+'/5':'',profile.stage?stages[profile.stage]:'',n>0&&n<6?n+'/6':'']
 const labels=['Misiones','Inventario','Academia']
 const cards=missions.map(([id,title,topic,amount],i)=>{
  const status=active===i?'En curso':resume[i]?'Retomar · '+resume[i]:won(i)?'✓ Repetir':'Empezar'
  return '<button class="job '+(active===i?'current':'')+'" id="start'+id+'"><i>'+ (i+1)+'</i><span>'+title+'<em>'+topic+'</em></span><strong>'+status+'<em>'+(i===2||!won(i)?'+'+amount+' CR':'Clave obtenida')+'</em></strong></button>'
 }).join('')
 let content=''
 if(tab===0)content='<div id="atlas"><canvas width="840" height="420"></canvas></div>'+cards+'<p class="note">Elige un número o una misión para viajar. El último punto superado se conserva al cambiar.</p>'
 if(tab===1)content='<h2>Mis claves · '+records().length+'</h2><div id="codes"></div><h3>Equipo y objetos</h3><p>BMX · Móvil · Zapatillas de parkour</p><p>'+(['Sin encargo de carga','Encargo de Leo','Antena recuperada','Lector activado','Albarán listo para entregar'][profile.stage])+'</p><p>Entregas · '+profile.codes.length+' &nbsp; Récord · '+(profile.record||0)+' pts</p>'+(won(0)?'<button id="light">'+(dusk?'Volver al día':'Ver el atardecer')+'</button>':'')
 if(tab===2)content=[...retos(profile.id).map(q=>[q.title,q.rule]),['Radicales','√(9 × 2) = 3√2. Para sumar radicales iguales conserva la raíz y suma los coeficientes.'],['Pitágoras','Si el cuadrado tiene lado a, su diagonal mide √(a² + a²) = a√2.'],['Desnivel','Resta la cota final a la inicial. Un metro equivale a 10 dm, 100 cm o 1000 mm.']].map(([title,t])=>'<details class="lesson"><summary>'+title+'</summary><p>'+t+'</p></details>').join('')
 menu('<div id="phone"><small>Vigo Connect · 4.º ESO</small><h2>Mi móvil <b>'+profile.coins+' CR</b></h2><nav>'+labels.map((t,i)=>'<button data-tab="'+i+'" class="'+(tab===i?'gold':'')+'">'+t+'</button>').join('')+'</nav>'+(persistent?'':'<p>Guardado local no disponible. El avance durará esta sesión.</p>')+(active>=0?'<button id="leave">Pausar y explorar · '+missions[active][1]+'</button>':'')+content+'</div>')
 document.querySelectorAll('[data-tab]').forEach(o=>o.onclick=()=>reopen(+o.dataset.tab))
 if($('#leave'))$('#leave').onclick=leave
 if($('#codes'))$('#codes').textContent=records().join('  ·  ')||'Completa tu primera misión para conseguir una clave.'
 if($('#light'))$('#light').onclick=toggle
 if(tab!==0)return
 const cv=$('#atlas canvas'),g=cv.getContext('2d')
 // North is up. The same transform places the imagery, routes, player and pins.
 const x0=-520,z0=-211
 if(photo.image)g.drawImage(photo.image,(x0+1000)*photo.image.width/2000,(z0+750)*photo.image.height/1500,840*photo.image.width/2000,420*photo.image.height/1500,0,0,840,420)
 g.fillStyle='#061d39a8';g.fillRect(0,0,840,420)
 g.translate(-x0,-z0);g.strokeStyle='#b8e3f36b';g.lineWidth=2
 g.beginPath()
 for(const [,paths] of streets)for(const path of paths){g.moveTo(...path[0]);for(const p of path)g.lineTo(...p)}
 g.stroke()
 g.fillStyle='white';g.font='bold 22px Arial'
 for(const [text,x,z] of [['PORTO',-420,-165],['CARRAL',-41,-10],['PORTA DO SOL',-72,143],['↑ N',242,-157]])g.fillText(text,x,z)
 g.beginPath();g.arc(pos.x,pos.z,11,0,7);g.fillStyle='#40ffcd';g.fill();g.strokeStyle='white';g.stroke()
 missions.forEach(([id,title,,,x,z],i)=>{
  const button=document.createElement('button')
  button.className='pin'+(active===i?' current':'');button.textContent=i+1;button.setAttribute('aria-label',title)
  button.style.left=(x-x0)/8.4+'%';button.style.top=(z-z0)/4.2+'%'
  $('#atlas').append(button)
  button.onclick=$('#start'+id).onclick=()=>launch(i)
 })
}
