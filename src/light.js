// Match the light source to the cover crop, including portrait screens.
;(()=>{
 const canvas=document.getElementById('arc'),ctx=canvas.getContext('2d')
 const image=one('.f0 img'),toggle=one('.pause')
 let w,h,x,y,unit,last=0,raf=0,shown=true,paused=false,budget=0
 const points=[]
 function measure(){
  w=canvas.clientWidth;h=canvas.clientHeight
  const dpr=Math.min(devicePixelRatio,1.1)
  canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr)
  const [px,py]=getComputedStyle(image).objectPosition.split(' ').map(n=>parseFloat(n)/100)
  const mobile=image.currentSrc.endsWith('mobile.webp')
  const iw=mobile?920:1858,ih=mobile?1050:846
  const scale=Math.max(image.clientWidth/iw,image.clientHeight/ih)
  x=(w-iw*scale)*px+scale*(mobile?368:1405)
  y=(image.clientHeight-ih*scale)*py+ih*scale*.804
  unit=Math.min(1.45,Math.max(.5,w/1500))
 }
 function spark(){
  const phi=Math.random()*2.92+.08
  const speed=(185+Math.random()**2*630)*unit
  points.push({x,y,vx:Math.cos(phi)*speed,vy:-Math.sin(phi)*speed,age:0,
   life:.22+Math.random()*.92,size:(.45+Math.random()*1.75)*unit})
 }
 function draw(now){
  const dt=Math.min(.036,(now-last)/1000)
  if(dt<.03){raf=requestAnimationFrame(draw);return}
  last=now;ctx.clearRect(0,0,w,h)
  const r=unit*(132+Math.sin(now*.012)*12+Math.sin(now*.007)*15)
  const light=ctx.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,'rgba(248,252,255,.92)')
  light.addColorStop(.24,'rgba(109,172,255,.28)')
  light.addColorStop(1,'rgba(64,121,255,0)')
  ctx.fillStyle=light;ctx.fillRect(x-r,y-r,r*2,r*2)
  budget+=dt*(Math.sin(now*.006)>.8?180:74)
  while(budget>=1){spark();budget--}
  for(let i=points.length-1;i>=0;i--){
   const p=points[i];p.age+=dt
   if(p.age>p.life){points.splice(i,1);continue}
   p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*510*unit
   const alpha=(1-p.age/p.life)**.7
   ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*.034,p.y-p.vy*.034)
   ctx.lineWidth=p.size*3;ctx.strokeStyle='rgba(255,84,8,'+alpha*.48+')';ctx.stroke()
   ctx.lineWidth=p.size;ctx.strokeStyle='rgba(255,'+Math.round(115+alpha*96)+',94,'+alpha+')';ctx.stroke()
  }
  raf=requestAnimationFrame(draw)
 }
 function update(){
  cancelAnimationFrame(raf)
  ctx.clearRect(0,0,w,h)
  toggle.hidden=!one('.f0').classList.contains('active')||!motion.matches
  if(!shown||document.hidden||paused||toggle.hidden)return
  measure();last=performance.now();raf=requestAnimationFrame(draw)
 }
 toggle.onclick=()=>{
  paused=!paused
  toggle.setAttribute('aria-pressed',String(paused))
  toggle.setAttribute('aria-label',paused?'Включить искры':'Остановить искры')
  one('path',toggle).setAttribute('d',paused?'M4 2v14l11-7z':'M4 3h3v12H4zm7 0h3v12h-3z')
  update()
 }
 image.addEventListener('load',measure)
 new ResizeObserver(measure).observe(image)
 new IntersectionObserver(([e])=>{shown=e.isIntersecting;update()}).observe(hero)
 document.addEventListener('visibilitychange',update)
 motion.addEventListener('change',update)
 hero.addEventListener('change',update)
 update()
})()
