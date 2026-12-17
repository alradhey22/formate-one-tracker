// Retire the old offline dashboard. Never cache private responses.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await caches.delete('f1-v1')
 await self.clients.claim()
})()))
