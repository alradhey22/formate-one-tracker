const files=['./','./index.html','./tracker.js','./manifest.webmanifest','./192.png','./512.png']
self.oninstall=e=>e.waitUntil(caches.open('f1-v1').then(c=>c.addAll(files)))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(fetch(e.request).then(async r=>{if(r.ok&&files.some(f=>new URL(f,self.location).href===e.request.url))await (await caches.open('f1-v1')).put(e.request,r.clone());return r}).catch(()=>caches.match(e.request)))}
