'use strict';
const $=id=>document.getElementById(id), books=window.hefte.filter(b=>!b.hidden);
const field=$('feld'),paper=$('buch'),dialog=$('uebersicht');
const title=b=>'Ausgabe '+b.id.replace('-',' / '), path=(b,i)=>'hefte/'+b.id+'/'+i+'.jpg';
const memory={};
function read(key){try{return localStorage.getItem('duc-hefte:'+key)||memory[key]}catch{return memory[key]}}
function save(key,v){memory[key]=String(v);try{localStorage.setItem('duc-hefte:'+key,v)}catch{}}
let book,page=1,count=1,dual=true,zoom=1,wide=false,normal=1,selected=1,manual=false;
$('sort').value=read('sort')||'desc';
$('sort').onchange=()=>{save('sort',$('sort').value);list()};
const years=[...new Set(books.map(b=>b.id.slice(0,4)))];
for(const y of years)$('jahr').add(new Option(y,y));
$('info').textContent=books.length===0?'Keine Ausgaben verfügbar':
 books.length+(books.length===1?' Ausgabe':' Ausgaben')+'  ·  '+(years.length===1?years[0]:years.at(-1)+' – '+years[0]);
$('start').hidden=!books.length;
function list(){
 const year=$('jahr').value;
 const last=books.find(b=>b.id===read('last'));
 $('start').textContent=last?'Weiterlesen · '+last.id.replace('-',' / ')+'  →':'Aktuelle Ausgabe lesen  →';
 $('start').onclick=()=>openBook(last||books[0]);
 $('liste').replaceChildren();
 for(const b of ($("sort").value==="asc"?books.slice().reverse():books).filter(b=>b.id.startsWith(year))){
  const c=document.createElement('button');c.className='card';
  const p=+read(b.id)||1;
  c.innerHTML='<img loading="lazy" alt="" src="'+path(b,'cover')+'"><b>'+title(b)+'</b><span>'+b.pages+' Seiten</span>'+(p>1?'<em>Weiter auf Seite '+p+'</em>':'');
  c.onclick=()=>openBook(b);
  const item=document.createElement('article');
  item.append(c);
  if(b.pdf){
   const dl=document.createElement('a');
   dl.className='download';dl.href=b.pdf;dl.download=b.pdf.split('/').pop();
   dl.setAttribute('aria-label',title(b)+' als PDF herunterladen, '+b.mb+' MB');
   dl.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>PDF laden <small>'+b.mb+' MB</small>';
   item.append(dl);
   if(b.original){
    const link=document.createElement('a');
    link.className='original';link.href=b.original;link.rel='noopener noreferrer';link.target='_blank';
    link.textContent='Original beim DUC ↗';link.setAttribute('aria-label',title(b)+' beim DUC in neuem Tab öffnen');
    item.append(link);
   }
  }else{
   const hint=document.createElement('span');hint.className='online';hint.textContent='Keine PDF verfügbar';item.append(hint);
  }
  offlineButton(b,item);$('liste').append(item);refresh(b);
 }
}
$('jahr').onchange=list;
let returnY=0,opener;
let searchTerms=[];
function openAtPage(b,at,terms=[]){
 openBook(b,at,false,terms,read('pageView'));
}
function openBook(b,at,single=false,terms=[],preference=null){
 searchTerms=terms;
 opener=document.activeElement;returnY=scrollY;book=b;
 $('archiv').hidden=true;$('reader').hidden=false;
 $('titel').textContent=title(b);$('seite').max=b.pages;
 const forceSingle=single||effect.value==='one';
 manual=forceSingle||preference==='single'||preference==='double';
 dual=!forceSingle&&(manual?preference==='double':field.clientWidth>field.clientHeight*1.1);
 wide=false;zoom=1;go(at||+read(b.id)||1);(androidView?field:$('back')).focus({preventScroll:true});
}
function back(){
 stopTurn();warm.clear();clearTimeout(timer);
 if(dialog.open)dialog.close();
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 const id=book.id;book=null;$('reader').hidden=true;$('archiv').hidden=false;paper.replaceChildren();list();
 const target=opener?.isConnected?opener:document.querySelector('.card img[src="'+path({id},'cover')+'"]')?.parentNode;
 target?.focus({preventScroll:true});scrollTo(0,returnY);
}
function spread(){return dual&&selected>1?selected-selected%2:selected}
function go(i,origin,alreadyTurned=false){
 stopTurn();
 const before=page,old=!alreadyTurned&&book&&paper.querySelector('.leaf')?.dataset.book===book.id&&zoom===1&&!wide?capture():null;
 selected=Math.min(book.pages,Math.max(1,Math.trunc(i)||1));page=spread();count=dual&&page>1&&page<book.pages?2:1;
 $('seite').value=page;$('gesamt').textContent=(count===2?'–'+(page+1):'')+' / '+book.pages;
 $('mode').textContent=dual?'Einzeln':'Doppelt';$('mode').title=dual?'Einzelseite anzeigen':'Doppelseite anzeigen';
 $('prev').disabled=page===1;$('next').disabled=page+count>book.pages;
 $('fehler').hidden=true;paper.replaceChildren();paper.classList.toggle('zwei',count===2);
 for(let j=page;j<page+count;j++){
  const img=warm.get(j)||new Image();img.draggable=false;img.alt=title(book)+' · Seite '+j;
  img.onerror=()=>{if(img.isConnected)$('fehler').hidden=false};
  if(!img.src)img.src=path(book,j);
  const leaf=document.createElement('div');leaf.className='leaf';leaf.dataset.book=book.id;
  leaf.append(img);paper.append(leaf);linkPage(leaf,j);
  if(searchTerms.length)window.markHits(leaf,book.id,j,searchTerms);
  if(img.complete&&!img.naturalWidth)$('fehler').hidden=false;
 }
 layout();field.scrollTo(0,0);save('last',book.id);save(book.id,selected);
 $('first').disabled=page===1;$('last').disabled=page+count>book.pages;
 if(old&&before!==page)turn(old,Math.sign(page-before),origin);
 if(before!==page&&oldBook===book)rustle();
 oldBook=book;schedule();
}
function flip(d,origin){if(d>0?page+count<=book.pages:page>1)go(d>0?page+count:Math.max(1,page-(dual?2:1)),origin)}
function layout(){
 if(!book)return;
 const w=field.clientWidth,h=field.clientHeight,r=count*148/210;
 normal=Math.max(1,Math.min(w-12,(h-12)*r));
 if(wide)zoom=Math.max(1,(w-5)/normal);
 const width=normal*zoom,height=width/r;
 paper.style.width=width+'px';paper.style.height=height+'px';paper.style.marginTop=Math.max(0,(h-height)/2)+'px';
 $('reset').textContent=Math.round(zoom*100)+' %';$('fit').textContent=wide?'Ganz':'Breite';
 $('minus').disabled=zoom<=1;$('plus').disabled=zoom>=6;
}
function scale(v,cx,cy){
 stopTurn();
 const rect=paper.getBoundingClientRect(),box=field.getBoundingClientRect();
 cx=cx??box.left+box.width/2;cy=cy??box.top+box.height/2;
 const rx=(cx-rect.left)/rect.width,ry=(cy-rect.top)/rect.height;
 wide=false;zoom=Math.min(6,Math.max(1,v));layout();
 const next=paper.getBoundingClientRect();
 field.scrollBy(next.left+rx*next.width-cx,next.top+ry*next.height-cy);
}
$('back').onclick=back;$('prev').onclick=()=>flip(-1);$('next').onclick=()=>flip(1);
$('mode').onclick=()=>{manual=true;dual=!dual;save('pageView',dual?'double':'single');if(dual&&effect.value==='one'){effect.value='magazine';save('effect',effect.value);save('wasSingle','0')}go(selected)};
$('sprung').onsubmit=e=>{e.preventDefault();go(+$('seite').value);$('seite').blur()};
$('retry').onclick=()=>go(selected);
$('plus').onclick=()=>scale(zoom*1.25);$('minus').onclick=()=>scale(zoom/1.25);
$('reset').onclick=()=>scale(1);
$('fit').onclick=()=>{wide=!wide;zoom=1;layout();field.scrollTo(0,0)};
$('fs').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('reader').requestFullscreen()}catch{window.open('./index.html#'+book.id+'/'+selected,'_blank','noopener')}};
if(!document.fullscreenEnabled&&androidView)$('fs').hidden=true;
else if(!document.fullscreenEnabled){$('fs').title='In neuem Tab öffnen';$('fs').textContent='↗';$('fs').onclick=()=>window.open('./index.html#'+book.id+'/'+selected,'_blank','noopener')}
$('index').onclick=()=>{
 $('thumbs').replaceChildren();dialog.showModal();
 for(let i=1;i<=book.pages;i++){
  const btn=document.createElement('button');
  btn.innerHTML='<img loading="lazy" src="'+path(book,'mini/'+i)+'" alt="">'+i;
  if(i===page)btn.className='current';
  btn.onclick=()=>{dialog.close();go(i)};$('thumbs').append(btn);
 }
 $('thumbs').querySelector('.current').scrollIntoView({block:'center'});
};
$('close').onclick=()=>dialog.close();
// Android WebView also runs on TVs. Focus alone must not start text entry.
if(androidView){
 field.tabIndex=0;
 const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
 let panKey=null,panFrame=0;
 function stopPan(){
  cancelAnimationFrame(panFrame);
  panKey=null;
 }
 function pan(key){
  if(panKey===key)return;
  stopPan();
  panKey=key;
  const [dx,dy]=directions[key];
  const unit=Math.min(field.clientWidth,field.clientHeight);
  const start=performance.now();
  let last=start;
  function step(now){
   if(document.activeElement!==field||!book||zoom<=1)return stopPan();
   const speed=Math.min(1.35,.55+(now-start)/800);
   const distance=unit*speed*Math.min(48,now-last)/1000;
   last=now;
   field.scrollBy(dx*distance,dy*distance);
   panFrame=requestAnimationFrame(step);
  }
  field.scrollBy(dx*unit*.07,dy*unit*.07);
  panFrame=requestAnimationFrame(step);
 }
 window.addEventListener('keyup',e=>{if(e.key===panKey)stopPan()});
 field.addEventListener('blur',stopPan);
 window.addEventListener('blur',stopPan);
 document.addEventListener('visibilitychange',stopPan);
 let firstOK=null;
 const resetOK=()=>{firstOK=null};
 field.addEventListener('blur',resetOK);
 field.addEventListener('keydown',e=>{
  if(e.target!==field||!book||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||
     !(['Enter','Select','Accept'].includes(e.key)||e.keyCode===23)){
   resetOK();return;
  }
  e.preventDefault();
  if(e.repeat)return;
  if(firstOK!==null&&e.timeStamp-firstOK<=450){
   resetOK();
   scale(zoom>1||wide?1:2.5);
  }else firstOK=e.timeStamp;
 });
 field.setAttribute('aria-label','Heftseiten');
 const topBar=$('reader').querySelector('nav'),bottomBar=$('reader').querySelector('footer');
 const controls=bar=>[...bar.querySelectorAll('button:enabled,input:enabled')].filter(el=>el.getClientRects().length);
 const last=new Map();
 function enterBar(bar){
  const items=controls(bar);
  const target=items.includes(last.get(bar))?last.get(bar):items[0];
  target?.focus();
 }
 for(const input of [$('suche'),$('seite')]){
  function lock(){input.readOnly=true}
  function edit(){
   if(!input.readOnly)return;
   input.blur();
   input.readOnly=false;
   input.focus();
   if(input===$('seite'))input.select();
  }
  lock();
  input.addEventListener('blur',lock);
  input.addEventListener('click',edit);
  input.addEventListener('keydown',e=>{
   if(!input.readOnly)return;
   if(e.key==='Enter'||e.key===' '||e.keyCode===23){
    e.preventDefault();e.stopImmediatePropagation();edit();
   }else if(input===$('suche')&&e.key==='ArrowDown'){
    const item=document.querySelector('#ergebnisse:not([hidden]) .fund, #liste:not([hidden]) .card');
    if(item){e.preventDefault();item.focus()}
   }
  });
 }
 window.addEventListener('keydown',e=>{
  if(!book||e.defaultPrevented||!e.key.startsWith('Arrow')||e.ctrlKey||e.altKey||e.metaKey)return;
  const el=e.target;
  if(el===field){
   if(zoom>1&&directions[e.key]){
    e.preventDefault();
    pan(e.key);
    return;
   }
   if(e.key==='ArrowUp'||e.key==='ArrowDown'){
    e.preventDefault();enterBar(e.key==='ArrowUp'?topBar:bottomBar);
   }
   return;
  }
  const bar=el.closest('nav,footer');
  if((bar!==topBar&&bar!==bottomBar)||(el.matches('input')&&!el.readOnly))return;
  e.preventDefault();
  last.set(bar,el);
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   const items=controls(bar);
   const i=items.indexOf(el)+(e.key==='ArrowRight'?1:-1);
   if(i>=0&&i<items.length)items[i].focus();
  }else if((bar===topBar&&e.key==='ArrowDown')||(bar===bottomBar&&e.key==='ArrowUp')){
   field.focus({preventScroll:true});
  }
 });
}
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented)return;
 if(!book||dialog.open||prefs.open||sharing.open||e.target.matches('input,select')||e.ctrlKey||e.altKey||e.metaKey)return;
 const act={ArrowRight:()=>flip(1),ArrowLeft:()=>flip(-1),Home:()=>go(1),End:()=>go(book.pages),'+':()=>scale(zoom*1.25),'-':()=>scale(zoom/1.25),'0':()=>scale(1),Escape:()=>{if(!document.fullscreenElement)back()}};
 if(act[e.key]){e.preventDefault();act[e.key]()}
});
let points=new Map(),swipe,pinch;
const distance=()=>{const [a,b]=[...points.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
let drag=null;
function dragPage(e){
 if(!swipe||effect.value!=='magazine'||wide||reduce.matches||!paper.contains(swipe.target))return;
 const dx=swipe.clientX-e.clientX,dy=e.clientY-swipe.clientY;
 if(!drag){
  if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy))return;
  const dir=Math.sign(dx);
  if(dir>0?page+count>book.pages:page===1)return;
  const old=capture();
  if(!old)return;
  const r=old.rect,target=dir>0?page+count:Math.max(1,page-(dual?2:1));
  const size=dual&&target>1&&target<book.pages?2:1;
  const preview=Array.from({length:size},(_,i)=>{
   const img=new Image();
   img.src=path(book,target+i);
   return img;
  });
  stopTurn();
  field.setPointerCapture(e.pointerId);
  const origin={x:(swipe.clientX-r.left)/r.width,y:(swipe.clientY-r.top)/r.height};
  const paint=turn(old,dir,origin,preview);
  drag={dir,target,paint,r,factor:count/2,last:swipe.timeStamp,dx:0,speed:0};
  field.style.cursor='grabbing';
 }
 const d=drag,dt=e.timeStamp-d.last;
 if(dt>0&&dx!==d.dx){
  d.speed=d.dir*(dx-d.dx)/dt;
  d.last=e.timeStamp;
 }
 d.dx=dx;
 d.progress=Math.max(0,Math.min(1,d.dir*dx/d.r.width));
 d.paint(d.progress*d.factor,dy/d.r.height);
}
function releasePage(e){
 const d=drag,token=sequence;
 drag=null;field.style.cursor='';
 const velocity=e.timeStamp-d.last<110?d.speed:0;
 const finish=(d.progress>.38&&velocity>-.45)||(d.progress>.06&&velocity>.45);
 const from=d.progress*d.factor,to=finish?1:0,start=performance.now();
 const duration=110+Math.abs(to-from)*320;
 const bend=(e.clientY-swipe.clientY)/d.r.height;
 function settle(now){
  if(sequence!==token)return;
  const t=Math.max(0,Math.min(1,(now-start)/duration));
  if(t===1){
   if(finish)go(d.target,null,true);
   else stopTurn();
   return;
  }
  d.paint(to+(from-to)*(1-t)**3,bend*(1-t));
  requestAnimationFrame(settle);
 }
 requestAnimationFrame(settle);
}
field.ondragstart=e=>{if(effect.value==='magazine')e.preventDefault()};
field.onpointerdown=e=>{
 if(e.button!==0)return;clearTimeout(tapTimer);if(!e.target.closest('a'))field.setPointerCapture(e.pointerId);points.set(e.pointerId,e);
 swipe=points.size===1&&zoom===1?e:null;
 if(points.size===2){stopTurn();pinch=[distance(),zoom]}
};
field.onpointermove=e=>{
 const old=points.get(e.pointerId);if(!old)return;points.set(e.pointerId,e);
 if(points.size===2){const [a,b]=[...points.values()];scale(pinch[1]*distance()/Math.max(1,pinch[0]),(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2)}
 else if(points.size===1&&swipe)dragPage(e);
 else if(points.size===1&&!swipe)field.scrollBy(old.clientX-e.clientX,old.clientY-e.clientY);
};
let tapTimer;
field.onpointerup=e=>{
 if(drag&&swipe)releasePage(e);
 else if(swipe&&points.size===1){
  const dx=e.clientX-swipe.clientX,dy=e.clientY-swipe.clientY;
  const box=paper.getBoundingClientRect();
  const origin={x:(swipe.clientX-box.left)/box.width,y:(swipe.clientY-box.top)/box.height};
  if(Math.abs(dx)>48&&Math.abs(dx)>1.4*Math.abs(dy))flip(dx<0?1:-1,origin);
  else if(effect.value==='magazine'&&!wide&&Math.hypot(dx,dy)<8&&paper.contains(swipe.target)&&
          !swipe.target.closest('a')&&e.timeStamp-swipe.timeStamp<500){
   clearTimeout(tapTimer);
   const dir=page===1?1:page===book.pages?-1:origin.x<.5?-1:1;
   tapTimer=setTimeout(()=>flip(dir,origin),285);
  }
 }
 swipe=null;points.delete(e.pointerId);
};
field.onpointercancel=()=>{points.clear();swipe=null;stopTurn()};
field.onlostpointercapture=e=>{if(drag&&points.has(e.pointerId))field.onpointercancel()};
field.ondblclick=e=>!e.target.closest("a")&&scale(zoom>1?1:2.5,e.clientX,e.clientY);
window.onresize=()=>{
 if(!book)return;
 stopTurn();
 const next=field.clientWidth>field.clientHeight*1.1;
 if(!manual&&dual!==next){dual=next;go(selected)}else layout();
};
const prefs=$('optionen'),effect=$('effekt'),warm=new Map();
let oldBook=null,timer,overlay,audioCtx,sequence=0;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
effect.value=read('effect')||'magazine';
$('prefs').onclick=()=>prefs.showModal();
$('done').onclick=()=>prefs.close();
effect.onchange=()=>{
 save('effect',effect.value);
 if(effect.value==='one'){save('pageView','single');manual=true;dual=false;go(selected)}else if(read('wasSingle')==='1'){save('pageView','auto');manual=false;dual=field.clientWidth>field.clientHeight*1.1;go(selected)}
 save('wasSingle',effect.value==='one'?'1':'0')
};
for(const [id,defaultOn] of [['sound',true],['preload',!navigator.connection?.saveData],['showhits',true],['showlinks',false]]){
 const el=$(id);el.checked=read(id)===undefined?defaultOn:read(id)==='1';
 el.onchange=()=>{
  save(id,el.checked?'1':'0');
  if(id==='showhits')paper.classList.toggle('nohits',!el.checked);
  if(id==='showlinks')paper.classList.toggle('highlight',el.checked);
  if(id==='sound'&&el.checked)rustle();
  if(id==='preload')schedule();
 };
}
paper.classList.toggle('nohits',!$('showhits').checked);
paper.classList.toggle('highlight',$('showlinks').checked);
function toc(){return window.ziele?.[book.id]?.toc||2}
$('inhalt').onclick=()=>go(toc());
$('first').onclick=()=>go(1);$('last').onclick=()=>go(book.pages);
$('jumps').onclick=e=>{
 const key=e.target.dataset.j;if(!key)return;
 dialog.close();go({first:2,cover:1,toc:toc(),last:book.pages}[key]);
};
function linkPage(leaf,j){
 for(const [target,x,y,w,h] of window.ziele?.[book.id]?.areas[j]||[]){
  const a=document.createElement('a');
  a.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';
  if(typeof target==='number'){
   a.href='#'+book.id+'/'+target;a.title='Zu Seite '+target;
   a.onclick=e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();go(target)};
  }else if(/^(https:\/\/|mailto:)/.test(target)){
   a.href=target;a.target='_blank';a.rel='noopener noreferrer';a.title=target;
  }else continue;
  a.setAttribute('aria-label',a.title);leaf.append(a);
 }
}
function schedule(){
 clearTimeout(timer);
 const ids=[];
 if($('preload').checked){
  for(let i=0;i<(dual?2:1);i++)ids.push(page+count+i,page-1-i);
 }
 for(const k of warm.keys())if(!ids.includes(k))warm.delete(k);
 timer=setTimeout(()=>{
  if(!book||document.hidden)return;
  for(const k of ids){
   if(k<1||k>book.pages||warm.has(k))continue;
   const img=new Image();img.fetchPriority='low';img.decoding='async';
   img.src=path(book,k);warm.set(k,img);
   img.onerror=()=>{if(warm.get(k)===img)warm.delete(k)};
  }
 },240);
}
function rustle(){
 if(!$('sound').checked||!window.AudioContext)return;
 try{
  audioCtx??=new AudioContext();const ctx=audioCtx;
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  const buf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.36),ctx.sampleRate),data=buf.getChannelData(0);
  let prev=0;
  for(let i=0;i<data.length;i++){
   const t=i/data.length,noise=Math.random()*2-1;
   const env=Math.sin(Math.PI*t)**1.5*(.43+.32*Math.sin(16*t)+.18*Math.cos(45*t));
   data[i]=(noise-.65*prev)*env*.18;prev=noise;
  }
  const src=ctx.createBufferSource(),bp=ctx.createBiquadFilter();src.buffer=buf;
  bp.type='bandpass';bp.Q.value=.52;bp.frequency.setValueAtTime(3400,ctx.currentTime);
  bp.frequency.exponentialRampToValueAtTime(1050,ctx.currentTime+.35);
  src.connect(bp).connect(ctx.destination);src.start();
 }catch{}
}
let wheel=0,lastWheel=0,lockUntil=0;
field.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||!book||dialog.open||prefs.open||sharing.open)return;
 if(zoom>1.001&&!e.shiftKey)return;
 const dy=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX;
 if(!dy)return;e.preventDefault();
 const now=performance.now();
 if(now-lastWheel>150||wheel*dy<0)wheel=0;
 lastWheel=now;
 if(now<lockUntil)return;
 wheel+=dy*(e.deltaMode===1?18:e.deltaMode===2?500:1);
 if(Math.abs(wheel)>=36){flip(Math.sign(wheel));wheel=0;lockUntil=now+380}
},{passive:false});
function stopTurn(){if(drag){drag=null;field.style.cursor=""}clearTimeout(tapTimer);sequence++;overlay?.remove();overlay=null}
function capture(){
 if(reduce.matches||effect.value==='off')return null;
 const images=[...paper.querySelectorAll('img')];
 if(!images.length||images.some(i=>!i.complete||!i.naturalWidth))return null;
 return {images,rect:paper.getBoundingClientRect()};
}
// In local coordinates x runs from the spine towards the lifted edge.
// Reflect the turned part across the moving crease, with the reverse page facing up.
function magazineFold(panel,copies,next,box,dir,origin,token,interactive=false){
 const w=box.width/copies.length,h=box.height;
 const front=copies[dir>0?copies.length-1:0];
 const full=copies.length===2&&next.length===2;
 const moving=document.createElement('div');
 moving.style.cssText='position:absolute;inset:0 auto 0 '+front.style.left+';width:'+w+'px;transform:scaleX('+dir+')';
 panel.append(moving);
 // Clip the wrapper in fold coordinates before mirroring the printed face.
 const face=document.createElement('div');
 face.style.cssText='position:absolute;inset:0';
 face.append(front);
 moving.append(face);
 front.style.cssText='left:0;width:100%;transform:scaleX('+dir+')';
 const back=document.createElement('div'),shade=document.createElement('div');
 back.style.cssText='position:absolute;inset:0;transform-origin:0 0;background:#fff';
 const rear=(full?next[dir>0?0:1]:front).cloneNode();
 rear.style.cssText='left:0;width:100%;transform:scaleX('+(-dir)+');opacity:'+(full?1:.1);
 shade.style.cssText='position:absolute;inset:0;z-index:1';
 back.append(rear,shade);
 const shadow=document.createElement('div');
 shadow.style.cssText='position:absolute;inset:0;filter:drop-shadow(0 3px 8px #00121e55)';
 shadow.append(back);
 moving.append(shadow);
 const y=Math.min(1,Math.max(0,origin?.y??.83));
 const reach=origin?Math.min(1,2*Math.abs(origin.x-.5)):.8;
 const start=performance.now();
 if(interactive)return paint;
 function frame(now){
  if(sequence!==token)return;
  const t=Math.max(0,Math.min(1,(now-start)/650));
  if(t===1){stopTurn();return}
  paint(t*t*(3-2*t));
  requestAnimationFrame(frame);
 }
 function paint(p,dy=0){
  const lift=Math.sin(Math.PI*p);
  const a=w*(1-p);
  const slope=Math.max(-.29,Math.min(.29,(.5-y)*(.3+.23*reach)+dy*1.25))*lift*w/h;
  const top=a-slope*h/2,bottom=a+slope*h/2;
  const edge=top+'px 0,'+bottom+'px 100%';
  face.style.clipPath='polygon(0 0,'+edge+',0 100%)';
  back.style.clipPath='polygon(100% 0,'+edge+',100% 100%)';
  const k=2/(1+slope*slope);
  back.style.transform='matrix('+[1-k,k*slope,k*slope,k-1,k*top,-k*slope*top]+')';
  const angle=90-Math.atan(slope)*180/Math.PI;
  const offset=Math.min(top,bottom)/Math.hypot(1,slope);
  const depth=Math.min(85,w*.22)*lift;
  shade.style.background='linear-gradient('+angle+'deg,rgba(0,0,0,'+(.25*lift)+') '+offset+'px,rgba(255,255,255,.28) '+(offset+depth*.55)+'px,transparent '+(offset+depth)+'px)';

  if(!full)panel.style.opacity=Math.min(1,(1-p)*3);
 }
 frame(start);
}
function turn(old,dir,origin,preview){
 const token=sequence,style=effect.value;
 const bounds=field.getBoundingClientRect(),box=old.rect;
 const stage=document.createElement('div');stage.className='turn';stage.setAttribute('aria-hidden','true');
 Object.assign(stage.style,{left:bounds.left+'px',top:bounds.top+'px',width:bounds.width+'px',height:bounds.height+'px'});
 const panel=document.createElement('div');
 Object.assign(panel.style,{position:'absolute',left:(box.left-bounds.left)+'px',top:(box.top-bounds.top)+'px',width:box.width+'px',height:box.height+'px',perspective:'1700px'});
 stage.append(panel);overlay=stage;$('reader').append(stage);
 const width=100/old.images.length;
 const copies=old.images.map((img,i)=>{
  const c=img.cloneNode();c.style.left=i*width+'%';c.style.width=width+'%';panel.append(c);return c;
 });
 if(preview){
  // The actual reader and saved position stay untouched until release.
  const under=panel.cloneNode(false);
  under.style.background='white';
  preview.forEach((img,i)=>{
   img.style.left=i*100/preview.length+'%';
   img.style.width=100/preview.length+'%';
   img.style.objectFit='contain';
   under.append(img);
  });
  stage.prepend(under);
  return magazineFold(panel,copies,preview,box,dir,origin,token,true);
 }
 const next=[...paper.querySelectorAll('img')];
 const ready=Promise.all(next.map(i=>i.decode().catch(()=>{})));
 Promise.race([ready,new Promise(resolve=>setTimeout(resolve,900))]).then(()=>{
  if(sequence!==token)return;
  if(!stage.animate){stopTurn();return}
  const timing={duration:460,easing:'cubic-bezier(.27,.03,.24,1)',fill:'forwards'};
  let anim;
  if(style==='magazine'){
   magazineFold(panel,copies,next,box,dir,origin,token);
   return;
  }
  if(style==='book'||style==='notebook'||style==='one'){
   const index=dir>0?copies.length-1:0,front=copies[index];
   const sheet=document.createElement('div');sheet.className='sheet';
   sheet.style.width=width+'%';sheet.style.left=index*width+'%';
   const vertical=style==='notebook';
   sheet.style.transformOrigin=vertical?(dir>0?'top':'bottom'):(dir>0?'left':'right');
   front.style.cssText='';sheet.append(front);panel.append(sheet);
   const full=copies.length===2&&next.length===2&&!vertical;
   if(full){
    const rear=next[dir>0?0:1].cloneNode();rear.className='rear';sheet.append(rear);
   }
   if(vertical)for(const c of copies)if(c!==front)sheet.append(c);
   if(vertical&&copies.length===2){
    sheet.style.left='0';sheet.style.width='100%';
    copies.forEach((c,i)=>{c.style.width='50%';c.style.left=i*50+'%'});
   }
   const shade=document.createElement('div');shade.className='fold';sheet.append(shade);
   shade.animate([{opacity:0},{opacity:1},{opacity:0}],timing);
   const angle=full?180:95;
   const pose=(a,b)=>vertical?'rotateX('+dir*a+'deg)':'rotateY('+(-dir*a)+'deg) skewY('+b+'deg)';
   anim=sheet.animate([{transform:pose(0,0)},{transform:pose(angle*.5,0),boxShadow:'0 10px 24px #001c3344'},{transform:pose(angle,0)}],timing);
   if(!full)panel.animate([{opacity:1,offset:.55},{opacity:0}],timing);
  }else{
   const end={album:'scale(.78) rotate('+(-dir*7)+'deg)',slider:'translateX('+(-dir*106)+'%)',cards:'translate('+(-dir*65)+'%,20%) rotate('+(-dir*17)+'deg)',coverflow:'perspective(1200px) translateX('+(-dir*76)+'%) rotateY('+(dir*60)+'deg) scale(.73)'}[style];
   anim=panel.animate([{transform:'none',opacity:1},{transform:end,opacity:0}],timing);
  }
  anim.onfinish=()=>{if(sequence===token)stopTurn()};
  setTimeout(()=>{if(sequence===token)stopTurn()},600);
 });
}

