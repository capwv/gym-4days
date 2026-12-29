/* GYM // 4 DAYS — offline shell. Bump V on every deploy. */
const V='gym4days-v4';
const SHELL=['./','./index.html','./hero.webp','./hero.jpg','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./manifest.webmanifest'];

self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).catch(()=>{}));
});
self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys()
      .then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  const same=url.origin===location.origin;
  const isFont=url.hostname==='fonts.googleapis.com'||url.hostname==='fonts.gstatic.com';
  if(!same&&!isFont)return;
  const isHTML=req.mode==='navigate'||(req.headers.get('accept')||'').includes('text/html');
  if(isHTML){
    e.respondWith(
      fetch(req).then(r=>{
        const cp=r.clone();
        caches.open(V).then(c=>c.put('./index.html',cp)).catch(()=>{});
        return r;
      }).catch(()=>caches.match('./index.html').then(r=>r||caches.match('./')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(hit=>hit||fetch(req).then(res=>{
      if(res&&(res.ok||res.type==='opaque')){
        const cp=res.clone();
        caches.open(V).then(c=>c.put(req,cp)).catch(()=>{});
      }
      return res;
    }).catch(()=>hit))
  );
});
