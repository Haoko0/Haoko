// Restricted to /guanse/. Only cache files shipped with this app.
const cacheID='guanse-efbad69b3474';
const core=['./','./index.html','./app.js','./studio.css','./data/studio.js','./icon-192.png','./icon-512.png','./manifest.webmanifest','./a/500.webp','./a/102.webp','./a/2800.webp','./a/2700.webp','./a/1600.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheID).then(c=>c.addAll(core)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('guanse-')&&k!==cacheID)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
  const url=e.request.url;
  if(e.request.method!=='GET'||!url.startsWith(self.registration.scope))return;
  const key='./'+url.slice(self.registration.scope.length).split('?')[0];
  if(!core.includes(key)&&!/^\.\/(a\/[xnm]?[0-9]+\.webp|data\/works-\d+\.json)$/.test(key))return;
  e.respondWith((async()=>{
    const cache=await caches.open(cacheID);
    const hit=await cache.match(key);
    if(hit)return hit;
    const response=await fetch(e.request);
    if(response.ok){try{await cache.put(key,response.clone())}catch{}}
    return response;
  })());
});
