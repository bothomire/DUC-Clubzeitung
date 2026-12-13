const jobs=new Map(),saved=new Set();
const issueCache=b=>'duc-goch-issue-'+b.id;
const available=location.protocol!=='file:'&&'serviceWorker' in navigator&&'caches' in window;
let ready=false;
function refresh(b){
 const btn=document.getElementById('offline-'+b.id);
 if(!btn)return;
 const active=jobs.get(b.id),exists=saved.has(b.id);
 btn.disabled=!!active||!ready;
 btn.classList.toggle('stored',exists);
 btn.textContent=active||(exists?'✓ Offline · Entfernen':'Offline speichern · '+String(window.issueMB[b.id]).replace('.',',')+' MB');
 btn.setAttribute('aria-label',title(b)+' · '+btn.textContent);
}
function offlineButton(b,item){
 if(!available)return;
 const btn=document.createElement('button');
 btn.id='offline-'+b.id;btn.className='offline';
 btn.onclick=()=>downloadBook(b);
 item.append(btn);
}
async function downloadBook(b){
 if(!ready||jobs.has(b.id))return;
 const name=issueCache(b);
 if(saved.has(b.id)){
  if(!confirm(title(b)+' vom Gerät entfernen? Der Lesestand bleibt erhalten.'))return;
  await caches.delete(name);saved.delete(b.id);refresh(b);return;
 }
 const status=t=>{jobs.set(b.id,t);refresh(b)};
 status('Wird gespeichert …');
 try{
  const cache=await caches.open(name);
  for(let i=1;i<=b.pages;i+=3){
   const urls=[];
   for(let j=i;j<Math.min(i+3,b.pages+1);j++)urls.push(path(b,j),path(b,'mini/'+j));
   await cache.addAll(urls);
   status(Math.min(i+2,b.pages)+' / '+b.pages+' Seiten');
  }
  saved.add(b.id);
 }catch{
  await caches.delete(name);
  alert('Speichern fehlgeschlagen. Bitte Verbindung und freien Speicher prüfen.');
 }finally{jobs.delete(b.id);refresh(b)}
}
async function initOffline(){
 if(!available)return;
 try{
  await navigator.serviceWorker.register('./sw.js');
  await navigator.serviceWorker.ready;
  const keys=await caches.keys();
  for(const b of books){
   if(keys.includes(issueCache(b))){
    const cache=await caches.open(issueCache(b));
    if((await cache.keys()).length===2*b.pages)saved.add(b.id);
   }
  }
  ready=true;books.forEach(refresh);
 }catch{document.querySelectorAll('.offline').forEach(el=>el.hidden=true)}
}
const installBtn=document.getElementById('install');
window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault();installBtn.hidden=false;
 installBtn.onclick=async()=>{installBtn.hidden=true;await e.prompt()};
});
window.addEventListener('appinstalled',()=>installBtn.hidden=true);
