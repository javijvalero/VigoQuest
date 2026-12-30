import {ramps,blocks} from './freestyle.js'
import * as T from 'three'
export const scene=new T.Scene(),cam=new T.PerspectiveCamera(59,1,.08,350)
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#world'),antialias:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
scene.background=new T.Color(0x84cff8);scene.fog=new T.Fog(0xc8ebff,43,145)
const sun=new T.DirectionalLight(0xffefd7,2.25)
scene.add(new T.HemisphereLight(0xfffaff,0xffdbcd,1.67),sun)
sun.position.set(-34,55,-22);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-48,right:48,bottom:-50,top:50,far:150})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.035
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)}
window.onresize=resize;resize()
export const render=()=>renderer.render(scene,cam)
export function group(p,x=0,y=0,z=0){let m=new T.Group();p.add(m);m.position.set(x,y,z);return m}
const city=group(scene),cube=new T.BoxGeometry(),ball=new T.DodecahedronGeometry(.5),tube=new T.CylinderGeometry(.5,.5,1,10),materials=new Map()
function make(p,geo,c,x,y,z,w,h,d){
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,flatShading:true}))
 let m=new T.Mesh(geo,materials.get(c));p.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;return m
}
export const box=(p,...args)=>make(p,cube,...args),oval=(p,...args)=>make(p,ball,...args)
function pole(p,c,x,y,z,w,h){return make(p,tube,c,x,y,z,w,h,w)}
function line(p,c,a,b,d){
 let v=new T.Vector3(...a),end=new T.Vector3(...b),m=pole(p,c,...v.clone().lerp(end,.5).toArray(),d,v.distanceTo(end))
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(v).normalize());return m
}
export function sign(p,text,c,bg,x,y,z,w,h,ang=0){
 let cv=document.createElement('canvas');cv.width=768;cv.height=160
 let g=cv.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,768,160);g.fillStyle=c;g.textAlign='center';g.font='900 100px Arial';g.fillText(text,384,116,720)
 let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}));p.add(m);m.position.set(x,y,z);m.rotation.y=ang;return m
}
export const walls=[]
const wall=(x,z,w,d)=>walls.push([x,z,w/2,d/2])
const dark=0x203147,cream=0xfff2d5,red=0xe65635,teal=0x008887,yellow=0xffbf13,glass=0x356789,white=0xfffafa
let seed=175
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
box(city,0x219ec1,0,-.8,-73,260,1,200)
for(let i=0;i<190;i++)box(city,0x85e2e8,rand()*144-72,-.285,-48-rand()*45,rand()*4,.015,.11)
for(let i=0;i<35;i++){
 oval(city,0x489391,rand()*170-85,-2,-90-rand()*19,35,10+rand()*22,32)
 oval(city,white,rand()*170-85,22+rand()*19,-80-rand()*28,20,5,8)
}
for(let i=0;i<4;i++){
 let x=i*18-26,z=-56-rand()*12
 box(city,white,x,0,z,6,1,2);box(city,red,x,.45,z,6,.2,2)
 pole(city,dark,x,4,z,.1,8)
 for(let j=0;j<7;j++)box(city,cream,x+1-j*.14,1.5+j*.88,z,2-j*.28,.89,.09)
}
box(city,0xd6c6ae,0,-.26,3,33,.52,52)
box(city,0x8c9ca3,0,-.26,-34,146,.52,23)
for(let i=-16;i<=16;i+=2)box(city,0xb6aaa0,i,.001,3,.023,.002,52)
for(let i=-22;i<29;i+=2)box(city,0xb6aaa0,0,.001,i,33,.002,.023)
for(let s of [-1,1]){
 box(city,0xa5998c,s*8,.006,3,.55,.01,52)
 box(city,cream,s*8,.013,3,.14,.01,52)
 for(let j=-28;j<30;j+=3)box(city,yellow,j,.01,-44,2,.02,.25)
}
const shops=['LIBRARÍA','CAFÉ · SOL','A RÍA','PANADARÍA','VIGO','FLORES','ARCADE','MERCADO','ATLÁNTICO','BICIS']
function building(x,z,rot,i){
 let p=group(city,x,0,z);p.rotation.y=rot
 const arcade=i===6,N=3+i%3,h=4+N*3,c=[0xe8a97e,0xffdc98,0xf2e5cf,0xda8267,0x9bc7be][i%5],accent=[teal,red,dark,0x2881af][i%4]
 box(p,c,0,h/2,-4,9.96,h,8)
 box(p,0xb84d30,0,h+.64,-4,9.8,1.2,7)
 for(let j=0;j<3;j++)box(p,cream,0,h+j*.18,-4,10+.16*j,.17,8.35+j*.17)
 for(let x of [-4.7,4.7])box(p,cream,x,h/2,0,.5,h,.32)
 for(let f=0;f<N;f++){
 let y=5.5+f*3
 box(p,cream,0,y-1.25,0,10,.18,.42)
 for(let a of [-3,0,3]){
 box(p,cream,a,y,0,2.05,2.45,.3)
 box(p,glass,a,y,.16,1.68,2.15,.12)
 box(p,cream,a,y,.25,.085,2.17,.08);box(p,cream,a,y+.34,.25,1.66,.08,.08)
 if((i+f)%2===0){
 box(p,cream,a,y-1.1,.42,2.34,.16,1)
 for(let k=-4;k<=4;k++)box(p,dark,a+k*.26,y-.65,.88,.045,.85,.045)
 box(p,dark,a,y-.24,.88,2.25,.075,.08)
 }else box(p,cream,a,y+1.23,.16,2.3,.15,.4)
 }}
 box(p,arcade?0x271643:dark,0,1.9,.1,9.1,3.8,.22)
 for(let a of [-3,0,3])box(p,arcade?0x6532aa:glass,a,1.42,.23,2.58,2.8,.1)
 if(!arcade)for(let k=-7;k<=7;k++)box(p,k%2?accent:cream,k*.59,2.88,.75,.59,.19,1.3).rotation.x=.29
 else for(let a of [-4,4])box(p,0xff39c5,a,1.6,.38,.17,3.2,.19)
 sign(p,shops[i]||'PORTA DO SOL','#fff',arcade?'#9a24ec':'#172a3d',0,3.51,.3,6,.86)
}
for(let s of [-1,1])for(let i=0;i<5;i++)building(15*s,-17+i*10,-s*Math.PI/2,i+(s>0?5:0))
for(let i=0;i<3;i++)building(-10+i*10,28,Math.PI,10)
for(let s of [-1,1])for(let z of [-18,-11,0,12,23]){
 let x=10*s
 wall(x,z,1.5,1.5);pole(city,0x684636,x,1.9,z,.45,3.8)
 pole(city,0xaf9380,x,.25,z,1.7,.5)
 for(let j=0;j<8;j++)oval(city,[0x479041,0x83b83f,0x377c46,0x6da534][j%4],x+rand()*2-1,4+rand()*2,z+rand()*2-1,3,3,3)
 let a=x*.81
 pole(city,dark,a,2.1,z-2,.12,4.2);oval(city,cream,a,4.35,z-2,.66,.85,.66)
 wall(a,z-2,.2,.2)
 if(z!==-11){
 box(city,0x985434,x,.55,z+2.3,1,.18,2.8)
 box(city,0x985434,x+s*.48,1,z+2.3,.14,.65,2.8)
 for(let k of [-1,1])box(city,dark,x,.25,z+2.3+k,.6,.5,.18)
 wall(x,z+2.3,1,2.8)
 }}
