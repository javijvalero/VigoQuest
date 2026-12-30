import assert from 'node:assert/strict'
import {tick,freshMotion,requestTrick} from './freestyle.js'
function simulation(side,step=.016){
 const m=freshMotion(),p={x:side*11,y:0,z:-35},scores=[]
 const input={ride:side===1,x:0,z:-1,yaw:-side*Math.PI/2,sprint:1,drift:false}
 function run(until,update=()=>{},walls=[]){
  for(let i=0;i<15/step;i++){
   update()
   tick(m,p,input,step,walls,(label,points)=>scores.push([label,points]))
   assert(Number.isFinite(p.x+p.y+p.z)&&p.y>=0)
   if(until())return
  }
  assert.fail('Objetivo no alcanzado '+JSON.stringify({p,scores}))
 }
 return {m,p,input,run,scores}
}
for(const step of [.016,.008,.012]){
 for(const kind of ['spin','flip']){
  const {m,p,run,scores}=simulation(1,step)
  run(()=>m.launch)
  assert(p.y>1.8&&m.vy>8)
  requestTrick(m,kind)
  run(()=>m.ground)
  assert(scores[0][1]>0&&p.x>34&&p.x<41)
  run(()=>m.launch)
  run(()=>m.ground)
  assert(p.x<71&&m.chain===2)
 }
 {
  const {m,p,run,scores}=simulation(-1,step)
  run(()=>p.x< -40&&m.ground,()=>{if(p.x< -18.9&&m.ground)m.jump=.18})
  assert.equal(scores[0][0],'Pasavallas')
  assert(scores.filter(([label])=>label==='Precisión').length>=5)
 }
}
{
 const {m,p,input,run,scores}=simulation(1)
 run(()=>p.x>16);input.drift=true;input.x=1
 run(()=>m.slide>2);input.drift=false
 run(()=>m.slide===0)
 assert(m.boost>0&&scores[0][0].includes('Derrape'))
}
{
 const {m,p,run}=simulation(-1)
 p.x=-11;m.jump=.18
 const walls=[[-14,-35,.25,2]]
 run(()=>m.wall>0,()=>{},walls)
 m.jump=.18
 run(()=>m.wallUsed,()=>{},walls)
 assert(m.vx>0&&m.vy>0)
}
{
 const {m,run,scores}=simulation(1)
 run(()=>m.launch&&m.vy< -7)
 requestTrick(m,'flip')
 run(()=>m.ground)
 assert.equal(scores[0][1],0)
}
console.log('OK · rampas, trucos, aterrizajes, parkour, derrape y pared')
