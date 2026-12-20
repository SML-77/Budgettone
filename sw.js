// Budgettone · VERSIONE 20/12/2026 15:46
const CACHE='budgettone-20261220-1546';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{
  // cache:'reload' = scarica sempre da GitHub, senza la copia del browser (GitHub Pages la tiene 10 minuti)
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  const ok=url.origin===location.origin||/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if(!ok)return;
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>{
    // cache:'no-cache' = chiede sempre al server se il file è cambiato (risposta breve se è uguale)
    const net=fetch(req,{cache:'no-cache'}).then(res=>{
      if(res&&(res.status===200||res.type==='opaque')){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy));}
      return res;
    }).catch(()=>hit||caches.match('./'));
    return hit||net;
  }));
});