// O Sireno
const sir=group(city,-4,0,0),bronze=0x285858
wall(-4,0,3,2)
box(sir,0xbbafa4,0,.2,0,3,.4,2)
for(let x of [-.65,.65])box(sir,0x898581,x,3.95,0,.61,7.8,.73)
oval(sir,bronze,0,8,0,3.6,.91,.85)
oval(sir,bronze,1.37,8.42,0,.8,.88,.73)
for(let z of [-.38,.38]){
 line(sir,bronze,[.76,8,z],[1.84,8.29,z],.18)
 line(sir,bronze,[-1.42,8,0],[-2.25,8.85,z],.45)
}
sign(sir,'O SIRENO','white','#333c46',0,.78,.47,1.98,.43)
for(let s of [-1,1]){
 for(let i=0;i<4;i++){
 const x=s*(16+i%2*7),z=-26-Math.floor(i/2)*6
 wall(x,z,6.2,3)
 box(city,[red,teal,0x33569c,yellow][i],x,1.5,z,6.2,3,3)
 for(let j=-14;j<=14;j++)box(city,dark,x+j*.21,1.5,z+1.51,.04,2.85,.04)
 }
 const x=s*24
 wall(x,-39,3,3);box(city,yellow,x,8,-39,1.4,16,1.5)
 box(city,yellow,x-s*4,15,-39,22,1,1)
 line(city,dark,[x,19,-39],[x-s*14,15,-39],.12)
 box(city,yellow,x,17,-39,.6,4,.6)
 box(city,dark,x-s*13,12,-39,.08,6,.08)
 box(city,red,x-s*13,9,-39,.72,.72,.72)
}
export const loc=[[2,6],[-5,-12],[6,-26],[-6,-35],[7,-41],[13,-7]]
for(let [i,label] of ['LEO','01 · SEÑAL','02 · LECTOR','03 · CARGA','ENTREGA','ÓRBITA'].entries()){
 let [x,z]=loc[i]
 if(i===0)continue
 if(i===5){
 box(city,dark,x,1,z,1.4,2,1.1)
 sign(city,'ÓRBITA','#95fff8','#6019a8',x-.72,1.68,z,1.08,.38,-Math.PI/2)
 box(city,0x26e8ed,x-.73,1.16,z,.1,.58,.82)
 }else{
 let w=i===3?4:1.55
 box(city,dark,x,1,z,w,2,1.4)
 box(city,i===3?red:teal,x,1.04,z+.01,w-.14,1.77,1.41)
 sign(city,label,'#fff','#152439',x,1.35,z+.73,w-.12,.42)
 box(city,yellow,x,.67,z+.74,.79,.14,.09)
 }
 wall(x,z,i===3?4:1.55,1.45)
}
// Freestyle quay and street obstacles
for(let s of [-1,1]){
 const c=s===1?0xff8222:0x00bfa7
  for(let i=0;i<8;i++){
  const phi=i*Math.PI/4
  box(city,c,s*63+5*Math.sin(phi),.012,-34+5*Math.cos(phi),2,.018,.2).rotation.y=phi
 }
 for(let z of [-32.85,-37.15])box(city,c,35*s,.016,z,42,.024,.13)
 for(let j=0;j<28;j++){
  box(city,j%2?dark:c,s*(18+j*2),.27,-45,1.98,.54,.32)
  if(j%4===0){
   pole(city,dark,s*(18+j*2),2.15,-45,.09,4.3)
   box(city,c,s*(18+j*2),3.3,-45,1.32,1.87,.1)
  }
 }
 for(let z of [-32.35,-37.65])pole(city,dark,14*s,2.4,z,.15,4.8)
 sign(city,s===1?'BMX  //  VIGO':'PARKOUR','#fff',s===1?'#e65312':'#00796c',14*s,4.35,-35,5.55,1.05,-s*Math.PI/2)
 for(let j=0;j<9;j++)box(city,j%2?cream:dark,14*s,.02,-37+j*.5,.64,.03,.5)
}
for(const b of blocks){
 const {x,z,w,d,h}=b
 box(city,dark,x,h/2,z,w,h,d)
 box(city,0x04c9aa,x,h-.12,z,w+.02,.235,d+.02)
 box(city,0x1e6170,x,h+.005,z,w-.25,.01,d-.25)
 for(let s of [-1,1])for(let i=0;i<5;i++)
  box(city,0x337488,x+s*w/2,h*.4,z+(i-2)*d*.16,.04,h*.58,.07)
}
for(const r of ramps){
 const base=group(city,r.x,0,r.z)
 base.rotation.y=Math.atan2(-r.dx,-r.dz)
 const a=Math.atan2(r.h,r.length),len=Math.hypot(r.h,r.length)
 const deck=group(base,0,r.h/2,0);deck.rotation.x=a
 box(deck,0x25354b,0,-.091,0,r.width,.18,len)
 for(let s of [-1,1]){
  box(deck,0xff8215,s*(r.width/2-.09),.01,0,.18,.04,len)
  for(let i=0;i<3;i++)box(deck,0xffcb22,s*.39,.018,(i-1)*1.07,.99,.028,.22).rotation.y=-s*.59
  for(let j=1;j<=6;j++)box(base,0xcc4b21,s*(r.width/2-.14),r.h*j/12,r.length*(.5-j/6),.14,r.h*j/6,.14)
 }
 box(base,dark,0,r.h*.46,-r.length/2,r.width,r.h*.92,.12)
}


