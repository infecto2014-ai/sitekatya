import {chromium} from 'playwright-core'
import {server} from './serve.mjs'
import {areas} from '../src/data.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import sharp from 'sharp'
mkdirSync('.work/screens',{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const base='http://127.0.0.1:'+server.address().port+'/'
const errors=[]
async function open(page,file=''){
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.setDefaultTimeout(10000)
 await page.goto(file||base)
 await page.evaluate(()=>document.fonts.ready)
}
const shot=(page,key)=>page.screenshot({path:'.work/screens/'+key+'.png'})
const jump=(page,id)=>page.evaluate(id=>scrollTo({top:document.querySelector(id).getBoundingClientRect().top+scrollY-72,behavior:'instant'}),id)
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 await open(page)
 await page.waitForTimeout(1850)
 await shot(page,'motion')
 await page.locator('.pause').click()
 assert.equal(await page.locator('.pause').getAttribute('aria-pressed'),'true')
 for(const i of [1,2,0]){
  await page.locator('.still').nth(i).click()
  assert.equal(await page.locator('.still').nth(i).getAttribute('aria-pressed'),'true')
 }
 await jump(page,'#products')
 await page.waitForSelector('canvas[data-ready=true]')
 await shot(page,'catalogue')
 const grid=[]
 for(const i of [0,1,2,3,4,5]){
  await page.locator('.choice button').nth(i).click()
  await page.waitForSelector(`canvas[data-model="${i}"][data-ready=true]`)
  assert((await page.locator('.more').getAttribute('href')).endsWith(areas[i].slug+'.html'))
  assert.equal(await page.locator('.desc:visible h3').textContent(),areas[i].name)
  const shot=await page.locator('.stage').screenshot()
  grid.push({input:await sharp(shot).resize(390,310,{fit:'contain',background:'#eef0f1'}).jpeg().toBuffer(),top:Math.floor(i/3)*310,left:i%3*390})
 }
 await sharp({create:{width:1170,height:620,channels:3,background:'#eee'}}).composite(grid).jpeg({quality:91}).toFile('.work/screens/models.jpg')
 const canvas=page.locator('.models canvas')
 let before=await canvas.screenshot()
 await page.locator('.explode').click()
 await page.waitForSelector('canvas[data-ready=true]')
 assert(!before.equals(await canvas.screenshot()))
 await page.locator('.explode').click()
 await page.waitForSelector('canvas[data-ready=true]')
 before=await canvas.screenshot()
 await canvas.press('ArrowLeft')
 await page.waitForTimeout(250)
 assert(!before.equals(await canvas.screenshot()))
 await page.close()
 const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
 await open(mobile,pathToFileURL('dist/index.html').href)
 await mobile.waitForTimeout(1500)
 await shot(mobile,'portrait')
 await jump(mobile,'#products')
 await mobile.waitForSelector('.models canvas[data-ready=true]')
 await mobile.locator('.choice button').nth(1).tap()
 await mobile.waitForSelector('canvas[data-model="1"][data-ready=true]')
 await mobile.locator('.more').tap()
 await mobile.waitForURL('**/fasady.html')
 await mobile.locator('.view3d').tap()
 await mobile.waitForSelector('canvas[data-ready=true]')
 await shot(mobile,'service3d')
 await mobile.locator('.view3d').tap()
 assert(await mobile.locator('.stage').isHidden())
 await mobile.close()
 const fallback=await browser.newPage({reducedMotion:'reduce'})
 await fallback.addInitScript(()=>{Object.defineProperty(window,'WebGL2RenderingContext',{value:undefined})})
 await open(fallback)
 await jump(fallback,'#products')
 await fallback.locator('.choice button').nth(2).click()
 assert.equal(await fallback.locator('.sample:visible').getAttribute('alt'),areas[2].name)
 assert(await fallback.locator('.pause').isHidden())
 assert.deepEqual(errors,[])
 console.log('Six 3D models, switching, rotation, assembly, mobile offline pages, photo fallback and hero controls OK')
}finally{await browser.close();server.close()}
