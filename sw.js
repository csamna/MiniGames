'use strict';
const CACHE_PREFIX='csamna-minigames-';
const CACHE=CACHE_PREFIX+'388162a0fe63';
const ROOT=self.registration.scope;
const INDEX=new URL('index.html',ROOT).href;
const ASSETS=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
   const cache=await caches.open(CACHE);
   await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));
   await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
   for(const key of await caches.keys())if(key.startsWith(CACHE_PREFIX)&&key!==CACHE)await caches.delete(key);
   await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(ROOT))return;
 if(req.mode==='navigate'){
   event.respondWith((async()=>{
     const cache=await caches.open(CACHE);
     try{
       const res=await fetch(req,{cache:'no-store'});
       if(res.ok){await cache.put(INDEX,res.clone()).catch(()=>{});return res;}
       const fallback=await cache.match(INDEX);
       return fallback||res;
     }catch(err){
       const fallback=await cache.match(INDEX);
       if(fallback)return fallback;
       return new Response('Offline. Open Mini Games online once first.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
     }
   })());
 }else if(ASSETS.includes(req.url)){
   event.respondWith((async()=>{
     const cache=await caches.open(CACHE);
     try{
       const res=await fetch(req);
       if(res.ok){await cache.put(req,res.clone()).catch(()=>{});return res;}
       return await cache.match(req)||res;
     }catch(err){return await cache.match(req)||Response.error();}
   })());
 }
});
