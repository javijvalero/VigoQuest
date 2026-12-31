// Coordinates are in metres. A ramp rises along its (dx, dz) axis.
export const ramps=[
 [5,9,0,-1,4,3.2,1.35],[-3,-16,0,-1,4,3,1.55],
 [21,-35,1,0,5,4,2.1],[44,-35,1,0,5,4,1.9],
 [43,-26,-1,0,5,4,1.8],[-44,-26,1,0,5,4,2]
].map(([x,z,dx,dz,length,width,h])=>({x,z,dx,dz,length,width,h}))
export const blocks=[
 [-16,-35,.75,3,.86],[-21,-35,3.6,3.6,1.1],
 [-26,-35,3.6,3.6,2.1],[-31,-35,3.6,3.6,3.1],
 [-36,-36,3.6,3.6,2.4],[-41,-35,3.6,3.6,3.4],
 [-46,-35,4,4,2.5],[-51,-35,4,4,1.4],
 [35,-41,3,3,1], [40,-41,3,3,2], [45,-41,3,3,3],
 [-6,19,3,1,.85],[-6,14,3,3,1.2]
].map(([x,z,w,d,h])=>({x,z,w,d,h}))
export const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
function along(r,x,z){return (x-r.x)*r.dx+(z-r.z)*r.dz+r.length/2}
function across(r,x,z){return Math.abs((x-r.x)*r.dz-(z-r.z)*r.dx)}
export function floor(x,z){
 let h=0,ramp=null,block=null
 for(const r of ramps){
  const u=along(r,x,z)
  if(u>=0&&u<=r.length&&across(r,x,z)<=r.width/2){h=r.h*u/r.length;ramp=r}
 }
 for(const b of blocks)if(Math.abs(x-b.x)<=b.w/2+.18&&Math.abs(z-b.z)<=b.d/2+.18){h=b.h;block=b}
 return {h,ramp,block}
}
export function freshMotion(){
 return {vx:0,vz:0,vy:0,ground:true,grace:.1,jump:0,boost:0,air:0,slide:0,slip:0,tilt:0,bank:0,spin:0,flip:0,queue:'',buffer:0,trick:null,land:0,vault:0,launch:false,style:0,chain:0,ttl:0,label:'',angle:0,wall:0,wallUsed:false,wallX:0,wallZ:0}
}
export function requestTrick(m,name){m.queue=name;m.buffer=.38}
const tau=2*Math.PI
const angleDiff=(to,from)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))
export function tick(m,p,input,dt,walls,award){
 const {ride,x,z,yaw,sprint,drift}=input
 const cs=Math.cos(yaw),sn=Math.sin(yaw),mag=Math.hypot(x,z)
 const ground=input.terrain||floor
 const speed=Math.hypot(m.vx,m.vz),before=ground(p.x,p.z)
 const max=(ride?9+5*sprint:4.7+3*sprint)+(m.boost>0?5:0)
 const tx=(cs*x+sn*z)/Math.max(1,mag)*max,tz=(cs*z-sn*x)/Math.max(1,mag)*max
 const steer=mag?Math.atan2(-tx,-tz):m.angle
 function score(name,amount){
  m.chain=m.ttl>0?Math.min(m.chain+1,5):1;m.ttl=4.5
  m.style+=amount*m.chain;m.label=name;award(name,amount*m.chain)
 }
 for(const key of ['jump','grace','boost','vault','wall','buffer','ttl','land'])m[key]=Math.max(0,m[key]-dt)
 if(!m.ttl){m.style=0;m.chain=0;m.label=''}
 if(m.ground)m.grace=.105
 if(m.jump&&m.grace){
  m.vy=ride?7.2:8.45;m.jump=m.grace=0;m.ground=false
 }else if(!ride&&m.jump&&m.wall&&!m.wallUsed){
  m.vx=m.wallX*8;m.vz=m.wallZ*8;m.vy=8.7;m.jump=0;m.wallUsed=true;m.vault=.32
 }
 const sliding=ride&&m.ground&&drift&&speed>4.5&&mag&&
   Math.abs(angleDiff(steer,Math.atan2(-m.vx,-m.vz)))>.19
 const grip=sliding?1.55:m.wallUsed&&!m.ground?1.5:!m.ground?(ride?.85:3.7):ride?(mag?5.8:2.55):14
 const k=1-Math.exp(-dt*grip)
 m.vx+=(tx-m.vx)*k;m.vz+=(tz-m.vz)*k
 if(sliding){
  m.slide+=speed*dt
  m.slip=clamp(angleDiff(steer,Math.atan2(-m.vx,-m.vz)),-1,1)
 }else{
  if(m.slide>1.8&&speed>4){score('Derrape · '+Math.round(m.slide)+' m',Math.round(m.slide)*15);m.boost=.85}
  m.slide=m.slip=0
 }
 const nextAngle=sliding?steer:Math.atan2(-m.vx,-m.vz)
 if(speed>.25)m.angle+=angleDiff(nextAngle,m.angle)*(1-Math.exp(-dt*13))
 const oldY=p.y
 if(input.travel)input.travel(p,m,dt)
 else {
 p.x+=m.vx*dt;p.z+=m.vz*dt
 if(Math.abs(p.x)>14&&p.z> -23){
  if(Math.abs(p.x-m.vx*dt)<=14.00001){p.x=Math.sign(p.x)*14;m.vx=0}
  else {p.z=-23;m.vz=0}
 }
 if(p.z< -44.5||p.z>26.8)m.vz=0
 if(Math.abs(p.x)>72)m.vx=0
 p.z=clamp(p.z,-44.5,26.8);p.x=clamp(p.x,-72,72)
 function collide(wx,wz,w,d,pad=.46){
  const dx=p.x-wx,dz=p.z-wz,px=w+pad-Math.abs(dx),pz=d+pad-Math.abs(dz)
  if(px<=0||pz<=0)return
  m.wallX=px<pz?Math.sign(dx||1):0;m.wallZ=px<pz?0:Math.sign(dz||1);m.wall=.13
  if(px<pz){p.x+=m.wallX*px;m.vx=0}else{p.z+=m.wallZ*pz;m.vz=0}
 }
 for(const w of walls)collide(...w)
 for(const b of blocks){
  if(oldY>=b.h-.04)continue
  if(m.vault>0&&m.vaultBlock===b)continue
  if(!ride&&m.ground&&b.h-oldY<=.95&&speed>3&&Math.abs(p.x-b.x)<b.w/2+.86&&Math.abs(p.z-b.z)<b.d/2+.86&&
     (b.x-p.x)*m.vx+(b.z-p.z)*m.vz>0){
   m.vy=7.25;m.ground=false;m.vault=.48;m.vaultBlock=b;m.grace=0
   continue
  }
  collide(b.x,b.z,b.w/2,b.d/2,.182)
 }
 for(const r of ramps){
  const u=along(r,p.x,p.z)
  if(u>0&&u<r.length&&across(r,p.x,p.z)<r.width/2&&oldY+.2<r.h*u/r.length)
   collide(r.x,r.z,(r.dx?r.length:r.width)/2,(r.dz?r.length:r.width)/2,.01)
 }
 }
 const surface=ground(p.x,p.z),r=before.ramp
 if(m.ground&&r&&!surface.ramp&&along(r,p.x,p.z)>r.length){
  const forward=m.vx*r.dx+m.vz*r.dz
  if(forward>3){
   m.vy=Math.min(11,forward*r.h/r.length+(ride?3.7:1.6))
   m.launch=true;m.grace=0;m.ground=false
  }
 }
 if(m.ground&&surface.h>=oldY-.21&&surface.h<=oldY+.21){p.y=surface.h;m.vy=0}
 else{
  m.ground=false;m.vy-=22*dt;p.y+=m.vy*dt;m.air+=dt
  if(m.buffer&&!m.trick&&m.air>.015){
   m.trick={kind:m.queue,t:0,duration:m.queue==='spin'?.46:.55};m.buffer=0
  }
  if(m.trick){
   const a=m.trick;a.t+=dt
   const f=Math.min(1,a.t/a.duration),theta=tau*f*f*(3-2*f)
   m.spin=a.kind==='spin'?theta:0;m.flip=a.kind==='flip'?theta:0
  }
  if(p.y<=surface.h&&m.vy<=0){
   p.y=surface.h;m.ground=true;m.land=.18
   if(m.trick&&m.trick.t<m.trick.duration*.93){
    m.vx*=.38;m.vz*=.38;m.boost=m.ttl=m.chain=m.style=0;award('Giro incompleto',0)
   }else if(m.trick||m.air>.2){
    if(m.trick)score(m.trick.kind==='flip'?'Mortal atrás':'Giro 360°',m.trick.kind==='flip'?240:180)
    else if(m.wallUsed)score('Salto de pared',150)
    else if(m.launch)score('Salto de rampa',100)
    else if(m.vaultBlock)score('Pasavallas',65)
    else if(!ride&&surface.block&&surface.block!==m.lastBlock)score('Precisión',80)
    if(m.trick)m.boost=.65
   }
   m.lastBlock=surface.block;m.vaultBlock=null
   m.trick=null;m.vy=m.air=m.spin=m.flip=0;m.wallUsed=m.launch=false
  }
 }
 const slope=surface.ramp
 const pitch=ride?(m.ground?(slope?Math.atan(slope.h/slope.length)*(-Math.sin(m.angle)*slope.dx-Math.cos(m.angle)*slope.dz):0):clamp(m.vy*.036,-.32,.42)):0
 m.tilt+=(pitch-m.tilt)*(1-Math.exp(-dt*16))
 m.bank+=((ride?-.46*m.slip:0)-m.bank)*(1-Math.exp(-dt*10))
}
