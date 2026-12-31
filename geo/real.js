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
scene.add(new T.HemisphereLight(0xe4f6ff,0xffeddb,1.65),sun)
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
// Symbolic landmark near the plaza centre, not a surveyed sculpture.
const sir=group(scene,-135,elevation(-135,121),121)
sir.rotation.y=-.24
box(sir,0xc0ad99,0,.12,0,3,.32,2)
for(const x of [-.69,.69])box(sir,0x92877a,x,4.9,0,.64,9.8,.89)
oval(sir,0x497678,0,9.9,0,4,.93,1.14)
oval(sir,0x497678,1.62,10.43,0,.84,.9,.9)
for(const z of [-.48,.48])line(sir,0x497678,[-1.42,9.8,0],[-2.65,10.94,z],.41)
const shadow=new T.Mesh(new T.CircleGeometry(.59,20),new T.MeshBasicMaterial({transparent:true,opacity:.32,color:0x001124}))
shadow.rotation.x=-Math.PI/2;scene.add(shadow)
const sites=[['Porta do Sol',-141,116,-1.34],['Praza da Constitución',-202,53,-.25],['Rúa do Príncipe',50,229,-2.05],['Policarpo Sanz',0,153,-1.78],['Rúa Carral',-78,72,.17],['Montero Ríos',-60,-157,-1.5],['Edificio Simeón',-99,123,2.69]]
const route=[[-141,116],[-112,123],[-97,126],[-96,115],[-80,82],[-78,72],[-81,58],[-87,13],[-91,-15],[-101,-81],[-106,-116],[-107,-153]]
const controls=[2,5,8,10,11]
const markers=group(scene),path=[]
for(let i=1;i<route.length;i++){
 const [x,z]=route[i-1],[a,b]=route[i],n=Math.ceil(Math.hypot(a-x,b-z)/3)
 for(let j=0;j<n;j++){
  const u=x+(a-x)*j/n,v=z+(b-z)*j/n
  path.push(new T.Vector3(u,elevation(u,v)+.18,v))
 }
}
markers.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),220,.115,5),new T.MeshBasicMaterial({color:0x00ffca})))
const flag=new T.Mesh(new T.OctahedronGeometry(1.05),new T.MeshBasicMaterial({color:0xffcc00}))
markers.add(flag)
const targetRing=new T.Mesh(new T.RingGeometry(3.55,3.98,48),new T.MeshBasicMaterial({color:0xffcb22,side:T.DoubleSide}))
markers.add(targetRing)
const pos=new T.Vector3(),keys=new Set(),dialog=$('dialog')
let m=freshMotion(),ride=false,yaw=0,aerial=true,range=370,pitch=.66,phase=0,fast=false,checkpoint=-1,noticeTimer,clock=0,previous=0,nextMap=0
function notice(t){$('#message').hidden=false;$('#message').textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#message').hidden=true,3400)}
const mobile=mobileControls($('#pad'),notice)
function menu(html){keys.clear();mobile.clear();$('section').innerHTML=html;if(!dialog.open)dialog.showModal()}
$('#dismiss').onclick=()=>dialog.close()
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
 const [,x,z,a]=sites[i];pos.set(x,elevation(x,z),z);yaw=air?-.24:a;range=370;pitch=i===6?1.39:.66
 view(air);nextMap=0
}
$('#places').onclick=()=>{
 menu('<h2>Explorar Vigo</h2>'+sites.map(([name,x,z],i)=>'<button data-site="'+i+'">'+name+' · '+Math.round(elevation(x,z))+' m</button>').join('')+'<p>Al elegir lugar se sale del reto.</p><a href="Vigo.html">Volver a El contenedor perdido</a>')
 for(const b of document.querySelectorAll('[data-site]'))b.onclick=()=>{checkpoint=-1;place(+b.dataset.site,+b.dataset.site===6?false:aerial);dialog.close()}
}
$('#help').onclick=()=>{
 menu('<small>Distrito piloto · 3 km²</small><h2>Explora el centro</h2><p>Muévete con WASD, las flechas o el joystick. Arrastra para girar y usa la rueda para acercar la vista aérea. Pulsa V para bajar a la calle o volver al aire.</p><p>B cambia de vehículo. Mayús acelera, Espacio salta, C derrapa y F o X hacen trucos. En móvil toca Turbo para mantenerlo activo.</p><p>El reto de Carral te guía con una línea verde. Recorre los cinco puntos en orden y calcula el desnivel.</p><button id="tilt">'+(mobile.enabled?'Desactivar inclinación':'Activar inclinación lateral')+'</button><button id="home">Volver a Porta do Sol</button>')
 $('#tilt').onclick=()=>{dialog.close();mobile.enabled?mobile.stop():mobile.start()}
 $('#home').onclick=()=>{dialog.close();checkpoint=-1;place(0,true)}
}
$('#info').onclick=e=>{
 e.preventDefault()
 menu('<small>Cartografía adaptada · ETRS89 / UTM 29N</small><h2>Vigo real</h2><p>Fuente de los datos: <a href="https://datos.vigo.org/" target="_blank" rel="noopener">Ayuntamiento de Vigo</a>. Edificios 3D en vectorial (24/04/2026), Viais de Vigo (02/10/2018) e inventario viario (15/06/2026).</p><p>Ortofotos PNOA-MA © IGN–CNIG (vuelo de septiembre de 2023 en Porta do Sol). MDT02 y MDT25 © IGN–CNIG. <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>.</p><p>Recorte y reproyección para el juego. Fachadas interpretadas a partir de fotos de Wikimedia Commons. Cubiertas interpoladas cerca de Porta do Sol con MDSnE025 LiDAR © IGN–CNIG, planas en el resto. Terreno suavizado. Las cotas son aproximadas. El mapa no sirve para navegación real.</p>')
}
$('#mode').onclick=()=>{if(checkpoint>=0)return notice('Sal del reto para volar');view(!aerial)}
$('#ride').onclick=()=>{if(!m.ground)return;ride=!ride;if(aerial)view(false);$('#ride').textContent=ride?'A pie · B':'Bici · B'}
$('#sprint').onclick=()=>{fast=!fast;$('#sprint').classList.toggle('gold',fast)}
$('#jump').onclick=()=>{if(!aerial)m.jump=.18}
let guide=1,cruise=false
$('#guided').onclick=()=>{cruise=!cruise}
$('#route').onclick=()=>{
 if(checkpoint>=0){checkpoint=-1;cruise=false;notice('Recorrido libre');return}
 place(0,false);checkpoint=0;guide=1;cruise=false;notice('Mantén W o toca Avanzar para seguir la línea verde')
}
function question(){
 checkpoint=-1
 const a=Math.round(elevation(...route[0])),b=Math.round(elevation(...route.at(-1)))
 const exp=1+Math.floor(Math.random()*3)
 const factor=10**exp,unit=['m','dm','cm','mm'][exp],diff=a-b
 const opts=[diff*factor,(a+b)*factor,diff*factor/10].sort(()=>Math.random()-.5)
 const sci=n=>(n/10**Math.floor(Math.log10(n))).toLocaleString('es-ES')+' × 10'+'⁰¹²³⁴⁵'[Math.floor(Math.log10(n))]
 menu('<small>5 / 5 · Montero Ríos</small><h2>¿Cuánto has bajado?</h2><p>Resta la cota final a la inicial. Para convertir metros en '+unit+' multiplica por 10'+'⁰¹²³'[exp]+'. En notación científica deja una sola cifra no nula antes de la coma.</p><p>Has salido de '+a+' m y estás a '+b+' m. Elige el desnivel en '+unit+'.</p>'+opts.map(n=>'<button data-n="'+n+'">'+sci(n)+' '+unit+'</button>').join('')+'<p id="feedback"></p>')
 for(const o of document.querySelectorAll('[data-n]'))o.onclick=()=>{
  if(+o.dataset.n===diff*factor)menu('<small>Reto superado</small><h2>¡Has llegado al muelle!</h2><p>'+a+' − '+b+' = '+diff+' m = '+diff*factor+' '+unit+' = '+sci(diff*factor)+' '+unit+'.</p><p>Clave de exploración <b>RÍA-'+diff+'</b></p>')
  else $('#feedback').textContent='Busca la diferencia en metros antes de cambiar de unidad.'
 }
}
window.onkeydown=e=>{
 if(dialog.open||e.repeat)return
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
  if(!allowed(p.x,p.z)||Math.hypot(p.x+135,p.z-121)<1.4){
   p[axis]=old;m.wall=.13;m.wallX=axis==='x'?-Math.sign(d):0;m.wallZ=axis==='z'?-Math.sign(d):0;m[k]=0
  }else p[axis]=old+d
 }
}
const terrain=(x,z)=>({h:elevation(x,z)})
const down=(...k)=>Number(k.some(a=>keys.has(a)))
function move(dt){
 yaw+=(down('KeyQ')-down('KeyR'))*dt*2
 const x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')||mobile.x,z=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')||mobile.z||(cruise&&checkpoint>=0?-1:0)
 const sprint=Number(fast||down('ShiftLeft','ShiftRight')),sn=Math.sin(yaw),cs=Math.cos(yaw)
 if(aerial){
  const step=dt*(sprint?2:1)*range*.32
  pos.x=clamp(pos.x+(x*cs+z*sn)*step,-988,988);pos.z=clamp(pos.z+(z*cs-x*sn)*step,-740,740)
  pos.y=elevation(pos.x,pos.z)
 }else{
  let heading=yaw
  if(checkpoint>=0&&z<0&&Math.abs(x)<.1){
   const distance=i=>Math.hypot(pos.x-route[i][0],pos.z-route[i][1])
   if(guide<controls[checkpoint]&&distance(guide)<2.4)guide++
   const [u,v]=route[guide]
   heading=Math.atan2(pos.x-u,pos.z-v)
   yaw+=Math.atan2(Math.sin(heading-yaw),Math.cos(heading-yaw))*(1-Math.exp(-dt*5))
  }
  tick(m,pos,{x,z,ride,yaw:heading,sprint,drift:down('KeyC'),travel,terrain},dt,[],(name,pts)=>notice(name+(pts?' +'+pts:'')))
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
  const h=elevation(pos.x,pos.z),slope=Math.atan((elevation(pos.x-Math.sin(m.angle),pos.z-Math.cos(m.angle))-elevation(pos.x+Math.sin(m.angle),pos.z+Math.cos(m.angle)))/2)
  hero.animate(phase,Math.min(1,speed/3),ride,m.ground?0:.55,Math.sin(m.land/.18*Math.PI))
  hero.rotation.set(m.flip+m.tilt+(ride&&m.ground?slope:0),m.angle+m.spin,m.bank,'YXZ')
  hero.position.copy(pos);hero.position.y+=1-Math.cos(m.flip)
  bike.position.copy(hero.position);bike.rotation.copy(hero.rotation)
  shadow.position.set(pos.x,h+.08,pos.z)
  let d=ride?6.6:5.4
  for(let s=.5;s<d;s+=.2)if(occupied(pos.x+sn*s,pos.z+cs*s)){d=Math.max(.35,s-.32);break}
  const x=pos.x+sn*d,z=pos.z+cs*d
  camera.position.set(x,Math.max(pos.y+2+d*.27,elevation(x,z)+1.4),z)
  camera.lookAt(pos.x-sn*3,pos.y+1.38+(pitch-.66)*6,pos.z-cs*3)
  if(d<1.6)hero.visible=bike.visible=false
 }
 markers.visible=checkpoint>=0
 if(markers.visible){
  const [x,z]=route[controls[checkpoint]],h=elevation(x,z)
  flag.position.set(x,h+3+Math.sin(clock*3)*.33,z);flag.rotation.y=clock*2
  targetRing.position.set(x,h+.2,z);targetRing.rotation.x=-Math.PI/2
  if(!aerial&&Math.hypot(pos.x-x,pos.z-z)<5){
   guide=controls[checkpoint]+1;checkpoint++
   if(checkpoint===controls.length)question()
   else notice('Punto '+checkpoint+' / 5 · Sigue bajando')
  }
 }
 gl.render(scene,camera)
}
const g=$('#map').getContext('2d')
function hud(){
 $('#guided').hidden=checkpoint<0;$('#guided').textContent=cruise?'Parar':'Avanzar'
 const h=Math.round(elevation(pos.x,pos.z))
 $('#street').textContent=nearest(pos.x,pos.z)
 $('#stats').textContent='Cota '+h+' m · '+(aerial?'Vista aérea':(ride?'BMX':'A pie')+' · '+Math.round(Math.hypot(m.vx,m.vz)*3.6)+' km/h')
 $('#zone').textContent=checkpoint<0?'Vigo real · 3 km²':'Carral · '+checkpoint+' / 5'
 $('#route').textContent=checkpoint<0?'Reto · Carral':'Salir del reto'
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
place(0,true)
function frame(t){
 requestAnimationFrame(frame)
 let dt=Math.min(.09,(t-previous)/1000);previous=t
 if(dialog.open)return
 clock+=dt
 while(dt>0){move(Math.min(.016,dt));dt-=.016}
 draw()
 if(t>nextMap){hud();nextMap=t+130}
}
requestAnimationFrame(frame)

