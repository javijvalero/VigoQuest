// Touch and motion input remain local. The pad takes priority over tilt.
export function mobileControls(pad,notify){
 const cap=v=>Math.max(-1,Math.min(1,v))
 const dead=v=>Math.sign(v)*cap(Math.max(0,Math.abs(v)-.15)/.85)
 const stick=pad.firstElementChild
 let pointer=null,x=0,z=0,tilt=0,enabled=false,zero=null,last=0,angle=null,timer,gen=0
 function drag(e){
  if(e.pointerId!==pointer)return
  const b=pad.getBoundingClientRect(),r=b.width*.33
  let dx=(e.clientX-b.left-b.width/2)/r,dz=(e.clientY-b.top-b.height/2)/r
  const len=Math.max(1,Math.hypot(dx,dz))
  x=dead(dx/len);z=dead(dz/len)
  stick.style.transform='translate('+dx/len*r+'px,'+dz/len*r+'px)'
 }
 function clear(){pointer=null;x=z=0;stick.style.transform=''}
 pad.onpointerdown=e=>{if(pointer!==null)return;pointer=e.pointerId;pad.setPointerCapture(pointer);drag(e)}
 pad.onpointermove=drag
 pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=e=>{if(pointer===e.pointerId)clear()}
 window.addEventListener('blur',clear)
 function stop(){
  gen++;enabled=false;zero=null;tilt=0;clearTimeout(timer)
  window.removeEventListener('devicemotion',motion)
 }
 function motion(e){
  const a=e.accelerationIncludingGravity,g=e.rotationRate
  if(!enabled||!Number.isFinite(a?.x)||!Number.isFinite(a?.y))return
  const deg=screen.orientation?.angle??window.orientation??0,rad=deg*Math.PI/180
  const c=Math.cos(rad),s=Math.sin(rad)
  const lateral=a.x*c-a.y*s,now=performance.now()
  if(zero===null||angle!==deg){
   angle=deg;zero=lateral;last=now;tilt=0;clearTimeout(timer);notify('Inclinación calibrada · mantén ▲ para avanzar');return
  }
  const dt=Math.min(.09,(now-last)/1000);last=now
  const rate=(g?.gamma||0)*c+(g?.beta||0)*s
  const blend=Math.exp(-dt/.10)
  tilt=cap((tilt+rate*dt/24)*blend+(lateral-zero)/3.7*(1-blend))
 }
 async function start(){
  stop();const token=gen
  try{
   if(!window.isSecureContext||!window.DeviceMotionEvent)throw Error()
   if(DeviceMotionEvent.requestPermission&&await DeviceMotionEvent.requestPermission()!=='granted')throw Error()
   if(token!==gen)return
   enabled=true;window.addEventListener('devicemotion',motion)
   timer=setTimeout(()=>{if(zero===null){stop();notify('Sin datos de movimiento. Usa el joystick.')}},3500)
  }catch{stop();notify('Sensores no disponibles. Usa el joystick.')}
 }
 return {get enabled(){return enabled},start,stop,clear,
  get x(){return pointer!==null?x:enabled&&performance.now()-last<650?dead(tilt):0},
  get z(){return z},get active(){return pointer!==null}}
}
