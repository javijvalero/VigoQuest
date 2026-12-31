import * as T from 'three'
export function actors({scene,group,box,oval,line,pole}){
const dark=0x203147,cream=0xfff2d5,red=0xe65635,teal=0x008887,yellow=0xffbf13,white=0xfffafa
function person(x,z,c,player=false){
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
const hero=person(0,16,yellow,true),bike=group(scene,-2,0,11)
const rubber=new T.MeshStandardMaterial({color:dark})
for(let z of [-.69,.69]){
 const tyre=new T.Mesh(new T.TorusGeometry(.355,.059,8,24),rubber);bike.add(tyre);tyre.rotation.y=Math.PI/2;tyre.position.set(0,.415,z)
 for(let j=0;j<4;j++)box(bike,white,0,.415,z,.02,.69,.018).rotation.x=j*Math.PI/4
 for(let y of [.4,.96])line(bike,red,[0,.415,z],[0,y,0],.09)
}
line(bike,red,[0,.41,-.69],[0,1.34,-.56],.09);box(bike,dark,0,1.34,-.56,.86,.08,.08)
pole(bike,dark,0,.72,0,.08,.7);box(bike,dark,0,1,0,.26,.1,.39)
return {hero,bike,person}
}
