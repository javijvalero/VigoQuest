const {chromium}=require('playwright-core'),assert=require('node:assert')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1100,height:720}})
 p.on('pageerror',console.error)
 await p.goto(require('url').pathToFileURL('Orbita.html').href)
 const click=a=>p.locator('[data-a="'+a+'"]').click({timeout:6000})
 await p.waitForTimeout(600)
 await p.screenshot({path:'prueba.png'})
 await click('start')
 for(let j=0;j<6;j++){
 await click('fly')
 await p.locator('[data-a="check"]').waitFor({timeout:60000})
 const i=await p.evaluate(j=>(Number(localStorage.getItem('orbita-round'))+j)%3,j);await click((i+1)%3);await click('check');await click('retry')
 await click(i);await click('check');await click('next')
 console.log('OK',i)
 }
 await p.reload();await click('start');assert((await p.innerText('body')).includes('ORI-REAL-510'))
 }finally{await b.close()}
})()

