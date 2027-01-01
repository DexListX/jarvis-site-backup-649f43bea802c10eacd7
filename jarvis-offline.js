const root=self.registration.scope
const bucket='jarvis-pages-v1:'+root
async function refresh(){
 const response=await fetch(root,{cache:'no-store',credentials:'omit',redirect:'error'})
 if(response.status!==200 || response.url!==root ||
    !(await response.clone().text()).includes('<meta name="jarvis-offline" content="1">'))
   throw Error('Not a verified app document')
 try {await (await caches.open(bucket)).put(root,response.clone())} catch {}
 return response
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 await refresh()
 if(!await (await caches.open(bucket)).match(root))throw Error('Offline cache unavailable')
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const r=e.request, url=r.url.split('?')[0]
 if(r.method!=='GET'||r.mode!=='navigate'||(url!==root&&url!==root+'index.html'))return
 const network=refresh()
 e.waitUntil(network.catch(()=>{}))
 e.respondWith((async()=>{
   try{return await Promise.race([network,new Promise((_,reject)=>setTimeout(reject,4500))])}
   catch {return await (await caches.open(bucket)).match(root)||network}
 })())
})