list();initOffline();

const sharing=$('shareBox'),pick=$('pick'),address=$('address');
function pageTitle(){return 'DUC-Goch Clubzeitung · '+title(book)+' · Seite '+pick.value}
function updateLink(){
 const base=location.protocol==='file:'?'https://bothomire.github.io/DUC-Clubzeitung/':new URL('./',location.href).href;
 address.value=base+'s/'+book.id+'/'+pick.value+'.html';
 $('wa').href='https://wa.me/?text='+encodeURIComponent(pageTitle()+'\n'+address.value);
 $('feedback').textContent='';
}
function sharePage(){
 $('issue').textContent=title(book);
 pick.replaceChildren();
 for(let i=page;i<page+count;i++)pick.add(new Option('Seite '+i,i,false,i===selected));
 $('systemShare').hidden=!navigator.share;
 updateLink();sharing.showModal();
}
pick.onchange=updateLink;
$('teilen').onclick=sharePage;
$('dismiss').onclick=()=>sharing.close();
$('copyLink').onclick=async()=>{
 try{await navigator.clipboard.writeText(address.value);$('feedback').textContent='Link kopiert'}
 catch{address.focus();address.select();$('feedback').textContent='Bitte den markierten Link kopieren.'}
};
$('systemShare').onclick=async()=>{
 try{await navigator.share({title:pageTitle(),text:pageTitle(),url:address.value})}
 catch(e){if(e.name!=='AbortError')$('feedback').textContent='Bitte den Link kopieren.'}
};
function openLink(){
 const [id,num,action]=location.hash.slice(1).split('/'),initial=window.hefte.find(b=>b.id===id);
 if(!initial)return;
 for(const modal of [sharing,dialog,prefs])if(modal.open)modal.close();
 openBook(initial,+num,action==='lesen'||action==='teilen');
 if(action==='teilen')sharePage();
}
window.addEventListener('hashchange',openLink);
openLink();


