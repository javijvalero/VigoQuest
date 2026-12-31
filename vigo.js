import * as T from 'three'
import {tick,freshMotion,requestTrick,ramps,blocks} from "./freestyle.js"
import {scene,hero,cam,walls,render,loc,bike,walkers,marker,rings} from './ciudad'
import {retos} from './retos'
import {mobileControls} from './movil'
const $=s=>document.querySelector(s),hud=$('#hud'),overlay=$('#overlay'),pos=hero.position.clone(),axis=new T.Vector3(1,0,0),vertical=new T.Vector3(0,1,0),up=new T.Vector3(0,1.08,0),keys=new Set()
const initial={id:Math.floor(Math.random()*50000),stage:0,coins:0,codes:[],picked:[],arcade:false}
let state=initial,storage=true
try{state=JSON.parse(localStorage.getItem('vigo1'))||initial}catch{storage=false}
function course(){
 const offset=(state.id%5)-2
 rings.forEach((r,i)=>{
  r.position.x=[-1,-3,0,4,0,1][i]+offset*(i%2?1:-1)
  r.position.y=i%3===1?2.45:1.45
  r.material.color.setHex(i%3===1?0x00e5e3:0xffdd24)
 })
}
course()
function save(){try{localStorage.setItem('vigo1',JSON.stringify(state))}catch{storage=false}}
let questions=retos(state.id),target=state.stage,mode='',ride=false,yaw=0,m=freshMotion(),pace=0,last=0,near='',toastTimer,elapsed=0
const titles=['Habla con Leo','Filtra la señal','Activa el lector','Identifica la carga','Entrega el albarán','Juega a ÓRBITA']
const names=['Leo','Señal','Lector','Carga','Entrega','Arcade']
const mobile=mobileControls($('#pad'),toast)
let trial=false,clearedFence=false,auto=false
function requiredTrick(){return questions[1].yes.includes('⁻')?'flip':'spin'}
function trickName(){return requiredTrick()==='flip'?'Mortal (F)':'360° (X)'}
function briefing(){
 const park=state.stage===1
 show('brief','<small>Respuesta correcta · Prueba '+state.stage+'/2</small><h2>'+(park?'Recupera la antena':'Envía el código en BMX')+'</h2><p>'+questions[state.stage-1].why+'</p><p class="paper">'+(park?
 'Avanza de frente. Pasarás la valla automáticamente. Al llegar al primer bloque verde, pulsa Salto o Espacio y aterriza encima.':
 'El lector usa un 360° para exponentes positivos y un mortal atrás para negativos. Deja que la rampa te lance, pulsa <b>'+trickName()+'</b> en el aire y aterriza.')+'</p><p>En la pista puedes activar Avance automático. Tú eliges cuándo saltar o girar.</p>'+btn('trial','Empezar prueba','primary'))
}
function startTrial(){
 if(!state.pending)return
 reset(state.stage===1?-1:1)
 trial=true;clearedFence=false;auto=false
}
function finishTrial(ok){
 trial=false;auto=false
 if(!ok)return show('failed','<small>El contenedor perdido</small><h2>Vuelve a intentarlo</h2><p>Tu respuesta sigue guardada. '+(state.stage===1?'Avanza sin saltar hasta pasar la valla. Salta al llegar al primer bloque.':'Pulsa '+trickName()+' justo después del despegue y espera a aterrizar.')+'</p>'+btn('trial','Reintentar','primary'))
 const [x,z]=loc[state.stage]
 reset();pos.set(x,0,z+2)
 state.pending=false;target=++state.stage;save()
 show('passed','<small>Prueba completada</small><h2>'+titles[target]+'</h2><p>Has desbloqueado la siguiente terminal. Sigue la marca amarilla.</p>'+btn('close','Continuar','primary'))
}
const dist=([x,z])=>Math.hypot(pos.x-x,pos.z-z)
function toast(s){clearTimeout(toastTimer);$('#toast').textContent=s;$('#toast').hidden=false;toastTimer=setTimeout(()=>$('#toast').hidden=true,2400)}
function btn(a,t,c=''){return '<button class="'+c+'" data-do="'+a+'">'+t+'</button>'}
function show(m,html,phone=false){
 mode=m;keys.clear();mobile.clear();auto=false;hud.hidden=true;overlay.hidden=false
 overlay.innerHTML='<article class="'+(phone?'phone':'')+'">'+btn('close','×').replace('<button','<button id="close" aria-label="Cerrar"')+html+'</article>'
}
function close(){mode='';hud.hidden=false;overlay.hidden=true;overlay.innerHTML='';last=performance.now()}
function phone(){
 show('phone','<small>Vigo Connect · 4.º ESO</small><h2>Mi móvil</h2><p>Leo · '+(state.stage?'Sigue el marcador amarillo. Necesito el albarán en el muelle.':'¡Ven a Porta do Sol! Hemos perdido la pista de un contenedor.')+'</p>'+
 '<p><a style="color:#ffcb54;font-weight:bold" href="VigoReal.html">Explorar Vigo real &rarr; Porta do Sol</a></p>'+btn('controls','Controles · '+(mobile.enabled?'Inclinación':'Joystick'),'wide')+btn('practice','★  Freestyle · '+(state.record||0)+' pts','wide')+btn('route','↗  Misión · '+(state.pending?'Retomar prueba':titles[state.stage]),'wide')+btn('arcroute','↗  Recreativos · ÓRBITA','wide')+
 '<p><b>Academia · Números reales</b></p>'+questions.map((q,i)=>btn('read'+i,'0'+(i+1)+'  '+q.title,'wide')).join('')+
 '<p>Créditos · '+state.coins+'<br>Entregas · '+state.codes.length+'</p><small>Mis claves</small><p>'+[...state.codes,state.arcade?'ORI-REAL-510':''].filter(Boolean).join(' · ').concat(!state.codes.length&&!state.arcade?'Completa una entrega o la recreativa.':'')+'</p>'+
 (storage?'':'<p>Guardado local no disponible.</p>')+btn('reset','Regresar a la plaza','wide'),true)
}
function quiz(i,ask=false){
 let q=questions[i]
 if(!ask)return show('lesson','<small>Academia · 0'+(i+1)+'/03</small><h2>'+q.title+'</h2><p class="paper">'+q.rule+'</p><p>'+['√25 = 5 es racional. √7 es irracional porque 4 < 7 < 9.','(2³ × 2²) ÷ 2⁶ = 2⁻¹ = 1/2','2,8 × 10³ kg = 2800 kg'][i]+'</p>'+btn('ask','Resolver reto','primary'))
 show('quiz','<small>Terminal 0'+(i+1)+' / 03</small><h2>'+q.question+'</h2>'+q.options.map((o,j)=>btn('opt'+j,o,'wide')).join('')+'<p id="hint" aria-live="polite"></p>'+btn('review','Repasar en el móvil'))
}
function interact(){
 if(trial)return
 if(state.pending&&near!=='arcade')return briefing()
 if(near==='bike')return mount()
 if(near==='arcade'){
 mode='arcade';keys.clear();hud.hidden=true;overlay.hidden=false
 overlay.innerHTML='<iframe title="Máquina Órbita"></iframe>'+btn('close','Salir de Órbita').replace('<button','<button id="exit"')
 $('iframe').srcdoc=ARCADE_HTML;return
 }
 if(near!=='mission')return
 if(!state.stage)return show('leo','<small>Leo · Técnico del puerto</small><h2>El contenedor perdido</h2><p>Necesito el albarán del contenedor. Clasifica una señal y recupera la antena con parkour. Después calcula la potencia y envía el código con una acrobacia en bici. Usa la notación científica para identificar la carga.</p><p class="paper">Las fichas están en Móvil → Academia. Puedes repetir cada prueba sin perder los aciertos.</p><p><b>Recompensa · 500 créditos + clave</b></p>'+btn('accept','Aceptar encargo','primary'))
 if(state.stage<4)return quiz(state.stage-1)
 const code='VGO-'+(state.id+100000).toString(36).toUpperCase()
 state.codes.push(code);state.coins+=500;state.stage=0;state.id++;course();state.picked=[];questions=retos(state.id);target=0;save()
 show('won','<small>Entrega completada · +500 créditos</small><h2>¡Carga localizada!</h2><p>Leo ha recibido el albarán. Tu clave queda guardada en el móvil.</p><h2><b>'+code+'</b></h2><p>El próximo encargo tiene datos y soluciones nuevos.</p>'+btn('repeat','Otro encargo','primary')+' '+btn('close','Explorar'))
}
window.addEventListener('message',e=>{
 if(e.source!==$('iframe')?.contentWindow||e.data!=='orbita-done'||state.arcade)return
 state.arcade=true;state.coins+=150;save();$('#exit').textContent='Salir · +150 créditos y clave'
})
function mount(){
 if(trial)return toast('Completa la prueba con el vehículo indicado')
 if(!m.ground)return toast('Espera al aterrizaje')
 ride=!ride
 if(!ride){bike.position.copy(pos);m.boost=0}
 toast(ride?'Mayús · acelerar   /   C · derrapar':'Espacio · salto   /   F · mortal')
}
function reset(side=0){
 trial=auto=false;keys.clear();mobile.clear()
 m=freshMotion();pace=camHeight=0;skid.count=mark=0
 pos.set(side*11,0,side?-35:16);m.angle=yaw=-side*Math.PI/2
 ride=side===1;bike.position.set(-2,0,11);bike.rotation.set(0,0,0)
 clearTimeout(toastTimer);$('#toast').hidden=true
 close()
}
function practice(){
 show('practice','<small>Porto de Vigo · Récord '+(state.record||0)+' pts</small><h2>Freestyle</h2><p>Elige una salida del muelle. Puedes volver aquí con T sin perder la misión.</p>'+
 btn('bmx','01   /   BMX · Rampas naranjas','wide')+
 '<p>Avanza con W y acelera con Mayús. La rampa te lanza. En curva mantén C y cambia de dirección para derrapar. Suelta C para ganar impulso.</p>'+
 btn('park','02   /   Parkour · Plataformas verdes','wide')+
 '<p>Corre hacia la valla para pasarla. Salta con Espacio de bloque en bloque. En el aire, vuelve a pulsar junto a una pared para rebotar.</p><p class="paper">En vuelo pulsa F para un mortal atrás o X para un giro de 360°. Completa el giro antes de caer. Encadena trucos en 4,5 s para multiplicar los puntos hasta ×5.</p>'+btn('reset','Volver a la plaza'))
}
function action(a){
 if(a==='controls')return show('controls','<small>Manejo táctil</small><h2>Controles</h2><p>Arrastra el joystick para moverte. Arrastra la ciudad para girar la cámara. Mantén ▲ para avanzar mientras inclinas el teléfono a izquierda o derecha.</p><p>Para calibrar, sujeta el dispositivo en una posición cómoda y pulsa el botón. El movimiento se procesa solo en este dispositivo.</p>'+btn('tilt',mobile.enabled?'Recalibrar':'Activar inclinación','primary')+' '+btn('manual','Solo joystick'))
 if(a==='tilt'){close();return mobile.start()}
 if(a==='manual'){mobile.stop();return close()}
 if(a==='trial')return startTrial()
 if(a==='auto'&&trial){auto=!auto;return}
 if(a==='route'&&state.pending)return briefing()
 if(a==='practice')return practice()
 if(a==='bmx'||a==='park')return reset(a==='bmx'?1:-1)

 if(a==='close')return close()
 if(a==='phone')return phone()
 if(a==='help')return show('help','<small>Controles</small><h2>Explora Vigo</h2><p>WASD o flechas para moverte. Arrastra la pantalla para girar la cámara o usa Q y R. Pulsa B para sacar o guardar la bici, Mayús para acelerar y Espacio para saltar.</p><p>Usa E junto al objetivo amarillo. Los aros dan impulso durante el encargo. Salta por los turquesa para ganar 30 créditos. El punto violeta marca la recreativa.</p><p>T abre Freestyle con los controles de parkour y BMX. M abre el móvil. Esc cierra los paneles. Vuelve a la plaza desde el móvil si pierdes el camino.</p>'+btn('close','Entendido','primary'))
 if(a==='reset')return reset()
 if(a==='repeat'){state.stage=1;target=1;save();return reset()}
 if(a==='accept'){state.stage=target=1;save();close();return toast('Encargo activo · B para montar en bici')}
 if(a==='route'||a==='arcroute'){target=a==='route'?state.stage:5;return close()}
 if(a?.startsWith('read')){
 let i=+a[4],q=questions[i]
 return show('study','<small>Academia · Números reales</small><h2>'+q.title+'</h2><p>'+q.rule+'</p><p class="paper">'+['0,666… = 2/3. √36 = 6. Ambos son racionales.','(3² × 3³) ÷ 3⁶ = 3⁻¹ = 1/3','5,6 × 10⁴ = 56 000. Para sumar, iguala primero los exponentes.'][i]+'</p>'+btn('phone','Volver al móvil'),true)
 }
 if(a==='ask'||a==='review')return quiz(state.stage-1,a==='ask')
 if(a?.startsWith('opt')){
 let q=questions[state.stage-1]
 if(q.options[+a[3]]!==q.yes){$('#hint').textContent='Prueba otra vez. '+q.hint;return}
 if(state.stage<3){state.pending=true;save();return briefing()}
 target=++state.stage;save()
 return show('ok','<small>Terminal activada</small><h2>¡Correcto!</h2><p>'+q.why+'</p>'+btn('close',titles[target]+' →','primary'))
 }
 if(mode)return
 if(a==='bike')mount()
 if(a==='jump')m.jump=.18
 if(a==='spin'||a==='flip')requestTrick(m,a)
 if(a==='use')interact()
}
document.addEventListener('click',e=>{let a=e.target.closest('button')?.dataset.do;if(a)action(a)})
window.onkeydown=e=>{
 if(e.repeat)return
 if(e.code==='Escape'&&mode)return close()
 if(e.code==='KeyM')return mode?close():phone()
 if(mode)return
 if(e.code==='Space')e.preventDefault()
 keys.add(e.code);action(({KeyT:'practice',KeyF:'flip',KeyX:'spin',KeyE:'use',KeyB:'bike',Space:'jump'})[e.code])
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>keys.clear()
let drag
$('#world').onpointerdown=e=>{drag=e.clientX;e.target.setPointerCapture(e.pointerId)}
$('#world').onpointermove=e=>{if(drag!==undefined){yaw-=(e.clientX-drag)*.008;drag=e.clientX}}
$('#world').onlostpointercapture=()=>drag=undefined
document.querySelectorAll('[data-key]').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
})
const clamp=T.MathUtils.clamp,down=(...a)=>Number(a.some(k=>keys.has(k)))
const colliders=[...walls,[2,6,.35,.35]]
const skid=new T.InstancedMesh(new T.BoxGeometry(.1,.012,.34),new T.MeshBasicMaterial({color:0x374151}),90)
skid.frustumCulled=false;skid.count=0;scene.add(skid)
const stamp=new T.Object3D(),pivot=new T.Vector3()
let mark=0,camHeight=0,skidDist=0
function score(name,points){
 if(!points){toast('Giro incompleto · intenta antes');return}
 if(m.style>(state.record||0)){state.record=m.style;save()}
}
function move(dt){
 yaw+=(down('KeyQ')-down('KeyR'))*dt*2.35
 const forward=down('KeyW','ArrowUp')
 const lateral=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
 const x=lateral||(mobile.active||forward||auto?mobile.x:0),z=down('KeyS','ArrowDown')-(forward||auto?1:0)||mobile.z
 const sprint=trial?1:down('ShiftLeft','ShiftRight'),cs=Math.cos(yaw),sn=Math.sin(yaw)
 const airborne=!m.ground,launched=m.launch,trick=m.trick
 tick(m,pos,{ride,x,z,yaw,sprint,drift:down('KeyC')},dt,colliders,score)
 if(trial){
  if(state.stage===1){
   if(m.vaultBlock===blocks[0]&&pos.x< -16)clearedFence=true
   if(airborne&&m.ground&&m.lastBlock===blocks[1]&&clearedFence&&(!trick||trick.t>=trick.duration*.93))return finishTrial(true)
   if(pos.x< -23.2||Math.abs(pos.z+35)>3.5)return finishTrial(false)
  }else if(airborne&&m.ground&&launched){
   return finishTrial(trick?.kind===requiredTrick()&&trick.t>=trick.duration*.93)
  }else if(pos.x>42||Math.abs(pos.z+35)>4)return finishTrial(false)
 }
 const speed=Math.hypot(m.vx,m.vz)
 if(m.slide>0&&pos.y<.03){
  skidDist+=speed*dt
  if(skidDist>.14){
   skidDist=0;stamp.position.set(pos.x+.68*Math.sin(m.angle),.041,pos.z+.68*Math.cos(m.angle))
   stamp.rotation.y=Math.atan2(m.vx,m.vz);stamp.updateMatrix()
   skid.setMatrixAt(mark++%90,stamp.matrix);skid.count=Math.min(mark,90);skid.instanceMatrix.needsUpdate=true
  }
 }
 if(m.ground)pace+=speed*dt*(ride?1.1:2.16)
 const tuck=m.ground?0:Math.min(1,m.air*7)*(m.trick||m.vault?.95:.5)
 hero.animate(pace,m.ground?Math.min(1,speed/3):.12,ride,tuck,Math.sin(m.land/.18*Math.PI))
 hero.rotation.set(m.tilt+m.flip,m.angle+m.spin,m.bank,'YXZ')
 // Rotate the rider and frame together about their shared centre of mass.
 pivot.set(0,-1.08,0).applyAxisAngle(axis,m.flip).add(up).applyAxisAngle(axis,m.tilt).applyAxisAngle(vertical,m.angle+m.spin)
 hero.position.copy(pos).add(pivot)
 if(ride){bike.position.copy(hero.position);bike.rotation.copy(hero.rotation)}

 walkers.forEach((p,i)=>{
 let t=elapsed*.26+i*7;p.position.set((i%2?1:-1)*(6+i*.24),0,Math.sin(t)*18+2)
 p.rotation.y=Math.cos(t)>0?Math.PI:0;p.animate(elapsed*6,Math.abs(Math.cos(t)))
 })
 rings.forEach((r,i)=>{
 r.visible=state.stage>0&&!state.picked.includes(i)
 const high=i%3===1
 if(r.visible&&(!high||pos.y>.55)&&Math.abs(pos.z-r.position.z)<.77&&Math.abs(pos.x-r.position.x)<1.42){
  state.picked.push(i);state.coins+=high?30:10;m.boost=high?2.3:1.6;save()
  toast(high?'¡Salto perfecto!  +30 créditos':'¡Impulso!  +10 créditos')
 }
 })
 camHeight=T.MathUtils.damp(camHeight,pos.y,7,dt)
 const back=cam.aspect<1&&!trial?7.6:ride?6.6:5.7
 let len=back
 for(let [delta,dir] of [[14.8-pos.x,sn],[14.8+pos.x,-sn],[27.7-pos.z,cs]]){
 if(dir>0&&pos.z>-22.5)len=Math.min(len,delta/dir)
 }
 let eye=3.55+camHeight*.84+(back-len)*.32
 for(const block of blocks){
  const u=clamp((block.x-pos.x)*sn+(block.z-pos.z)*cs,0,len)
  if(Math.abs(pos.x+sn*u-block.x)<block.w/2+.5&&Math.abs(pos.z+cs*u-block.z)<block.d/2+.5)
   eye=Math.max(eye,block.h+1.5)
 }
 cam.position.set(pos.x+sn*len,eye,pos.z+cs*len)
 cam.lookAt(pos.x-sn*2.5,1.65+camHeight*.84,pos.z-cs*2.5)
 cam.fov=T.MathUtils.damp(cam.fov,63+speed*.47+(m.boost>0?5:0),5,dt);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
const map=$('#map canvas').getContext('2d')
function update(){
 let [x,z]=loc[target],d=dist(loc[target])
 marker.position.set(x,.04,z)
 let pin=$('#pin'),pt=new T.Vector3(x,2.85,z).project(cam)
 pin.style.left=clamp((pt.x+1)*innerWidth/2,75,innerWidth-75)+'px'
 pin.style.top=clamp((1-pt.y)*innerHeight/2,155,innerHeight*.66)+'px'
 pin.hidden=Math.abs(pos.x)>13&&pos.z< -23||pt.z>1||d<2.9
 pin.textContent=names[target]+' · '+Math.round(d)+' m'
 const styleZone=pos.z< -23&&Math.abs(pos.x)>10
 $('#task small').textContent=styleZone?'Freestyle  /  Récord '+(state.record||0)+' pts':'01  /  El contenedor perdido'
 $('#objective').textContent=styleZone?(ride?'BMX · Puerto':'Parkour · Puerto'):titles[target]
 $('#sub').textContent=styleZone?(ride?'F / X en vuelo · C en curva':'Espacio para saltar y rebotar'):(target===5?'Recreativos':state.stage?'Números reales · '+(state.stage-1)+'/3':'Porta do Sol')+'  ·  '+Math.round(d)+' m'
 $('#wallet').textContent='◈ '+state.coins
 $('#map span').textContent=pos.z< -22?'Porto de Vigo':'Porta do Sol'
 near=dist(loc[5])<2.9?'arcade':dist(loc[state.stage])<3.25?'mission':!ride&&pos.distanceTo(bike.position)<2.2?'bike':''
 $('#action').hidden=!near
 $('#action').textContent='E · '+(near==='arcade'?'Jugar a ÓRBITA':near==='bike'?'Montar en bici':titles[state.stage])
 $('#run').hidden=!trial
 $('#run').textContent=auto?'Detener avance':'Avance automático'
 if(state.pending){
  $('#task small').textContent='Prueba '+state.stage+' / 2 · Misión'
  $('#objective').textContent=state.stage===1?'Parkour · Primera plataforma':'BMX · '+trickName()
  $('#sub').textContent=!trial?'Retoma la prueba para avanzar':state.stage===1?(clearedFence?'Salta al primer bloque':'Avanza hasta pasar la valla'):(m.launch?'¡Ahora! '+trickName():'Despega sin pulsar salto')
  $('#action').dataset.do='use'
  if(trial||near!=='arcade'){
   $('#action').hidden=false
   $('#action').dataset.do=trial?'trial':'use'
   $('#action').textContent=trial?'↻ Reiniciar':'E · Retomar prueba'
   pin.hidden=true
  }
 }else $('#action').dataset.do='use'
 const combo=$('#combo')
 combo.hidden=!(m.ttl||m.trick||m.slide||m.launch)
 combo.textContent=m.slide?'Derrape · '+m.slide.toFixed(1)+' m':m.trick?(m.trick.kind==='flip'?'Mortal atrás':'Giro 360°')+' · '+Math.round(Math.min(1,m.trick.t/m.trick.duration)*360)+'°':m.launch?'¡En vuelo!  F / X':m.label+'  ×'+m.chain+'   ·   '+m.style+' pts'
 combo.style.setProperty('--time',m.ttl/4.5*100+'%')
 $('#speed').hidden=!ride;$('#speed').textContent='🚲  '+Math.round(Math.hypot(m.vx,m.vz)*3.6)+' km/h'
 map.fillStyle='#153144';map.fillRect(0,0,300,300)
 map.save();map.translate(150,150);map.rotate(yaw);map.scale(5,5);map.translate(-pos.x,-pos.z)
 map.fillStyle='#268ba5';map.fillRect(-90,-120,180,75)
 map.fillStyle='#61717b';map.fillRect(-15,-45,30,73);map.fillRect(-73,-45,146,22)
 map.fillStyle="#ff8d29";for(const r of ramps)map.fillRect(r.x-1.6,r.z-1.6,3.2,3.2)
 map.fillStyle="#23e6be";for(const b of blocks)map.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)
 map.fillStyle='#334754';for(let [x,z,w,d] of walls)map.fillRect(x-w,z-d,w*2,d*2)
 function dot(x,z,c,r){map.fillStyle=c;map.beginPath();map.arc(x,z,r,0,7);map.fill()}
 rings.filter(r=>r.visible).forEach(r=>dot(r.position.x,r.position.z,r.position.y>2?'#00e5e3':'#ffdd24',.65))
 dot(13,-7,'#e494ff',1.45)
 let f=Math.min(1,26/d);dot(pos.x+(x-pos.x)*f,pos.z+(z-pos.z)*f,'#ffde36',1.8)
 map.restore();map.fillStyle='white';map.beginPath();map.moveTo(150,131);map.lineTo(163,165);map.lineTo(150,159);map.lineTo(137,165);map.fill()
}
function frame(t){
 requestAnimationFrame(frame)
 if(mode)return
 let dt=Math.min(.09,(t-last)/1000);last=t;elapsed+=dt
 do{move(Math.min(.016,dt));dt-=.016}while(dt>0&&!mode)
 update();render()
}
requestAnimationFrame(frame)



