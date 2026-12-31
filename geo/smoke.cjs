const {chromium}=require('playwright-core')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1024,height:660}})
 p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-800))})
 await p.goto(require('url').pathToFileURL('VigoReal.html').href)
 const shot=async n=>{await p.waitForTimeout(1200);await p.screenshot({path:'prueba'+n+'.png'});console.log(await p.locator('#place').innerText())}
 await p.keyboard.press('v');await shot('Aire')
 await p.locator('#places').click()
 await p.locator('[data-site="6"]').click()
 await shot('Simeon')
 await p.keyboard.press('v')
 await p.locator('#route').click({timeout:5000})
 await p.locator('#startCarral').click()
 await shot('Carral')
 await p.keyboard.press('b');await p.keyboard.down('Shift');await p.keyboard.down('w')
 await p.waitForTimeout(2800)
 await shot('Ruta')
 try{
  await p.locator('button[data-n]').first().waitFor({timeout:115000})
  await p.keyboard.up('w');await p.keyboard.up('Shift')
  const opts=await p.locator('button[data-n]').evaluateAll(items=>items.map(o=>o.dataset.n))
  const good=opts.find(v=>[230,2300,23000].includes(+v)&&+v===Math.max(...opts.map(Number))*23/31)
  await p.locator('button[data-n="'+opts.find(v=>v!==good)+'"]').click()
  await p.locator('#feedback').getByText(/diferencia/).waitFor()
  await p.locator('button[data-n="'+good+'"]').click({timeout:2000})
  await p.getByText('RÍA-23').waitFor({timeout:2000})
  await shot('Meta')
 }catch(e){await shot('Error');throw e}
 }finally{await b.close()}
})()
