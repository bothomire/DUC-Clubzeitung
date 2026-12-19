(()=>{
 const q=$('suche'),issue=$('heftwahl'),hits=$('treffer'),status=$('fundzahl'),year=$('jahr'),sort=$('sort');
 const fold=s=>s.toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 let index,loading,rows=[],shown=0,serial=0;
 const positions=new Map();
 window.markHits=async(leaf,id,n,terms)=>{
  if(!positions.has(id))positions.set(id,fetch('positionen/'+id+'.json').then(r=>{
   if(!r.ok)throw Error();
   return r.json();
  }));
  let pages;
  try{pages=await positions.get(id)}catch{positions.delete(id);return}
  if(!leaf.isConnected)return;
  for(const [word,...coords] of pages[n-1]||[]){
   if(!terms.some(t=>word.includes(t)))continue;
   for(let i=0;i<coords.length;i+=4){
    const mark=document.createElement('span');
    mark.className='suchmarke';
    mark.setAttribute('aria-hidden','true');
    Object.assign(mark.style,{left:coords[i]/100+'%',top:coords[i+1]/100+'%',
     width:coords[i+2]/100+'%',height:coords[i+3]/100+'%'});
    leaf.append(mark);
   }
  }
 };
 function choices(){
  const old=issue.value;
  issue.replaceChildren(new Option('Alle Ausgaben',''));
  for(const b of books.filter(b=>b.id.startsWith(year.value)))issue.add(new Option(title(b),b.id));
  if([...issue.options].some(o=>o.value===old))issue.value=old;
 }
 function load(){
  if(!loading)loading=fetch('suchindex.json?v=2').then(r=>{
   if(!r.ok)throw Error();return r.json();
  }).then(data=>{
   index=books.flatMap(b=>(data[b.id]||[]).slice(0,b.pages).map(([text,kind],i)=>({b,n:i+1,text,kind,key:fold(text)})));
  }).catch(e=>{loading=null;throw e});
  return loading;
 }
 function snippet(el,row,terms){
  const ranges=[];
  for(const term of terms){
   let i=row.key.indexOf(term);
   while(i>=0){ranges.push([i,i+term.length]);i=row.key.indexOf(term,i+term.length)}
  }
  ranges.sort((a,b)=>a[0]-b[0]);
  const start=Math.max(0,ranges[0][0]-60),end=Math.min(start+230,row.key.length);
  let pos=0;
  for(const ch of row.text){
   const next=pos+fold(ch).length;
   if(next>start&&pos<end){
    const marked=ranges.some(([a,b])=>pos<b&&next>a);
    if(marked!==Boolean(el.lastChild?.nodeName==='MARK')||!el.lastChild){
     el.append(marked?document.createElement('mark'):document.createTextNode(''));
    }
    el.lastChild.textContent+=ch;
   }
   pos=next;if(pos>=end)break;
  }
  if(start)el.prepend('… ');
  if(end<row.key.length)el.append(' …');
 }
 function more(terms){
  const batch=rows.slice(shown,shown+24);
  for(const row of batch){
   const btn=document.createElement('button'),small=document.createElement('strong'),text=document.createElement('span');
   btn.className='fund';
   small.textContent=title(row.b)+' · Seite '+row.n+(row.kind?' · '+row.kind:'');
   snippet(text,row,terms);
   btn.append(small,text);
   btn.onclick=()=>{btn.focus({preventScroll:true});openBook(row.b,row.n,false,terms)};
   hits.append(btn);
  }
  shown+=batch.length;$('mehr').hidden=shown>=rows.length;
 }
 async function search(){
  const token=++serial;
  const terms=[...new Set(fold(q.value).match(/[a-z0-9]+/g)||[])];
  const active=q.value.trim().length>0;
  $('leeren').hidden=!q.value;
  $('liste').hidden=active;$('ergebnisse').hidden=!active;
  document.querySelector('.filter h2').textContent=active?'Suchergebnisse':'Alle Ausgaben';
  hits.replaceChildren();$('mehr').hidden=true;$('erneut').hidden=true;
  if(!active)return;
  if(!terms.length){status.textContent='Gib einen Suchbegriff ein.';return}
  if(!index){
   status.textContent='Suche wird geladen …';
   try{await load()}catch{
    if(token===serial){status.textContent='Suchindex nicht verfügbar. Bitte Verbindung prüfen.';$('erneut').hidden=false}
    return;
   }
  }
  if(token!==serial)return;
  rows=index.filter(r=>r.b.id.startsWith(year.value)&&(!issue.value||r.b.id===issue.value)&&terms.every(t=>r.key.includes(t)));
  if(sort.value==='asc')rows.sort((a,b)=>a.b.id.localeCompare(b.b.id)||a.n-b.n);
  const count=new Set(rows.map(r=>r.b.id)).size;
  status.textContent=rows.length?rows.length+(rows.length===1?' Seite':' Seiten')+' in '+count+(count===1?' Ausgabe':' Ausgaben'):'Keine Treffer. Versuche einen anderen Begriff oder ändere den Filter.';
  shown=0;more(terms);$('mehr').onclick=()=>more(terms);
 }
 choices();
 year.addEventListener('change',()=>{choices();search()});
 sort.addEventListener('change',search);
 issue.onchange=search;
 q.oninput=search;
 q.onkeydown=e=>{if(e.key==='Enter')q.blur()};
 $('leeren').onclick=()=>{q.value='';issue.value='';search();q.focus()};
 $('erneut').onclick=search;
})();
