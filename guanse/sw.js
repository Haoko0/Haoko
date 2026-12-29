// Scope is limited to this app. Preserve downloaded art when the HTML changes.
const revision = 'b69ca65b47174e';
const shell = 'guanse-page-' + revision;
const media = 'guanse-media-v1';
const base = self.registration.scope;
const entries = ['', 'index.html', 'quick.html'];
const images = /^(?:a|preview)\/[xnm]?[0-9]+\.webp$/;
const files = /^(?:data\/(?:extra|works-\d+)\.json|icon-\d+\.png|manifest\.webmanifest)$/;
const rel = url => url.startsWith(base) ? url.slice(base.length).split(/[?#]/)[0] : null;

async function installPage(){
  const pages = await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const page = pages.find(c => entries.includes(rel(c.url)));
  const url = page ? page.url.split('#')[0] : base;
  // Reuse the HTTP cache on first install. Do not store an old release on upgrade.
  const valid = async r => r.ok && (await r.clone().text()).includes('data-rev="'+revision+'"');
  let response = await fetch(url,{cache:'force-cache'});
  if (!await valid(response)) response=await fetch(base+'?build='+revision,{cache:'reload'});
  if (!await valid(response)) throw Error('Unexpected page version');
  const cache=await caches.open(shell);
  await cache.put(base,response);
  await self.skipWaiting();
}
self.addEventListener('install',event=>event.waitUntil(installPage()));

async function activatePage(){
  const store=await caches.open(media);
  for(const key of await caches.keys()){
    if(key===shell || key===media) continue;
    if(/^guanse-[0-9a-f]{12}$/.test(key)){
      // Migrate the seven-day practice pack from the original single cache.
      const old=await caches.open(key);
      for(const req of await old.keys()){
        if(!images.test(rel(req.url)))continue;
        const response=await old.match(req);
        if(response)await store.put(req,response);
      }
    }else if(!/^guanse-(page-[0-9a-f]+|media-v\d+)$/.test(key))continue;
    await caches.delete(key);
  }
  await self.clients.claim();
}
self.addEventListener('activate',event=>event.waitUntil(activatePage()));

async function resource(req,path){
  const cache=await caches.open(media);
  const key=base+path;
  const hit=await cache.match(key);
  if(hit)return hit;
  if(path.startsWith('preview/')){
    const full=await cache.match(base+path.replace('preview/','a/'));
    if(full)return full;
  }
  const response=await fetch(req);
  if(response.ok){
    try{await cache.put(key,response.clone())}catch{}
  }
  return response;
}
self.addEventListener('fetch',event=>{
  const req=event.request;
  const path=rel(req.url);
  if(req.method!=='GET'||path===null)return;
  if(entries.includes(path)){
    event.respondWith(caches.open(shell).then(async cache=>(await cache.match(base))||fetch(req)));
  }else if(images.test(path)||files.test(path)){
    event.respondWith(resource(req,path));
  }
});