function titleInterval(text){
 for(const line of text.split(/\r?\n/)){
  const match=line.split('#')[0].trim().match(/^intervall\s*=\s*(\d+)$/i);
  if(match&&+match[1]>=1&&+match[1]<=1440)return +match[1];
 }
 return 10;
}
function parseTitleMode(text){
 for(const line of text.split(/\r?\n/)){
  const value=line.split('#',1)[0].trim().toLowerCase();
  if(['cover','fotos','beides'].includes(value))return value;
 }
 return 'beides';
}
function dailyChoice(day,mode,photos,issues){
 const mix=mode==='beides'&&photos.length&&issues.length;
 const index=mix?Math.floor(day/2):day;
 if(photos.length&&(!issues.length||mode==='fotos'||(mix&&day%2===0)))
  return {photo:photos[index%photos.length]};
 return {issue:issues[index%issues.length]};
}
let dayTimer,dayRequest=0;
async function dailyImage(){
 clearTimeout(dayTimer);
 const request=++dayRequest;
 if(document.hidden)return;
 dayTimer=setTimeout(dailyImage,600000);
 const config=async(name)=>{
  const response=await fetch('titelbilder/'+name,{cache:'no-cache'});
  if(!response.ok)throw Error();
  return response.text();
 };
 const [settings,photos]=await Promise.all([
  config('modus.txt').catch(()=>read('titleSettings')||'beides'),
  config('liste.json').then(JSON.parse).then(list=>list.filter(n=>typeof n==='string'&&/^[^/\\]+\.jpe?g$/i.test(n)).sort()).catch(()=>['see.jpg'])
 ]);
 if(request!==dayRequest)return;
 save('titleSettings',settings);
 const mode=parseTitleMode(settings),interval=titleInterval(settings)*60000;
 const now=new Date(),local=now.getTime()-now.getTimezoneOffset()*60000;
 const day=Math.floor(local/interval);
 clearTimeout(dayTimer);
 dayTimer=setTimeout(dailyImage,interval-local%interval+50);
 const btn=$('tagesheft'),img=btn.querySelector('img'),header=btn.closest('header');
 function photoLink(file){
  $('fotoziel')?.remove();
  const match=file?.match(/_(\d{4}(?:-\d+)?)_s(\d+)\.jpe?g$/i);
  if(!match)return;
  const num=+match[2];
  const target=books.find(item=>item.id===match[1]&&num>0&&num<=item.pages);
  if(!target)return;
  const link=document.createElement('button');
  link.id='fotoziel';
  link.setAttribute('aria-label',title(target)+' · Seite '+num+' öffnen');
  link.onclick=()=>openAtPage(target,num);
  header.append(link);
 }
 function display(src,b,file){
  if(request!==dayRequest||header.dataset.src===src)return;
  const old=header.querySelector('.titelmotiv');
  const layer=document.createElement('div');
  layer.className='titelmotiv '+(b?'covergrund':'fotogrund');
  layer.style.setProperty('--titelbild','url("'+src+'")');
  header.prepend(layer);
  header.dataset.src=src;
  photoLink(file);
  header.classList.toggle('mitFoto',!b);
  header.classList.toggle('mitHeft',!!b);
  if(b){
   img.src=src;
   btn.onclick=()=>openBook(b,1);
   btn.setAttribute('aria-label',title(b)+' öffnen');
  }
  btn.hidden=false;
  btn.inert=!b;
  btn.disabled=!b;
  if(old){
   if(old.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const fade=old.animate([{opacity:1},{opacity:0}],{duration:950,easing:'ease-in-out',fill:'forwards'});
    fade.onfinish=()=>old.remove();
   }else old.remove();
  }
 }
 function showCover(b){
  if(!b)return;
  const cover=new Image();
  cover.onload=()=>display(cover.src,b);
  cover.src=path(b,'cover');
 }
 const {photo,issue}=dailyChoice(day,mode,photos,books);
 if(!photo){showCover(issue);return}
 const alternatives=photos.filter(n=>n!==photo);
 let file=photo,src='titelbilder/'+encodeURIComponent(file);
 const background=new Image();
 background.onload=()=>display(src,null,file);
 background.onerror=()=>{
  if(request!==dayRequest)return;
  if(!alternatives.length)return showCover(books[day%books.length]);
  file=alternatives.shift();
  src='titelbilder/'+encodeURIComponent(file);
  background.src=src;
 };
 background.src=src;
}
window.addEventListener('pageshow',e=>{if(e.persisted)dailyImage()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)dailyImage()});
dailyImage();
