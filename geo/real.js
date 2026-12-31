import {phone,profile,progress,save,migrate,reward,read} from './perfil.js'
import {cargo,completeTrial,dockObjects,dockFloor,dockZ} from './puerto.js'
import {plaza,axis} from './plaza.js'
import {solPuzzle,nextSeed} from './retos.js'
import * as T from 'three'
import {actors} from '../avatar.js'
import {freshMotion,requestTrick,tick} from '../freestyle.js'
import {mobileControls} from '../movil.js'
import {city,photo,streets,elevation,occupied,allowed,nearest} from './terreno.js'
const $=s=>document.querySelector(s),clamp=T.MathUtils.clamp
const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.18,10000)
const gl=new T.WebGLRenderer({canvas:$('#view'),antialias:true})
const resize=()=>{gl.setPixelRatio(Math.min(1.35,devicePixelRatio));gl.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
window.onresize=resize;resize()
scene.background=new T.Color(0xa6d7ef);scene.fog=new T.Fog(0xc9e3ef,450,1900)
const sun=new T.DirectionalLight(0xfff0d7,1.8);sun.position.set(-5,8,2)
const sky=new T.HemisphereLight(0xe4f6ff,0xffeddb,1.65)
scene.add(sky,sun)
let dusk=false
function lighting(on){
 dusk=on
 scene.background.set(on?0x766aa0:0xa6d7ef)
 scene.fog.color.set(on?0xe99d87:0xc9e3ef)
 sun.intensity=on?.78:1.8
 sun.color.set(on?0xffad74:0xfff0d7)
 sky.intensity=on?.84:1.65
 sky.color.set(on?0xabbaff:0xe4f6ff)
}
city(scene)
function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function mesh(shape){return(p,c,x,y,z,w,h,d)=>{let o=new T.Mesh(shape,new T.MeshStandardMaterial({color:c,flatShading:true}));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o}}
const box=mesh(new T.BoxGeometry()),oval=mesh(new T.DodecahedronGeometry(.5)),cyl=mesh(new T.CylinderGeometry(.5,.5,1,10))
const pole=(p,c,x,y,z,w,h)=>cyl(p,c,x,y,z,w,h,w)
function line(p,c,a,b,d){
 let start=new T.Vector3(...a),end=new T.Vector3(...b),obj=pole(p,c,...start.clone().lerp(end,.5).toArray(),d,start.distanceTo(end))
 obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
}
const {hero,bike}=actors({scene,group,box,oval,line,pole})
const sol=plaza(scene)
let unlocked=false
try{unlocked=!!localStorage.getItem('vigo-sol-key')}catch{}
migrate(unlocked)
dockObjects({scene,box,group,oval})
const shadow=new T.Mesh(new T.CircleGeometry(.59,20),new T.MeshBasicMaterial({transparent:true,opacity:.32,color:0x001124}))
shadow.rotation.x=-Math.PI/2;scene.add(shadow)
const sites=[['Porta do Sol',-141,116,-1.34],['Praza da Constitución',-202,53,-.25],['Rúa do Príncipe',50,229,-2.05],['Policarpo Sanz',0,153,-1.78],['Rúa Carral',-78,72,.17],['Montero Ríos',-60,-157,-1.5],['Edificio Simeón',-99,123,2.69],['O Sireno',-123,125,-1.99],['Segunda República',-115.1,136,2.686],['Terrazas',-151,114,-.98]]
const carral=[[-141,116],[-112,123],[-97,126],[-96,115],[-80,82],[-78,72],[-81,58],[-87,13],[-91,-15],[-101,-81],[-106,-116],[-107,-153]]
const walk=[[-155,114],[-140,115],[-125,122],[-106,128],[-113,132],axis(-5),axis(0),axis(12),axis(25),axis(41)]
let route=carral,controls=[2,5,8,10,11],seed=0
function setupRoute(inPlaza){
 route=inPlaza?walk:carral
 controls=inPlaza?[1,3,9]:[2,5,8,10,11]
 trail.geometry.dispose()
 trail.geometry=makePath()
}
function makePath(){
 const path=[]

for(let i=1;i<route.length;i++){
 const [x,z]=route[i-1],[a,b]=route[i],n=Math.ceil(Math.hypot(a-x,b-z)/3)
 for(let j=0;j<n;j++){
  const u=x+(a-x)*j/n,v=z+(b-z)*j/n
  path.push(new T.Vector3(u,elevation(u,v)+(sol.lane(u,v).on?.34:.18),v))
 }
}
return new T.TubeGeometry(new T.CatmullRomCurve3(path),220,.115,5)
}
const markers=group(scene),trail=new T.Mesh(makePath(),new T.MeshBasicMaterial({color:0x00ffca}))
markers.add(trail)
const flag=new T.Mesh(new T.OctahedronGeometry(1.05),new T.MeshBasicMaterial({color:0xffcc00}))
markers.add(flag)
const targetRing=new T.Mesh(new T.RingGeometry(3.55,3.98,48),new T.MeshBasicMaterial({color:0xffcb22,side:T.DoubleSide}))
markers.add(targetRing)
const pos=new T.Vector3(),keys=new Set(),dialog=$('dialog')
let m=freshMotion(),ride=false,yaw=0,aerial=true,range=370,pitch=.66,phase=0,fast=false,checkpoint=-1,noticeTimer,clock=0,previous=0,nextMap=0
function notice(t){$('#message').hidden=false;$('#message').textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#message').hidden=true,3400)}
const mobile=mobileControls($('#pad'),notice)
function menu(html){dialog.scrollTop=0;keys.clear();mobile.clear();$('section').innerHTML=html;if(!$('#phone')&&!$('iframe')){
 const btn=document.createElement('button')
 btn.textContent='Móvil · Cambiar misión';btn.onclick=openPhone;btn.className='switchMission'
 $('section').append(btn)
}
if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0}
$('#dismiss').onclick=()=>dialog.close()
dialog.addEventListener('close',()=>{if(!dialog.open&&$('iframe')){$('section').replaceChildren();dialog.classList.remove('arcade')}})
function view(v){
 aerial=v;$('#mode').textContent=v?'Bajar a la calle':'Vista aérea'
 scene.fog.near=v?500:100;scene.fog.far=v?7300:1200
 if(!v&&(!allowed(pos.x,pos.z)||!allowed(pos.x+.5,pos.z))){
  for(let dist=1;dist<500;dist+=1)for(let a=0;a<6.28;a+=.25){
   let x=pos.x+Math.sin(a)*dist,z=pos.z+Math.cos(a)*dist
   if(allowed(x,z)&&allowed(x+.5,z)&&allowed(x-.5,z)&&allowed(x,z+.5)&&allowed(x,z-.5)){
    pos.x=x;pos.z=z;dist=501;break
   }
  }
 }
 m=freshMotion();pos.y=elevation(pos.x,pos.z);m.angle=yaw
}
function place(i,air){
 const [,x,z,a]=sites[i];pos.set(x,elevation(x,z),z);yaw=air?-.24:a;range=370;pitch=i===6?1.39:i===7?1.14:i===8?1.05:i===9?.96:.66
 view(air);nextMap=0
}
$('#places').onclick=()=>{
 menu('<h2>Explorar Vigo</h2>'+sites.map(([name,x,z],i)=>'<button data-site="'+i+'">'+name+' · '+Math.round(elevation(x,z))+' m</button>').join('')+'<p>Al elegir lugar se sale del reto.</p><button id="dock">Pistas del puerto</button>')
 $('#dock').onclick=()=>{stop();jumpTo(-125,dockZ,-Math.PI/2)}
 for(const b of document.querySelectorAll('[data-site]'))b.onclick=()=>{stop();place(+b.dataset.site,+b.dataset.site>=6?false:aerial);dialog.close()}
}
$('#help').onclick=()=>{
 menu('<small>Distrito piloto · 3 km²</small><h2>Explora el centro</h2><p>Muévete con WASD, las flechas o el joystick. Arrastra para girar y usa la rueda para acercar la vista aérea. Pulsa V para bajar a la calle o volver al aire.</p><p>B cambia de vehículo. Mayús acelera, Espacio salta, C derrapa y F o X hacen trucos. En móvil toca Turbo para mantenerlo activo.</p><p>Pulsa M o toca Móvil para viajar a cualquier misión, ver tu inventario y repasar. E inicia la misión cercana. En las rutas, mantén W o toca Avanzar para seguir la línea verde.</p><button id="tilt">'+(mobile.enabled?'Desactivar inclinación':'Activar inclinación lateral')+'</button><button id="home">Volver a Porta do Sol</button>')
 $('#tilt').onclick=()=>{dialog.close();mobile.enabled?mobile.stop():mobile.start()}
 $('#home').onclick=()=>{stop();place(0,true)}
}
$('#info').onclick=e=>{
 e.preventDefault()
 menu('<small>Cartografía adaptada · ETRS89 / UTM 29N</small><h2>Vigo real</h2><p>Fuente de los datos: <a href="https://datos.vigo.org/" target="_blank" rel="noopener">Ayuntamiento de Vigo</a>. Edificios 3D en vectorial (24/04/2026), Viais de Vigo (02/10/2018) e inventario viario (15/06/2026).</p><p>Ortofotos PNOA-MA © IGN–CNIG (vuelo de septiembre de 2023 en Porta do Sol). MDT02 y MDT25 © IGN–CNIG. <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>.</p><p>Recorte y reproyección para el juego. Fachadas interpretadas a partir de fotos de Wikimedia Commons. Cubiertas interpoladas cerca de Porta do Sol con MDSnE025 LiDAR © IGN–CNIG, planas en el resto. Terreno suavizado. Las cotas son aproximadas. El mapa no sirve para navegación real.</p>')
}
$('#mode').onclick=()=>{if(checkpoint>=0||trial)return notice('Pausa la misión desde el móvil para volar');view(!aerial)}
$('#ride').onclick=()=>{if(trial)return notice("Vehículo asignado a la prueba");if(checkpoint>=0&&route===walk)return notice('Este recorrido se hace a pie');if(!m.ground)return;ride=!ride;if(aerial)view(false);$('#ride').textContent=ride?'A pie · B':'Bici · B'}
$('#sprint').onclick=()=>{fast=!fast;$('#sprint').classList.toggle('gold',fast)}
$('#jump').onclick=()=>{if(!aerial)m.jump=trial==='park'?.4:.18}
let guide=1,cruise=false
$('#guided').onclick=()=>{cruise=!cruise}
let trial='',launched=false,jumped=false
function stop(){
 checkpoint=-1;cruise=false;trial='';fast=false;$('#sprint').classList.remove('gold')
 m=freshMotion();m.angle=yaw;nextMap=0;dialog.close()
}
function jumpTo(x,z,a){
 dialog.close();pos.set(x,elevation(x,z),z);pitch=.66;yaw=a;view(false);nextMap=0
}
function begin(type){
 trial=type;launched=jumped=false;ride=type==='flip'||type==='spin'
 cruise=false;fast=false;$('#sprint').classList.remove('gold')
 jumpTo(type==='park'?-125:type==='deliver'?-76:-108,dockZ,-Math.PI/2)
 notice('Mantén W o pulsa Avanzar')
}
function showCargo(){cargo({menu,begin})}
function finishTrial(ok){
 trial='';cruise=false;m=freshMotion();m.angle=yaw;nextMap=0
 completeTrial(ok,showCargo,menu)
}
function arcade(){
 stop();ride=false;jumpTo(-147,118,Math.PI/2)
 dialog.classList.add('arcade')
 menu('<iframe title="Recreativa Órbita"></iframe><button id="exitArcade">Volver a Vigo</button>')
 const frame=$('iframe')
 frame.srcdoc=ARCADE_HTML
 frame.focus()
 $('#exitArcade').onclick=()=>{dialog.close();nextMap=0}
}
window.addEventListener('message',e=>{
 const frame=$('iframe')
 if(!frame||e.source!==frame.contentWindow||e.data!=='orbita-done')return
 if(reward(3))$('#exitArcade').textContent='Volver · +150 CR y clave'
})
const points=[[-155,114],[-141,116],[-128,-190],[-151,118]]
let nearby=-1
$('#interact').onclick=()=>{if(nearby>=0)launch(nearby)}
function openPhone(){
 const active=trial?2:checkpoint<0?-1:route===walk?0:1
 phone({menu,active,launch,leave:()=>{stop();notice('Progreso guardado · Exploración libre')},photo,streets,pos,dusk,toggle:()=>{lighting(!dusk);dialog.close()}})
}
$('#route').onclick=openPhone
function launch(i){
 if(i===3)return arcade()
 if(i===2){
  stop();ride=false;jumpTo(-125,dockZ,-Math.PI/2);showCargo();return
 }
 const plaza=i===0
 function go(){
  stop();setupRoute(plaza);ride=false
  if(plaza)lighting(false)
  const name=plaza?'sol':'carral'
  const state=progress[name]??={step:0,seed:plaza?nextSeed():0}
  save();seed=state.seed;checkpoint=state.step
  const prev=checkpoint?controls[checkpoint-1]:0
  guide=prev+1
  const [x,z]=route[prev],target=route[guide]||route[prev]
  jumpTo(x,z,Math.atan2(x-target[0],z-target[1]))
  if(checkpoint===controls.length)return question()
  notice('Mantén W o toca Avanzar para seguir la línea verde')
 }
 if(!plaza)return go()
 menu('<small>Radicales · A pie</small><h2>Luces de Porta do Sol</h2><p>Diseña la iluminación de la plaza. Revisa tres medidas antes de encender las luces.</p><p>√(9 × 2) = 3√2. Para una diagonal usa Pitágoras. Con la misma raíz, suma los coeficientes.</p><p>Sigue la línea verde hasta las terrazas, O Sireno y las escaleras. Mantén W o toca Avanzar en cada tramo.</p><button id="goSol" class="gold">'+(progress.sol?'Retomar':'Empezar a pie')+'</button>')
 $('#goSol').onclick=go
}
$('#spin').onclick=()=>requestTrick(m,'spin')
$('#flip').onclick=()=>requestTrick(m,'flip')
$('#restart').onclick=()=>begin(trial)
function puzzle(){
 cruise=false
 m.vx=m.vz=0
 const {title,problem,hint,why,choices}=solPuzzle(checkpoint,seed)
 const shuffled=[0,1,2]
 for(let j=2;j>0;j--){
  const k=Math.floor(Math.random()*(j+1))
  ;[shuffled[j],shuffled[k]]=[shuffled[k],shuffled[j]]
 }
 menu('<small>Luces de Porta do Sol · '+(checkpoint+1)+' / 3</small><h2>'+title+'</h2><p>'+problem+'</p>'+shuffled.map(i=>'<button data-answer="'+i+'">'+choices[i]+' m</button>').join('')+'<details><summary>Repasar la regla</summary><p>'+hint+'</p></details><p id="feedback" aria-live="polite"></p><button id="quit">Salir de la misión</button>')
 $('#quit').onclick=stop
 for(const o of document.querySelectorAll('[data-answer]'))o.onclick=()=>{
  if(+o.dataset.answer!==0){$('#feedback').textContent=hint;return}
  guide=controls[checkpoint]+1
  checkpoint++
  const end=checkpoint===controls.length
  progress.sol=end?null:{step:checkpoint,seed};save()
  const bonus=end?reward(0):0
  if(end){
   checkpoint=-1;sol.light(true);unlocked=true;lighting(true)
   try{localStorage.setItem('vigo-sol-key','SOL-3R')}catch{}
  }
  menu('<small>Medida verificada</small><h2>'+(end?'¡Plaza iluminada!':'¡Correcto!')+'</h2><p>'+why+' m</p>'+(end?'<p>'+(bonus?'+300 CR · ':'')+'Clave de exploración <b>SOL-3R</b></p>':'<p>Siguiente parada · '+(checkpoint===1?'O Sireno':'Sube por las escaleras mecánicas')+'</p>')+'<button id="continue" class="gold">'+(end?'Ver la plaza':'Continuar')+'</button>')
  $('#continue').onclick=()=>{dialog.close();if(end)place(7,false)}
 }
}
function question(){
 checkpoint=-1
 const a=Math.round(elevation(...route[0])),b=Math.round(elevation(...route.at(-1)))
 const state=progress.carral
 if(!state.exp){
  state.exp=1+Math.floor(Math.random()*3)
  if(state.exp===progress.lastExp)state.exp=1+state.exp%3
  save()
 }
 const exp=state.exp
 const factor=10**exp,unit=['m','dm','cm','mm'][exp],diff=a-b
 const opts=[diff*factor,(a+b)*factor,diff*factor/10].sort(()=>Math.random()-.5)
 const sci=n=>(n/10**Math.floor(Math.log10(n))).toLocaleString('es-ES')+' × 10'+'⁰¹²³⁴⁵'[Math.floor(Math.log10(n))]
 menu('<small>5 / 5 · Montero Ríos</small><h2>¿Cuánto has bajado?</h2><p>Resta la cota final a la inicial. Para convertir metros en '+unit+' multiplica por 10'+'⁰¹²³'[exp]+'. En notación científica deja una sola cifra no nula antes de la coma.</p><p>Has salido de '+a+' m y estás a '+b+' m. Elige el desnivel en '+unit+'.</p>'+opts.map(n=>'<button data-n="'+n+'">'+sci(n)+' '+unit+'</button>').join('')+'<p id="feedback"></p>')
 for(const o of document.querySelectorAll('[data-n]'))o.onclick=()=>{
  if(+o.dataset.n===diff*factor){
   progress.lastExp=exp;progress.carral=null;save()
   const bonus=reward(1)
   menu('<small>Reto superado'+(bonus?' · +200 CR':'')+'</small><h2>¡Has llegado al muelle!</h2><p>'+a+' − '+b+' = '+diff+' m = '+diff*factor+' '+unit+' = '+sci(diff*factor)+' '+unit+'.</p><p>Clave de exploración <b>RÍA-'+diff+'</b></p>')
  }else $('#feedback').textContent='Busca la diferencia en metros antes de cambiar de unidad.'
 }
}
window.onkeydown=e=>{
 if(e.code==='KeyM'&&!e.repeat&&(!dialog.open||!$('iframe'))){
  if(dialog.open&&$('#phone'))dialog.close()
  else openPhone()
  return
 }
 if(dialog.open||e.repeat)return
 if(e.code==='KeyE'&&nearby>=0)return launch(nearby)
 keys.add(e.code)
 if(e.code==='Space')e.preventDefault()
 const id={KeyV:'mode',KeyB:'ride',Space:'jump'}[e.code]
 if(id)$('#'+id).click()
 if(['KeyX','KeyF'].includes(e.code))requestTrick(m,e.code==='KeyX'?'spin':'flip')
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>keys.clear()
const canvas=$('#view')
let drag
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag){yaw-=(e.clientX-drag[0])*.006;pitch=clamp(pitch+(e.clientY-drag[1])*.004,.22,1.51);drag=[e.clientX,e.clientY]}}
canvas.onlostpointercapture=()=>drag=null
canvas.onwheel=e=>{if(aerial)range=clamp(range*Math.exp(e.deltaY*.001),55,930)}
function travel(p,m,dt){
 for(const axis of ['x','z']){
  const k='v'+axis,d=m[k]*dt,old=p[axis]
  if(!d)continue
  p[axis]+=d+.42*Math.sign(d)
  const obj=dockFloor(p.x,p.z)
  if(obj?.fence&&m.ground&&!ride&&Math.hypot(m.vx,m.vz)>3&&p.y<obj.h-.1){
   m.vy=7.25;m.ground=false;m.vault=.48;m.grace=0
  }
  if(Math.hypot(p.x+151,p.z-118)<.91||Math.hypot(p.x+128,p.z+190)<.48||!allowed(p.x,p.z)||sol.blocked(p.x,p.z,p.y)||(obj&&!obj.ramp&&!m.vault&&obj.h>p.y+.06)){
   p[axis]=old;m.wall=.13;m.wallX=axis==='x'?-Math.sign(d):0;m.wallZ=axis==='z'?-Math.sign(d):0;m[k]=0
  }else p[axis]=old+d
 }
}
const terrain=(x,z)=>dockFloor(x,z)||({h:elevation(x,z)+(sol.lane(x,z).on?.2:0)})
const down=(...k)=>Number(k.some(a=>keys.has(a)))
function move(dt){
 if(dialog.open)return
 yaw+=(down('KeyQ')-down('KeyR'))*dt*2
 const x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')||mobile.x,z=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')||mobile.z||(cruise&&(checkpoint>=0||trial)?-1:0)
 const sprint=Number(trial!=='park'&&(fast||down('ShiftLeft','ShiftRight'))),sn=Math.sin(yaw),cs=Math.cos(yaw)
 if(aerial){
  const step=dt*(sprint?2:1)*range*.32
  pos.x=clamp(pos.x+(x*cs+z*sn)*step,-988,988);pos.z=clamp(pos.z+(z*cs-x*sn)*step,-740,740)
  pos.y=elevation(pos.x,pos.z)
 }else{
  let heading=trial?-Math.PI/2:yaw
  if(checkpoint>=0&&z<0&&Math.abs(x)<.1){
   const distance=i=>Math.hypot(pos.x-route[i][0],pos.z-route[i][1])
   if(guide<controls[checkpoint]&&distance(guide)<2.4)guide++
   const [u,v]=route[guide]
   heading=Math.atan2(pos.x-u,pos.z-v)
   yaw+=Math.atan2(Math.sin(heading-yaw),Math.cos(heading-yaw))*(1-Math.exp(-dt*5))
  }
  let landed=''
  tick(m,pos,{x,z,ride,yaw:heading,sprint,drift:down('KeyC'),travel,terrain},dt,[],(name,pts)=>{
   if(pts&&m.style>(profile.record||0)){profile.record=m.style;save()}
   if(m.launch)landed=name
   notice(name+(pts?' +'+pts:''))
  })
  if(trial){
   if(Math.abs(pos.z-dockZ)>2.35||pos.x< -130)return finishTrial(false)
   if(trial==='deliver'&&pos.x>=-65)return finishTrial(true)
   if(trial==='park'){
    if(m.ground&&dockFloor(pos.x,pos.z)?.block&&jumped)return finishTrial(true)
    if(pos.x>-114.85&&m.ground)return finishTrial(false)
    if(pos.x>-118&&!m.ground&&m.vy>0&&!m.vault)jumped=true
    if(pos.x> -109.8)return finishTrial(false)
   }
   if(ride){
    if(m.launch)launched=true
    if(launched&&m.ground)return finishTrial(landed===(trial==='flip'?'Mortal atrás':'Giro 360°'))
    if(pos.x> -89&&!launched)return finishTrial(false)
   }
  }
  const lane=sol.lane(pos.x,pos.z)
  if(lane.on&&m.ground&&!ride){
   const [u,v]=axis(lane.s+dt*1.4)
   pos.x=u+lane.r*.898;pos.z=v+lane.r*.44
   pos.y=terrain(pos.x,pos.z).h
  }
  if(Math.hypot(m.vx,m.vz)>.5&&!drag)pitch+=(.66-pitch)*(1-Math.exp(-dt*4))
  phase+=Math.hypot(m.vx,m.vz)*dt*(ride?1.1:2.16)
 }
}
function draw(){
 const sn=Math.sin(yaw),cs=Math.cos(yaw)
 hero.visible=shadow.visible=!aerial;bike.visible=!aerial&&ride
 const speed=Math.hypot(m.vx,m.vz)
 if(aerial){
  const distance=range*Math.cos(pitch)
  camera.position.set(pos.x+sn*distance,pos.y+range*Math.sin(pitch),pos.z+cs*distance)
  camera.lookAt(pos)
 }else{
  const h=terrain(pos.x,pos.z).h,slope=Math.atan((elevation(pos.x-Math.sin(m.angle),pos.z-Math.cos(m.angle))-elevation(pos.x+Math.sin(m.angle),pos.z+Math.cos(m.angle)))/2)
  hero.animate(phase,Math.min(1,speed/3),ride,m.ground?0:.55,Math.sin(m.land/.18*Math.PI))
  hero.rotation.set(m.flip+m.tilt+(ride&&m.ground?slope:0),m.angle+m.spin,m.bank,'YXZ')
  hero.position.copy(pos);hero.position.y+=1-Math.cos(m.flip)
  bike.position.copy(hero.position);bike.rotation.copy(hero.rotation)
  shadow.position.set(pos.x,h+.08,pos.z)
  let d=sol.lane(pos.x,pos.z).on?3.2:ride?6.6:5.4
  for(let s=.5;s<d;s+=.2)if(occupied(pos.x+sn*s,pos.z+cs*s)){d=Math.max(.35,s-.32);break}
  const x=pos.x+sn*d,z=pos.z+cs*d
  camera.position.set(x,Math.max(pos.y+(sol.lane(pos.x,pos.z).on?1.45:2)+d*.27,elevation(x,z)+1.4),z)
  camera.lookAt(pos.x-sn*3,pos.y+1.38+(pitch-.66)*6,pos.z-cs*3)
  if(d<1.6)hero.visible=bike.visible=false
 }
 markers.visible=checkpoint>=0||!!trial;trail.visible=!trial
 if(markers.visible){
  const [x,z]=trial?[trial==='park'?-112:trial==='deliver'?-65:-97,dockZ]:route[controls[checkpoint]],h=terrain(x,z).h
  flag.position.set(x,h+3+Math.sin(clock*3)*.33,z);flag.rotation.y=clock*2
  targetRing.position.set(x,h+.2,z);targetRing.rotation.x=-Math.PI/2
  if(!trial&&!aerial&&Math.hypot(pos.x-x,pos.z-z)<(route===walk?2.8:5)){
   if(route===walk){puzzle();return}
   guide=controls[checkpoint]+1;checkpoint++;progress.carral.step=checkpoint;save()
   if(checkpoint===controls.length)question()
   else notice('Punto '+checkpoint+' / 5 · Sigue bajando')
  }
 }
 sol.animate(clock,pos)
 gl.render(scene,camera)
}
const g=$('#map').getContext('2d')
function hud(){
 nearby=(aerial||checkpoint>=0||trial)?-1:points.findIndex(([x,z])=>Math.hypot(pos.x-x,pos.z-z)<4.5)
 $('#interact').hidden=nearby<0
 if(nearby>=0)$('#interact').textContent=['Luces','Carral','Hablar con Leo','Jugar a Órbita'][nearby]+' · E'
 $('#guided').hidden=checkpoint<0&&!trial;
 $('#ride').hidden=!!trial;$('#ride').textContent=ride?'A pie · B':'Bici · B'
 $('#restart').hidden=!trial;$('#sprint').hidden=trial==='park';$('#spin').hidden=$('#flip').hidden=!ride
 $('#balance').textContent=profile.coins+' CR'
 $('#cue').hidden=!trial
 $('#cue').textContent=trial==='park'?(pos.x>=-117.8?'¡Salta!':'Pasa la valla'):trial==='deliver'?'Entrega el albarán':(m.launch?'¡Ahora! · ':'Rampa · ')+(trial==='spin'?'360° · X':'Mortal · F')
 $('#guided').textContent=cruise?'Parar':'Avanzar'
 const h=Math.round(elevation(pos.x,pos.z))
 $('#street').textContent=nearest(pos.x,pos.z)
 $('#stats').textContent='Cota '+h+' m · '+(aerial?'Vista aérea':(ride?'BMX':'A pie')+' · '+Math.round(Math.hypot(m.vx,m.vz)*3.6)+' km/h')
 $('#zone').textContent=checkpoint<0?'Vigo real · 3 km²':route===walk?'Luces · '+checkpoint+' / 3':'Carral · '+checkpoint+' / 5'
 if(trial)$('#zone').textContent='El contenedor perdido'
 const s=aerial?.65:2.2
 g.fillStyle='#20637c';g.fillRect(0,0,360,360)
 g.save();g.translate(180,180);g.rotate(yaw);g.scale(s,s);g.translate(-pos.x,-pos.z)
 if(photo.image)g.drawImage(photo.image,-1000,-750,2000,1500)
 g.fillStyle='#061d3a66';g.fillRect(-1000,-750,2000,1500)
 function trace(list,color,w){
  g.strokeStyle=color;g.lineWidth=w/s;g.beginPath()
  for(const p of list){g.moveTo(...p[0]);for(let j=1;j<p.length;j++)g.lineTo(...p[j])}
  g.stroke()
 }
 trace(streets.flatMap(a=>a[1]),'#ffffff9c',2)
 if(checkpoint>=0){
  trace([route],'#29ffcf',6)
  const [x,z]=route[controls[checkpoint]],k=Math.min(1,151/s/Math.hypot(x-pos.x,z-pos.z))
  g.fillStyle='#ffdc33';g.beginPath();g.arc(pos.x+(x-pos.x)*k,pos.z+(z-pos.z)*k,11/s,0,7);g.fill()
 }
 g.restore();g.fillStyle='white';g.strokeStyle='#09254b';g.lineWidth=4;g.beginPath();g.moveTo(180,154);g.lineTo(198,199);g.lineTo(180,192);g.lineTo(162,199);g.closePath();g.stroke();g.fill()
}
place(0,false)
range=118;pitch=.79
function frame(t){
 requestAnimationFrame(frame)
 let dt=Math.min(.09,(t-previous)/1000);previous=t
 if(dialog.open)return
 // Give the player time to react to the jump and trick prompts on touch screens.
 if(trial==='park'&&pos.x>=-117.8&&!jumped||trial&&m.launch&&!m.trick)dt*=.53
 clock+=dt
 while(dt>0){move(Math.min(.016,dt));dt-=.016}
 draw()
 if(t>nextMap){hud();nextMap=t+130}
}
requestAnimationFrame(frame)

