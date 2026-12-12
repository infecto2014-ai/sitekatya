import {bundle} from './bundle.mjs'
import {cover,catalogue,signature,preview} from '../src/studio.mjs'
import {readFileSync,mkdirSync,writeFileSync,copyFileSync,existsSync,unlinkSync} from 'node:fs'
import {company as c,areas,slides,faq} from '../src/data.mjs'
import {icon,symbol} from '../src/icons.mjs'
const domain=process.env.SITE_URL?.replace(/\/+$/,'') || ''
if(domain && (!/^https:\/\/[a-z\d.-]+(?::\d+)?(?:\/[a-z\d_-]+)*$/i.test(domain)||new URL(domain).href.replace(/\/$/,'')!==domain))throw Error('Use an HTTPS site URL for SITE_URL')
const homePath=domain?new URL(domain+'/').pathname:'index.html'
const dir=process.env.PREVIEW_TEST==='yes'?'.work/check':'dist'
const write=(name,body)=>writeFileSync(dir+'/'+name,body)
const copy=(from,to)=>copyFileSync(from,dir+'/'+to)
mkdirSync(dir+'/fonts',{recursive:true})
mkdirSync(dir+'/img',{recursive:true})
const usedImages=new Set([...areas.map(a=>a.image+'-640.webp'),'share.jpg','mobile.webp'])
if(!domain&&existsSync(dir+'/sitemap.xml'))unlinkSync(dir+'/sitemap.xml')
for(const family of ['oswald','onest']){
 const pkg='node_modules/@fontsource'+(family==='oswald'?'':'-variable')+'/'+family
 for(const range of ['cyrillic','latin']){
  copy(`${pkg}/files/${family}-${range}-${family==='oswald'?'600':'wght'}-normal.woff2`,`fonts/${family}-${range}.woff2`)
 }
 copy(pkg+'/LICENSE','fonts/'+family+'-LICENSE.txt')
}
for(const lib of ['gsap','ScrollTrigger']) copy(`node_modules/gsap/dist/${lib}.min.js`,lib+'.min.js')
copy('src/site.js','site.js')
await bundle(write)
copy('node_modules/three/LICENSE','three-LICENSE.txt')
copy('src/metal.webp','metal.webp')
copy('src/light.js','light.js')
const css=readFileSync('src/site.css','utf8')+'\n'+readFileSync('src/studio.css','utf8')
write('site.css',domain?css:css.replace(/url\((fonts\/[^)]+)\)/g,(_,font)=>'url(data:font/woff2;base64,'+readFileSync(dir+'/'+font).toString('base64')+')'))
write('mark.svg',symbol.replace('fill="none">','fill="none"><rect width="56" height="48" rx="6" fill="#111619"/>'))
const tel=num=>'tel:'+num.replace(/[^+0-9]/g,'')
const phone=(i)=>`<a class="phone" aria-label="Позвонить, ${c.phones[i].join(', ')}" href="${tel(c.phones[i][1])}">${c.phones[i][1]}</a>`
const vk=`<a href="${c.vk}" class="round vk" target="_blank" rel="noopener" aria-label="ВКонтакте">${icon('vk')}</a>`
const logo=`<a class="logo" href="index.html" aria-label="Жесть Металл, главная">${symbol}<span>Жесть<i></i>Металл</span></a>`
const close=`<button class="round close" aria-label="Закрыть" data-close>${icon('close')}</button>`
const btn=(txt='Рассчитать стоимость')=>`<a href="#contacts" data-quote class="btn">${txt}${icon('up')}</a>`
const nav=[['products','Продукция'],['works','Наши работы'],['about','О компании'],['contacts','Контакты']]
const links=(home)=>nav.map(([id,n])=>`<a href="${home||id==='contacts'?'':'index.html'}#${id}">${n}</a>`).join('')
const header=home=>`<a class="skip" href="#main">К содержанию</a>
<header><div class="wrap bar">${logo}<nav>${links(home)}</nav><div class="right">${icon('phone','handset')}${phone(0)}${vk}<button class="menu round" aria-haspopup="dialog" aria-label="Меню">${icon('menu')}</button></div></div></header>
<dialog id="menu" aria-label="Меню сайта">${close}${logo}<nav>${links(home)}</nav>${phone(0)}${vk}</dialog>`
const wide=name=>['cover','facade','fence'].includes(name)
const widths={cover:1858,parapet:1156,grille:1156,vent:1280,flashing:1200,stairs:640,steps:640,slats:1440,hood:1440,house:1440,workshop:1440,gate:1440,grinding:1440}
const img=(name,alt,props='')=>{
 const full=name+'-'+(wide(name)?1920:1440)+'.webp'
 const width=widths[name]||700
 usedImages.add(full)
 usedImages.add(name+'-640.webp')
 if(name==='cover')usedImages.add('cover-1200.webp')
 const sources=[...(width>640?['img/'+name+'-640.webp 640w']:[]),...(name==='cover'?['img/cover-1200.webp 1200w']:[]),'img/'+full+' '+width+'w'].join(', ')
 return `<img src="img/${name}-${wide(name)?1920:1440}.webp" srcset="${sources}" sizes="${props.includes('high')?'100vw':'(max-width: 700px) 96vw, 48vw'}" ${props||'loading="lazy"'} alt="${alt}">`
}
const arrows=`<button class="round prev" aria-label="Предыдущий кадр">${icon('arrow','back')}</button><button class="round next" aria-label="Следующий кадр">${icon('arrow')}</button>`
const hero=cover({img,btn,arrows})
const products=(all)=>`<div class="grid">${all.map(a=>`<a class="tile" href="${a.slug}.html">${img(a.image,'')}<div><h3>${a.name}</h3><span class="round">${icon('up')}</span></div></a>`).join('')}</div>`
const gallery=(items)=>`<div class="gallery">${items.map(([name,title])=>`<button class="photo" aria-label="Увеличить фото. ${title}">${img(name,title)}<span class="workTitle">${title}</span><span class="round">${icon('plus')}</span></button>`).join('')}</div>`
const home=`${hero}
${catalogue}
<section class="about" id="about"><div class="aboutPhoto">${img('grinding','Резка стального профиля')}</div><div class="wrap"><div class="aboutText">
<div class="eyebrow"><i></i>О компании</div><h2>Своё производство<br>в Калининграде</h2>
<p>В мастерской «Жесть | Металл» работают жестянщики, сварщики и монтажники. Мы берём на себя весь заказ от чертежа до установки.</p>
<p>Гнём листовой металл, свариваем каркасы из профильной трубы, изготавливаем мебель в стиле лофт и ограждения с элементами художественной ковки.</p>
<div class="specs"><div>до <strong>3,1</strong> м<small>Длина изделия из жести</small></div><div>до <strong>2,5</strong> мм<small>Толщина листа</small></div></div>
</div></div></section>
<section class="wrap block" id="works"><div class="intro"><h2>Наши работы</h2><a class="textLink" target="_blank" rel="noopener" href="${c.vk}">Больше работ в ВК ${icon('up')}</a></div>
${gallery([areas[0].gallery[0],areas[4].gallery[1],areas[5].gallery[0],['workshop','Сборка колпака в мастерской'],areas[5].gallery[2],areas[0].gallery[1]])}</section>
<section class="wrap questions block"><h2>Вопросы <br>и ответы</h2><div>${faq.map(([q,a])=>`<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}</div></section>`
const service=a=>`<section class="service"><div class="wrap">
<div class="eyebrow"><i></i>Продукция / 0${areas.indexOf(a)+1}</div><div class="crumb"><a href="index.html">Главная</a> / <a href="index.html#products">Продукция</a></div>
<div class="serviceIntro"><div><h1>${a.name}</h1><p>${a.description}</p>${btn()}</div>${preview(a,img)}</div>
</div></section>
<section class="wrap block split"><h2>Что изготавливаем</h2><div>${a.items.map(([t,d])=>`<article><h3>${t}</h3><p>${d}</p></article>`).join('')}</div></section>
<section class="wrap examples"><h2>Примеры изделий</h2>${gallery(a.gallery)}</section>
<section class="wrap block split request"><h2>Как заказать</h2><div><p>${a.request}</p>${btn('Обсудить заказ')}</div></section>
<section class="wrap related block"><h2>Другие направления</h2>${products([...areas,...areas].slice(areas.indexOf(a)+1,areas.indexOf(a)+4))}</section>`
const map='https://yandex.ru/maps/?text='+encodeURIComponent(c.city+', '+c.street)
const footer=`<footer id="contacts"><div class="wrap">
<div class="intro"><h2>Обсудим ваш проект?</h2>${btn('Запросить расчёт')}</div>
<div class="contactGrid">
<div>${c.phones.map(([n],i)=>`<div>${phone(i)} <small>${n}</small></div>`).join('')}</div>
<div>${c.emails.map(e=>`<div><a href="mailto:${e}">${e}</a></div>`).join('')}</div>
<div><a href="${map}" target="_blank" rel="noopener">${c.city} ${icon('up')}<br>${c.street}</a></div>${vk}</div>
${signature}<div class="legal">${logo}<small>${c.owner}<br>ИНН ${c.inn}</small><a class="round" href="#top" aria-label="Наверх">${icon('arrow','top')}</a></div></div></footer>`
const dialogs=(a)=>`<dialog id="quote" aria-labelledby="quoteTitle">${close}<h2 id="quoteTitle">Запросить расчёт</h2>
<p>${a?.request||'Расскажите, что нужно изготовить, укажите размеры и количество. Фото или чертёж можно приложить к письму или сообщению.'}</p>
<a class="channel" href="mailto:${c.emails[0]}?subject=${encodeURIComponent('Запрос расчёта — '+(a?.name||'изделия из металла'))}&amp;body=${encodeURIComponent('Здравствуйте! Прошу рассчитать стоимость.\nИзделие: '+(a?.name||'')+'\nРазмеры и количество: \nДоставка и монтаж: \nКонтакт для связи: ')}">Написать на почту ${icon('up')}</a>
<a class="channel" target="_blank" rel="noopener" href="https://vk.me/tin_metall">Написать в ВК ${icon('vk')}</a>
<div class="channel">${phone(0)} <small>${c.phones[0][0]}</small></div><div class="channel">${phone(1)} <small>${c.phones[1][0]}</small></div></dialog>
<dialog id="viewer" aria-label="Просмотр фотографий">${close}<img alt=""><div><span aria-live="polite"></span>${arrows}</div></dialog>`
const org={'@type':'LocalBusiness',name:c.name,legalName:c.owner,taxID:c.inn,telephone:c.phones.map(p=>tel(p[1]).slice(4)),email:c.emails,address:{'@type':'PostalAddress',addressCountry:'RU',addressLocality:c.city,streetAddress:c.street},sameAs:[c.vk],...(domain?{url:domain+'/',image:domain+'/img/share.jpg'}:{})}
const paths=['/',...areas.map(a=>'/'+a.slug+'.html')]
for (const [i,a] of [null,...areas].entries()){
 let title=a? a.topic+' в Калининграде | '+c.name:'Металлоконструкции на заказ в Калининграде — Жесть | Металл'
 let desc=a?a.description:'Собственное производство в Калининграде. Изделия из листового металла, ограждения, навесы, лестницы, кровля и фасады. Изготовление по размерам, доставка и монтаж.'
 let url=domain+paths[i]
 const graph = a ? [{'@type':'Service',name:a.name,serviceType:a.topic,description:desc,areaServed:c.city,provider:org,...(domain?{url}:{})}] :
  [{...org,hasOfferCatalog:{'@type':'OfferCatalog',name:'Изделия из металла',itemListElement:areas.map(item=>({'@type':'Offer',itemOffered:{'@type':'Service',name:item.name,...(domain?{url:domain+'/'+item.slug+'.html'}:{})}}))}}]
 if(domain&&a)graph.push({'@type':'BreadcrumbList',itemListElement:[
  {'@type':'ListItem',position:1,name:'Главная',item:domain+'/'},
  {'@type':'ListItem',position:2,name:a.name,item:url}
 ]})
 const schema={'@context':'https://schema.org','@graph':graph}
 const pageName=a?a.slug+'.html':'index.html'
 write(pageName,`<!doctype html>
