import * as T from 'three'
import samples from './cache/roofs.json'

// Inverse distance interpolation in each individual footprint.
export function surface(id,ground){
 const pts=samples[id]
 if(!pts)return null
 const memo=new Map()
 return (x,z)=>{
  const key=x.toFixed(3)+','+z.toFixed(3)
  if(memo.has(key))return memo.get(key)
  let sum=0,w=0
  for(const [a,b,y] of pts){
   const d=1+(x-a)**2+(z-b)**2,weight=1/(d*d)
   sum+=weight*y;w+=weight
  }
  const h=Math.max(ground+1,sum/w)
  memo.set(key,h)
  return h
 }
}
export function split(a,b,c,emit,depth=0){
 const dist=(u,v)=>u.distanceToSquared(v)
 const ab=dist(a,b),bc=dist(b,c),ca=dist(c,a)
 if(depth>=12||Math.max(ab,bc,ca)<=16){emit(a);emit(b);emit(c);return}
 if(bc>ab&&bc>=ca)[a,b,c]=[b,c,a]
 else if(ca>ab)[a,b,c]=[c,a,b]
 const m=a.clone().lerp(b,.5)
 split(a,m,c,emit,depth+1)
 split(m,b,c,emit,depth+1)
}

// The front of Simeón faces the square. Local +Z points out towards O Sireno.
export function simeon(scene,base){
 const group=new T.Group()
 group.position.set(-112.55,base,151.35)
 group.rotation.y=Math.PI-Math.atan2(5.72,11.5)
 scene.add(group)
 const stone=0xdecbb3,light=0xf5e7d0,iron=0x29333f,slate=0x536071
 const boxes=[],mat=new T.MeshStandardMaterial({roughness:.82})
 function box(x,y,z,w,h,d,c){
  boxes.push([new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),new T.Color(c)])
 }
 function arch(x,y,r,width,color){
  const curve=new T.Mesh(new T.TorusGeometry(r,width,6,24,Math.PI),new T.MeshStandardMaterial({color}))
  curve.position.set(x,y,.36);group.add(curve)
 }
 box(0,10,.12,12.86,21,.28,stone)
 for(let j=1;j<34;j++)box(0,j*.61,.27,12.8,.025,.02,0xae9e88)
 for(const x of [-6.15,-2.05,2.05,6.15]){
  box(x,10,.33,.52,20,.26,light)
  for(const y of [.5,3.8,5.9,18.3,20])box(x,y,.42,.83,.33,.52,stone)
 }
 for(const y of [5.65,10.3,19.5,20.1])box(0,y,.38,13.3,.24,.68,light)
 for(const x of [-4.1,0,4.1]){
  box(x,1.8,.32,3.25,4.1,.05,iron)
  const fan=new T.Mesh(new T.CircleGeometry(1.63,24,0,Math.PI),new T.MeshBasicMaterial({color:iron}))
  fan.position.set(x,3.82,.33);group.add(fan)
  arch(x,3.82,1.66,.15,light)
  for(const dx of [-1.57,0,1.57])box(x+dx,1.8,.39,.12,4,.1,stone)
  box(x,3.1,.4,3.25,.13,.1,stone)
  for(const y of [6.3,10.9,15.25,20.2]){
   box(x,y+1.35,.35,1.96,2.92,.34,light)
   box(x,y+1.31,.54,1.54,2.56,.04,0x405669)
   box(x,y+1.3,.58,.08,2.6,.06,light)
   box(x,y+1.96,.58,1.58,.1,.06,light)
   arch(x,y+2.55,.91,.16,light)
   box(x,y+3.46,.44,.32,.5,.31,stone)
   if(y>20&&x)continue
   box(x,y,.68,2.66,.2,1.12,light)
   const metal=y===6.3?stone:iron
   for(const dy of [.2,.85,1])box(x,y+dy,1.18,2.45,.065,.09,metal)
   for(let i=-6;i<=6;i++)box(x+i*.19,y+.52,1.18,.047,1,.05,metal)
   for(const s of [-1,1])box(x+s*1.2,y+1,.8,.07,.07,.83,metal)
  }
 }
 for(const [y,w,h,d] of [[22.25,12.7,5,8],[25.7,4.7,5.6,5]]){
  const roof=new T.Mesh(new T.CylinderGeometry(.49,.7,h,4,1,false,Math.PI/4),new T.MeshStandardMaterial({color:slate,flatShading:true}))
  roof.scale.set(w,1,d);roof.position.set(0,y,-d/2+.24);group.add(roof)
 }
 box(0,22.3,.1,4,5,.44,stone)
 arch(0,23.86,1.85,.23,light)
 box(0,28.5,-2,3.5,.15,3.5,iron)
 for(const x of [-1.6,0,1.6])box(x,29,-1,.065,1.8,.065,iron)
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,boxes.length)
 boxes.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 group.add(mesh)
}
