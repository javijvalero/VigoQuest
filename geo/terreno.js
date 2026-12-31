import {surface,split,simeon} from './sol.js'
import * as T from 'three'
import tile from './cache/tile.json'
const {streets,buildings,base,detail,heights}=tile
export {streets}
const codes=atob(heights),grid=new Int16Array(Uint8Array.from(codes,c=>c.charCodeAt(0)).buffer)
const clamp=T.MathUtils.clamp
export function elevation(x,z){
 const u=clamp(x/2+500,0,999.99),v=clamp(z/2+375,0,749.99)
 const i=Math.floor(u),j=Math.floor(v),t=j*1001+i,dx=u-i,dz=v-j
 return ((grid[t]*(1-dx)+grid[t+1]*dx)*(1-dz)+(grid[t+1001]*(1-dx)+grid[t+1002]*dx)*dz)*.1
}
const index=new Map()
function cell(x,z){return Math.floor(x/20)*10000+Math.floor(z/20)}
function inside(x,z,r){
 let hit=false
 for(let i=0,j=r.length-1;i<r.length;j=i++){
  const [a,b]=r[i],[c,d]=r[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
export function occupied(x,z){
 for(const b of index.get(cell(x,z))||[]){
  if(x<b.l||x>b.r||z<b.t||z>b.b)continue
  let hit=false
  for(const ring of b.rings)if(inside(x,z,ring))hit=!hit
  if(hit)return b.roof
 }
 return 0
}
export function allowed(x,z){
 return Math.abs(x)<995&&Math.abs(z)<745&&elevation(x,z)>.65&&!occupied(x,z)
}
const compact=matchMedia('(pointer:coarse)').matches||innerWidth<760
function loadMap(url){
 return new T.TextureLoader().load(url,t=>{
  if(!compact)return
  const c=document.createElement('canvas');c.width=2000;c.height=1500
  c.getContext('2d').drawImage(t.image,0,0,c.width,c.height)
  t.image=c;t.needsUpdate=true
 })
}
export const photo=loadMap(base)
const zoom=loadMap(detail)
for(const tex of [photo,zoom]){tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4}
function facade(style=''){
 const c=document.createElement('canvas');c.width=c.height=256
 const g=c.getContext('2d')
 g.fillStyle='#fffbf6';g.fillRect(0,0,256,256)
 for(let i=0;i<8;i++){
  g.fillStyle='#e3ded7';g.fillRect(0,i*32,256,2)
  g.fillRect((i%2)*100,i*32,2,32)
 }
 g.fillStyle='#807c76';g.fillRect(0,0,256,10)
 g.fillStyle='#bbb4ad';g.fillRect(43,26,170,215)
 g.fillStyle='white';g.fillRect(47,22,162,210)
 const sky=g.createLinearGradient(0,34,0,220);sky.addColorStop(0,'#1c344b');sky.addColorStop(.6,'#557287');sky.addColorStop(1,'#203044')
 g.fillStyle=sky;g.fillRect(58,35,140,187)
 g.fillStyle='#e6e5de';g.fillRect(125,35,6,190);g.fillRect(58,85,140,6)
 g.fillStyle='#1b2b35';g.fillRect(46,156,164,6)
 for(let i=0;i<10;i++)g.fillRect(48+i*17.5,160,3,68)
 g.fillStyle='#fffef5';g.fillRect(35,226,186,7)
 if(style==='gallery'){
  g.fillStyle='#455a6d';g.fillRect(0,0,256,256)
  for(let i=0;i<5;i++){
   g.fillStyle=i%2?'#7b929e':'#586f82';g.fillRect(i*52,46,49,164)
   g.fillStyle='#faf3e6';g.fillRect(i*52,0,7,256)
  }
  for(const y of [0,42,102,205,246])g.fillRect(0,y,256,8)
 }
 if(style==='shop'){
  g.fillStyle='#d3c4ad';g.fillRect(0,0,256,256)
  g.fillStyle='#263646';g.fillRect(14,32,228,224)
  g.fillStyle='#536270';g.fillRect(24,56,208,156)
  g.fillStyle='#e2d0b1';g.fillRect(120,54,6,202)
  g.fillStyle='#822e2e';g.fillRect(7,15,242,41)
  g.fillStyle='#fff0cc';g.font='bold 17px Georgia';g.textAlign='center';g.fillText('C A F É   ·   S O L',128,42)
 }
 const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
export function city(scene){
 // Street polygons, independent of the photographic layer. Red is road, green is paving.
 const cv=document.createElement('canvas');cv.width=compact?2000:4000;cv.height=compact?1500:3000
 const ctx=cv.getContext('2d')
 ctx.scale(cv.width/2000,cv.width/2000);ctx.translate(1000,750)
 const paved=['9130','9420','2930']
 for(const pass of [false,true])for(const [id,rings] of tile.roads){
  if(paved.includes(id)!==pass)continue
  ctx.beginPath()
  for(const r of rings){ctx.moveTo(...r[0]);for(const pt of r)ctx.lineTo(...pt);ctx.closePath()}
  ctx.fillStyle=pass?'#00ff00':'#ff0000';ctx.fill('evenodd')
  if(!pass){
   ctx.save();ctx.clip('evenodd');ctx.lineWidth=4;ctx.strokeStyle='#00ff00';ctx.stroke();ctx.restore()
  }
 }
 const mask=new T.CanvasTexture(cv)
 // The two orthophotos use the same projected grid. Map the inset directly in the shader.
 const groundMat=new T.MeshBasicMaterial({map:photo})
 groundMat.onBeforeCompile=s=>{
  s.uniforms.detailMap={value:zoom}
  s.uniforms.roads={value:mask}
  s.fragmentShader='uniform sampler2D roads; uniform sampler2D detailMap;\n'+s.fragmentShader.replace('#include <map_fragment>',`
  vec2 p=(vMapUv*vec2(2000.,1500.)-vec2(600.,500.))/vec2(600.,450.);
  vec2 rim=min(p,1.-p);
  diffuseColor*=mix(texture2D(map,vMapUv),texture2D(detailMap,p),smoothstep(0.,0.018,min(rim.x,rim.y)));
  vec2 flags=texture2D(roads,vMapUv).rg;
  vec2 tileUV=vMapUv*vec2(2000.,1500.)/vec2(1.05,.55);
  tileUV.x+=mod(floor(tileUV.y),2.)*.5;
  vec2 fw=max(fwidth(tileUV),vec2(.0001));
  vec2 edge=min(fract(tileUV),1.-fract(tileUV));
  vec2 joint=smoothstep(vec2(.0),fw+vec2(.014),edge);
  float tileNoise=fract(sin(dot(floor(tileUV),vec2(12.9898,78.233)))*4315.);
  float stone=.36+.065*tileNoise-.11*(1.-joint.x*joint.y);
  vec3 paving=mix(vec3(.135,.145,.16),stone*vec3(1.08,1.02,.92),flags.g);
  float closeview=1.-smoothstep(18.,95.,1./gl_FragCoord.w);
  diffuseColor.rgb=mix(diffuseColor.rgb,paving,.78*closeview*min(1.,flags.r+flags.g));
  `)
 }
 // Separate sectors allow the GPU to skip most of the terrain at street level.
 for(let row=0;row<6;row++)for(let col=0;col<8;col++){
  const terrain=new T.PlaneGeometry(250,250,125,125)
  terrain.rotateX(-Math.PI/2);terrain.translate(-875+col*250,0,-625+row*250)
  const p=terrain.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   p.setY(i,elevation(x,z));terrain.attributes.uv.setXY(i,.5+x/2000,.5-z/1500)
  }
  scene.add(new T.Mesh(terrain,groundMat))
 }
 const far=new T.PlaneGeometry(16000,12000,640,480),wide=far.attributes.position
 far.rotateX(-Math.PI/2)
 const bg=new Int16Array(Uint8Array.from(atob(tile.relief),c=>c.charCodeAt(0)).buffer)
 for(let i=0;i<wide.count;i++){
  const x=wide.getX(i),z=wide.getZ(i)
  const d=Math.max(Math.abs(x)-1000,Math.abs(z)-750)
  wide.setY(i,d<0?-90:d===0?elevation(x,z)-1:bg[i]-.7)
 }
 const bay=loadMap(tile.bay);bay.colorSpace=T.SRGBColorSpace
 scene.add(new T.Mesh(far,new T.MeshBasicMaterial({map:bay})))
 const wallMat=new T.MeshLambertMaterial({map:facade(),vertexColors:true,side:T.DoubleSide})
 const roofMat=new T.MeshBasicMaterial({map:photo,side:T.DoubleSide})
 const mats=[wallMat,roofMat,new T.MeshLambertMaterial({map:zoom,side:T.DoubleSide}),
  ...['gallery','shop'].map(s=>new T.MeshLambertMaterial({map:facade(s),vertexColors:true,side:T.DoubleSide}))]
 const colors=[0xfff6df,0xe2c399,0xf5e4d7,0xf2bc9c,0xd1d2c7,0xecdbc3,0xfaeee3,0xfafafa,0xecd2ac]
 const batches=new Map()
 function empty(){return {p:[],uv:[],rgb:[]}}
 for(const [id,[h,z0,rings]] of buildings.entries()){
  const vs=rings.flat(),xs=vs.map(v=>v[0]),zs=vs.map(v=>v[1])
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs)
  const ys=vs.map(([x,z])=>elevation(x,z))
  const low=Math.min(...ys)-1,roof=Math.max(z0+h,Math.max(...ys)+.45)
  const front=vs.some(([x,z])=>x===-106.8&&z===154.21)
  const sample=surface(id,Math.max(...ys))
  const baseY=elevation(-112.55,151.35)
  if(front)simeon(scene,baseY)
  const height=(x,z)=>front&&z<159?Math.min(baseY+20,sample?.(x,z)??roof):sample?.(x,z)??roof
  const item={l,r,t,b,roof,rings}
  for(let u=Math.floor(l/20);u<=Math.floor(r/20);u++)for(let v=Math.floor(t/20);v<=Math.floor(b/20);v++){
   const k=u*10000+v
   if(!index.has(k))index.set(k,[])
   index.get(k).push(item)
  }
  const key=cell(l/6,t/6)
  if(!batches.has(key))batches.set(key,mats.map(empty))
  const [plain,roofs,detailRoof,gallery,shop]=batches.get(key),color=new T.Color(colors[id%colors.length])
  const polys=[],holes=[]
  for(const ring of rings){
   const pts=ring.map(v=>new T.Vector2(...v))
   if(T.ShapeUtils.area(pts)>0)polys.push({pts,holes:[]})
   else holes.push(pts)
   for(let j=0;j<ring.length;j++){
    const [x,z]=ring[j],[a,d]=ring[(j+1)%ring.length],w=Math.hypot(a-x,d-z)
    if(w<.03)continue
    const n=w<1.6&&id!==890?.02:Math.max(1,Math.round(w/(front?4:3.25)))
    const steps=sample?2**Math.max(0,Math.ceil(Math.log2(w/4))):1
    const store=sample&&!front&&id%4===0&&id!==908&&w>5&&h>9&&Math.hypot(x+115,z-130)<60
    const sill=store?Math.min(Math.max(elevation(x,z),elevation(a,d))+4,Math.min(height(x,z),height(a,d))-2):low
    for(let k=0;k<steps;k++)for(const ground of store?[false,true]:[false]){
     const walls=ground?shop:sample&&!front&&(id===730||id===728||id%3===0&&id!==908)?gallery:plain
     for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      const f=(k+u)/steps,X=x+(a-x)*f,Z=z+(d-z)*f
      const Y=ground?(v?sill:low):(v?height(X,Z):sill)
      walls.p.push(X,Y,Z)
      walls.uv.push(f*(ground?1:n),ground?v:(Y-sill)/(front?4.5:3.45))
      const shade=v?1:.73
      walls.rgb.push(color.r*shade,color.g*shade,color.b*shade)
     }
    }
   }
  }
  for(const hole of holes){
   const parent=polys.find(poly=>inside(hole[0].x,hole[0].y,poly.pts.map(p=>[p.x,p.y])))
   if(parent)parent.holes.push(hole)
   else polys.push({pts:hole,holes:[]})
  }
  for(const poly of polys){
   const faces=T.ShapeUtils.triangulateShape(poly.pts,poly.holes)
   const all=poly.pts.concat(...poly.holes)
   for(const face of faces)if(sample){
    split(...face.map(i=>all[i]),({x,y:z})=>{
     detailRoof.p.push(x,height(x,z),z);detailRoof.uv.push((x+400)/600,(250-z)/450)
    })
   }else for(const i of face){
    const {x,y:z}=all[i];roofs.p.push(x,roof,z);roofs.uv.push(.5+x/2000,.5-z/1500)
   }
  }
 }
 for(const pair of batches.values())pair.forEach(({p,uv,rgb},i)=>{
  if(!p.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(i===2)g.computeVertexNormals()
  if(rgb.length){g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals()}
  scene.add(new T.Mesh(g,mats[i]))
 })
}
export function nearest(x,z){
 let dist=Infinity,street=''
 for(const [name,paths] of streets)for(const path of paths){
  for(let i=1;i<path.length;i++){
   const [u,v]=path[i-1],a=path[i][0]-u,b=path[i][1]-v
   const f=clamp(((x-u)*a+(z-v)*b)/(a*a+b*b||1),0,1)
   const d=(x-u-a*f)**2+(z-v-b*f)**2
   if(d<dist){dist=d;street=name}
  }
 }
 return dist<30**2?street:'Vigo · Centro'
}
