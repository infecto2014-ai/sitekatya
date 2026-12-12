const one = (selector,root=document)=>root.querySelector(selector)
const all = (selector,root=document)=>[...root.querySelectorAll(selector)]
const motion=matchMedia('(prefers-reduced-motion: no-preference)')
const header=one('header')
function sticky(){header.classList.toggle('solid',scrollY>35)}
sticky()
addEventListener('scroll',sticky,{passive:true})
const menu=one('#menu')
one('.menu').onclick=()=>menu.showModal()
all('#menu nav a').forEach(a=>a.onclick=()=>menu.close())
all('[data-quote]').forEach(a=>a.onclick=e=>{
 e.preventDefault()
 one('#quote').showModal()
})
for(const dialog of all('dialog')){
 one('[data-close]',dialog).onclick=()=>dialog.close()
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return
  const b=dialog.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
 })
}
function carousel(root,change){
 one('.prev',root).onclick=()=>change(-1)
 one('.next',root).onclick=()=>change(1)
 root.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault()
   change(e.key==='ArrowRight'?1:-1)
  }
 })
 let x,y
 root.addEventListener('touchstart',e=>{
  x=e.touches[0].clientX;y=e.touches[0].clientY
 },{passive:true})
 root.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
  if(Math.abs(dx)>55&&Math.abs(dx)>2*Math.abs(dy))change(dx<0?1:-1)
 },{passive:true})
}
const hero=one('.hero')
if(hero){
 let current=0
 const slides=all('.slide'),frames=all('.frame'),stills=all('.still')
 const stage=one('.models')
 function select(i,instant=false){
  if(current===i)return
  hero.classList.add('switched')
  frames[current].classList.remove('active')
  slides[current].hidden=true
  stills[current].setAttribute('aria-pressed','false')
  current=i
  frames[i].classList.add('active')
  slides[i].hidden=false
  stills[i].setAttribute('aria-pressed','true')
  one('.progress b').textContent=String(i+1).padStart(2,'0')
  hero.dispatchEvent(new Event('change'))
  if(motion.matches&&!instant&&window.gsap){
   gsap.fromTo(all('em',slides[i]),{yPercent:103},{yPercent:0,stagger:.07,duration:.64,ease:'power3.out',overwrite:true})
   gsap.fromTo(one('p',slides[i]),{opacity:0,y:8},{opacity:1,y:0,duration:.4,overwrite:true})
  }
 }
 carousel(hero,step=>select((current+step+slides.length)%slides.length))
 stills.forEach((s,i)=>s.onclick=e=>select(i,e.detail===0))
 const rows=all('.choice')
 function choose(index,instant=false){
  if(rows[index].classList.contains('chosen'))return
  rows.forEach((row,i)=>{
   row.classList.toggle('chosen',index===i)
   one('button',row).setAttribute('aria-pressed',String(index===i))
   all('.sample')[i].hidden=index!==i
   all('.desc')[i].hidden=index!==i
  })
  one('.more').href=one('a',rows[index]).href
  stage.dispatchEvent(new CustomEvent('choose',{detail:{index,instant}}))
 }
 rows.forEach((row,i)=>{
  one('button',row).onclick=e=>{
   choose(i,e.detail===0)
   if(e.detail&&innerWidth<=680&&stage.getBoundingClientRect().bottom>innerHeight)
    row.scrollIntoView({block:'start',behavior:motion.matches?'smooth':'instant'})
  }
 })
 const loadModel=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return
  loadModel.disconnect()
  const script=document.createElement('script')
  script.src='models.js';document.head.append(script)
 },{rootMargin:'140px'})
 loadModel.observe(stage)
}

const viewer=one('#viewer'),photos=all('.photo img')
let active=0
function showPhoto(i){
 active=(i+photos.length)%photos.length
 const photo=photos[active],img=one('img',viewer)
 img.src=photo.src;img.alt=photo.alt
 one('span',viewer).textContent=`${active+1} / ${photos.length}   —   ${photo.alt}`
}
photos.forEach((photo,i)=>photo.parentNode.onclick=()=>{showPhoto(i);viewer.showModal()})
carousel(viewer,step=>showPhoto(active+step))
if(window.gsap && window.ScrollTrigger){
 gsap.registerPlugin(ScrollTrigger)
 if(hero)gsap.matchMedia().add('(min-width: 971px) and (prefers-reduced-motion: no-preference)',()=>{
  gsap.fromTo('.aboutPhoto',{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'},
   {clipPath:'polygon(0 0,53% 0,46% 100%,0 100%)',ease:'none',scrollTrigger:{trigger:'.about',start:'top bottom',end:'top 33%',scrub:true}})
  gsap.fromTo('.aboutPhoto img',{xPercent:0},{xPercent:-21,ease:'none',scrollTrigger:{trigger:'.about',start:'top bottom',end:'top 33%',scrub:true}})
 })
 gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
  if(hero){
   gsap.from('.scene',{scale:1.04,duration:1.65,ease:'power2.out'})
   const trigger={trigger:hero,start:'top top',end:'bottom top',scrub:true}
   gsap.to('.scene',{yPercent:23,ease:'none',scrollTrigger:trigger})
   gsap.to('.heroLead',{yPercent:-9,ease:'none',scrollTrigger:{...trigger}})
   gsap.fromTo('.aboutPhoto img',{yPercent:-9},{yPercent:9,ease:'none',scrollTrigger:{trigger:'.aboutPhoto',start:'top bottom',end:'bottom top',scrub:true}})
  }
  gsap.from('.signature>div',{yPercent:64,ease:'none',scrollTrigger:{trigger:'.signature',start:'top 98%',end:'top 71%',scrub:true}})
  for(const img of all('.mainPhoto img,.gallery .photo img')){
   gsap.fromTo(img,{scale:1.14,yPercent:-5},{scale:1.14,yPercent:5,ease:'none',scrollTrigger:{trigger:img.parentNode,start:'top bottom',end:'bottom top',scrub:true}})
  }
 })
}


const comparison=one('.comparison')
if(comparison&&window.WebGL2RenderingContext){
 const button=one('.view3d',comparison),label=one('span',button)
 const stage=one('.stage',comparison)
 const model=one('.models',stage)
 function show(active){
  stage.hidden=!active
  button.setAttribute('aria-pressed',String(active))
  label.textContent=active?'Смотреть фото':'Смотреть в 3D'
 }
 function fallback(){
  show(false);button.disabled=true
  label.textContent='3D недоступно'
 }
 model.addEventListener('unavailable',fallback)
 button.hidden=false
 button.onclick=()=>{
  if(one('canvas',model)){show(stage.hidden);return}
  button.disabled=true
  label.textContent='Загружаем 3D…'
  stage.hidden=false
  const script=document.createElement('script')
  script.src='models.js'
  script.onload=()=>{
   if(!one('canvas',model)){fallback();return}
   button.disabled=false;show(true)
  }
  script.onerror=fallback
  document.head.append(script)
 }
}
