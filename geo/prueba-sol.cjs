const {chromium}=require('playwright-core')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const {solPuzzle}=await import('./retos.js')
 try{
 const p=await b.newPage({viewport:{width:980,height:660}})
 p.on('pageerror',e=>{throw e})
 await p.goto(require('url').pathToFileURL('VigoReal.html').href)
 const shot=async n=>{await p.waitForTimeout(700);await p.screenshot({path:'prueba'+n+'.png'});console.log(await p.locator('#place').innerText())}
 await shot('Plaza')
 for(const i of [7,8,9]){
  await p.click('#places');await p.click('[data-site="'+i+'"]');await shot('Lugar'+i)
 }
 await p.click('#route');await p.click('#startSol');await p.click('#goSol')
 const seed=await p.evaluate(()=>+localStorage.getItem('sol-round'))
 for(let i=0;i<3;i++){
  await p.click('#guided')
  if(i===2){await p.waitForTimeout(6300);await shot('Subida')}
  await p.waitForSelector('[data-answer]',{timeout:45000})
  const q=solPuzzle(i,seed)
  console.log(q.problem)
  await p.click('[data-answer="1"]')
  if(await p.innerText('#feedback')!==q.hint)throw Error('hint')
  await p.getByText(q.choices[0]+' m',{exact:true}).click()
  if(i===2)await p.getByText('SOL-3R').waitFor()
  await p.click('#continue')
 }
 await shot('Luces')
 await p.click('#route');await p.click('[data-tab="1"]');await p.click('#light')
 await p.click('#route');await p.click('#startSol');await p.click('#goSol')
 const next=await p.evaluate(()=>+localStorage.getItem('sol-round'))
 for(let i=0;i<3;i++)if(solPuzzle(i,next).problem===solPuzzle(i,seed).problem)throw Error('Repeat')
 }finally{await b.close()}
})()
