import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {server} from './serve.mjs'
import {areas} from '../src/data.mjs'
import {readFileSync,existsSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const errors=[]
const origin='https://infecto2014-ai.github.io/sitekatya'
execFileSync(process.execPath,['scripts/build.mjs'],{env:{...process.env,SITE_URL:origin,PREVIEW_TEST:'yes'}})
const sitemap=readFileSync('.work/check/sitemap.xml','utf8')
const urls=['',...areas.map(a=>a.slug+'.html')]
const titles=new Set()
for (const file of urls){
 const html=readFileSync('.work/check/'+(file||'index.html'),'utf8')
 assert(html.includes('rel="canonical" href="'+origin+'/'+file+'"')&&sitemap.includes('<loc>'+origin+'/'+file+'</loc>'))
 assert.equal(html.match(/<h1>/g).length,1)
 titles.add(html.match(/<title>(.+?)<\/title>/)[1])
 for(const [,href] of html.matchAll(/(?:href|src)="(.*?)"/g)){
  if(href.startsWith('/'))assert(href.startsWith('/sitekatya/'),href)
  else if(!href.includes(':')&&!href.startsWith('#'))assert(existsSync('.work/check/'+href.split('#')[0]),href)
 }
}
assert.equal(titles.size,urls.length)
mkdirSync('.work/screens',{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const base='http://127.0.0.1:'+server.address().port+'/'
try{
 const page=await browser.newPage({reducedMotion:'reduce'})
 page.setDefaultTimeout(5000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',res=>{if(res.status()>=400)errors.push(res.url())})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 for(const file of urls){
  await page.goto(base+file)
  await page.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...document.images].filter(el=>el.hasAttribute('src')).map(img=>{img.loading='eager';return img.decode()}))
    JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)
  })
  for(const [width,height] of [[320,640],[360,740],[390,844],[768,1024],[1024,768],[1440,900],[1920,1080]]){
   await page.setViewportSize({width,height})
   const issues=await page.evaluate(()=>{
    let a=[]
    if(document.documentElement.scrollWidth>innerWidth)a.push('overflow')
    for(let n of document.querySelectorAll('h1,h2,.tile>div,.bar,.intro,.contactGrid,.btn,.photo,.serviceIntro,summary')){
     if(n.clientWidth&&n.scrollWidth>n.clientWidth+3)a.push(n.tagName+' '+n.className+' '+n.scrollWidth+'/'+n.clientWidth)
    }
    return a
   })
   if(issues.length)errors.push([file,width,issues])
   if(!file&&[360,390,768,1440,1920].includes(width)||file==='krovlya.html'&&width===1440){
    let name='.work/screens/'+(file||'home')+width
    await page.screenshot({path:name+'.png'})
    if(width===1440||width===390){
     if(!file){
      await page.locator('#products').scrollIntoViewIfNeeded()
      await page.waitForSelector('.models canvas[data-ready=true]')
      await page.evaluate(()=>window.scrollTo(0,0))
      await page.waitForTimeout(100)
     }
     let data=await page.screenshot({fullPage:true})
     await sharp(data).resize(width===390?270:660).jpeg().toFile(name+'-all.jpg')
    }
   }
  }
  await page.locator('main [data-quote]').first().click()
  assert(await page.locator('#quote').isVisible())
  assert((await page.locator('#quote .channel').first().getAttribute('href')).startsWith('mailto:'))
  await page.keyboard.press('Escape')
  await page.locator('.photo').first().click()
  const src=await page.locator('#viewer img').getAttribute('src')
  await page.keyboard.press('ArrowRight')
  assert.notEqual(src,await page.locator('#viewer img').getAttribute('src'))
  await page.locator('#viewer .prev').click()
  assert.equal(src,await page.locator('#viewer img').getAttribute('src'))
  await page.keyboard.press('Escape')
  console.log(file||'home', 'checked')
 }
 await page.setViewportSize({width:390,height:844})
 await page.goto(base)
 assert.equal(await page.locator('.scene').evaluate(el=>getComputedStyle(el).transform),'none')
 await page.locator('.hero .next').click()
 assert.equal(await page.locator('.progress b').textContent(),'02')
 await page.locator('.hero .prev').click()
 await page.locator('.menu').click()
 await page.locator('#menu a[href="#works"]').click()
 await page.waitForURL('**/#works')
 assert(!await page.locator('#menu').isVisible())
 await page.locator('summary').first().click()
 assert(await page.locator('details[open] p').isVisible())
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.goto(base)
 await page.evaluate(()=>window.scrollTo({top:340,behavior:'instant'}))
 await page.waitForTimeout(300)
 assert(await page.locator('.scene').evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).m42>10))
 execFileSync(process.execPath,['scripts/build.mjs'],{env:{...process.env,SITE_URL:'',PREVIEW_TEST:'yes'}})
 await page.goto(pathToFileURL('.work/check/index.html').href)
 await page.evaluate(()=>document.fonts.ready)
 await page.locator('.tile').first().click()
 await page.waitForURL('**/krovlya.html')
 await page.locator('main [data-quote]').first().click()
 assert(await page.locator('#quote').isVisible())
 assert.deepEqual(errors,[])
 console.log('SEO, links, images, 49 layouts, carousel, dialogs, mobile navigation, FAQ, motion OK')
}finally{await browser.close();server.close()}
