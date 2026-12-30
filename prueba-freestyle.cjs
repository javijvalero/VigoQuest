const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 await p.goto(require('url').pathToFileURL('Vigo.html').href)
 const click=a=>p.locator('[data-do="'+a+'"]').click({timeout:5000})
 const shot=async n=>{await p.waitForTimeout(350);await p.screenshot({path:'prueba'+n+'.png'})}
 const press=k=>p.keyboard.press(k)
 await press('t');await click('bmx');await shot('BMX')
 await p.keyboard.down('Shift');await p.keyboard.down('w')
 await p.waitForFunction(()=>document.querySelector('#combo').textContent.includes('vuelo'),null,{timeout:8000})
 await press('f')
 await p.waitForFunction(()=>document.querySelector('#combo').textContent.includes('240 pts'),null,{timeout:8000})
 await p.keyboard.up('w');await p.keyboard.up('Shift')
 await press('t');await click('park');await shot('Park')
 await p.keyboard.down('w');await p.keyboard.down('Shift')
 await p.waitForFunction(()=>document.querySelector('#map span').textContent.includes('Porto'))
 await p.waitForTimeout(2300)
 await press('Space');await p.keyboard.up('w');await p.keyboard.up('Shift')
 await p.waitForTimeout(1800)
 await press('t');console.log(await p.locator('article small').innerText())
 await click('reset');await shot('Plaza')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