city.updateMatrixWorld()
for(let geo of [cube,tube,ball]){
 let items=[]
 city.traverse(m=>{if(m.geometry===geo)items.push(m)})
 let batch=new T.InstancedMesh(geo,new T.MeshStandardMaterial({flatShading:true}),items.length)
 items.forEach((m,i)=>{batch.setMatrixAt(i,m.matrixWorld);batch.setColorAt(i,m.material.color);m.removeFromParent()})
 batch.castShadow=batch.receiveShadow=true;scene.add(batch)
}
export function person(x,z,c,player=false){
 let p=group(scene,x,0,z),body=group(p,0,.92,0),skin=0xbc7047,legs=[],arms=[]
 oval(body,c,0,.34,0,.78,.92,.52)
 oval(body,c,0,.68,.1,.78,.28,.66)
 box(body,skin,0,.96,0,.52,.52,.5)
 box(body,0x382730,0,1.22,0,.61,.23,.57)
 box(body,0x382730,0,1.08,.18,.61,.34,.24)
 for(let s of [-1,1]){
 let l=group(p,s*.157,.92,0),a=group(body,s*.38,.59,0)
 legs.push(l);arms.push(a)
  const knee=group(l,0,-.4,0)
 box(l,dark,0,-.21,0,.26,.42,.29)
 box(knee,dark,0,-.195,0,.26,.41,.29)
 l.knee=knee
 box(knee,white,0,-.42,-.07,.29,.19,.44)
 box(knee,0x292945,0,-.48,-.07,.3,.06,.45)
 box(a,c,0,-.24,0,.205,.57,.27);oval(a,skin,0,-.57,0,.21,.25,.23)
 box(body,dark,s*.12,.97,-.26,.058,.075,.03)
 }
 if(player){
 box(body,teal,0,.36,.33,.56,.67,.26);box(body,dark,0,.25,.49,.5,.3,.1)
 box(body,cream,0,.51,.47,.21,.1,.03)
 for(let s of [-1,1])box(body,dark,s*.31,1,0,.13,.28,.27)
 box(body,red,0,1.35,0,.66,.17,.64);box(body,red,0,1.28,-.35,.67,.06,.36)
 }
 p.animate=(t,k,bike,tuck=0,land=0)=>{
 body.position.y=-land*.18-tuck*.1+(bike?1.09:.92)+Math.abs(Math.sin(t))*.055*k
 body.rotation.x=bike?-.32-tuck*.24:-.1*k-tuck*.51-land*.4
 legs.forEach((l,i)=>{let v=Math.sin(t+i*Math.PI)*k;l.rotation.x=bike?1.04+v*.44:v*.72+tuck*1.25
 l.knee.rotation.x=bike?-1.49-v*.14:-tuck*1.38-Math.max(0,-v)*.55
 l.position.y=bike?1.08:.92-land*.12;arms[i].rotation.x=bike?1.31:-v*.6+tuck*1.5})
 }
 return p
}
export const hero=person(0,16,yellow,true),leo=person(2,6,teal),bike=group(scene,-2,0,11)
leo.rotation.y=Math.PI
export const walkers=[red,teal,0x9752ab,0x215bac,0xd76b31,0xb33567].map(c=>person(0,0,c))
for(let z of [-.69,.69]){
 const tyre=new T.Mesh(new T.TorusGeometry(.355,.059,8,24),materials.get(dark));bike.add(tyre);tyre.rotation.y=Math.PI/2;tyre.position.set(0,.415,z)
 for(let j=0;j<4;j++)box(bike,white,0,.415,z,.02,.69,.018).rotation.x=j*Math.PI/4
 for(let y of [.4,.96])line(bike,red,[0,.415,z],[0,y,0],.09)
}
line(bike,red,[0,.41,-.69],[0,1.34,-.56],.09);box(bike,dark,0,1.34,-.56,.86,.08,.08)
pole(bike,dark,0,.72,0,.08,.7);box(bike,dark,0,1,0,.26,.1,.39)
export const rings=[[-1,1],[-3,-7],[0,-18],[4,-23],[0,-30],[1,-38]].map(([x,z])=>{
 let r=new T.Mesh(new T.TorusGeometry(1.38,.085,6,32),new T.MeshBasicMaterial({color:0xffdd24}));scene.add(r);r.position.set(x,1.45,z);return r
})
export const marker=new T.Mesh(new T.RingGeometry(1.78,1.94,48),new T.MeshBasicMaterial({color:0xffd21e,side:T.DoubleSide}))
marker.rotation.x=-Math.PI/2;scene.add(marker)


