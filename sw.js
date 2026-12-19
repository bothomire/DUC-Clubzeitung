const shell='duc-goch-reader-v20';
const root=self.registration.scope;
const absolute=p=>new URL(p,root).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const catalog=await fetch(absolute('katalog.js?v=app3'));
 const books=JSON.parse((await catalog.text()).split('=',2)[1].trim().replace(/;$/,''));
 const cache=await caches.open(shell);
 await cache.add(new Request(root,{cache:'reload'}));
 await cache.addAll(['app.webmanifest','logo.png','club-192.png','club-512.png','see.jpg','lesesee.jpg',
 'stil.css?v=app14','katalog.js?v=app3','links.js?v=teilen1','sizes.js','offline.js?v=app1','leser.js?v=app16','suche.js?v=5','suchindex.json?v=2',
 ...books.map(b=>'hefte/'+b.id+'/cover.jpg')].map(absolute));
 await Promise.allSettled(['modus.txt','liste.json'].map(name=>cache.add(absolute('titelbilder/'+name))));
 await Promise.allSettled(books.filter(b=>!b.hidden).map(b=>cache.add(absolute('positionen/'+b.id+'.json'))));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('duc-goch-reader-')&&key!==shell)await caches.delete(key);
 await clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(root))return;
 const rel=req.url.slice(root.length).split('?')[0];
 const page=rel.match(/^hefte\/([0-9-]+)\/(mini\/)?\d+\.jpg$/);
 if(rel==='katalog.js'||rel.startsWith('titelbilder/')){
  e.respondWith((async()=>{
   const cache=await caches.open(shell);
   try{
    const response=await fetch(req,{cache:'no-cache'});
    if(response.ok){
     await cache.put(req,response.clone()).catch(()=>{});
     return response;
    }
   }catch{}
   return await cache.match(req)||Response.error();
  })());
 }else if(page){
  e.respondWith(caches.match(req,{cacheName:'duc-goch-issue-'+page[1]}).then(hit=>hit||fetch(req)));
 }else if(!rel||rel==='index.html'||/^(s\/|pdf\/)/.test(rel)){
  if(rel.startsWith('pdf/'))return;
  e.respondWith(fetch(req,{cache:'no-cache'}).then(response=>{
   if(!response.ok&&(!rel||rel==='index.html'))throw Error();
   return response;
  }).catch(async()=>{
   const link=rel.match(/^s\/([0-9-]+)\/(\d+)\.html$/);
   if(link)return new Response('<script>location.replace("../../#'+link[1]+'/'+link[2]+'/lesen")</script>',{headers:{'Content-Type':'text/html'}});
   const cache=await caches.open(shell);
   return await cache.match(root)||Response.error();
  }));
 }else{
  e.respondWith(caches.match(req,{cacheName:shell}).then(hit=>hit||fetch(req)));
 }
});
