import * as T from 'three'
import {elevation} from './terreno.js'

// Centre line in the gap between the municipal footprints, towards Segunda República.
const norm=Math.hypot(.49,1),dx=-.49/norm,dz=1/norm
export const axis=s=>[-120+s*dx,146+s*dz]
const spans=[[0,18],[20,38]]
const cafes=[[-148,104],[-143,106],[-138,108],[-133,110],[-127,112.5],[-121,114.5],[-85,147],[-88.8,145.3]]
const steel=0x304050,red=0xc51f33,cream=0xfff0d2,wood=0xb36a3a
export function plaza(scene){
 const batches=new Map(),fixed=[],cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,16),egg=new T.SphereGeometry(.5,16,12)
 const canopy=new T.CylinderGeometry(.055,.5,1,10)
 const group=new T.Group();scene.add(group)
 // Local contact shadows follow the steep paving using a small transparent mesh.
 const pad=document.createElement('canvas');pad.width=1024;pad.height=512
 const ctx=pad.getContext('2d')
 ctx.scale(10.24,10.24);ctx.translate(165,-98)
 function shade(x,z,r,d,angle){
  ctx.save();ctx.translate(x,z);ctx.rotate(angle);ctx.scale(r,d)
  const ink=ctx.createRadialGradient(0,0,.1,0,0,1)
  ink.addColorStop(0,'#15203395');ink.addColorStop(.8,'#15203366');ink.addColorStop(1,'#15203300')
  ctx.fillStyle=ink;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 for(const [x,z] of cafes)shade(x+.63,z-.25,2.52,2.24,0)
 shade(-98,133.5,5.4,.9,-.36)
 const paving=new T.PlaneGeometry(100,50,100,50)
 paving.rotateX(-Math.PI/2);paving.translate(-115,0,123)
 const points=paving.attributes.position
 for(let j=0;j<points.count;j++)points.setY(j,elevation(points.getX(j),points.getZ(j))+.027)
 const shadows=new T.Mesh(paving,new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(pad),depthWrite:false}))
 group.add(shadows)
 function draw(shape,c,x,y,z,w,h,d,yaw=0,tilt=0,roll=0){
  if(!batches.has(shape))batches.set(shape,[])
  const rot=new T.Quaternion().setFromEuler(new T.Euler(tilt,yaw,roll,'YXZ'))
  batches.get(shape).push([new T.Matrix4().compose(new T.Vector3(x,y,z),rot,new T.Vector3(w,h,d)),new T.Color(c)])
 }
 const box=(...args)=>draw(cube,...args)
 function pole(x,y,z,r,h,c=steel){draw(round,c,x,y+h/2,z,r,h,r)}
 // Twin stone shafts and an original silvery figure looking towards the estuary.
 const X=-101.55,Z=134.82,Y=elevation(X,Z)
 fixed.push([X,Z,1.22,15])
 box(0x98948a,X,Y+.03,Z,2.85,.29,1.43,-.45)
 for(const i of [-1,1]){
  const x=X+i*.57,z=Z+i*.28
  box(0x465161,x,Y+5.25,z,.91,10.6,1.02,-.45)
  for(let j=1;j<6;j++)box(0x273440,x,Y+j*1.76,z,.925,.025,1.04,-.45)
 }
 const metal=new T.MeshStandardMaterial({color:0xbac6c8,metalness:.27,roughness:.38,flatShading:true})
 function skin(points,r){
  const curve=new T.CatmullRomCurve3(points.map(([u,v,w])=>new T.Vector3(X+.89*u-.45*w,Y+10.53+v,Z+.45*u+.89*w)))
  group.add(new T.Mesh(new T.TubeGeometry(curve,18,r,8),metal))
 }
 draw(egg,0xbac6c8,X,Y+11.05,Z,1.65,1.15,3.8,-.47,-.15)
 skin([[0,.32,1],[0,.4,2],[0,1,2.9]],.4)
 for(const i of [-1,1]){
  skin([[0,.99,2.8],[i*.55,1.15,3.25],[i*1.06,1.56,3.67]],.23)
  skin([[i*.45,.67,-1.2],[i*.85,.35,-.65],[i*.58,.56,.58]],.18)
 }
 skin([[0,.55,-1],[0,.95,-1.52],[0,1.58,-1.77]],.45)
 draw(egg,0xc0caca,X+.82,Y+12.49,Z-1.6,1.07,1.36,1.08,-.47)
 draw(egg,0x939fa1,X+1.06,Y+12.48,Z-2.05,.21,.36,.33,-.47)
 for(const i of [-1,1])draw(egg,steel,X+1.04+i*.19,Y+12.65,Z-2.01+i*.1,.106,.08,.105)
 // Café furniture kept clear of the two mission paths.
 for(const [x,z] of cafes){
  const y=elevation(x,z)
  fixed.push([x,z,1.47,2.9])
  pole(x,y,z,.09,2.8,wood)
  draw(canopy,cream,x,y+2.64,z,4.4,.65,4.4)
  draw(round,0xdbc69e,x,y+2.29,z,4.39,.11,4.39)
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
   const u=x+Math.sin(a),v=z+Math.cos(a),b=elevation(u,v)
   box(wood,u,b+.47,v,.49,.09,.48,a)
   box(wood,u+.2*Math.sin(a),b+.77,v+.2*Math.cos(a),.48,.36,.07,a)
   for(const i of [-1,1])for(const j of [-1,1])box(steel,u+.18*(i*Math.cos(a)+j*Math.sin(a)),b+.22,v+.18*(j*Math.cos(a)-i*Math.sin(a)),.043,.57,.043)
  }
  pole(x,y+.76,z,1.22,.09,cream)
 }
 for(const [x,z] of [[-105,135],[-142,126],[-153,110],[-91,134]]){
  const y=elevation(x,z)
  shade(x+.2,z,2.1,.69,.39)
  for(let j=-4;j<=4;j++){
   const u=x+j*.39,v=z+j*.16
   fixed.push([u,v,.4,.52])
   box(wood,u,y+.48,v,.364,.13,.95,-.39)
  }
  for(const i of [-1,1])box(steel,x+i,y+.13,z+i*.41,.24,.63,.78,-.39)
  pole(x+2.56,elevation(x+2.56,z+1),z+1,.52,.89)
 }
 for(const [x,z] of [[-157,108],[-130,114],[-97,139],[-82,120],[-148,124]]){
  const y=elevation(x,z)
  fixed.push([x,z,.21,6])
  pole(x,y,z,.135,5.8)
  box(steel,x,y+5.85,z,1.3,.14,.39,-.42)
  box(cream,x,y+5.77,z,1.17,.06,.36,-.42)
 }
 // Shopfronts follow the survey edges instead of facing a common compass direction.
 for(const [x,z,u,v,title,tint] of [
  [-133.81,137.07,-120.75,143.34,'ALAMEDA',0x1d343f],[-139.05,134.26,-133.81,137.07,'LIBROS',red],
  [-122.11,110.23,-108.23,114.41,'FARMACIA',0x255649],[-145.1,100.89,-136.17,104.14,'CAFÉ',0x88323a],
  [-130.9,106.47,-123.24,109.74,'A PRAZA',0x164655],[-87.08,114.66,-61.97,121.67,'PORTA DO SOL',0x242e48]]){
  const side=z>130?-1:1,angle=-Math.atan2(v-z,u-x)+(side<0?Math.PI:0),w=Math.hypot(u-x,v-z)
  const X=(x+u)/2,Z=(z+v)/2,Y=elevation(X,Z)
  function local(t,y,b,W,H,D,c){
   box(c,X+Math.cos(angle)*t+Math.sin(angle)*b,Y+y,Z-Math.sin(angle)*t+Math.cos(angle)*b,W,H,D,angle)
  }
  local(0,1.52,.27,w,4.9,.26,0x233d4b)
  for(let j=0;j<=Math.round(w/2);j++)local(w*(j/Math.round(w/2)-.5),1.52,.44,.14,4.9,.18,cream)
  local(0,4,.55,w,.98,.46,tint)
  local(0,3.45,.8,w,.13,1.32,tint)
  const cv=document.createElement('canvas');cv.width=768;cv.height=96
  const g=cv.getContext('2d');g.fillStyle='white';g.textAlign='center';g.font='bold 59px Georgia';g.fillText([...title].join(' '),384,70,710)
  const sign=new T.Mesh(new T.PlaneGeometry(Math.min(w*.9,9),.94),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true}))
  sign.position.set(X+Math.sin(angle)*.8,Y+4,Z+Math.cos(angle)*.8);sign.rotation.y=angle;group.add(sign)
  for(let j=1;j<4;j++)local(0,4.4+j*3.48,.25,w,.18,.66,0xe4d6c1)
 }
 const angle=Math.atan2(dx,dz)
 const level=s=>elevation(...axis(s))+.2
 const steps=[]
 for(const [a,b] of spans){
  for(let s=a;s<b;s+=1){
   const [x,z]=axis(s+.5),y=level(s+.5),slope=-Math.atan(level(s+1)-level(s))
   for(const i of [-1,1]){
    const X=x+dz*i*1.04,Z=z-dx*i*1.04
    box(steel,X,y+.38,Z,.14,1.03,1.35,angle,slope)
    box(0x151d27,X,y+.98,Z,.18,.12,1.38,angle,slope)
    if((s-a)%2===0){
     box(red,X,y+1.56,Z,.14,3.56,.18,angle)
     box(red,x,y+3.26,z,2.2,.15,.18,angle)
    }
   }
   box(0x596675,x,y-.22,z,2,.38,1.35,angle,slope)
  }
  for(let j=0;j<40;j++)steps.push([a,j*.45])
 }
 const moving=new T.InstancedMesh(cube,new T.MeshStandardMaterial({color:0xb1b5b4}),steps.length)
 moving.frustumCulled=false;group.add(moving)
 for(const [shape,list] of batches){
  const mesh=new T.InstancedMesh(shape,new T.MeshStandardMaterial({roughness:.72}),list.length)
  list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  group.add(mesh)
 }
 const mat=new T.Matrix4()
 function animate(t,p){
  group.visible=Math.hypot(p.x+120,p.z-140)<270||p.y>60
  if(!group.visible)return
  steps.forEach(([a,j],i)=>{
   const s=a+(j+t*1.4)%18,[x,z]=axis(s)
   mat.makeRotationY(angle).scale(scale).setPosition(x,level(s)-.1,z)
   moving.setMatrixAt(i,mat)
  })
  moving.instanceMatrix.needsUpdate=true
 }
 const scale=new T.Vector3(1.86,.22,.435)
 function lane(x,z){
  const s=(x+120)*dx+(z-146)*dz,r=(x+120)*dz-(z-146)*dx
  return {s,r,on:s>=0&&s<38&&Math.abs(r)<.97}
 }
 function blocked(x,z,y){
  if(Math.abs(x+120)>60||Math.abs(z-140)>54)return false
  const {s,r}=lane(x,z)
  if(s>.4&&s<37.6&&Math.abs(Math.abs(r)-1.04)<.27)return true
  return fixed.some(([a,b,r,h])=>Math.hypot(x-a,z-b)<r&&y<elevation(a,b)+h)
 }
 const halo=document.createElement('canvas');halo.width=halo.height=64
 const brush=halo.getContext('2d'),fade=brush.createRadialGradient(32,32,1,32,32,32)
 fade.addColorStop(0,'#fff4be');fade.addColorStop(.26,'#ffb8537f');fade.addColorStop(1,'#ff9b2400')
 brush.fillStyle=fade;brush.fillRect(0,0,64,64)
 const aureole=new T.SpriteMaterial({map:new T.CanvasTexture(halo),blending:T.AdditiveBlending,depthWrite:false})
 const lamps=new T.Group();group.add(lamps)
 const glow=new T.MeshBasicMaterial({color:0xffe282})
 for(const [x,z] of [[X,Z],[-120,146],[-140,110]]){
  const ring=new T.Mesh(new T.TorusGeometry(1.7,.065,6,36),glow)
  ring.rotation.x=Math.PI/2;ring.position.set(x,elevation(x,z)+3.6,z);lamps.add(ring)
 }
 const cable=[]
 for(let i=0;i<42;i++){
  const x=-150+i*1.54,z=121+(x+150)*.33
  const bulb=new T.Mesh(egg,glow)
  bulb.position.set(x,elevation(x,z)+5+.7*Math.cos(i*.48),z);bulb.scale.setScalar(.22);lamps.add(bulb)
  cable.push(bulb.position)
  const aura=new T.Sprite(aureole);aura.scale.setScalar(1.5);aura.position.copy(bulb.position);lamps.add(aura)
 }
 lamps.add(new T.Line(new T.BufferGeometry().setFromPoints(cable),new T.LineBasicMaterial({color:steel})))
 lamps.visible=false
 try{lamps.visible=!!localStorage.getItem('vigo-sol-key')}catch{}
 return {animate,blocked,lane,light:on=>lamps.visible=on}
}
