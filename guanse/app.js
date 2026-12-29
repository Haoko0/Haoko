'use strict';
const $=s=>document.querySelector(s),main=$('main'),modal=$('#modal'),esc=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k])),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,lo=0,hi=100)=>Math.min(hi,Math.max(lo,v));
const paths={sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5 M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',gallery:'M3 21h18M4 8h16L12 3 4 8m2 3v7m4-7v7m4-7v7m4-7v7',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',frame:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M9 4v16m6-16v16M3 10h18M3 14h18',spark:'M12 2Q12 12 22 12Q12 12 12 22Q12 12 2 12Q12 12 12 2Z M19 2v5m-2.5-2.5h5',eye:'M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',flame:'M13 2C13 8 6 9 8 13L5 10C-2 25 24 26 20 11L17 6Q17 10 15 11Q16 7 13 2Z',palette:'M12 2a10 10 0 1 0 0 20c3 0 1-3 2-5s8 1 8-5A10 10 0 0 0 12 2ZM7 10h.5m3-4h.5m4.5 1h.5M6 15h.5',expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',heart:'M12 21 3.5 12C-2 4 8 0 12 7 16 0 26 4 20.5 12Z',play:'M6 4v16l14-8Z',shuffle:'M3 6h2c6 0 7 12 14 12h2M3 18h2c3 0 4-2 5-4m4-6q2-2 5-2h2',close:'M5 5l14 14M5 19 19 5',camera:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',pen:'M3 21l1-5L17 3l4 4-13 13Z M14 6l4 4'};
function I(k){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`}
$('#brand').innerHTML=`<svg viewBox="0 0 40 40" aria-hidden="true">${Array.from({length:18},(_,i)=>`<path d="M20 3v10" transform="rotate(${i*20} 20 20)" stroke-width="3.3"/>`).join('')}<circle cx="20" cy="20" r="4" fill="currentColor" stroke="none"/></svg>观色`;
const tabs=['今日练习','世界艺廊','影像实验室','我的手记','技巧手册','构图图谱'],modes=['色彩感知','构图取景','艺术精读','视觉表达','细微辨色'],icons=['palette','frame','book','camera','eye'],covers=[102,2800,2700,1600],desc=['记住颜色，再亲手调出来','换个画幅，重新安排主次','先观察，再读作品的细节','用光线与色彩改变情绪'];
const byId=Object.assign(Object.create(null),Object.fromEntries(W.map(w=>[w.k,w]))),G=W.filter(w=>w.h),O=W.filter(w=>w.l);
const key='guan-se-v1',day=()=>{let d=new Date;return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000};
let db={start:day(),stars:[],logs:[],daily:{},difficulty:1},local=true,tab=0,tm,batch=0,focusW,editing=false;
try{Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'));localStorage.setItem(key,JSON.stringify(db))}catch{local=false}
function save(){try{localStorage.setItem(key,JSON.stringify(db));local=true}catch{local=false;toast('浏览器无法保存，请在手记中导出备份')}chromeUI()}
function toast(s){clearTimeout(tm);$('#toast').textContent=s;$('#toast').classList.remove('hide');tm=setTimeout(()=>$('#toast').classList.add('hide'),3000)}
function streak(){let days=new Set(db.logs.map(x=>x.day)),i=day()-(days.has(day())?0:1),n=0;while(days.has(i--))n++;return n}
function chromeUI(){$('nav').innerHTML=tabs.map((x,i)=>`<button class="${tab===i?'on':''}" onclick="go(${i})">${I(['sun','gallery','camera','book','pen','frame'][i])}${x}</button>`).join('');$('#stat').innerHTML=I('flame')+'连续练习 '+streak()+' 天'}
const btn=(s,fn,cls='btn')=>`<button class="${cls}" onclick="${esc(fn)}">${s}</button>`,link=(s,fn)=>btn(s,fn,'link'),head=(s,o='')=>`<div class="section between"><h2>${s}</h2>${o}</div>`,line=s=>`<div class="line">${s}</div>`,src=w=>assets[w.k]||(w.l?'a/'+w.k+'.webp':w.img),pic=(w,cls='cover')=>{
  const thumb=cls==='cover'&&w.l&&(w.h||w.k.startsWith('m'));
  const url=thumb?'preview/'+w.k+'.webp':src(w);
  const defer=thumb&&tab===0&&'IntersectionObserver' in window;
  return '<img class="'+cls+'" loading="lazy" decoding="async" '+(defer?'data-lazy':'src')+'="'+esc(url)+'" alt="'+esc(w.n)+'" '+(thumb?'data-full="'+esc(src(w))+'" ':'')+'onerror="fallbackImage(this)">';
};
function fallbackImage(img){
  const url=img.dataset.full;
  img.onerror=null;
  if(url)img.src=url;
  else img.alt='图像未加载，请检查网络或查阅馆藏';
}
let homeObserver;
function observePicks(){
  if(!('IntersectionObserver' in window))return;
  homeObserver=new IntersectionObserver((entries,observer)=>{
    for(const entry of entries)if(entry.isIntersecting){
      const img=entry.target;
      img.src=img.dataset.lazy;
      observer.unobserve(img);
    }
  },{rootMargin:'60px 0px'});
  main.querySelectorAll('img[data-lazy]').forEach(img=>homeObserver.observe(img));
}
const heart=w=>`<button aria-label="收藏作品" data-star="${w.k}" class="heart ${db.stars.includes(w.k)?'on':''}" onclick="star('${w.k}')">${I('heart')}</button>`;
function star(k){let yes=db.stars.includes(k);db.stars=yes?db.stars.filter(x=>x!==k):[...db.stars,k];save();document.querySelectorAll('[data-star="'+k+'"]').forEach(e=>e.classList.toggle('on',!yes));if(tab===3&&!editing)notes();if(tab===1&&!editing&&f.scope==='我的收藏')list()}
function tile(w){return `<div class="work"><button onclick="openArt('${w.k}')">${pic(w)}<h3>${esc(w.n)}</h3><p>${esc(attribution(w))} · ${esc(w.t)} · ${esc(w.d)}</p></button>${heart(w)}</div>`}
function go(i,scroll=true){homeObserver?.disconnect();clearTimeout(searchTimer);shelfActive=false;layoutId=activeLayout=-1;previousLesson=-1;tab=i;editing=false;focusW=null;round=null;modal.close();chromeUI();[home,gallery,studio,notes,practices,composition][i]();if(i===3&&bundledReady&&db.logs.some(x=>x.k&&!byId[x.k]&&/^[xn]\d+$/.test(x.k)))loadCatalog();if(scroll)window.scrollTo(0,0)}
function zoom(el,title){modal.innerHTML=`<img src="${el.tagName==='CANVAS'?el.toDataURL():el.src}" alt=""><div class="between">${esc(title)}${btn('关闭','modal.close()')}</div>`;modal.showModal()}
modal.onclick=e=>{if(e.target===modal)modal.close()}
const today=()=>G[((day()-db.start)%G.length+G.length)%G.length],progress=()=>db.daily[day()]||0;
const media=typeof homeMedia==='object'?homeMedia:{};
function home(){
let w=today(),d=new Date,done=progress(),picks=Array.from({length:4},(_,i)=>G[(day()-db.start+1+i*5+G.length*100)%G.length]);
main.innerHTML=`<div class="hero"><button class="bigpic" onclick="zoom({src:src(today())},today().n)" aria-label="查看完整作品"><img fetchpriority="high" src="${w.k==='500'&&media.hero?media.hero:src(w)}" alt="${esc(w.n)}"><span class="float">${I('expand')}</span></button><div class="intro">
<div class="row eyebrow">${I('sun')} 今日一练 <span class="date">${d.getMonth()+1} 月 ${d.getDate()} 日 · 周${'日一二三四五六'[d.getDay()]}</span></div>
<h1>${w.h}</h1><div class="caption">${esc(w.a)}《${esc(w.n)}》<br><small>${esc(w.d)} · ${w.t} · ${museum(w)}</small></div>
<div id="swatches" class="swatches"></div><div class="line">${btn(I('play')+(done===4?'再练一次':done?'继续练习':'开始练习'),'daily()','btn primary')}<span class="row meta">${done?done+' / 4 已完成':I('clock')+'约 5 分钟'}</span></div></div></div>
${starterLinks()}${head('专项练习',line(btn(I('camera')+'上传图片分析','scanUpload()')+link(I('shuffle')+'随机练习','randomMode()','link')))}<div class="grid">${modes.slice(0,4).map((x,i)=>`<button class="card" onclick="${i===1?'go(5)':'quick('+i+')'}"><img class="cover" style="object-position:50% ${[30,42,31,50][i]}%" data-cover="${covers[i]}" ${media[covers[i]]?'src="'+media[covers[i]]+'"':''} alt=""><div><h3>${I(icons[i])}${x}</h3><p>${desc[i]}</p></div></button>`).join('')}</div>
${head('今日选画',link('全部 '+totalCount.toLocaleString()+' 件','go(1)'))}<div class="shelf">${picks.map(tile).join('')}</div><div class="space"></div>${line(btn('技巧与参数','go(4)')+btn('细微辨色挑战','quick(4)')+btn('手机与离线使用','mobileHelp()'))}${footer()}`;
swatches(w);observePicks();if(!local)toast('当前浏览器不允许保存，离开前请导出手记')
}
function footer(){return `<footer class="muted"><a href="sources.html" target="_blank" rel="noopener">开放项目和来源说明</a><br>馆藏来源　<a href="https://www.metmuseum.org/hubs/open-access" target="_blank" rel="noopener">大都会艺术博物馆</a><a href="https://www.nga.gov/artworks/free-images-and-open-access" target="_blank" rel="noopener">美国国家美术馆 · 开放图像</a><a href="https://www.clevelandart.org/open-access" target="_blank" rel="noopener">克利夫兰艺术博物馆 · CC0</a> 精读中的中文题名为学习用译名，导读是一种解读。<br>联网探索更多作品　<a href="https://www.metmuseum.org/art/collection" target="_blank" rel="noopener">大都会艺术博物馆</a><a href="https://www.clevelandart.org/art/collection" target="_blank" rel="noopener">克利夫兰艺术博物馆</a></footer>`}
function load(w,url=src(w)){return new Promise((resolve,reject)=>{let i=new Image;i.onload=()=>resolve(i);i.onerror=reject;i.src=url})}
function palette(i){let c=document.createElement('canvas');c.width=c.height=60;let ctx=c.getContext('2d');ctx.drawImage(i,0,0,60,60);let a=ctx.getImageData(0,0,60,60).data,px=[];for(let j=0;j<a.length;j+=4)px.push([a[j],a[j+1],a[j+2]]);px.sort((x,y)=>lum(x)-lum(y));let centers=[.04,.23,.52,.79,.95].map(t=>px[Math.floor(t*px.length)]);for(let k=0;k<6;k++){let g=centers.map(()=>[0,0,0,0]);for(let p of px){let ix=0,b=1e9;centers.forEach((x,j)=>{let d=(p[0]-x[0])**2+(p[1]-x[1])**2+(p[2]-x[2])**2;if(d<b){b=d;ix=j}});p.forEach((x,j)=>g[ix][j]+=x);g[ix][3]++}centers=g.map((a,i)=>a[3]?a.slice(0,3).map(v=>Math.round(v/a[3])):centers[i])}return centers}
const lum=p=>p[0]*.2126+p[1]*.7152+p[2]*.0722,hex=p=>'#'+p.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('').toUpperCase();
function swatches(w){$('#swatches').innerHTML=pals[w.k].map(p=>{let h=hex(p);return `<button aria-label="查看颜色 ${h}" title="${colorName(p)} ${h}" style="--c:${h}" onclick="inspectColor('${w.k}')"></button>`}).join('')}
async function copy(h){try{await navigator.clipboard.writeText(h);toast('已复制 '+h)}catch{toast(h)}}
const f={layout:'所有构图',color:'全部色系',topic:0,inst:'所有馆藏',scope:'全部作品',region:'所有地区',type:'所有媒介',era:'所有年代',q:'',count:16},opts=(k,arr)=>`<select aria-label="${arr[0]}" onchange="f.${k}=this.value;refilter()">${arr.map(x=>`<option ${f[k]===x?'selected':''}>${esc(x)}</option>`).join('')}</select>`;
function gallery(){clearTimeout(searchTimer);main.innerHTML=`<div class="stack"><div class="between"><h1>世界艺廊</h1>${btn('随机一件','surprise()')}</div><p>${G.length} 件精读 · ${media.count||O.length} 件站内作品 · 共 ${totalCount.toLocaleString()} 条馆藏记录。可按英文原题检索。</p><div class="line">${btn("名作色卡","openShelf(0)")+btn("中国传统色","openShelf(1)")+btn("大都会精选","metGallery()")}</div><div class="line" id="indexStatus" role="status">${catalogStatus()}</div>${topicTools()}<div class="filters"><input type="search" placeholder="搜作品、艺术家、地区或媒介" value="${esc(f.q)}" oninput="queueSearch(this.value)">${opts('layout',['所有构图',...layouts.map(x=>x[1])])}${opts('color',['全部色系','红','橙','黄','绿','青','蓝','紫','玫红','黑','灰','白'])}${opts('inst',['所有馆藏','大都会艺术博物馆','克利夫兰艺术博物馆','美国国家美术馆'])}${opts('scope',['全部作品','专题精读','内置图像','联网扩展','我的收藏'])}${opts('region',['所有地区',...new Set(W.map(w=>w.r))])}${opts('type',['所有媒介',...new Set(W.map(w=>w.t))])}${opts('era',['所有年代','公元前','1—999 年','1000—1499 年','1500—1799 年','1800—1899 年','1900 年起'])}</div><div class="between"><span class="muted" id="result"></span>${link('清除筛选','resetFilters()')}</div><div class="shelf" id="works"></div><div class="center" id="more"></div></div>${footer()}`;list()}
function resetFilters(){Object.assign(f,{layout:'所有构图',color:'全部色系',topic:0,inst:'所有馆藏',scope:'全部作品',region:'所有地区',type:'所有媒介',era:'所有年代',q:'',count:16});gallery()}
let filtered=[];
const dict={'莫奈':'monet','梵高':'van gogh','荷马':'homer','北斋':'hokusai','广重':'hiroshige','日本':'japan','中国':'china','法国':'france','意大利':'italy','古埃及':'egypt','伦勃朗':'rembrandt','塞尚':'cezanne','透纳':'turner','德加':'degas','马奈':'manet','印度':'india','山水':'landscape','风景':'landscape','印象派':'impression','明代':'ming dynasty','清代':'qing dynasty','宋代':'song dynasty','唐代':'tang dynasty','韩国':'korea','玛雅':'maya','秘鲁':'peru','面具':'mask','伊朗':'iran','花':'flower','雨':'rain','雪':'snow','夜':'night','海':'sea','肖像':'portrait','浮世绘':'woodblock'};
let searchTimer;
function queueSearch(value){
  f.q=value;
  clearTimeout(searchTimer);
  searchTimer=setTimeout(()=>{if($('#works'))refilter()},150);
}
function refilter(){
  clearTimeout(searchTimer);
  f.count=16;
  list();
  if(f.scope==='联网扩展'||(f.scope==='我的收藏'&&db.stars.some(k=>!byId[k])))loadCatalog();
}
function list(){let q=f.q.trim().toLowerCase();filtered=W.filter(w=>{if(f.layout!=='所有构图'&&!layouts.some(x=>x[1]===f.layout&&[x[2],x[3]].includes(w.k)))return false;if(f.color!=='全部色系'&&!(pals[w.k]||[]).some(p=>colorFamily(p)===f.color))return false;if((f.topic&&(w.topic&f.topic)!==f.topic)||(f.inst!=='所有馆藏'&&museum(w)!==f.inst))return false;if(f.scope==='专题精读'&&!w.h||f.scope==='内置图像'&&!w.l||f.scope==='联网扩展'&&w.l||f.scope==='我的收藏'&&!db.stars.includes(w.k)||f.region!=='所有地区'&&w.r!==f.region||f.type!=='所有媒介'&&w.t!==f.type)return false;
let y=w.y,era=y==null?'未知':y<0?'公元前':y<1000?'1—999 年':y<1500?'1000—1499 年':y<1800?'1500—1799 年':y<1900?'1800—1899 年':'1900 年起';if(f.era!=='所有年代'&&era!==f.era)return false;if(!q)return true;let s=[w.n,w.a,w.c,w.r,w.t,w.e,w.h,w.m].join(' ').toLowerCase();return s.includes(q)||!!dict[q]&&s.includes(dict[q])});$('#result').textContent='找到 '+filtered.length+' 件 · 已显示 '+Math.min(f.count,filtered.length)+' 件';$('#works').innerHTML=filtered.slice(0,f.count).map(tile).join('');$('#more').innerHTML=filtered.length>f.count?btn('再看 24 件','f.count+=24;list()'):!filtered.length?(W.length<totalCount&&f.scope==='全部作品'&&f.color==='全部色系'&&f.layout==='所有构图'?'已载入的作品中暂无匹配，请尝试载入全部馆藏。':'没有匹配的作品，换个关键词试试。'):''}
function surprise(){if(filtered.length)openArt(pick(filtered).k);else toast('请先清除筛选')}
function back(){if(shelfActive&&focusW){openShelf(section);return}if(tab===5&&activeLayout>=0){diagram(activeLayout);return}if(tab===4&&previousLesson!==-1){let old=previousLesson;previousLesson=-1;lesson(old);return}let pos=returnY;go(tab);window.scrollTo(0,pos)}
let returnY=0;
function startView(){if(!editing)returnY=scrollY;editing=true;window.scrollTo(0,0)}
function topbar(name){return `<div class="between">${link(I('close')+'返回'+tabs[tab],'back()')}<span class="eyebrow">${name}</span></div>`}
function info(w){return `<div class="artinfo"><b>${esc(w.n)}</b><div class="muted">${esc([attribution(w),w.t,w.d].filter(Boolean).join(' · '))}${w.u?'<br>'+museum(w):''}</div></div>`}
function details(w){return w.u?`<details class="artinfo muted"><summary>馆藏资料与原作出处</summary>${esc([w.e||w.n,w.c,w.m].join(' / '))}<br><a href="${esc(w.u)}" rel="noopener" target="_blank">${w.k.startsWith('n')?'馆方高清图':'查看博物馆原页'}</a> · ${w.k.startsWith('n')?'藏品 ID '+w.k.slice(1)+' · 开放图像':'CC0'}</details>`:''}
function openArt(k){let w=byId[k];if(!w)return;startView();focusW=w;main.innerHTML=topbar(w.h?'专题精读':w.l?'内置作品':'联网作品')+`<div class="stage"><div class="stack"><button class="board" onclick="zoom(this.firstChild,focusW.n)">${pic(w,'')}<span class="float">${I('expand')}</span></button></div><div class="panel stack"><div class="between">${info(w)}${heart(w)}</div>${details(w)}${setLink(w)}<h2>${w.h||'从这件作品出发'}</h2><p>${w.q||guide(w)[0]}</p>${swatchInfo(w)}${line(stampColor(w)+(w.l?btn("分析画面","analyze(focusW)"):""))}${[2,0,1,3].filter(m=>w.l||m!==0).map((m,j)=>btn(I(icons[m])+modes[m],'start('+m+',focusW)',j?'btn':'btn primary')).join('')}</div></div>`;}



$('#upload').onchange=async e=>{let file=e.target.files[0];if(!file)return;e.target.value='';try{let img=new Image(),url=URL.createObjectURL(file);img.src=url;await img.decode();URL.revokeObjectURL(url);let c=document.createElement('canvas'),z=Math.min(1,1920/Math.max(img.width,img.height));c.width=img.width*z;c.height=img.height*z;let upctx=c.getContext('2d');upctx.fillStyle='#fff';upctx.fillRect(0,0,c.width,c.height);upctx.drawImage(img,0,0,c.width,c.height);assets.mine=c.toDataURL('image/png');byId.mine={k:'mine',n:'我的照片',a:'本机导入',l:1,t:'影像练习'};if(tab===5&&layoutId>=0&&!scanNext)tryLines('mine');else {if(tab!==2){tab=2;editing=false;window.scrollTo(0,0);chromeUI()}scanNext=false;analyze(byId.mine)}}catch{toast('无法读取图片，请选择 JPG 或 PNG 格式')}}

const prompts=[
['哪一处边缘清楚，哪一处边缘模糊？','沿着主体外轮廓走一圈。边缘清楚的地方容易抓住视线，模糊处常让相邻的颜色连成一片。','找一处可以弱化的背景细节，让主体边缘更清楚。'],
['画面里，哪两处在争夺你的注意力？','试着切到灰度。如果原来的焦点消失了，吸引你的也许是色相的差别。若仍然醒目，再检查面积和明暗。','只让一处颜色变亮，看看第二眼是否会移到别处。'],
['最暗的几块是连在一起的吗？','眯眼把所有细节合并成大块。想象把深色都涂成同一种黑，看看它们是围住了主体，还是将主体分开。','为下一个分镜画一张只有黑、白、灰的草图。'],
['哪些线索会让你猜测画框之外还有东西？','检查边缘被截断的轮廓和朝外的方向。试着区分真正看见的证据和自己补充的故事。','在下一张图里有意藏住一个细节，给观众一条线索。'],
['哪一处纹样出现了不止一次？','先看重复的间隔，再找与其他地方不同的一处。眼睛对规律的预期会让很小的变化变得醒目。','重复三次同一图形，改变其中一个的方向。'],
['物体的重量感来自哪里？','观察支点、最宽的位置和向外伸出的部分。再想象从另一侧看，留意实物和馆藏照的光线之间的区别。','为一个物体找两个拍摄角度，一个稳重，一个轻盈。'],
['哪些痕迹来自材料，哪些可能来自制作工具？','顺着几处细线看它们的起止，再核对馆藏材质。分辨手的动作、材料的限制和后来的磨损。','挑一种材料，用三种线条模拟它的触感。'],
['这件作品原来可能要从多远观看？','先退远看轮廓，再靠近看纹理。打开馆藏原页核对尺寸与用途，别让屏幕上相同的图像大小骗了你。','为同一物体分别设计一张远景和一张特写。']];
function guide(w){if(w.h)return [w.q,w.v,w.p];if(w.topic&4)return ['从哪个基本图形开始，你看到了重复和变化？','先看纹样单元，再看边饰和转角。观察工艺对线条方向的限制。美国设计索引里的图是对物件的记录，绘图者与制作者可能不同。','提取一个单元，只用两色，试画一个边饰。'];if(w.topic&2)return ['最先吸引你的是眼睛、手势还是环境？','先看头和肩膀有没有朝同一个方向，再看面部明暗分界与背景。换成灰度，试着只凭剪影猜出动作。','同一个人拍两张，只改变视线前方的留白。'];if(w.topic&1)return ['你觉得拍摄者站在什么位置？','寻找水平线和被画框截断的物体，想象机位高一点时，前后景的遮挡会怎样变化。','固定焦距，分别从腰部高度和视线高度取景。'];let i=parseInt(w.k.slice(1))||0;return prompts[/织|毯|绣|服装/.test(w.t)?[4,6,7][i%3]:/雕|饰|器|金工|陶瓷|玻璃|面具/.test(w.t)?[5,6,7,4][i%4]:i%5]}
let round=null,task,source,output,submitted,attempt,filters,answer,stamp,painting,timer,seen=0;
function randomMode(){quick(Math.floor(Math.random()*5))}
function quick(m){activeLayout=-1;let pool=m===2?G:O.filter(w=>w.k!==focusW?.k);let w=pick(pool);start(m,w)}
function daily(){round=progress()>=4?0:progress();start([2,0,1,3][round],today(),true)}
function advance(){round++;if(round===4){go(0);toast('今日四项已完成，去手记回看你的选择');return}start([2,0,1,3][round],focusW,true)}
async function start(m,w,inDay=false){
if(!inDay)round=null;clearTimeout(timer);startView();focusW=w;task=m;submitted=false;output=null;answer='';stamp=Date.now();let current=++batch;main.innerHTML=topbar(modes[m])+'<p class="center">正在准备作品…</p>';
try{
  const preview=m===2&&inDay&&w.k==='500'&&media.hero;
  const i=m===4?null:await load(w,preview||src(w));
  if(current!==batch||!editing)return;
  source=i;
  // Start observation immediately. Sampling, framing and grading always use the study image.
  if(preview)load(w).then(full=>{
    if(source===i&&i.isConnected)i.src=full.src;
  }).catch(()=>{});
}catch{main.innerHTML=topbar('图像未加载')+'<p>请检查网络或换一件内置作品。</p>'+details(w)+btn('换一件内置作品','quick('+m+')');return}
main.innerHTML=topbar(inDay?'今日一练 · '+(round+1)+' / 4':modes[m])+`<div class="stage"><div class="stack"><div id="board" class="board"></div><div id="under" class="between">${m===4?'':info(w)+(w.u?heart(w):'')}</div>${m===4?'':details(w)}</div><div class="stack panel" id="side">${inDay?'<div class="steps">'+[0,1,2,3].map(x=>'<i class="'+(x<=round?'on':'')+'"></i>').join('')+'</div>':''}<h2>${modes[m]}</h2><div id="body" class="stack"></div><div id="feedback" class="stack" aria-live="polite"></div></div></div>`;
if(source)$('#board').append(source);if(m===1||m===3)$('#board').parentElement.classList.add('live');[colors,crop,read,grade,odd][m]()}
function drawTo(c,i,side=1000){let s=Math.min(1,side/Math.max(i.width,i.height));c.width=Math.max(1,i.width*s);c.height=Math.max(1,i.height*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height)}
function memo(ph='写下一句观察或下次想做的改变（选填）'){return `<textarea id="memo" maxlength="900" placeholder="${ph}" aria-label="练习手记"></textarea>`}
function reveal(s){let el=$('#feedback');el.innerHTML=s;if(el.getBoundingClientRect().bottom>innerHeight)el.scrollIntoView({block:'nearest'})}
function read(){let w=focusW,g=guide(w);$('#body').innerHTML=`<h3>${g[0]}</h3><p>先看一会儿，选出最吸引你的线索，再对照导读。</p><div class="choice">${['颜色','明暗','线条','空间','材质','人物与故事'].map(s=>btn(s,'chooseClue(this)','chip')).join('')}</div>${line(btn('查看灰度','gray(this)')+btn('放大观察','zoom(source,focusW.n)'))}${memo('我先看到…，因为…（可以稍后补写）')}${btn('展开导读','interpret(this)','btn primary')}`}
function chooseClue(el){document.querySelectorAll('.choice .chip').forEach(x=>x.classList.toggle('on',x===el));answer=el.innerText}
function gray(el){source.style.filter=source.style.filter?'':'grayscale(1)';el.textContent=source.style.filter?'恢复原色':'查看灰度'}
function interpret(el){if(!answer&&!$('#memo').value.trim())return toast('先选一项线索，或写下你的观察');el.hidden=true;let g=guide(focusW);reveal(`<div class="tips"><strong>${focusW.h?'一种读法':'观察方法'}</strong><br>${g[1]}<br><br><strong>带回创作</strong><br>${g[2]}</div>${btn('记入手记','finish("我关注的线索 · "+(answer||"自主观察"))','btn primary')}`)}
const slider=(id,label,a,b,value,fn)=>`<label class="slider"><span class="between">${label}<span id="v${id}">${value}</span></span><input type="range" min="${a}" max="${b}" value="${value}" id="${id}" oninput="$('#v${id}').textContent=this.value;${fn}"></label>`,val=k=>+$('#'+k).value;
function hsl([r,g,b]){r/=255;g/=255;b/=255;let hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo,l=(hi+lo)/2,h=!d?0:hi===r?((g-b)/d+6)%6:hi===g?(b-r)/d+2:(r-g)/d+4;return [Math.round(h*60)%360,Math.round(d?100*d/(1-Math.abs(2*l-1)):0),Math.round(l*100)]}
function rgb([h,s,l]){s/=100;l/=100;let a=s*Math.min(l,1-l);return [0,8,4].map(n=>{let k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))))})}
let target,goal;
function colors(){let p=palette(source),t=pick(p.slice(1,4));target=hsl(t);goal=hex(rgb(target));seen=0;$('#body').innerHTML=`<p>从这件作品中提取了五种代表色。记住下方这块颜色，藏起它以后，凭记忆调回来。</p><div class="sample" style="display:block;background:${goal}"></div>${btn('记住了，开始调色','mix()','btn primary')}`}
function mix(){let [h,s,l]=target;$('#body').innerHTML=`<div class="sample"><div id="goal" style="background:#ebeae6"><small>目标色</small></div><div id="guess"><small>我的颜色</small></div></div>${slider('h','色相 °',0,359,(h+pick([33,64,290,317]))%360,'paint()')}${slider('s','饱和度 %',0,100,clamp(s+(s>55?-22:22)),'paint()')}${slider('l','明度 %',0,100,clamp(l+(l>50?-17:17)),'paint()')}${line(btn('再看 2 秒','peek()')+btn('对照结果','match()','btn primary'))}`;paint()}
function paint(){$('#guess').style.background=hex(rgb(['h','s','l'].map(val)))}
function peek(){clearTimeout(timer);let el=$('#goal');el.style.background=goal;seen++;timer=setTimeout(()=>el.style.background='#ebeae6',2000)}
function match(){clearTimeout(timer);let a=['h','s','l'].map(val),c=rgb(a),b=rgb(target),err=Math.round(Math.hypot(...b.map((x,i)=>c[i]-x))/Math.sqrt(3)),dh=((a[0]-target[0]+540)%360)-180,ds=a[1]-target[1],dl=a[2]-target[2];let parts=[Math.min(target[1],a[1])>6&&Math.abs(dh)>4?'色相'+(dh>0?'减':'加')+Math.abs(dh)+'°':'',Math.abs(ds)>2?'饱和度'+(ds>0?'降低':'提高')+Math.abs(ds)+' 点':'',Math.abs(dl)>2?'明度'+(dl>0?'降低':'提高')+Math.abs(dl)+' 点':''].filter(Boolean);
answer='目标 '+goal+' · 调出 '+hex(c)+' · RGB 误差 '+err+' / 255 · 回看 '+seen+' 次';$('#goal').style.background=goal;$('#body').querySelectorAll('input,button').forEach(el=>el.disabled=true);reveal(`<div class="tips"><b>${goal}　/　${hex(c)}</b><br>${parts.length?'再靠近一点，可以把'+parts.join('，')+'。':'两块颜色已经很接近了。'}<br>目标 HSL　${target.join(' · ')}<br><small>RGB 通道均方根误差 ${err} / 255，越低越接近。只衡量数值差异。</small></div>${line(btn('再调一次','mixAgain()')+btn('记下结果','finish(answer)','btn primary'))}`)}
function mixAgain(){$('#feedback').innerHTML='';mix()}
let diff,oddIndex,axis;
function odd(){let lv=db.difficulty||1,n=lv<4?3:lv<7?4:5;axis=pick([0,1,2]);let p=[Math.floor(Math.random()*360),47,52];diff=[0,21,17,14,12,10,8,6,5,4][lv];let a=[...p];a[axis]+=diff*pick([1,-1]);oddIndex=Math.floor(Math.random()*n*n);$('#board').innerHTML=`<div class="swatchtest" style="grid-template-columns:repeat(${n},1fr)">${Array.from({length:n*n},(_,i)=>`<button aria-label="色块 ${i+1}" style="background:${hex(rgb(i===oddIndex?a:p))}" onclick="guessOdd(${i},this)"></button>`).join('')}</div>`;$('#body').innerHTML=`<p>找出唯一不同的色块。每轮只改变色相、饱和度或明度中的一项。</p><label>难度　<select onchange="db.difficulty=+this.value;odd()">${Array.from({length:9},(_,i)=>`<option ${i+1===lv?'selected':''}>${i+1}</option>`).join('')}</select></label><small>答对升一级，答错降一级。屏幕和环境光也会影响辨色。</small>`}
function guessOdd(i,el){if(submitted)return;let ok=i===oddIndex,lv=db.difficulty;db.difficulty=clamp(lv+(ok?1:-1),1,9);document.querySelectorAll('.swatchtest button')[oddIndex].classList.add('good');if(!ok)el.innerHTML=I('close');$('#body select').disabled=true;finish('难度 '+lv+' · '+(ok?'答对了':'已圈出目标色')+' · '+['色相相差 '+diff+'°','饱和度相差 '+diff+' 点','明度相差 '+diff+' 点'][axis])}


let aspect,gridOn;
function crop(){aspect=16/9;gridOn=true;output=document.createElement('canvas');$('#board').replaceChildren(output);$('#board').classList.add('frame');$('#body').innerHTML=`<p>让视线先停在一个地方。选画幅，调整取景，再关闭网格看一次。</p><div class="choice">${['16:9','1:1','4:5','9:16','原比例'].map((s,i)=>btn(s,'changeRatio(this,'+i+')','chip '+(!i?'on':''))).join('')}</div><select id="guideGrid" aria-label="构图辅助" onchange="gridOn=true;recrop();$('#body .line button').textContent='关闭网格'"><option>三分线</option><option>中轴线</option><option>对角线</option><option>黄金分割</option>${layouts.map((x,i)=>'<option value="图谱'+i+'" '+(activeLayout===i?'selected':'')+'>'+x[0]+' · '+x[1]+'</option>').join('')}</select><p id="ltip" class="muted"></p>${slider('z','放大 %',100,300,105,'recrop()')}${slider('x','水平位置',0,100,50,'recrop()')}${slider('y','垂直位置',0,100,50,'recrop()')}${line(btn('关闭网格','gridToggle(this)')+btn('对照原图','zoom(source,focusW.n)'))}${memo('我想让观众先看见…，所以裁掉了…')}${btn('检查取景','cropDone()','btn primary')}`;recrop()}
function changeRatio(el,j){aspect=[16/9,1,.8,9/16,source.width/source.height][j];$('.choice .on').classList.remove('on');el.classList.add('on');recrop()}
function gridToggle(el){gridOn=!gridOn;el.textContent=gridOn?'关闭网格':'显示网格';recrop()}
function recrop(){let mode=$('#guideGrid').value;$('#ltip').textContent=mode.startsWith('图谱')?layouts[+mode.slice(2)][5]:'';let w=source.width,h=source.height,r=Math.min(w/aspect,h)*100/val('z'),sw=r*aspect,sh=r;output.width=Math.max(1,Math.round(1100*Math.min(1,aspect)));output.height=Math.max(1,Math.round(1100/Math.max(1,aspect)));let x=output.width,y=output.height,c=output.getContext('2d');c.drawImage(source,(w-sw)*val('x')/100,(h-sh)*val('y')/100,sw,sh,0,0,x,y);if(gridOn)gridStyle(c,x,y)}
function cropDone(){gridOn=false;recrop();let pct=Math.round(Math.min(source.width/aspect,source.height)**2*aspect/source.width/source.height*(100/val('z'))**2*100);answer=$('#guideGrid').selectedOptions[0].textContent+' · '+$('.choice .on').textContent+' · 保留原画面积约 '+pct+'% · 水平 '+val('x')+' / 垂直 '+val('y');let msg=pct<35?'大量环境已经离开画框。现在还能认出人物所在的空间吗？':pct>75?'环境信息很完整。把画面缩到手机大小，主体还清楚吗？':'局部与环境都占了一定空间。检查四条边，有没有被截得很尴尬的手、头或文字？';lock();reveal(`<div class="tips">${answer}<br>${msg}</div>${line(btn('再改一改','unlock()')+btn('保存取景','finish(answer)','btn primary'))}`)}
function lock(){$('#body').querySelectorAll('input,button,select').forEach(e=>e.disabled=true)}
function unlock(){$('#body').querySelectorAll('input,button,select').forEach(e=>e.disabled=false);if(task===1){gridOn=true;gridToggle($('#body .line button'))}$('#feedback').innerHTML=''}
function grade(){output=document.createElement('canvas');$('#board').replaceChildren(output);$('#body').innerHTML=`<p>给画面选一个情绪目标。每次只动一个滑块，观察最先改变的是哪里。</p><div class="choice">${['清透雨天','温暖回忆','紧张悬念','自己尝试'].map((s,i)=>btn(s,'chooseClue(this)','chip '+(!i?'on':''))).join('')}</div>${slider('b','亮度',-45,55,0,'tone()')}${slider('con','对比',-60,60,0,'tone()')}${slider('sat','饱和度',-100,90,0,'tone()')}${slider('warm','冷暖',-60,60,0,'tone()')}${lightingTools()}${line(btn('对照原图','zoom(source,focusW.n)')+btn('重置','resetTone()'))}${memo('哪一处光或颜色，最能表达你选的情绪？')}${btn('比较变化','gradeDone()','btn primary')}`;tone()}
let px,base;
function resetTone(){for(let k of ['b','con','sat','warm','power']){$('#'+k).value=0;$('#v'+k).textContent=0}tone()}
function tone(){drawTo(output,source,1150);let c=output.getContext('2d'),warm=val('warm'),B=val('b'),C=val('con'),S=val('sat');if(!focusW.l){output.style.filter='brightness('+(100+B)+'%) contrast('+(100+C)+'%) saturate('+(100+S)+'%)';c.fillStyle=warm>0?'rgba(255,145,40,'+warm/240+')':'rgba(48,138,255,'+(-warm)/240+')';c.fillRect(0,0,output.width,output.height);relight(c);return}
let p=c.getImageData(0,0,output.width,output.height),d=p.data,b=0,v=0;
for(let i=0;i<d.length;i+=4){let l=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];b+=l;let y=(l-128)*(1+C/100)+128+B*1.65,m=(1+S/100)*(1+C/100);d[i]=y+(d[i]-l)*m+warm*.65;d[i+1]=y+(d[i+1]-l)*m+warm*.08;d[i+2]=y+(d[i+2]-l)*m-warm*.67;v+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]}c.putImageData(p,0,0);relight(c);if(val('power')){let a=c.getImageData(0,0,output.width,output.height).data;v=0;for(let i=0;i<a.length;i+=4)v+=a[i]*.2126+a[i+1]*.7152+a[i+2]*.0722}base=Math.round(b*4/d.length/2.55);px=Math.round(v*4/d.length/2.55)}
function gradeDone(){if(!['b','con','sat','warm','power'].some(val))return toast('先动一动滑块，试一种变化');let a=$('.choice .on').textContent;answer=a+' · 亮度 '+val('b')+' · 对比 '+val('con')+' · 饱和度 '+val('sat')+' · 冷暖 '+val('warm')+(val('power')?' · 局部光 '+val('power')+' 坐标 '+val('lx')+','+val('ly')+' 范围 '+val('radius'):'');let test={'清透雨天':'看一眼最亮的窗，里面还有层次吗？再看阴影，人物与路面分开了吗？','温暖回忆':'检查最浅的白色是否全都染黄了。留一点偏冷的阴影，暖处会改变吗？','紧张悬念':'眯起眼，找压暗后仍可辨认的一条线索。它能让人猜到下一秒发生什么吗？','自己尝试':'对照原图，检查调整以后，视觉中心是否和预期一致。'}[a];lock();reveal(`<div class="tips">${focusW.l?'平均灰度（百分制） '+base+' → '+px+'<br>':''}${test}</div>${line(btn('再改一改','unlock()')+btn('保存练习','finish(answer)','btn primary'))}`)}
function snap(){if(!output||!focusW.l)return '';let c=document.createElement('canvas');drawTo(c,output,230);return c.toDataURL('image/jpeg',.74)}
function file(name,url){let el=document.createElement('a');el.download=name;el.href=url;document.body.append(el);el.click();el.remove()}
function exportPicture(){file('观色-'+modes[task]+'.jpg',output.toDataURL('image/jpeg',.94))}
function finish(s){if(submitted)return;submitted=true;let w=focusW,note=$('#memo')?.value.trim()||'',pic=snap();db.logs.unshift({day:day(),time:Date.now(),title:task===4?'辨色练习':w.n+' · '+attribution(w),k:task===4?'':w.k,mode:task,text:s,note,pic});if(round!==null)db.daily[day()]=Math.max(progress(),round+1);let bytes=0;db.logs.forEach(x=>{if(x.pic){bytes+=x.pic.length;if(bytes>1450000)x.pic=''}});save();lock();if($('#memo'))$('#memo').disabled=true;
let next=round===null?btn(task===4?'下一题':'再练一件','quick('+task+')','btn primary'):btn(round===3?'完成今日练习':'下一步 · '+modes[[2,0,1,3][round+1]],'advance()','btn primary');
let detail=$('#feedback .tips')?.outerHTML||'';if(task===2)detail='';reveal(`<div class="tips"><strong>已记入手记</strong><br>${esc(s)}</div>${line(next+(output&&w.l?btn('下载图片','exportPicture()'):'')+link('回到'+tabs[tab],'back()'))}${detail}`)}
function notes(){let n=db.logs.length;main.innerHTML=`<div class="stack"><div class="between"><h1>我的手记</h1>${link('导出备份','backup()')}</div><div class="stats">${[[new Set(db.logs.map(x=>x.day)).size,'练习天数'],[n,'完成练习'],[new Set(db.logs.map(x=>x.k).filter(x=>x&&x!=='mine')).size,'看过作品'],[db.stars.length,'收藏作品']].map(x=>`<div><b>${x[0]}</b><small>${x[1]}</small></div>`).join('')}</div><p class="muted">手记仅保存在这个浏览器。换设备或清除缓存前请导出备份，再到新设备导入。优先保留近期练习缩略图。${!local?'当前不能持久保存，请及时备份。':''}</p>${line(btn('导入备份',"$('#imports').click()")+btn('查看收藏',"resetStars()"))}
<div class="between"><h2>练习记录</h2><select id="logMode" aria-label="筛选练习记录" onchange="showLogs()"><option value="-1">全部练习</option>${modes.map((x,i)=>`<option value="${i}">${x}</option>`).join('')}</select></div><div id="logs" class="stack"></div></div>`;showLogs()}
function resetStars(){f.layout='所有构图';f.color='全部色系';f.topic=0;f.inst='所有馆藏';f.scope='我的收藏';f.q='';f.region='所有地区';f.era='所有年代';f.type='所有媒介';f.count=16;go(1)}
function showLogs(n=16){let rows=db.logs.filter(x=>val('logMode')===-1||val('logMode')===x.mode);$('#logs').innerHTML=rows.slice(0,n).map(x=>{let w=byId[x.k];return `<article class="note">${x.pic?'<img alt="练习结果" src="'+esc(x.pic)+'">':w?.u?pic(w,''):''}<div class="stack"><div class="muted">${new Date(x.time).toLocaleDateString()} · ${modes[x.mode]}</div><h3 style="overflow-wrap:anywhere">${esc(x.title)}</h3><p>${esc(x.text)}${x.note?'<br>'+esc(x.note):''}</p>${line(link('补写手记','editLog('+x.time+')')+(w?.u?link('回看作品',"openArt('"+w.k+"')"):'')+link('删除','delLog('+x.time+')'))}</div></article>`}).join('')+(rows.length>n?btn('查看更多','showLogs('+(n+16)+')'):rows.length?'':'<div class="panel compact"><p>这里会留下你的调色、取景和观察记录。</p>'+btn('开始练习','go(0)','btn primary')+'</div>')}
function editLog(t){let x=db.logs.find(y=>y.time===t);modal.innerHTML='<div style="width:min(450px,80vw)" class="stack"><h3>补写手记</h3>'+memo()+line(btn('取消','modal.close()')+btn('保存','applyLog('+t+')','btn primary'))+'</div>';modal.querySelector('textarea').value=x.note;modal.showModal()}
function applyLog(t){db.logs.find(y=>y.time===t).note=modal.querySelector('textarea').value;save();modal.close();notes()}
function delLog(t){if(confirm('删除这条练习记录和手记？')){db.logs=db.logs.filter(x=>x.time!==t);save();notes()}}
function backup(){let url=URL.createObjectURL(new Blob([JSON.stringify({app:key,...db})],{type:'application/json'}));file('观色-手记-'+day()+'.json',url);setTimeout(()=>URL.revokeObjectURL(url),5000)}
$('#imports').onchange=async e=>{let file=e.target.files[0];if(!file)return;e.target.value='';try{if(file.size>10000000)throw Error();let a=JSON.parse(await file.text());if(a.app!==key||!Array.isArray(a.logs)||!Array.isArray(a.stars)||!a.logs.every(x=>Number.isSafeInteger(x.time)&&Number.isInteger(x.day)&&Number.isInteger(x.mode)&&modes[x.mode]&&typeof x.k==='string'&&(x.k===''||x.k==='mine'||Object.hasOwn(byId,x.k)||/^(r[0-7]|[xn]\d+)$/.test(x.k))&&['title','text','note','pic'].every(k=>typeof x[k]==='string')&&(!x.pic||/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(x.pic))))throw Error();
let merged={...db,logs:[...new Map([...a.logs,...db.logs].map(x=>[x.time,x])).values()].sort((x,y)=>y.time-x.time),stars:[...new Set([...db.stars,...a.stars.filter(k=>typeof k==='string'&&(byId[k]?.u||/^[xn]\d+$/.test(k)))])],daily:{...db.daily}};for(let [d,v] of Object.entries(a.daily||{}))if(/^\d+$/.test(d)&&Number.isInteger(v)&&v>=0&&v<=4)merged.daily[d]=Math.max(v,merged.daily[d]||0);if(!db.logs.length&&Number.isInteger(a.start)&&a.start>=0&&a.start<=day())merged.start=a.start;localStorage.setItem(key,JSON.stringify(merged));db=merged;save();notes();toast('手记和收藏已合并')}catch{toast('无法导入，请检查备份文件和可用存储空间')}}



const lessons=[["人像","眼神要往哪里去","2700","n169357","先找瞳孔，再顺着脸的方向想象一条线。给它留空间，或让它撞到画框。","4:5 竖幅，把靠近镜头的眼睛分别放在画宽 1/3 和 2/3 处。","同一张侧脸裁两次，哪一版像在等人？"],["人像","脸与镜头的距离","100","n216293","近距离会强调五官之间的远近差别。先换机位，再改变焦距补偿人物大小。","全画幅等效 35 mm 与 85 mm 各一张，拍摄距离约 1 m 和 2.4 m。手机可用 1× 靠近与 2× 后退对比。","保持头部大小相近，比较鼻子、耳朵和背景。"],["人像","两个人怎么站","n169357","1901","肩线和头部的朝向传递关系。靠近不一定需要互相看。","等效 50 mm，f/4 至 f/5.6，1/200 秒起。把两双眼放在近似焦平面上。","先让肩线平行，再转动其中一人约 30°。"],["人像","手也能传达情绪","2001","3403","手指的张合、手离面部的距离，都能改变观众对表情的理解。","中近景，等效 50–85 mm，手在动时试 1/250 秒。","表情不变，分别握拳、垂手和捏衣角。"],["人像","环境肖像","n162323","1800","窗框、座椅或工具能提示人物所在的环境。挑一件最能说明身份的物件。","等效 28–35 mm，f/5.6 起。主体占画高约三分之一。","不改变姿势，拿走一个道具再拍一次。"],["人像","轮廓与发丝","3300","3001","把深发放在浅色背景前，再试相近的暗色背景，比较边缘是否连成一块。","人离背景约 1.5 m，柔光从人物侧后方约 120° 打入。","只留一侧轮廓光，检查耳朵和肩膀的边缘。"],["摄影","抓住雨滴","400","402","快门越快，运动轨迹越短。用深色背景和侧逆光让雨丝更清楚。","固定机位试 1/1000、1/125 和 1/30 秒，自动 ISO，观察噪点。","拍三张雨，标出最符合你片子节奏的一张。"],["摄影","慢门与水面","1500","4","流动的水会把时间写进照片，岸边的静物可以保留锐利参照。","三脚架，ISO 100，f/8，比较 1/250、1/4 和 1 秒。日光太亮时减光。","选一块岩石做参照，比较水的边缘。"],["摄影","夜街的灯牌","404","1700","自动曝光容易把夜景推亮。先看亮招牌能不能辨认，再决定阴影要留多少。","自动曝光时试 0、−0.7、−1.3 EV。手持有人走过时先试 1/125 秒。","看招牌是否丢字，再回看暗处的人。"],["摄影","隔着窗户拍","0","401","把玻璃反射当作第二层场景，移动一点就能让它避开人物的脸。","等效 50 mm，f/2.8，单点对焦窗外。向侧面移动 15 cm 再拍。","在反射里保留一条线索，避开双眼。"],["摄影","景深和距离","10","111","光圈、焦距与对焦距离都会影响景深。主体和背景的距离也决定背景虚化的观感。","固定 50 mm、对焦约 1 m，比较 f/2.8、f/5.6、f/11，调整快门保持亮度。","挑同一朵花对焦，比较后排花瓣。"],["摄影","天空有多少层","11","1600","先找到云层里最亮的位置。若亮处整片失去纹理，降低曝光检查是否恢复。","风景从 ISO 100、f/8 起，包围曝光 −1、0、+1 EV。","只选一张，说明你愿意放弃哪里的细节。"],["构图","三分线与偏心","500","11","让主峰离开中心，观察另一侧的空白如何改变重量。","16:9 横幅，先用三分网格，再用中心十字线。","山顶先放右上交点，再移回中线。"],["构图","对角线的冲突","402","3200","一条斜线引导视线，反向斜线可以制造阻力。","开对角线辅助，沿桥、楼梯或光带找一个约 30° 的倾角。","让人物沿斜线走一次，逆着斜线再走一次。"],["构图","框中框","0","401","前景边界能让观众感觉自己正躲在某个位置往外看。","4:5，给前景窗框预留约 15% 的画宽。","先遮一侧，再遮两侧，比较距离感。"],["构图","空白也有重量","508","2800","用小而醒目的形抵住大片空白。眼睛会衡量面积、色差和位置。","1:1 方幅，先让主体占约 20%，再做占 50% 的版本。","用手遮住最小色块，观察构图偏向哪里。"],["构图","纵深与层次","101","202","近处的遮挡、中间的人物和远处的地标一起建立距离感。","等效 28 mm，f/8 起，低机位和眼平机位各一次。","让前景只盖住中景边缘，不挡住关键动作。"],["构图","竖屏的上下节奏","600","404","竖画幅给视线上下移动的时间。试着让起点和终点都离边缘一点。","9:16，上下各留约 10% 作为试排余量，发布前按具体平台预览。","分别在底、中、顶放一条叙事线索。"],["构图","对称中的偏差","2900","n12525","先给眼睛一个可预测的中心，再用很小的变化打破预期。","开启中心线，让主体中心偏移 0%、5%、15% 分别观察。","让人物偏离一扇对称的门。"],["光影","一盏侧光画出脸","3001","2001","看鼻影落在哪里，再看背光侧的眼睛。暗面太平就移开反光板。","主灯先放在相机左侧 45°、高于眼睛约 25°。白卡离暗侧 60 cm 起。","每次只移动白卡，比较脸颊的转折。"],["光影","窗光软硬","1804","0","从人物位置看，光源相对越大，阴影边缘通常越柔和。","同一窗户前分别离窗 0.5 m 和 2 m，调整曝光保持脸部接近。","比较鼻影边缘宽度和眼神光大小。"],["光影","逆光和剪影","1600","404","先找最简洁的背景，再让人物的手臂和身体之间留出空隙。","先按亮背景测光，试 0 和 −1 EV，侧身约 45°。","看缩略图时还能辨认人物的动作吗？"],["光影","高调里的层次","11","1804","大面积浅色依靠细微明度差留下结构。观察最亮处还有没有纹理。","浅背景，自动曝光试 +0.3 到 +1 EV，留意高光警告。","让两件白色物体在画面里仍能分开。"],["光影","暗调里的焦点","2","111","暗部可以连成一片，最亮的几处要能说清物体的形。","单灯从侧面约 70° 擦过，另一侧置黑卡，自动曝光先试 −0.7 EV。","让高光只交代玻璃杯口与桌边。"],["光影","雨夜的倒影","1700","4","低机位更容易在湿地面里找到反射。上方光源与下方倒影可以形成一条线。","试 25 cm 和 150 cm 两个机位，等效 35 mm，锁定白平衡。","只留下两条最关键的反光，检查人物是否清楚。"],["光影","大块明暗分区","503","1500","将颜色暂时拿掉，先看最亮与最暗区域有没有互相支撑。","在调色练习里试饱和度 −100，再试对比 +15，检查暗部。","用三块灰概括一场暴雨。"],["色彩","冷暖互相衬托","500","3","比较天空和屋顶的相对冷暖，找一块贯穿双方的过渡色。","先分配约 60% 主色、30% 辅色、10% 强调色，再打破这个比例。","把最暖的一块移到叙事重点。"],["色彩","一点红有多亮","0","2800","一抹红的吸引力来自它和周围的差距，先压低旁边的饱和度。","让强调色分别占 2% 和 15%，用缩略图检查。","让红巴士只在转场时出现一次。"],["色彩","白平衡与气氛","4","1701","光源不变时，提高相机手动白平衡的色温设置通常会使成像偏暖。","固定曝光，试 3800、5000、6500 K，先拍一张灰卡作参照。","保留能让人看出时间的冷暖差。"],["色彩","黑色也有色相","100","404","先在暗处辨别偏蓝还是偏褐，再检查暗部和亮部是否还分得开。","在调色练习试亮度 +8、饱和度 −12、冷暖 −6，逐项比较。","把最暗处换成深蓝，再用灰度看一次。"],["色彩","邻近色的轮廓","804","1800","颜色接近时，边缘和亮度变化能帮助你区分物体。","把饱和度临时调到 −100，检查两块颜色是否合并。","给同一种绿分出三个层次。"],["民间与工艺","拼布怎样组织颜色","n12525","n12643","看两个相邻的单元共用哪种颜色。美国设计索引收录的是记录物件的绘图，留意绘图者与原制作者的区别。","先排 3×3 格，只用三色，每隔一格旋转 90°。","把这个节奏用在九宫格分镜里。"],["民间与工艺","蜡染与正负形","2304","2902","把底色看成图案，再交换一次。观察材料怎样决定了边缘。","保留两种色，分别试深底浅纹、浅底深纹。","同一组花形做两张反色海报。"],["民间与工艺","面具的雕刻与光","1101","1104","馆藏照片只展示了部分角度。先读面具的体积，再查阅具体文化语境。","用自己的静物试侧前 30° 和侧面 80° 两个灯位。","让一束光只掠过凸起处。"],["民间与工艺","刺绣的线条密度","n12214","n12455","把针脚形成的纹理和大色块分开看。先找最密的一段，再找停顿。","取一个 1:1 局部，先看全图，再放大 2 倍。","给画面做一条由密到疏的装饰边。"],["民间与工艺","器物表面的故事","1304","2504","图案绕着器皿展开，观众一次只能看到一侧。想想下一面会出现什么。","固定机位，物件每次转动 45°，连拍八张。","从八张里挑三个视角讲一个动作。"],["影像叙事","运动模糊与帧率","2603","400","快门时间影响每一帧的拖影。对比清晰的雨点和连成线的雨。","180° 快门起步，24 fps 约 1/48 秒，25 fps 用 1/50，30 fps 用 1/60。室内先检查闪烁。","同一动作试 180° 和 90°，观察哪种更紧张。"],["影像叙事","从写实过渡到漫画","402","503","先固定一条视觉线索，例如红巴士。变化只发生在它经过的位置，观众就知道该看哪里。","做 3 张色稿，转场试 6 帧和 12 帧。以 24 fps 计，分别约 0.25 秒与 0.5 秒。","把转场前后的画面分别导入影像实验室，比较两张图的色彩与亮度。"],["影像叙事","空镜与人物","600","602","空镜先建立空间，再引入微小人物，把场景变成可走进去的地方。","做 3 秒、1.5 秒、0.75 秒三个镜头，先慢后快再反过来。","比较哪一种更像等待，哪一种更像逃离。"],["影像叙事","三维场景的主辅光","111","2201","先关掉辅助光，找出材质最清晰的主灯角度，再补暗侧。","在相同灯型、距离、尺寸下，先试主灯功率为辅灯的 4 倍，再试 2 倍。渲染结果还受环境和材质影响。","输出两张小样，比较暗侧与反光。"],["影像叙事","首帧的注意力","2700","0","把画面缩小后，最亮的东西和最重要的东西有没有抢位置？","先按 160 像素宽预览 1 秒，再看原图 5 秒。","只说出第一眼记住的一样东西，再决定删掉什么。"]],categories=['全部',...new Set(lessons.map(x=>x[0]))];let cat='全部',lessonId=0,previousLesson=-1;
function museum(w){return /^m\d+$/.test(w.k)?'大都会艺术博物馆':w.k.startsWith('n')?'美国国家美术馆':'克利夫兰艺术博物馆'}
function attribution(w){return (w.a&&w.a!=='[]'?w.a:'作者未载')}
function practices(){main.innerHTML=`<div class="stack"><div class="between"><h1>技巧手册</h1>${btn('随机一课','lesson(Math.floor(Math.random()*lessons.length))')}</div><p>${lessons.length} 个练习，每课对看两件作品。参数是试拍或练习起点，原作的拍摄参数未知。焦距按全画幅等效。请按现场光线调整。</p><div class="choice">${categories.map(x=>btn(x,"cat='"+x+"';practices()",'chip '+(x===cat?'on':''))).join('')}</div><details class="panel"><summary>曝光换算 · 光圈、快门、ISO</summary><div class="space"></div><p>假定光线不变，选定原参数，再看改变光圈与快门后需要的 ISO。等亮度估算不包含实际镜头透光率差异。</p><div class="filters" id="meter"></div><div class="tips" id="reading"></div></details><div class="shelf">${lessons.map(([c,t,k],i)=>cat!=='全部'&&c!==cat?'':`<div class="work"><button onclick="lesson(${i})">${pic(byId[k])}<h3>${t}</h3><p>${c} · ${esc(attribution(byId[k]))}</p></button></div>`).join('')}</div></div>${footer()}`;
let aperture=[1.4,2,2.8,4,5.6,8,11,16,22],shutter=[8,15,30,50,60,100,125,200,250,500,1000,2000,4000];$('#meter').innerHTML=[['原光圈',aperture,2.8],['原快门 1/s',shutter,125],['原 ISO',[50,100,200,400,800,1600,3200,6400],200],['新光圈',aperture,4],['新快门 1/s',shutter,250]].map(([a,b,c],i)=>`<label class="stack">${a}<select id="ev${i}" onchange="evcalc()">${b.map(v=>`<option ${c===v?'selected':''}>${v}</option>`).join('')}</select></label>`).join('');evcalc()}
function evcalc(){let x=(val('ev3')/val('ev0'))**2*val('ev4')/val('ev1');$('#reading').textContent='同亮度约需 ISO '+Math.max(1,Math.round(val('ev2')*x))+'。进光量变化 '+(-Math.log2(x)).toFixed(1)+' 档。'+(x>1?'想减少噪点，可补光或放慢快门。':'留意高光是否溢出。')}
function lesson(i){startView();lessonId=i;let [c,t,k,j,why,param,action]=lessons[i];main.innerHTML=topbar(c)+`<div class="stack"><h1>${t}</h1><div class="pair">${[k,j].map(id=>{let w=byId[id];return `<div class="stack"><button class="board" onclick="zoom(this.firstChild,byId['${id}'].n)">${pic(w,'')}<span class="float">${I('expand')}</span></button><div class="between">${info(w)}${heart(w)}</div>${details(w)}</div>`}).join('')}</div><div class="panel stack"><h3>看两张图</h3><p>${why}</p><div class="tips"><strong>练习参数 · 非原作数据</strong><br>${param}</div><h3>动手试试</h3><p>${action}</p>${line(btn('练取景','fromLesson(1)','btn primary')+btn('练光影','fromLesson(3)')+btn('记对比心得','pairNote()')+btn('下一课','lesson((lessonId+1)%lessons.length)'))}</div></div>`}
function fromLesson(m){previousLesson=lessonId;start(m,byId[lessons[lessonId][2]])}
function pairNote(){modal.innerHTML='<div class="stack" style="width:min(450px,80vw)"><h3>对比心得</h3>'+memo('两件作品最大的区别是…，我想试试…')+line(btn('取消','modal.close()')+btn('保存','savePair()','btn primary'))+'</div>';modal.showModal()}
function savePair(){let v=modal.querySelector('textarea').value.trim();if(!v)return toast('先写下一句观察');let [c,t,k,j]=lessons[lessonId];db.logs.unshift({day:day(),time:Date.now(),title:t,k,mode:2,text:'《'+byId[k].n+'》与《'+byId[j].n+'》',note:v,pic:''});modal.close();save();toast('已记入手记')}
function topicFor(w){let n=w.n+' '+(w.e||''),photo=/摄影/.test(w.t),portrait=/\bportraits?\b|肖像|woman and child|portrait miniature|head of a|阿德琳|忏悔的|维奥莱特|约翰|戴项链|妇人相学|梅·贝尔福/i.test(n),folk=/刺绣|织物|珠饰|面具|蜡染|编织|地毯|蕾丝|挂毯|树皮|美国设计索引/.test(w.t)||/folk art|folk paint|folk toy|paper.?cut|embroider|quilt|sampler|patchwork|carved toy|batik|weaving|molas?\b|basketry|tapestry/i.test(n);return (photo?1:0)+(portrait?2:0)+(folk?4:0)}
function topicTools(){return `<div class="choice">${['全部主题','人像','摄影','人像摄影','民间与工艺'].map((v,i)=>btn(v,"f.topic="+[0,2,1,3,4][i]+";f.count=16;gallery()","chip "+(f.topic===[0,2,1,3,4][i]?'on':''))).join('')}</div><div class="muted">构图筛选展示图谱中的对照范例。色系按内置图像五种代表色筛选。主题由题名与媒介归类。美国设计索引包含工艺品的记录图，署名指记录图的作者。年代按起始年筛选。</div>`}


function lightingTools(){return `<details><summary>局部光影 · 模拟光斑</summary><div class="stack"><p class="muted">在平面图上叠加局部明暗，练习视线引导。可移动光心，模拟从左侧或背后透光的感觉。</p>${slider('power','局部提亮 / 压暗',-75,75,0,'tone()')}${slider('lx','光心左右',0,100,25,'tone()')}${slider('ly','光心上下',0,100,35,'tone()')}${slider('radius','光斑范围',5,120,50,'tone()')}</div></details>`}
function relight(c){if(!val('power'))return;let x=output.width*val('lx')/100,y=output.height*val('ly')/100,g=c.createRadialGradient(x,y,0,x,y,Math.max(output.width,output.height)*val('radius')/100),color=val('power')>0?'255,245,215':'10,17,30';g.addColorStop(0,'rgba('+color+','+Math.abs(val('power'))/100+')');g.addColorStop(1,'rgba('+color+',0)');c.fillStyle=g;c.fillRect(0,0,output.width,output.height)}
function gridStyle(c,x,y){let mode=$('#guideGrid').value;if(mode.startsWith('图谱')){let path=layouts[+mode.slice(2)],p=new Path2D(path[4]);c.save();c.strokeStyle='white';c.shadowBlur=4;c.shadowColor='black';c.scale(x/100,y/100);c.lineWidth=.35;c.stroke(p);c.restore();return}c.lineWidth=2;c.strokeStyle='#fffd';c.shadowBlur=4;c.shadowColor='black';if(mode==='对角线'){c.moveTo(0,0);c.lineTo(x,y);c.moveTo(x,0);c.lineTo(0,y)}else for(let t of mode==='中轴线'?[.5]:mode==='黄金分割'?[.382,.618]:[1/3,2/3]){c.moveTo(t*x,0);c.lineTo(t*x,y);c.moveTo(0,t*y);c.lineTo(x,t*y)}c.stroke()}
for(let w of W)w.topic=topicFor(w);



const layouts=[["平衡与重心","三分法","500","11","M33 0V100M67 0V100M0 33H100M0 67H100","先找出主体与主要方向线。看看主体离哪个交点最近，主要方向线又穿过哪些格子。试着改变取景，比较两侧留白的变化。"],["平衡与重心","中央构图","804","1200","M50 0V100M0 50H100","先找主体自己的轴，再决定它和画面中线要重合还是错开。"],["平衡与重心","左右对称","2900","3802","M50 0V100M5 90V39Q50 -25 95 39V90","沿中线对折想象两半，寻找打破对称的微小细节。"],["平衡与重心","不对称平衡","508","2800","M8 25H32V45H8ZM50 45H94V92H50Z","用一处小而重的细节抵住另一侧的大面积色块。"],["平衡与重心","三角形","2104","500","M50 9L8 91H92Z","在三处最突出的位置之间连线。比较底边宽窄带来的稳定感。"],["平衡与重心","黄金分割","2700","100","M38.2 0V100M61.8 0V100M0 38.2H100M0 61.8H100","沿 38.2% 和 61.8% 的分线试排，和三分法对照，观察画面两侧的余量。"],["视线与动势","对角线","402","3200","M0 85L100 25M0 56L100 0","沿桥面或舷梯划过画面，找起点和落点。"],["视线与动势","交叉线","400","402","M0 90L100 10M0 10L100 90","让运动方向和环境方向相交。交点靠近人物时，动作更集中。"],["视线与动势","引导线","101","601","M5 100L66 40M95 100L66 40M0 40H100","跟随路沿、树列或水岸找远端。把主体放到线条汇集处试试看。"],["视线与动势","S 形曲线","902","601","M68 0C0 25 100 45 65 66S5 80 34 100","沿岸线把视线送向远处。在曲线的两次转向之间留一段停顿。"],["视线与动势","视线留白","2700","3300","M70 35H5M70 30V70","观察人物所看的方向。试着减掉前方一半空间，比较情绪。"],["视线与动势","运动留白","2603","1503","M0 50H100M33 15V85M67 15V85","分别给前方和身后留位置。一个强调目的地，一个强调速度留下的轨迹。"],["空间与层次","框中框","0","401","M14 8H86V92H14ZM50 8V92","让窗户或门洞成为第二个画框，再试一次偏心取景。"],["空间与层次","前中后景","202","301","M0 24H100M0 60H100M0 82H100","为近、中、远各找一个形状，让大小和重叠说明距离。"],["空间与层次","前景遮挡","301","0","M20 0V100M0 18H100","挡去一部分信息，让观众意识到自己正从某个位置观看。"],["空间与层次","大留白","11","404","M0 78H100M70 78V100","让空处占四分之三，再尝试只留一半。比较环境和人物谁更有力量。"],["空间与层次","水平分层","4","1500","M0 35H100M0 72H100","把海天、岸线和前景看成横向色带，拉开它们的宽度差。"],["空间与层次","贴边裁切","2603","407","M7 0V100M93 0V100M0 7H100M0 93H100","让动作有意冲出边框。检查边缘有没有误切手指或关节。"],["节奏与形式","重复与间隔","101","1202","M12 0V100M38 0V100M60 0V100M76 0V100M88 0V100","观察重复图形的间隔是否逐渐收紧。试着用间距表达速度。"],["节奏与形式","网格构成","2800","n12214","M25 0V100M50 0V100M75 0V100M0 25H100M0 50H100M0 75H100","先铺规则网格，再合并几格。寻找一处足够明显的变化。"],["节奏与形式","放射构图","2902","n14997","M50 0V100M0 50H100M0 0L100 100M0 100L100 0","从中心向边缘数重复单元，判断视线向外散开还是向中心收拢。"],["节奏与形式","圆形呼应","2104","n12455","M50 5A45 45 0 1 0 50.01 5Z","把人物头部和弧形边饰看成环路，找打破闭环的一笔。"],["节奏与形式","疏密对比","2700","508","M40 0V100M0 25H40M0 50H40M0 75H40","一侧堆细节，另一侧留给主角。对照留白与纹理的面积。"],["节奏与形式","竖轴构图","102","600","M36 0V100M64 0V100","沿树干或山脊从下向上读。竖线之间的距离也能形成节拍。"]];
let group='全部',layoutId=-1,activeLayout=-1;
function composition(){main.innerHTML=`<div class="stack"><div class="between"><h1>构图图谱</h1>${btn('自由取景','quick(1)')}</div><p>24 种构图，按观看方式分为四组。点开任意一种，对看两件作品，再把辅助线用在自己的照片上。</p><div class="choice">${['全部',...new Set(layouts.map(x=>x[0]))].map(x=>btn(x,"group='"+x+"';composition()",'chip '+(x===group?'on':''))).join('')}</div><div class="shelf">${layouts.map(([c,t,k,j,path],i)=>group!=='全部'&&c!==group?'':`<div class="work"><button onclick="diagram(${i})"><div style="position:relative">${pic(byId[k])}${mapLines(path)}</div><h3>${t}</h3><p>${c} · ${esc(byId[k].n)}</p></button></div>`).join('')}</div></div>`}
function mapLines(path){return `<svg class="diagram" viewBox="0 0 100 100" preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" stroke-width="1.8" d="${path}"/></svg>`}
function diagram(i){startView();layoutId=i;activeLayout=-1;let [c,t,k,j,path,hint]=layouts[i];main.innerHTML=topbar(c)+`<div class="stack"><div class="between"><h1>${t}</h1>${btn('隐藏辅助线','toggleLines(this)')}</div><p>${hint}</p><div class="pair">${[k,j].map(id=>{let w=byId[id];return `<div class="stack"><div class="board"><button style="position:relative" onclick="zoom(this.firstChild,byId['${id}'].n)">${pic(w,'')}${mapLines(path)}</button></div>${info(w)}${details(w)}${btn('用这件练习',"tryLines('"+id+"')")}</div>`}).join('')}</div><small>辅助线是用来对照的构图示意，并非对作者原意或作画方法的断言。点击图片可看原作。</small>${line(btn('用我的照片练习',"$('#upload').click()",'btn primary')+btn('下一种构图','diagram((layoutId+1)%layouts.length)'))}</div>`}
function tryLines(k){activeLayout=layoutId;start(1,byId[k])}
function toggleLines(el){let on=el.innerText==='显示辅助线';document.querySelectorAll('.diagram').forEach(e=>e.classList.toggle('hide',!on));el.textContent=on?'隐藏辅助线':'显示辅助线'}
function colorFamily(p){let [h,s,l]=hsl(p);if(l<6)return '黑';if(l>94)return '白';if(s<10||Math.max(...p)-Math.min(...p)<12)return '灰';return h<15||h>=345?'红':h<43?'橙':h<68?'黄':h<161?'绿':h<196?'青':h<255?'蓝':h<295?'紫':'玫红'}
function colorName(p){let f=colorFamily(p),[h,s,l]=hsl(p);return ['黑','白'].includes(f)?f+'色':(l<26?'深':l<43?'暗':l>78?'浅':l>63?'亮':'')+(s<28&&f!=='灰'?'灰':'')+f+'色'}
function labelColor(p){let [h,s,l]=hsl(p);return `<div class="row"><span class="dot" style="--c:${hex(p)};flex:none"></span><div><b>${colorName(p)} · ${hex(p)}</b><div class="meta">RGB ${p.join(' · ')}　 HSL ${h}° ${s}% ${l}%</div>${nearLabel(p)}</div></div>`}
let colorCanvas;
async function inspectColor(k){let w=byId[k],i;modal.innerHTML='<p>正在读取图像颜色…</p>'+btn('关闭','modal.close()');modal.showModal();
try{if(w.l)i=await load(w);else{i=new Image;i.crossOrigin='anonymous';i.src=src(w);await i.decode()}
let c=document.createElement('canvas');drawTo(c,i,1920);c.getContext('2d').getImageData(0,0,1,1);colorCanvas=c;
let ps=pals[k]||palette(i);modal.innerHTML=`<div class="stack picker"><div class="between"><h3>点画面取色</h3>${btn('关闭','modal.close()')}</div><div class="center" id="pickArea"></div><div class="artinfo">${esc(w.n)} · ${esc(attribution(w))}</div><div id="chosen" class="tips">${labelColor(ps[0])}</div><div class="line">${ps.map((p,i)=>btn('<span class="dot" style="--c:'+hex(p)+'"></span>'+colorName(p),"pickColor(["+p+"])","link")).join('')}</div><div class="meta">色名按色相与明度近似归类。数值取自屏幕所用数字图像，不代表实物颜料。选择下方色块可复制 HEX。</div></div>`;$('#pickArea').append(c);c.onclick=e=>{let r=c.getBoundingClientRect(),x=clamp(Math.floor((e.clientX-r.left)*c.width/r.width),0,c.width-1),y=clamp(Math.floor((e.clientY-r.top)*c.height/r.height),0,c.height-1);let p=Array.from(c.getContext('2d').getImageData(x,y,1,1).data.slice(0,3));pickColor(p)}}
catch{modal.innerHTML=`<div class="stack" style="max-width:360px"><p>馆方图片暂时不能读取像素。可以改用内置作品，或在影像实验室导入自己的图片取色。</p>${btn('关闭','modal.close()')}</div>`}}
function pickColor(p){$('#chosen').innerHTML=labelColor(p);let h=hex(p);if(navigator.clipboard)navigator.clipboard.writeText(h).catch(()=>{})}
function swatchInfo(w){return `<div class="line">${(pals[w.k]||[]).map(p=>`<button class="stack" style="justify-items:center;gap:3px" onclick="copy('${hex(p)}')"><span class="dot" style="--c:${hex(p)}"></span><small>${colorName(p)}</small><small class="mini">${hex(p)}</small></button>`).join('')}</div>`}
function stampColor(w){return btn(I('palette')+'查看色值与取色',"inspectColor('"+w.k+"')")}



let scan=null,scanNext=false;$('#upload').oncancel=()=>{scanNext=false};
function scanUpload(){scanNext=true;$('#upload').click()}
function measureImage(image){
let c=document.createElement('canvas');drawTo(c,image,210);let {width:w,height:h}=c,ctx=c.getContext('2d'),data=ctx.getImageData(0,0,w,h),d=data.data,n=w*h,y=new Float32Array(n),hist=Array(32).fill(0),pixels=[],av=0,lo=0,hi=0,burn=0,lost=0,chroma=0,halves=[0,0,0,0],counts=[0,0,0,0],bins=new Float64Array(9),sums=new Float64Array(9);
for(let i=0;i<n;i++){let a=i*4,p=[d[a],d[a+1],d[a+2]],v=lum(p),u=i%w,t=Math.floor(i/w);pixels.push(p);y[i]=v;av+=v;hist[Math.min(31,Math.floor(v/8))]++;lo+=v<85;hi+=v>=170;burn+=v>249;lost+=v<6;chroma+=Math.max(...p)-Math.min(...p);for(let j of [u<w/2?0:1,t<h/2?2:3]){halves[j]+=v;counts[j]++}}
av/=n;let hs=halves.map((s,i)=>Math.round(s/Math.max(1,counts[i])/2.55)),q=t=>{let acc=0;return hist.findIndex(a=>(acc+=a)>=t*n)*8+4};
let heat=new Float32Array(n),total=0,cx=0,cy=0,sd=0,mx=0;
for(let i=0;i<n;i++){let a=i%w,b=Math.floor(i/w),px=(a+.5)/w,py=(b+.5)/h,p=pixels[i],edge=0;for(let step of [1,4])for(let j of [b*w+Math.max(0,a-step),b*w+Math.min(w-1,a+step),Math.max(0,b-step)*w+a,Math.min(h-1,b+step)*w+a])edge+=Math.abs(y[i]-y[j])/8;
let z=2.2*edge+.34*Math.abs(y[i]-av)+.14*(Math.max(...p)-Math.min(...p));sd+=(y[i]-av)**2;heat[i]=z;total+=z;cx+=px*z;cy+=py*z;let ix=Math.floor(py*3)*3+Math.floor(px*3);bins[ix]+=z;sums[ix]++;mx=Math.max(mx,z)}
cx=total?cx/total:.5;cy=total?cy/total:.5;let zones=Array.from(bins,(v,j)=>v/Math.max(sums[j],1)),zone=zones.indexOf(Math.max(...zones));
let centers=[pixels[Math.floor(n/2)]],weights=[],dist=new Float64Array(n).fill(Infinity);
function distance(a,b){return .3*(a[0]-b[0])**2+.5*(a[1]-b[1])**2+.2*(a[2]-b[2])**2}
for(let j=0;j<6;j++){let far=0,fi=0;for(let i=0;i<n;i++){dist[i]=Math.min(dist[i],distance(pixels[i],centers[j]));if(dist[i]>far){far=dist[i];fi=i}}if(far<24)break;centers.push(pixels[fi])}
for(let k=0;k<9;k++){let sum=centers.map(()=>[0,0,0]);weights=centers.map(()=>0);for(let p of pixels){let best=Infinity,u=0;for(let j=0;j<centers.length;j++){let e=distance(p,centers[j]);if(e<best){u=j;best=e}}weights[u]++;for(let h=0;h<3;h++)sum[u][h]+=p[h]}centers=sum.map((s,j)=>weights[j]?s.map(x=>x/weights[j]):centers[j])}
let pal=centers.map((v,i)=>[v.map(Math.round),weights[i]/n]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
let pct=t=>(100*t).toFixed(1)+'%',avg=Math.round(av/2.55),spread=Math.round(Math.sqrt(sd/n)/2.55),name=['左上','上中','右上','左中','中央','右中','左下','下中','右下'][zone],delta=hs[1]-hs[0],vert=hs[3]-hs[2],strong=Math.max(...zones)-Math.min(...zones)>4,light=(Math.abs(delta)<6?'左右平均亮度接近':(delta>0?'右侧':'左侧')+'比另一侧亮约 '+Math.abs(delta)+' 点')+'，'+(Math.abs(vert)<6?'上下接近':(vert>0?'下方':'上方')+'更亮')+'。';
let tips=[colorName(pal[0][0])+'约占 '+pct(pal[0][1])+'。'+(chroma/n<22?'色彩差异较小。若想强调人物，可试着只给一个小物件加暖色，再看灰度图是否仍能找到人。':pal[0][1]>.46?'主色面积较大。试着把最鲜明的小色块挪到主体附近，比较视线停在哪里。':'有几种颜色同时出现。挑一种保留饱和度，给背景降一点饱和度再比较。'),
strong?'九宫格中，'+name+'区域的边缘、亮度反差与色彩信号综合最强。先点选你的主体，检查两者是否一致。':'各区的视觉信号接近，自动估算的中心参考价值有限。点选你希望观众先看到的位置。',
light+(hi/n>.65?'亮部面积大，检查白色衣服和天空的层次。':lo/n>.6?'暗部占比较大。若目标是清透感，先试亮度 +8，再看主体和背景有没有分开。':spread<15?'明暗比较集中。若希望主体更立体，试对比 +10 或换侧光。':'先把最亮处遮住一次，再判断视线会不会被带离主体。')];
return {pal,hist,cx,cy,heat,mx,w,h,y,avg,spread,hs,tips,range:[q(.05),q(.95)],parts:[lo/n,(n-lo-hi)/n,hi/n],peak:[lost/n,burn/n],px:null,py:null,mode:0,grid:0,strong}}
function percent(v){return (100*v).toFixed(1)+'%'}
async function analyze(w){
startView();focusW=w;let token=++batch;main.innerHTML=topbar('画面分析')+'<p>正在本机分析画面…</p>';let img=await load(w);if(token!==batch||!editing)return;source=img;scan=measureImage(img);let a=scan;
main.innerHTML=topbar('画面分析')+`<div class="stage"><div class="stack"><div class="board" id="scanBoard"><canvas id="scanView" aria-label="点击画面标记主体"></canvas></div><div class="choice">${['原图','灰度','三阶明暗','注意力估算'].map((v,j)=>btn(v,'viewScan('+j+',this)','chip '+(j===0?'on':''))).join('')}</div><div class="line"><select id="scanGrid" aria-label="分析构图" onchange="scan.grid=+this.value;plotScan()">${layouts.map((x,j)=>`<option value="${j}">${x[1]}</option>`).join('')}<option value="-1">隐藏辅助线</option></select>${stampColor(w)}</div><p class="muted">白色圆圈是估算重心。点图标出你的主体，橙色十字会跟着移动。</p>${info(w)}${details(w)}</div><div class="stack"><div class="panel stack"><h2>构图与视线</h2><p>${a.tips[1]}</p><div id="subject" class="tips"></div><div class="muted" id="gridTip"></div></div>
<div class="panel stack"><h2>配色占比</h2><div style="display:flex;height:48px;overflow:hidden;border-radius:10px">${a.pal.map(([p,m])=>`<div style="width:${100*m}%;background:${hex(p)}"></div>`).join('')}</div>${a.pal.map(([p,m])=>`<button class="between" style="text-align:left" onclick="copy('${hex(p)}')">${labelColor(p)}<b>${percent(m)}</b></button>`).join('')}<p>${a.tips[0]}</p></div>${matchPanel(a,w)}
<div class="panel stack"><h2>光影与反差</h2><div class="between"><small>暗</small><small>平均亮度 ${a.avg} / 100</small><small>亮</small></div><div class="hist">${a.hist.map((v,j)=>`<i style="height:${v?Math.max(2,v/Math.max(...a.hist)*100):0}%;background:hsl(24,5%,${15+j*1.9}%)"></i>`).join('')}</div><div class="between">${a.parts.map((v,i)=>`<b>${['暗部','中间调','亮部'][i]} ${percent(v)}</b>`).join('')}</div><small>接近纯黑 ${percent(a.peak[0])} · 接近纯白 ${percent(a.peak[1])}</small><p>${a.tips[2]}</p><div class="tips">左 ${a.hs[0]}　右 ${a.hs[1]}　上 ${a.hs[2]}　下 ${a.hs[3]}<br>亮度标准差 ${a.spread} / 100</div></div>
<details class="panel prose"><summary>怎样理解这些数字</summary>图像缩小到最长边 210 像素后做近似统计。配色通过颜色聚类分成最多七组，点击色块可复制。灰度按 RGB 加权，0–84 为暗部，85–169 为中间调，170–255 为亮部。小于 6 或大于 249 计入近黑与近白。重心按局部边缘、整体明暗差、色彩强度加权，无法识别人物或判断美丑。明亮区域也不一定是光源。辅助线是对照模板，适用与否由你判断。</details>
<div class="panel stack">${btn('下载分析报告','report()','btn primary')}${line(btn('按此构图取景','practiceScan()')+btn('练色彩','start(0,focusW)')+btn('试调光影','start(3,focusW)')+btn('换一张照片','scanUpload()'))}</div></div></div>`;
let c=$('#scanView');c.onclick=e=>{let r=c.getBoundingClientRect();a.px=clamp((e.clientX-r.left)/r.width,0,1);a.py=clamp((e.clientY-r.top)/r.height,0,1);plotScan()};plotScan()}
function viewScan(i,el){scan.mode=i;el.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===el));plotScan()}
function plotScan(){let a=scan,c=$('#scanView');drawTo(c,source,1200);let ctx=c.getContext('2d'),w=c.width,h=c.height,unit=Math.max(w,h)/600;
if(a.mode===1||a.mode===2){let p=ctx.getImageData(0,0,w,h),d=p.data;for(let j=0;j<d.length;j+=4){let y=.2126*d[j]+.7152*d[j+1]+.0722*d[j+2];d[j]=d[j+1]=d[j+2]=a.mode===1?y:y<85?35:y<170?136:238}ctx.putImageData(p,0,0)}
if(a.mode===3){let z=document.createElement('canvas');z.width=a.w;z.height=a.h;let t=z.getContext('2d'),p=t.createImageData(a.w,a.h);for(let i=0;i<a.heat.length;i++){let v=Math.sqrt(a.heat[i]/Math.max(1,a.mx));p.data.set([255*v,205*v**2,110*(1-v),255],4*i)}t.putImageData(p,0,0);ctx.globalAlpha=.83;ctx.drawImage(z,0,0,w,h);ctx.globalAlpha=1}
ctx.shadowBlur=3;ctx.shadowColor='black';ctx.strokeStyle='white';if(a.grid>=0){ctx.save();ctx.scale(w/100,h/100);ctx.lineWidth=.26;ctx.stroke(new Path2D(layouts[a.grid][4]));ctx.restore()}
ctx.lineWidth=3*unit;ctx.beginPath();ctx.arc(w*a.cx,h*a.cy,10*unit,0,Math.PI*2);ctx.stroke();let msg='估算重心　水平 '+percent(a.cx)+' · 垂直 '+percent(a.cy)+'（从左上计算）';
if(a.px!==null){let x=w*a.px,y=h*a.py;ctx.beginPath();ctx.strokeStyle='#ff712e';ctx.lineWidth=4*unit;ctx.moveTo(x-unit*13,y);ctx.lineTo(x+unit*13,y);ctx.moveTo(x,y-unit*13);ctx.lineTo(x,y+unit*13);ctx.stroke();let dx=Math.round(((a.px>.5?2:1)/3-a.px)*100),dy=Math.round(((a.py>.5?2:1)/3-a.py)*100),near=Math.hypot(a.px-a.cx,a.py-a.cy)<.17;msg+='\n手选主体　水平 '+percent(a.px)+' · 垂直 '+percent(a.py)+'\n'+(near?'主体靠近估算重心。':'主体与估算重心有距离，看看是不是有意的平衡或背景干扰。')+'如果试三分法，主体可向'+(dx<0?'左':'右')+Math.abs(dx)+'% 画宽、向'+(dy<0?'上':'下')+Math.abs(dy)+'% 画高移动。'}
$('#subject').textContent=msg;$('#gridTip').textContent=a.grid>=0?layouts[a.grid][1]+' · '+layouts[a.grid][5]:''}
function practiceScan(){activeLayout=scan.grid;start(1,focusW)}
function report(){let a=scan,txt=['观色 · 画面分析',focusW.n+' · '+focusW.a,focusW.u||'本机图片','构图与视线',a.tips[1],$('#subject').innerText,$('#gridTip').innerText,'配色占比',...a.pal.map(([p,v])=>colorName(p)+' '+hex(p)+' · 近 '+similarChinese(p).name+' '+similarChinese(p).code+' RGB '+p.join(',')+' HSL '+hsl(p).join(',')+' '+percent(v)),a.tips[0],'光影与反差','暗部、中间调、亮部　'+a.parts.map(percent).join(' / '),'平均亮度 '+a.avg+' / 100，亮度标准差 '+a.spread+' / 100','左、右、上、下　'+a.hs.join(' / '),'近黑、近白　'+a.peak.map(percent).join(' / '),a.tips[2],'以上是缩略图的近似统计和练习建议，重心根据反差及色彩估算，不代表真实眼动。'].join('\r\n\r\n'),url=URL.createObjectURL(new Blob(['\ufeff',txt],{type:'text/plain;charset=utf-8'}));file('观色-画面分析.txt',url);setTimeout(()=>URL.revokeObjectURL(url),5000)}




// The catalogue loads only when the gallery needs it. All paths work under a project subdirectory.
const assets=Object.create(null),catalogLoaded=new Set();
let loadIssue=false;
function decodeWork([k,n,a,d,y,t,m,id,c,r,img]){
  const usa=k.startsWith('n');
  const url=usa?'https://api.nga.gov/iiif/'+id+'/full/!700,700/0/default.jpg':img||'https://openaccess-cdn.clevelandart.org/'+id+'/'+id+'_web.jpg';
  return {k,n,a:a==='[]'||!a?'作者未载':a,t,d,y,m,c:c||'',r:r||(t==='美国设计索引'?'北美洲':'其他与跨区域'),img:url,u:usa?url.replace('!700,700','!1400,1400'):'https://www.clevelandart.org/art/'+id,l:0};
}
function addRecords(rows){
  for(const w of rows){if(!byId[w.k]){w.topic=topicFor(w);byId[w.k]=w;W.push(w)}}
}
let catalogPromise=null;
let pendingRefresh;
let bundledReady=O.length===(media.count||O.length);
let wantsCatalog=false;
function showCards(cards){
  Object.assign(media,cards);
  for(const img of document.querySelectorAll('[data-cover]')) img.src=cards[img.dataset.cover];
}
function finishLibrary(rows,colors){
  Object.assign(pals,colors);
  O.push(...rows);
  addRecords(rows);
  bundledReady=true;
  sims.clear();
  updateResults();
  if(wantsCatalog||(tab===3&&db.logs.some(x=>x.k&&!byId[x.k]&&/^[xn]\d+$/.test(x.k))))loadCatalog();
}
function updateResults(){
  clearTimeout(pendingRefresh);pendingRefresh=null;
  if(tab===1&&!editing&&$('#indexStatus')){
    refreshCatalog();
    list();
    for(const [tag,field] of [['所有地区','r'],['所有媒介','t']]){
      const e=$('select[aria-label="'+tag+'"]');if(!e)continue;
      const seen=new Set([...e.options].map(x=>x.value));
      for(const x of new Set(W.map(w=>w[field])))if(x&&!seen.has(x))e.add(new Option(x,x));
      e.value=f[field==='r'?'region':'type'];
    }
  }
  if(tab===3&&!editing&&$('#logs'))showLogs();
}
function catalogStatus(){
  if(!bundledReady)return '<small>站内作品陆续显示中，已载入 '+O.length+' 件。</small>';
  if(W.length===totalCount)return '<small>全部馆藏已载入，可按英文原题检索。</small>';
  const count=W.length.toLocaleString()+' / '+totalCount.toLocaleString();
  if(catalogPromise)return '<small>正在载入更多馆藏 · '+count+'</small>';
  const text=loadIssue?'网络中断，已载入 '+count:'当前检索 '+W.length.toLocaleString()+' 件站内作品';
  return '<small>'+text+'</small>'+btn(loadIssue?'重试加载':'载入全部馆藏','loadCatalog()','chip');
}
function refreshCatalog(){
  const box=$('#indexStatus');
  if(box)box.innerHTML=catalogStatus();
}
async function loadCatalog(){
  if(!bundledReady){wantsCatalog=true;return}
  if(catalogPromise||W.length===totalCount)return catalogPromise;
  loadIssue=false;
  const pending=['data/extra.json',...chunks].filter(s=>!catalogLoaded.has(s));
  const worker=async()=>{
    while(pending.length){
      const path=pending.shift();
      try{
        let response=await fetch(path,{signal:AbortSignal.timeout?AbortSignal.timeout(35000):undefined});
        if(!response.ok)throw Error('HTTP '+response.status);
        const rows=await response.json();
        addRecords(path==='data/extra.json'?rows:rows.map(decodeWork));
        catalogLoaded.add(path);
        refreshCatalog();
        if(!pendingRefresh)pendingRefresh=setTimeout(()=>{pendingRefresh=null;updateResults()},650);
      }catch{loadIssue=true}
      await new Promise(r=>setTimeout(r,4));
    }
  };
  catalogPromise=Promise.all(Array.from({length:3},worker)).then(()=>{
    catalogPromise=null;
    updateResults();
  });
  refreshCatalog();
  return catalogPromise;
}
function metGallery(){
  Object.assign(f,{topic:0,layout:'所有构图',color:'全部色系',inst:'大都会艺术博物馆',scope:'全部作品',region:'所有地区',type:'所有媒介',era:'所有年代',q:'',count:16});
  go(1);
}
function studio(){
  main.innerHTML=`<div class="stack"><div class="between"><h1>影像实验室</h1>${btn(I('camera')+'上传图片分析','scanUpload()','btn primary')}</div>
  <p>提取主色、观察光影与构图，再从馆藏中找配色接近的参考图。照片在本机处理，最长边缩至 1920 像素以内，透明区域按白底显示。</p>
  ${byId.mine?btn('继续分析这张照片','analyze(byId.mine)'):''}
  <h2>拿名作试一试</h2>
  <div class="shelf">${['m45434','m437881','m436535','m436947','m436155','m436819','m437980','m437383'].map(id=>{let w=byId[id];return `<div class="work"><button onclick="analyze(byId['${id}'])">${pic(w)}<h3>${esc(w.n)}</h3><p>${esc(w.a)} · ${esc(w.d)}</p></button>${heart(w)}</div>`}).join('')}</div>
  <div class="panel stack"><h3>两场雨，两种速度</h3><p>先看《庄野·白雨》中向同一侧倒下的竹林，再看《大桥安宅骤雨》中交叉的桥面和雨丝。给你自己的镜头定一条运动方向，再试试反向取景。</p>
  ${line(btn('庄野·白雨',"analyze(byId[400])")+btn('大桥安宅骤雨',"analyze(byId[402])"))}</div>${footer()}</div>`;
}
const readHex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// Linear sRGB to Oklab using the matrices published by Björn Ottosson.
function toLab(p){
  const [r,g,b]=p.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
  const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
  const m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
  const s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];
}
const distance=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
const traditions=china.flatMap(([family,colors])=>colors.map(([name,code])=>({family,name,code,lab:toLab(readHex(code))})));
function similarChinese(rgb){
  let c=toLab(rgb);
  return traditions.reduce((a,b)=>distance(c,b.lab)<distance(c,a.lab)?b:a)
}
function nearLabel(rgb){
  const x=similarChinese(rgb);
  return `<span class="near"><i style="background:${x.code}"></i>近似传统色 · ${esc(x.name)} ${x.code}</span>`;
}
const sims=new Map();
function matchList(palette,exclude){
  const delta=(a,b)=>.32*(a[0]-b[0])**2+3*(a[1]-b[1])**2+3*(a[2]-b[2])**2;
  const vec=palette.map(([p,w])=>[toLab(p),w]);
  function score(k,colors){
    if(!sims.has(k))sims.set(k,colors.map(toLab));
    let refs=sims.get(k);
    let forward=vec.reduce((s,[p,w])=>s+w*Math.min(...refs.map(c=>delta(p,c))),0);
    let reverse=refs.reduce((s,p)=>s+Math.min(...vec.map(([c])=>delta(p,c))),0)/refs.length;
    return .72*forward+.28*reverse;
  }
  const best=O.filter(w=>w.k!==exclude&&pals[w.k]).map(w=>[w,score(w.k,pals[w.k])]).sort((a,b)=>a[1]-b[1]).slice(0,3);
  const set=metSets.map((p,i)=>[i,score('pal'+i,p.colors.map(readHex))]).sort((a,b)=>a[1]-b[1])[0][0];
  return {best,set};
}
function ribbon(colors){
  return `<span class="ribbon" aria-hidden="true">${colors.map(h=>`<i style="background:${h}"></i>`).join('')}</span>`;
}
function matchPanel(a,w){
  const {best,set}=matchList(a.pal,w.k),p=metSets[set];
  return `<div class="panel stack" id="matches"><h2>配色相近的作品</h2>
  <div class="refrow">${best.map(([art])=>`<button onclick="pairWith('${art.k}')">${pic(art)}${ribbon(pals[art.k].map(hex))}<b>${esc(art.n)}</b><small>${esc(art.a)}</small></button>`).join('')}</div>
  <small>点作品并排看。根据 Oklab 色距与主色占比，从本站内置图中匹配。相似只表示颜色接近。</small>
  <button class="matchSet" onclick="showSet(${set})"><b>推荐色卡 · ${esc(p.tag)}</b>${ribbon(p.colors)}</button>
  <p class="muted">先看明暗分布，再比较哪张图把最鲜明的颜色留给了主体。</p></div>`
}
function pairWith(id){
  const other=byId[id],w=focusW;
  modal.innerHTML=`<section class="stack twin"><div class="between"><h3>主色对照</h3>${btn('关闭','modal.close()')}</div><div class="pair">${[w,other].map((v,i)=>`<div class="stack"><div class="board">${pic(v,'')}</div>${ribbon(i?pals[v.k].map(hex):scan.pal.map(([p])=>hex(p)))}${info(v)}</div>`).join('')}</div><p>两张图中，最亮的颜色都放在了哪里？把视线从亮处移向暗处，再观察哪一处最能交代主体。</p>${line(btn('回到分析','modal.close()')+btn('打开参考作品',"modal.close();openArt('"+id+"')",'btn primary'))}</section>`;
  modal.showModal()
}
function starterLinks(){
  return `<div class="ways">${[['名作色卡','看原作如何变成配色',metSets[12].colors,'openShelf(0)'],['中国传统色','从色名找到画面',['#ffb3a7','#d3b17d','#88ada6','#426666','#21373d'],'openShelf(1)'],['大都会精选','68 件作品，任选一件练习',pals.m436535.map(hex),'metGallery()']].map(([h,t,colors,act])=>`<button onclick="${act}">${ribbon(colors)}<b>${h}</b><small>${t}</small></button>`).join('')}</div>`;
}
let section=0,cnFamily='全部',findText='',shelfActive=false;
function openShelf(which=0){
  section=which;shelfActive=true;startView();findText='';cnFamily='全部';focusW=null;
  main.innerHTML=topbar('配色参考')+`<section class="stack"><div class="between"><h1>${which?'中国传统色':'名作色卡'}</h1>${btn(which?'看名作色卡':'看传统色','openShelf('+(which?0:1)+')')}</div><p>${which?'161 个中国传统色名，按九类浏览。数字色值来自 Chinese Colors 的整理，供屏幕配色参考。':'56 组配色由 MetBrewer 根据名作设计。其中 38 组配有本站收录的原作。色卡是创作参考，原图取色可在作品页查看。'}</p><input type="search" placeholder="${which?'搜索色名或 HEX 色值':'搜索作品、艺术家或色卡名'}" aria-label="搜索配色参考" oninput="findText=this.value;renderShelf()"><div class="choice" id="colorChoice"></div><div id="palResults"></div></section>${footer()}`;
  renderShelf()
}
function renderShelf(){
  const q=findText.toLowerCase().trim(),box=$('#palResults');
  if(section){
    $('#colorChoice').innerHTML=['全部',...china.map(x=>x[0])].map(c=>btn(c,"cnFamily='"+c+"';renderShelf()",'chip '+(c===cnFamily?'on':''))).join('');
    box.className='chinagrid';box.innerHTML=traditions.map((t,i)=>((cnFamily==='全部'||t.family===cnFamily)&&(t.name+t.code).toLowerCase().includes(q))?`<button onclick="showColor(${i})"><span style="background:${t.code}"></span><b>${esc(t.name)}</b><small>${t.code}</small></button>`:'').join('');
  }else{
    $('#colorChoice').innerHTML=link(I('shuffle')+'换一组灵感','showSet(Math.floor(Math.random()*metSets.length))');
    box.className='shelf sets';
    box.innerHTML=metSets.map((s,i)=>({s,i})).filter(({s})=>[s.a,s.n,s.tag,byId[s.k]?.e].join(' ').toLowerCase().includes(q)).sort((a,b)=>Number(!!b.s.k)-Number(!!a.s.k)).map(({s,i})=>`<div class="work"><button onclick="showSet(${i})">${s.k?pic(byId[s.k]):'<div class="bigBands">'+ribbon(s.colors)+'</div>'}${s.k?ribbon(s.colors):''}<h3>${esc(s.n)}</h3><p>${esc(s.a)} · ${s.tag}</p></button></div>`).join('');
  }
  if(!box.childElementCount){box.className='tips';box.textContent='没有匹配项，试试其他名称。'}
}
function showSet(i){
  const p=metSets[i],w=byId[p.k];
  modal.innerHTML=`<section class="stack setdetail"><div class="between"><h3>${esc(p.tag)} · ${p.colors.length} 色</h3>${btn('关闭','modal.close()')}</div>
  ${w?'<div class="board">'+pic(w,'')+'</div>':''}${ribbon(p.colors)}
  <div class="artinfo"><b>${esc(p.n)}</b><small>${esc(p.a)} · ${esc(p.d)}</small></div>
  <div class="multiple">${p.colors.map(h=>`<button class="link" onclick="copyModal('${h}',this)"><span class="dot" style="--c:${h}"></span><span>${h}<small>${similarChinese(readHex(h)).name}近色</small></span></button>`).join('')}</div>
  <small id="copied" role="status">点色块复制 HEX。中文标注为近似传统色。</small>
  ${line((w?btn('查看作品与取色',"modal.close();openArt('"+w.k+"')",'btn primary'):'')+btn('导出色卡','saveCard('+i+')')+(p.id?'<a target="_blank" rel="noopener" href="https://www.metmuseum.org/art/collection/search/'+p.id+'">馆藏出处</a>':'<a target="_blank" rel="noopener" href="https://github.com/BlakeRMills/MetBrewer#nattier">色卡出处</a>'))}
  <small>配色由 Blake R. Mills 的 MetBrewer 整理，基于原作设计。</small></section>`;
  modal.showModal();modal.scrollTop=0
}
function showColor(i){
  const t=traditions[i];
  const closest=O.filter(w=>pals[w.k]).map(w=>[w,Math.min(...pals[w.k].map(p=>distance(toLab(p),t.lab)))]).sort((a,b)=>a[1]-b[1]).slice(0,3);
  const [h,s,l]=hsl(readHex(t.code));
  modal.innerHTML=`<section class="stack setdetail"><div class="between"><h2>${esc(t.name)}</h2>${btn('关闭','modal.close()')}</div><div class="colorField" style="background:${t.code}"></div>
  <div class="between"><b>${t.code}</b>${btn('复制色值',"copyModal('"+t.code+"')")}</div>
  <div id="copied" role="status" class="muted">RGB ${readHex(t.code).join(' · ')}　HSL ${h}° ${s}% ${l}%</div>
  <h3>在作品里找近色</h3><div class="refrow">${closest.map(([w])=>`<button onclick="modal.close();openArt('${w.k}')">${pic(w)}${ribbon(pals[w.k].map(hex))}<b>${esc(w.n)}</b><small>${esc(w.a)}</small></button>`).join('')}</div><small>按所选色与作品五种代表色的最小色距排序。点击作品可继续取色。</small></section>`;modal.showModal();modal.scrollTop=0
}
async function copyModal(h){
  let out=$('#copied');try{await navigator.clipboard.writeText(h);out.textContent='已复制 '+h}catch{out.textContent='请长按复制 '+h}
}
function saveCard(i){
  let s=metSets[i],c=document.createElement('canvas'),x=c.getContext('2d');
  const count=s.colors.length,cols=Math.min(5,count),rows=Math.ceil(count/cols);
  c.width=1200;c.height=260+rows*228;
  x.fillStyle='#fbfaf7';x.fillRect(0,0,c.width,c.height);x.fillStyle='#2b2a26';x.font='bold 44px sans-serif';x.fillText(s.n,50,68,1100);x.font='26px sans-serif';x.fillText(s.a+'  ·  '+s.d,50,114,1100);
  s.colors.forEach((h,j)=>{let l=50+j%cols*(1100/cols),t=154+Math.floor(j/cols)*228;x.fillStyle=h;x.fillRect(l,t,1100/cols-10,132);x.fillStyle='#2b2a26';x.font='bold 26px monospace';x.fillText(h,l,t+166);x.font='22px sans-serif';x.fillText('近 '+similarChinese(readHex(h)).name,l,t+199)});
  x.font='24px sans-serif';x.fillText('观色   /   MetBrewer · '+s.tag+'   /   色名参考 Chinese Colors',50,c.height-43,1100);
  file('观色-'+s.tag+'.png',c.toDataURL());
}

