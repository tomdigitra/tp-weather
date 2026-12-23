const CACHE="tp-weather-pages-offline-v4";
const ROOT="/tp-weather/";
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 // Offline help is the only cached response. Failure must not block the update.
 try{const r=await fetch(ROOT+"offline.html",{cache:"no-store",credentials:"omit"});if(r.ok)await cache.put(ROOT+"offline.html",r);}catch{}
 await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 const names=await caches.keys();
 const legacy=names.includes("tp-weather-pages-offline-v2");
 for(const name of names)if(name.startsWith("tp-weather-pages-offline-")&&name!==CACHE)await caches.delete(name);
 await self.clients.claim();
 // One-time bridge for the old installed application, which has no update listener.
 // Initiate navigation without awaiting it inside activation.
 if(legacy){
  const clients=await self.clients.matchAll({type:"window"});
  for(const client of clients){
   const u=new URL(client.url);
   if(u.origin!==self.location.origin||u.pathname!==ROOT||u.hash||u.searchParams.has("code")||u.searchParams.has("error")||u.searchParams.has("tp-build"))continue;
   u.searchParams.set("tp-reload",String(Date.now()));
   void client.navigate(u.href).catch(()=>{});
  }
 }
})()));
// Always bypass the HTTP cache for the app shell. Never cache authenticated data.
self.addEventListener("fetch",event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=="GET"||url.origin!==self.location.origin)return;
 if(event.request.mode==="navigate"&&(url.pathname===ROOT||url.pathname===ROOT+"index.html")){
  event.respondWith(fetch(event.request,{cache:"no-store"}).catch(async()=>await caches.match(ROOT+"offline.html")||new Response("인터넷에 연결해 주세요.",{headers:{"Content-Type":"text/plain; charset=utf-8"}})));
 }
});