<html lang="ru" id="top"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><meta name="theme-color" content="#111619">
<link rel="icon" href="mark.svg"><meta property="og:type" content="website"><meta property="og:locale" content="ru_RU">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">
${domain?`<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:image" content="${domain}/img/share.jpg">`:''}
${domain?'<link rel="preload" href="fonts/oswald-cyrillic.woff2" as="font" type="font/woff2" crossorigin>':''}
<link rel="stylesheet" href="site.css"><noscript><style>.controls,.menu,.photo .round,.pause,.stage,.caption,.choice button{display:none!important}.catalogue{display:block}.choice a.tile{width:100%;justify-content:space-between}.choice a.tile:before{display:block;content:attr(aria-label);position:static;background:none}.photo{cursor:auto}</style></noscript><script type="application/ld+json">${JSON.stringify(schema)}</script>
<script defer src="gsap.min.js"></script><script defer src="ScrollTrigger.min.js"></script><script defer src="site.js"></script>${a?'':'<script defer src="light.js"></script>'}
</head><body>${header(!a)}<main id="main">${a?service(a):home}</main>${footer}${dialogs(a)}</body></html>`.replaceAll('href="index.html','href="'+homePath))
}
for(const name of usedImages)copy('src/img/'+name,'img/'+name)
write('robots.txt',`User-agent: *\nAllow: /\n${domain?'Sitemap: '+domain+'/sitemap.xml\n':''}`)
if(domain)write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(p=>`<url><loc>${domain}${p}</loc></url>`).join('')}</urlset>`)
console.log(paths.length,'pages built in',dir,domain||'(local preview)')
