import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Each component has a separate travel vector for the exploded view.
const steel=new T.MeshStandardMaterial({color:0x626e78,roughness:.36,metalness:.76})
const silver=steel.clone(),orange=steel.clone(),black=steel.clone()
silver.color.set(0xbcc4cb);black.color.set(0x2a3036)
orange.color.set(0xff631e);orange.metalness=.38
const shapes=new Map()
function specimen(index){
 const group=new T.Group()
 function put(geometry,x,y,z,mat=steel,travel=[0,0,0]){
  const m=new T.Mesh(geometry,mat)
  m.position.set(x,y,z)
  m.userData.start=m.position.clone()
  m.userData.move=new T.Vector3(...travel)
  group.add(m)
  return m
 }
 function box(x,y,z,w,h,d,mat,t){
  const key=[w,h,d].join(':')
  if(!shapes.has(key))shapes.set(key,new RoundedBoxGeometry(w,h,d,1,Math.min(.018,w*.23,h*.23,d*.23)))
  return put(shapes.get(key),x,y,z,mat,t)
 }
 function tube(x,y,z,r,h,mat,t){
  return put(new T.CylinderGeometry(r,r,h,32),x,y,z,mat,t)
 }
 const sides=[-1,1]
 if(index===3){
  // Free-standing mono-pitch canopy with braced trusses and ribbed panels.
  for(const s of sides){
   for(const z of [-1.22,1.22]){
    const x=s*2.08,h=2.18-.11*z,v=[s*.67,0,z*.4]
    box(x,h/2,z,.135,h,.135,steel,v)
    box(x,.04,z,.37,.08,.36,black,[s*.67,-.23,z*.4])
    box(x,h-.16,z,.145,.12,.145,orange,v)
    for(const dx of sides)for(const dz of sides)tube(x+dx*.13,.09,z+dz*.12,.022,.03,silver,[s*.67,-.2,z*.4])
    box(x-s*.34,h-.175,z,.09,.97,.09,steel,v).rotation.z=s*.78
   }
   box(s*2.08,2.25,0,.14,.16,3.05,steel,[s*.65,.2,0]).rotation.x=.11
  }
  for(const z of [-1.25,0,1.25]){
   const y=2.325-.11*z, v=[0,.34,z*.42]
   for(const dy of [0,.38])box(0,y+dy,z,4.76,.085,.11,steel,v)
   for(let n=0;n<12;n++)box(-2.2+n*.4,y+.19,z,.055,.51,.07,n===0?orange:steel,v).rotation.z=(n%2?1:-1)*.81
  }
  for(let n=-4;n<=4;n++){
   const x=n*.55,v=[n*.13,.95,0]
   box(x,2.82,0,.545,.055,3.42,steel,v).rotation.x=.11
   box(x-.25,2.865,0,.035,.075,3.42,silver,v).rotation.x=.11
  }
  for(const s of sides)box(0,2.83-s*.19,1.7*s,5,.15,.07,black,[0,.82,s*.42])
 }else if(index===0){
  // Standing seam sample and rainwater collection.
  for(let k=-3;k<=3;k++){
   let x=.62*k,t=[k*.19,.68,0]
   box(x,2.28,0,.618,.052,3.24,steel,t).rotation.x=.39
   box(x-.3,2.33,0,.037,.12,3.24,k===-3?orange:silver,t).rotation.x=.39
   box(x,1.595,1.51,.616,.14,.05,steel,t)
  }
  for(const s of sides)box(0,2.15-.39*s,s*1.03,4.28,.14,.18,black,[0,-.26,0]).rotation.x=.39
  box(0,1.46,1.6,4.52,.04,.32,steel,[0,0,.55])
  box(0,1.59,1.74,4.52,.26,.055,black,[0,0,.55])
  box(0,1.71,1.77,4.56,.05,.05,silver,[0,0,.55])
  tube(1.43,.73,1.6,.145,1.44,steel,[.65,-.27,.55])
  for(let y of [.23,1.24,1.43])tube(1.43,y,1.6,.162,.065,y===1.24?orange:silver,[.65,-.27,.55])
 }else if(index===1){
  for(let n=-2;n<=2;n++)box(n,0,-.22,.065,3.1,.13,silver,[0,0,-.62])
  for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
   const t=[x*.32,y*.32,.16+(x+y+2)*.34]
   box(x*1.38,y*.94,0,1.35,.91,.16,x===1&&y===0?orange:steel,t)
   for(let s of sides)box(x*1.38,y*.94+s*.39,.083,1.22,.012,.008,black,t)
  }
 }else if(index===2){
  for(const s of sides){
   box(2.15*s,0,0,.18,2.85,.22,black,[s*.76,0,0])
   box(2.15*s,1.41,0,.21,.08,.25,silver,[s*.76,.35,0])
   box(2.15*s,1.33,0,.19,.04,.23,orange,[s*.76,0,0])
  }
  for(let k=-5;k<=5;k++){
   const t=[0,k*.105,k%2?.42:-.3]
   box(0,k*.23,0,4.12,.265,.042,steel,t).rotation.x=-.48
   box(0,k*.23+.11,-.06,4.12,.027,.077,silver,t)
  }
 }else if(index===4){
  const slope=Math.atan(.6)
  for(const s of sides){
   box(0,-.27,s*.7,4.76,.2,.1,steel,[0,-.38,s*.68]).rotation.z=slope
   box(0,1.07,s*.79,4.76,.086,.095,silver,[0,.58,s*.64]).rotation.z=slope
   for(let i=-4;i<=4;i+=2)box(i*.47,.45+i*.282,s*.79,.058,1.23,.068,black,[0,.26,s*.6])
  }
  for(let i=-4;i<=4;i++){
   for(const s of sides)box(i*.47,i*.282-.12,s*.7,.11,.21,.096,steel,[0,-.34,s*.68])
   box(i*.47,i*.282,0,.49,.09,1.57,steel,[i*.13,0,0])
   box(i*.47-.23,i*.282+.04,0,.035,.025,1.57,i===-4?orange:silver,[i*.13,0,0])
  }
 }else{
  for(const s of sides){
   box(0,s*1.39,0,4.44,.2,.46,steel,[0,s*.65,0])
   box(s*2.12,0,0,.2,2.62,.46,steel,[s*.73,0,0])
   for(const k of sides)tube(s*2.12,k*1.39,.24,.048,.03,silver,[0,k*.65,0]).rotation.x=Math.PI/2
  }
  for(let k=-3;k<=3;k++){
   const t=[0,k*.11,k%2?.58:-.48]
   box(0,k*.356,0,4.05,.058,.54,silver,t).rotation.x=.67
   box(0,k*.356-.17,.21,4.05,.075,.04,k===3?orange:steel,t)
  }
 }
 const bounds=new T.Box3().setFromObject(group)
 group.position.copy(bounds.getCenter(new T.Vector3())).negate()
 return group
}

