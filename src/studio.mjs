import {icon} from './icons.mjs'
import {areas,slides} from './data.mjs'
const labels=['Сварочные работы','Фасады','Ограждения']
export function cover({img,btn,arrows}){
 return `<section class="hero" aria-label="Направления производства">
  <div class="scene">${slides.map(([n],i)=>`<picture class="frame f${i} ${i?'':'active'}">${i?'':'<source media="(max-width: 680px)" srcset="img/mobile.webp">'}${img(n,'',i?'fetchpriority="low"':'fetchpriority="high"')}</picture>`).join('')}<canvas id="arc" aria-hidden="true"></canvas></div>
  <div class="wrap heroContent">
    <div class="heroLead">
      <div class="eyebrow"><i></i>Производство в Калининграде</div>
      <div class="headlines" aria-live="polite">${slides.map(([,a,b,d],i)=>`<div class="slide" ${i?'hidden':''}><${i?'h2':'h1'}><span><em>${a}</em></span> <span><em>${b}</em></span></${i?'h2':'h1'}><p>${d}</p></div>`).join('')}</div>
      <div class="actions">${btn()}<a class="textLink" href="#works">Смотреть работы${icon('arrow','down')}</a></div>
    </div>
    <div class="base"><a class="scroller" href="#products">${icon('arrow','down')}Продукция</a>
    <div class="controls"><div class="progress"><b>01</b><span></span>03</div>
    <div class="film">${slides.map(([name],i)=>`<button class="still" aria-pressed="${!i}" aria-label="${labels[i]}"><img src="img/${name}-640.webp" alt="" fetchpriority="low"></button>`).join('')}</div>
    ${arrows}</div>
    <button class="pause round" aria-label="Остановить искры" aria-pressed="false"><svg viewBox="0 0 18 18" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M4 3h3v12H4zm7 0h3v12h-3z"/></svg></button></div>
  </div></section>`
}
const tools=`<div class="modelTools" hidden><span>3D</span><button class="explode" aria-pressed="false">Разобрать ${icon('plus')}</button></div>
    <div class="orbit" hidden><svg width="35" height="20" viewBox="0 0 35 20" fill="none" stroke="currentColor"><path d="M19 15C37 15 39 4 18 4S-3 15 13 15m-4-4 4 4-4 4"/></svg> Вращайте модель</div>
`
export const catalogue=`<section class="block" id="products">
 <div class="wrap catalogue">
  <div class="index">
   <div class="eyebrow"><i></i>Продукция</div>
   <h2>Что изготавливаем</h2>
   <div class="choices">${areas.map((a,i)=>`<div class="choice${i===3?' chosen':''}">
    <button data-model="${i}" aria-pressed="${i===3}" aria-controls="specimen"><small>0${i+1}</small>${a.name}</button>
    <a class="tile" href="${a.slug}.html" aria-label="${a.name}. Подробнее">${icon('up')}</a>
   </div>`).join('')}</div>
  </div>
  <div id="specimen">
   <div class="stage">
    <div class="crosses" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="models">${areas.map((a,i)=>`<img class="sample" ${i===3?'':'hidden'} src="img/${a.image}-640.webp" alt="${a.name}" loading="lazy">`).join('')}</div>
    ${tools}   </div>
   <div class="caption" aria-live="polite"><div>${areas.map((a,i)=>`<div class="desc" ${i!==3?'hidden':''}><h3>${a.name}</h3><p>${a.items.map(item=>item[0]).join(' · ')}</p></div>`).join('')}</div><a class="more" href="navesy.html">Подробнее ${icon('up')}</a></div>
  </div>
 </div>
</section>`
export const signature=`<div aria-hidden="true" class="signature"><div>ЖЕСТЬ <i></i> МЕТАЛЛ</div></div>`


export function preview(a,img){
 const i=areas.indexOf(a)
 return `<div class="comparison">
  <div class="mainPhoto">${img(a.image,a.name,'fetchpriority="high"')}</div>
  <div class="stage" hidden>
   <div class="models" data-index="${i}"></div>${tools}
  </div>
  <button type="button" class="view3d" hidden aria-pressed="false">
   <svg width="20" height="22" viewBox="0 0 20 22" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 6 10 1l9 5v10l-9 5-9-5zM1 6l9 5 9-5m-9 5v10"/></svg><span>Смотреть в 3D</span>
  </button>
 </div>`
}
