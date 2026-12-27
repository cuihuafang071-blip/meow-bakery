'use strict'
const root=self.registration.scope
const version='f7dba96a05ed1579'
const prefix='meow-bakery-assets-'+new URL(root).pathname+'-'
const key=prefix+version
const paths=['./','sync-90e368786ce87d93.js','app.webmanifest','icon-180.png','icon-192.png','icon-512.png','scenery.webp','berry.webp','cocoa.webp','scenery-m.webp','berry-m.webp','cocoa-m.webp','album.webp','store-items.webp','visitors.webp']
const urls=paths.map(p=>new URL(p,root).href)
const valid=(u,res)=>res.ok&&(!/\.(webp|png)$/.test(u)||res.headers.get('content-type')?.startsWith('image/'))
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(key)
  // Activate only after the entire release is present. An interrupted upgrade keeps the old game.
  // Fetch versioned HTML so an intermediate cache cannot pair a legacy app
  // shell with a new service worker. Store it under the canonical URL.
  const entry=await fetch(root+'play.html?build='+version,{cache:'reload'})
  if(!entry.ok||!entry.headers.get('content-type')?.includes('text/html'))throw Error('Game unavailable')
  const bridge=paths.find(p=>p.startsWith('sync-'))
  if(bridge&&!(await entry.clone().text()).includes(bridge))throw Error('Release pending')
  await cache.put(root,entry)
  await cache.addAll(urls.slice(1).map(u=>new Request(u,{cache:'reload'})))
  for(const u of urls)if(!valid(u,await cache.match(u))){
    await caches.delete(key)
    throw new Error('Incomplete game assets')
  }
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&!k.slice(prefix.length).includes('/')&&k!==key)await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return
  const url=new URL(event.request.url)
  url.search='';url.hash=''
  const u=url.href===root+'index.html'||url.href===root+'play.html'?root:url.href
  if(!urls.includes(u))return
  event.respondWith((async()=>{
    const cache=await caches.open(key)
    const saved=await cache.match(u)
    if(saved)return saved
    const response=await fetch(event.request)
    if(valid(u,response))await cache.put(u,response.clone()).catch(()=>{})
    return response
  })())
})
self.addEventListener('message',e=>{
 if(e.data!=='bakery-ready'||!e.ports[0])return
 e.waitUntil(caches.open(key).then(c=>c.keys()).then(keys=>e.ports[0].postMessage({version,complete:urls.every(u=>keys.some(k=>k.url===u))})))
})
