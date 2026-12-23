const CACHE="tp-weather-pages-offline-v2";
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const r=await fetch("/tp-weather/offline.html",{cache:"reload",credentials:"omit"});
 if(r.ok)await cache.put("/tp-weather/offline.html",r);
 await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith("tp-weather-pages-offline-")&&name!==CACHE)await caches.delete(name);
 await self.clients.claim();
})()));
// Network first. Never cache authenticated pages, responses, or weather data.
self.addEventListener("fetch",event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=="GET"||event.request.mode!=="navigate"||url.origin!==self.location.origin||url.pathname!=="/tp-weather/")return;
 event.respondWith(fetch(event.request).catch(async()=>await caches.match("/tp-weather/offline.html")||new Response("인터넷에 연결해 주세요.",{headers:{"Content-Type":"text/plain; charset=utf-8"}})));
});
