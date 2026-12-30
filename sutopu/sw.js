// Önce ağ, 5 saniyede gelmezse son çalışan kopya. Site veya internet kesilse de sayfa açılır.
const C='sutopu-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(C),k=u.origin+u.pathname;
  const ag=fetch(e.request).then(r=>{if(r.ok)c.put(k,r.clone());return r});
  const son=await Promise.race([ag.then(r=>r.ok?r:null,()=>null),new Promise(r=>setTimeout(r,5000,null))]);
  return son||await c.match(k)||ag})())});
