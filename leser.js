'use strict';
const $=id=>document.getElementById(id), books=window.hefte;
const field=$('feld'),paper=$('buch'),dialog=$('uebersicht');
const title=b=>'Ausgabe '+b.id.replace('-',' / '), path=(b,i)=>'hefte/'+b.id+'/'+i+'.jpg';
const memory={};
function read(key){try{return localStorage.getItem('duc-hefte:'+key)||memory[key]}catch{return memory[key]}}
function save(key,v){memory[key]=String(v);try{localStorage.setItem('duc-hefte:'+key,v)}catch{}}
let book,page=1,count=1,dual=true,zoom=1,wide=false,normal=1,selected=1,manual=false;
const years=[...new Set(books.map(b=>b.id.slice(0,4)))];
for(const y of years)$('jahr').add(new Option(y,y));
$('info').textContent=books.length+' Ausgaben  ·  '+years.at(-1)+' – '+years[0];
function list(){
 const year=$('jahr').value;
 const last=books.find(b=>b.id===read('last'));
 $('start').textContent=last?'Weiterlesen · '+last.id.replace('-',' / ')+'  →':'Aktuelle Ausgabe lesen  →';
 $('start').onclick=()=>openBook(last||books[0]);
 $('liste').replaceChildren();
 for(const b of books.filter(b=>b.id.startsWith(year))){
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
   const hint=document.createElement('span');hint.className='online';hint.textContent='Nur online lesen';item.append(hint);
  }
  $('liste').append(item);
 }
}
$('jahr').onchange=list;
let returnY=0,opener;
function openBook(b,at){
 opener=document.activeElement;returnY=scrollY;book=b;
 $('archiv').hidden=true;$('reader').hidden=false;
 $('titel').textContent=title(b);$('seite').max=b.pages;
 manual=false;dual=field.clientWidth>field.clientHeight*1.1;
 wide=false;zoom=1;go(at||+read(b.id)||1);$('back').focus({preventScroll:true});
}
function back(){
 if(dialog.open)dialog.close();
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 const id=book.id;book=null;$('reader').hidden=true;$('archiv').hidden=false;paper.replaceChildren();list();
 const target=opener?.isConnected?opener:document.querySelector('.card img[src="'+path({id},'cover')+'"]')?.parentNode;
 target?.focus({preventScroll:true});scrollTo(0,returnY);
}
function spread(){return dual&&selected>1?selected-selected%2:selected}
function go(i){
 selected=Math.min(book.pages,Math.max(1,Math.trunc(i)||1));page=spread();count=dual&&page>1&&page<book.pages?2:1;
 $('seite').value=page;$('gesamt').textContent=(count===2?'–'+(page+1):'')+' / '+book.pages;
 $('mode').textContent=dual?'Einzeln':'Doppelt';$('mode').title=dual?'Einzelseite anzeigen':'Doppelseite anzeigen';
 $('prev').disabled=page===1;$('next').disabled=page+count>book.pages;
 $('fehler').hidden=true;paper.replaceChildren();paper.classList.toggle('zwei',count===2);
 for(let j=page;j<page+count;j++){
  const img=new Image();img.draggable=false;img.alt=title(book)+' · Seite '+j;
  img.onerror=()=>{if(img.isConnected)$('fehler').hidden=false};
  img.src=path(book,j);paper.append(img);
 }
 layout();field.scrollTo(0,0);save('last',book.id);save(book.id,selected);
}
function flip(d){if(d>0?page+count<=book.pages:page>1)go(d>0?page+count:Math.max(1,page-(dual?2:1)))}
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
 const rect=paper.getBoundingClientRect(),box=field.getBoundingClientRect();
 cx=cx??box.left+box.width/2;cy=cy??box.top+box.height/2;
 const rx=(cx-rect.left)/rect.width,ry=(cy-rect.top)/rect.height;
 wide=false;zoom=Math.min(6,Math.max(1,v));layout();
 const next=paper.getBoundingClientRect();
 field.scrollBy(next.left+rx*next.width-cx,next.top+ry*next.height-cy);
}
$('back').onclick=back;$('prev').onclick=()=>flip(-1);$('next').onclick=()=>flip(1);
$('mode').onclick=()=>{manual=true;dual=!dual;go(selected)};
$('sprung').onsubmit=e=>{e.preventDefault();go(+$('seite').value);$('seite').blur()};
$('retry').onclick=()=>go(selected);
$('plus').onclick=()=>scale(zoom*1.25);$('minus').onclick=()=>scale(zoom/1.25);
$('reset').onclick=()=>scale(1);
$('fit').onclick=()=>{wide=!wide;zoom=1;layout();field.scrollTo(0,0)};
$('fs').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('reader').requestFullscreen()}catch{window.open('./index.html#'+book.id+'/'+selected,'_blank','noopener')}};
if(!document.fullscreenEnabled){$('fs').title='In neuem Tab öffnen';$('fs').textContent='↗';$('fs').onclick=()=>window.open('./index.html#'+book.id+'/'+selected,'_blank','noopener')}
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
window.addEventListener('keydown',e=>{
 if(!book||dialog.open||e.target.tagName==='INPUT'||e.ctrlKey||e.altKey||e.metaKey)return;
 const act={ArrowRight:()=>flip(1),ArrowLeft:()=>flip(-1),Home:()=>go(1),End:()=>go(book.pages),'+':()=>scale(zoom*1.25),'-':()=>scale(zoom/1.25),'0':()=>scale(1),Escape:()=>{if(!document.fullscreenElement)back()}};
 if(act[e.key]){e.preventDefault();act[e.key]()}
});
let points=new Map(),swipe,pinch;
const distance=()=>{const [a,b]=[...points.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
field.onpointerdown=e=>{
 if(e.button!==0)return;field.setPointerCapture(e.pointerId);points.set(e.pointerId,e);
 swipe=points.size===1&&zoom===1?e:null;
 if(points.size===2)pinch=[distance(),zoom];
};
field.onpointermove=e=>{
 const old=points.get(e.pointerId);if(!old)return;points.set(e.pointerId,e);
 if(points.size===2){const [a,b]=[...points.values()];scale(pinch[1]*distance()/Math.max(1,pinch[0]),(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2)}
 else if(points.size===1&&!swipe)field.scrollBy(old.clientX-e.clientX,old.clientY-e.clientY);
};
field.onpointerup=e=>{
 if(swipe&&points.size===1){
  const dx=e.clientX-swipe.clientX,dy=e.clientY-swipe.clientY;
  if(Math.abs(dx)>48&&Math.abs(dx)>1.4*Math.abs(dy))flip(dx<0?1:-1);
 }
 swipe=null;points.delete(e.pointerId);
};
field.onpointercancel=()=>{points.clear();swipe=null};
field.ondblclick=e=>scale(zoom>1?1:2.5,e.clientX,e.clientY);
window.onresize=()=>{
 if(!book)return;
 const next=field.clientWidth>field.clientHeight*1.1;
 if(!manual&&dual!==next){dual=next;go(selected)}else layout();
};
list();
const [id,num]=location.hash.slice(1).split('/'),initial=books.find(b=>b.id===id);
if(initial)openBook(initial,+num);