function mount(){
 const holder=document.querySelector('.models')
 const surface=document.createElement('canvas')
 const context=surface.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!context)return
 const renderer=new T.WebGLRenderer({canvas:surface,context,alpha:true,antialias:true})
 const canvas=renderer.domElement
 canvas.tabIndex=0
 canvas.setAttribute('aria-label','Повернуть модель. Используйте стрелки влево и вправо')
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,3,-3,.1,80)
 camera.position.set(0,0,15)
 // A small procedural studio map provides broad softbox reflections on bevels.
 const env=document.createElement('canvas')
 env.width=512;env.height=256
 const ctx=env.getContext('2d')
 ctx.fillStyle='#414751';ctx.fillRect(0,0,512,256)
 for(const x of [0,182,302,466]){
  ctx.fillStyle='#ffffff';ctx.fillRect(x,15,32,144)
  ctx.fillStyle='#c1cfe0';ctx.fillRect(x+42,30,9,92)
 }
 ctx.fillStyle='#d8dfe4';ctx.fillRect(0,186,512,70)
 const map=new T.CanvasTexture(env)
 map.mapping=T.EquirectangularReflectionMapping;map.colorSpace=T.SRGBColorSpace
 scene.environment=map
 scene.add(new T.HemisphereLight(0xffffff,0xdfebff,1.3))
 const key=new T.DirectionalLight(0xfff6ea,3.1)
 key.position.set(3,6,5);scene.add(key)
 const rim=new T.DirectionalLight(0xecf7ff,2.7)
 rim.position.set(-5,3,-4);scene.add(rim)
 const pivot=new T.Group()
 scene.add(pivot)
 const cache=[]
 let group,id,yaw=-.57,pitch=.32,drag=null,expanded=false,frame=0,visible=true,start=0,from=0,duration=0,amount=0,entrance=false
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const expand=document.querySelector('.explode')
 function draw(time,force=false){
  frame=0
  if(!visible&&!force)return
  const p=duration?Math.min(1,Math.max(0,(time-start)/duration)):1
  const target=expanded?1:0
  amount=target+(from-target)*(1-p)**3
  for(const m of group.children){
   const delay=entrance?.19*Math.min(1,Math.abs(m.userData.start.x)/2.5):0
   const v=entrance?Math.pow(1-Math.max(0,(p-delay)/(1-delay)),3):amount
   m.position.copy(m.userData.start).addScaledVector(m.userData.move,v)
  }
  pivot.rotation.set(pitch,yaw+(entrance?.42*amount:0),0,'XYZ')
  const zoom=(id===3?.91:id===4?.94:1)*(1-.22*amount)
  pivot.scale.setScalar(zoom)
  renderer.render(scene,camera)
  if(p<1)request()
  else canvas.dataset.ready='true'
 }
 function request(){if(!frame&&visible)frame=requestAnimationFrame(draw)}
 function size(){
  const w=holder.clientWidth,h=holder.clientHeight
  if(!w||!h)return
  const v=Math.max(2.78,3.35*h/w)
  camera.top=v;camera.bottom=-v;camera.right=v*w/h;camera.left=-camera.right;camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
  renderer.setSize(w,h,false)
  if(visible)request()
  else draw(start+duration,true)
 }
 function swap(i,instant=false){
  if(group)pivot.remove(group)
  id=i;group=cache[i]??=specimen(i)
  pivot.add(group)
  expanded=false;entrance=true;from=1
  yaw=i===4?.65:-.57;pitch=i===4?.37:.32
  start=performance.now();duration=instant||reduce.matches?0:900
  expand.firstChild.data='Разобрать ';expand.setAttribute('aria-pressed','false')
  canvas.dataset.ready='false'
  canvas.dataset.model=i
  request()
 }
 expand.onclick=()=>{
  canvas.dataset.ready='false';expanded=!expanded;entrance=false;from=amount
  duration=reduce.matches?0:540;start=performance.now()
  expand.firstChild.data=expanded?'Собрать ':'Разобрать '
  expand.setAttribute('aria-pressed',String(expanded));request()
 }
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,yaw,pitch}
 }
 canvas.onpointermove=e=>{
  if(!drag)return
  yaw=drag.yaw+(e.clientX-drag.x)*.012
  pitch=T.MathUtils.clamp(drag.pitch+(e.clientY-drag.y)*.007,-.8,1.2)
  request()
 }
 canvas.onlostpointercapture=()=>drag=null
 canvas.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();yaw+=e.key==='ArrowLeft'?-.2:.2;request()
 }
 swap(Number(holder.dataset.index??document.querySelector('.chosen button').dataset.model))
 size()
 holder.append(canvas)
 holder.closest('.stage').classList.add('rendered')
 for(const el of document.querySelectorAll('.modelTools,.orbit'))el.hidden=false
 new ResizeObserver(size).observe(holder)
 new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting
   if(visible)request()
 }).observe(holder)
 holder.addEventListener('choose',e=>swap(e.detail.index,e.detail.instant))
 canvas.addEventListener('webglcontextlost',()=>{
  holder.closest('.stage').classList.remove('rendered')
  holder.dispatchEvent(new Event('unavailable'))
  for(const el of document.querySelectorAll('.modelTools,.orbit'))el.hidden=true
 })
}
if(window.WebGL2RenderingContext){
 try{mount()}catch(e){console.warn('3D preview unavailable',e)}
}