function setLink(w){
  const j=metSets.findIndex(x=>x.k===w.k);
  return j<0?'':btn('对照 MetBrewer 灵感色卡','showSet('+j+')')
}
function mobileHelp(){
  modal.innerHTML=`<div class="stack setdetail"><div class="between"><h3>手机与离线使用</h3>${btn('关闭','modal.close()')}</div>
  <p>建议在系统浏览器打开。在分享菜单或浏览器菜单中选择「添加到主屏幕」，下次就能从桌面进入。</p>
  <p>想在路上练习，可以提前缓存从今天起七天的每日精读作品与首页图像。请在同一浏览器打开，其他未缓存作品仍需联网。</p>
  ${btn('缓存七天练习','week(this)','btn primary')}<small id="weekState" role="status">缓存由浏览器管理，清除网站数据会删除本机记录，请先在「我的手记」里备份。</small></div>`;
  modal.showModal()
}
async function week(el){
  const box=$('#weekState');
  el.disabled=true;
  try{
    if(!('serviceWorker' in navigator)||!window.caches)throw Error('unavailable');
    await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),12000))]);
    const id='guanse-media-v1';
    let cache=await caches.open(id);
    await Promise.allSettled(['icon-192.png','icon-180.png','icon-512.png','manifest.webmanifest'].map(async path=>{
      if(!await cache.match(path))await cache.add(path);
    }));
    const list=new Set();
    for(let i=0;i<7;i++)for(let j of [0,1,6,11,16]){
      const work=G[(day()-db.start+i+j+100*G.length)%G.length];
      list.add(src(work));
    }
    let todo=[...list],done=0;
    await Promise.all(Array.from({length:3},async()=>{while(todo.length){let f=todo.shift();if(!await cache.match(f))await cache.add(f);box.textContent=`已缓存 ${++done} / ${list.size} 张`}}));
    box.textContent='七天练习已缓存。使用此浏览器再次打开即可。'
  }catch{box.textContent='缓存未完成，请检查网络和浏览器的存储权限。你仍可在线练习。'}
  el.disabled=false
}
go(0);
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{}),{once:true});


