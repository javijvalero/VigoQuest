const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const {retos}=await import('./retos.js')
 const {variaciones}=await import('./arcade-retos.js')
 let previous=[]
 for(let id=1;id<=5000;id++){
 const q=retos(id)
 q.forEach((v,i)=>{assert.equal(new Set(v.options).size,3);assert(v.options.includes(v.yes));assert.notEqual(previous[i],v.yes)})
 previous=q.map(v=>v.yes)
 const l=Array.from({length:6},()=>[0,0,0]);variaciones(l,id)
 l.forEach(row=>assert.equal(new Set(row[4]).size,3))
 }
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 await p.addInitScript(()=>{
 const original=CanvasRenderingContext2D.prototype.translate
 CanvasRenderingContext2D.prototype.translate=function(x,z){
 if(this.canvas.width===300&&x!==150)window.coords=[-x,-z]
 return original.call(this,x,z)
 }
 })
 const click=a=>p.locator('[data-do="'+a+'"]').last().click({timeout:5000})
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('vigo1')))
 await p.goto(require('url').pathToFileURL('Vigo.html').href)
 await p.waitForFunction(()=>window.coords)
 await p.screenshot({path:'pruebaVigo.png'})
 async function walk(x,z){
 for(let [i,t] of [[0,x],[1,z]]){
 let diff=t-(await p.evaluate(()=>coords))[i]
 if(Math.abs(diff)<.45)continue
 let key=(i?(diff>0?'s':'w'):(diff>0?'d':'a'))
 await p.keyboard.down(key)
 await p.waitForFunction(([i,t,s])=>(t-coords[i])*s<.65,[i,t,Math.sign(diff)],{timeout:13000})
 await p.keyboard.up(key)
 }
 await p.waitForTimeout(300)
 }
 await p.keyboard.press('m');await click('read0');await click('close')
 await p.keyboard.press('b');await p.keyboard.press('Space');await p.waitForTimeout(900);await p.keyboard.press('b')
 await walk(1,8);await click('use');await click('accept')
 for(let j=0;j<2;j++){
 let st=await state(),questions=retos(st.id)
 console.log('Round',st.id,questions.map(q=>q.yes))
 if(j)await walk(0,8)
 await walk(0,-6)
 for(let [i,[x,z]] of [[-5,-10],[6,-24],[-6,-33]].entries()){
 await walk(x,z);await click('use');await click('ask')
 let correct=questions[i].options.indexOf(questions[i].yes)
 await click('opt'+(correct+1)%3);assert(await p.locator('#hint').innerText())
 await click('review');await click('ask');await click('opt'+correct)
 if(i<2){
  assert((await state()).pending)
  await click('trial');await click('auto')
  if(i===0){
   await p.waitForFunction(()=>document.querySelector('#combo').textContent.includes('Pasavallas'),null,{timeout:6500})
   await p.keyboard.press('Space')
  }else{
   await p.waitForFunction(()=>document.querySelector('#sub').textContent.includes('Ahora'))
   await p.keyboard.press(questions[i].yes.includes('⁻')?'f':'x')
  }
  await p.waitForFunction(()=>document.querySelector('article')?.innerText.includes('Continuar'),null,{timeout:6000}).catch(async e=>{console.log(i,await p.locator('body').innerText());throw e})
  assert(!(await state()).pending)
 }
 await click('close')
 }
 await walk(7,-39);await click('use')
 assert.equal((await state()).codes.length,j+1)
 await click(j?'close':'repeat')
 }
 await p.keyboard.press('m');await click('reset')
 await walk(4,-6);await walk(11.6,-6);await click('use')
 await p.frameLocator('iframe').locator('[data-a=start]').click({timeout:8000})
 await click('close');await p.reload();assert.equal((await state()).codes.length,2)
 assert.deepEqual(errors,[]);console.log('OK')
 }finally{await b.close()}
})()

