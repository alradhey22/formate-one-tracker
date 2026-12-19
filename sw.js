self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await caches.delete('f1-v1')
 await self.clients.claim()
})()))
self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('Formate One Tracker',{body:'Your reminder is due. Tap to open your tracker.',silent:false,requireInteraction:true,vibrate:[450,160,450,160,650,300,450,160,650],icon:'/192.png',tag:'f1-'+Math.floor(Date.now()/60000),renotify:true})))
self.addEventListener('notificationclick',e=>{
 e.notification.close()
 e.waitUntil((async()=>{
 const pages=await clients.matchAll({type:'window',includeUncontrolled:true})
 if(pages.length)return pages[0].focus()
 return clients.openWindow('/')
 })())
})
