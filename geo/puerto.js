import {profile as state,save,reward} from './perfil.js'
import {retos} from '../retos.js'
import {elevation} from './terreno.js'
export const dockZ=-188
const ramp={x:-97,z:dockZ,dx:1,dz:0,length:5,width:4,h:2.1}
const block={x:-112,h:6.08}
export function dockFloor(x,z){
 if(Math.abs(z-dockZ)>2)return null
 if(Math.abs(x-block.x)<2)return {h:block.h,block}
 if(Math.abs(x+119)<.39)return {h:5.76,fence:true}
 if(Math.abs(x-ramp.x)<=2.5)return {h:5+(x+99.5)*.42,ramp}
 return null
}
export function dockObjects({scene,box,group,oval}){
 const deck=group(scene,0,5,dockZ)
 for(let i=0;i<32;i++)for(const d of [-2.26,2.26])box(deck,0xffd849,-126+i*1.35,.04,d,.86,.06,.12)
 box(deck,0x087558,-112,.48,0,4,.98,4)
 box(deck,0x4bfab1,-112,1,0,4,.16,4)
 for(const z of [-1.6,1.6])box(deck,0x213451,-119,.36,z,.14,.72,.14)
 box(deck,0xffce36,-119,.65,0,.76,.22,4)
 box(deck,0xff7629,-97,.92,0,5.43,.24,4).rotation.z=Math.atan(.42)
 for(let j=0;j<10;j++)box(deck,0x9b371f,-99.25+.5*j,(j+.5)*.105,0,.5,(j+.5)*.21,3.98)
 for(const [x,z,c] of [[-73,-193,0xcd492c],[-81,-193,0x105783],[-66,-182,0x28a38e]]){
  const y=elevation(x,z)
  box(scene,c,x,y+1.4,z,6,2.8,2.5)
  for(let i=-5;i<=5;i++)for(const s of [-1,1])box(scene,c,x+i*.51,y+1.4,z+s*1.26,.15,2.7,.11)
 }
 const leo=group(scene,-128,elevation(-128,-190),-190)
 box(leo,0xffb400,0,1.07,0,.64,.78,.42)
 for(const i of [-1,1])box(leo,0x172b43,i*.17,.38,0,.26,.78,.34)
 oval(leo,0xd1936a,0,1.68,0,.46,.54,.48)
 box(leo,0xffbe15,0,1.91,.02,.56,.14,.61)
 const arcade=group(scene,-151,elevation(-151,118),118)
 arcade.rotation.y=1.6
 box(arcade,0x43178d,0,1.12,0,1.42,2.3,.96)
 box(arcade,0x11142e,0,1.43,.5,1.24,1.04,.08)
 box(arcade,0x42ffdf,0,2.1,.5,1.31,.19,.12)
 box(arcade,0x7026bb,0,.9,.61,1.42,.15,.6)
 for(let j=0;j<3;j++)oval(arcade,0xffcb29,j*.19,.99,.73,.11,.08,.11)
 oval(arcade,0xff4468,-.4,1.11,.7,.2,.26,.2)
 for(let j=-2;j<=2;j++)box(arcade,0x52eedd,j*.17,1.27+.14*(2-Math.abs(j)),.559,.15,.16,.03)
}
export function cargo({menu,begin}){
 const $=s=>document.querySelector(s)
 const button=(id,text)=>'<button class="gold" id="'+id+'">'+text+'</button>'
 const q=retos(state.id)[state.stage-1]
 const park=state.stage===1
 if(state.stage===0){
  menu('<small>Leo · Puerto de Vigo</small><h2>El contenedor perdido</h2><p>Recupera la antena con parkour, activa el lector en BMX e identifica la carga. Lleva el albarán hasta la marca de entrega.</p>'+button('accept','Aceptar · 500 CR + clave'))
  $('#accept').onclick=()=>{state.stage=1;save();cargo({menu,begin})}
  return
 }
 if(state.stage===4){
  menu('<small>Albarán en el inventario</small><h2>Entrega en el muelle</h2><p>Sigue recto hasta el marcador amarillo.</p>'+button('deliver','Llevar el albarán'))
  $('#deliver').onclick=()=>begin('deliver')
  return
 }
 function brief(){
  const trick=q.yes.includes('⁻')?'flip':'spin'
  menu('<small>Leo · Prueba '+state.stage+' / 2</small><h2>'+(park?'Recupera la antena':'Activa el lector')+'</h2><p>'+q.why+'</p><p>'+(park?'Pulsa Avanzar. Pasarás la valla amarilla automáticamente. Al ver «¡Salta!» pulsa Saltar o Espacio y aterriza sobre el bloque verde.':'Pulsa Avanzar para salir en bici. Exponente positivo significa giro de 360° y negativo, mortal. Al salir por la rampa naranja haz un <b>'+(trick==='spin'?'360° (X)':'mortal (F)')+'</b> y aterriza.')+'</p>'+button('trial','Empezar prueba'))
  $('#trial').onclick=()=>begin(park?'park':trick)
 }
 if(state.pending)return brief()
 menu('<small>Terminal '+state.stage+' / 3 · '+q.title+'</small><h2>'+q.question+'</h2><p>'+q.rule+'</p>'+q.options.map((o,i)=>'<button data-option="'+i+'">'+o+'</button>').join('')+'<p id="feedback" aria-live="polite"></p>')
 document.querySelectorAll('[data-option]').forEach((el,i)=>el.onclick=()=>{
  if(q.options[i]!==q.yes){$('#feedback').textContent=q.hint;return}
  if(state.stage===3){state.stage=4;save();cargo({menu,begin})}
  else {state.pending=true;save();brief()}
 })
}
export function completeTrial(ok,show,menu){
 if(!ok){
  menu('<small>Respuesta guardada</small><h2>Prueba pendiente</h2><p>Prueba otra vez. Puedes cambiar de misión desde el móvil.</p><button class="gold" id="retry">Reintentar</button>')
  document.querySelector('#retry').onclick=show
 }else if(state.stage===4){
  reward(2)
  menu('<small>Entrega completada · +500 CR</small><h2>¡Albarán entregado!</h2><p>Clave guardada en el inventario <b>'+state.codes.at(-1)+'</b></p>')
 }else{
  state.pending=false;state.stage++;save()
  menu('<small>Prueba completada</small><h2>'+(state.stage===2?'Antena recuperada':'Lector activado')+'</h2><button class="gold" id="nextCargo">Siguiente terminal</button>')
  document.querySelector('#nextCargo').onclick=show
 }
}
