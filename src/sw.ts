/// <reference lib="webworker" />
import {cacheNames,clientsClaim} from 'workbox-core';
import {precacheAndRoute,createHandlerBoundToURL,getCacheKeyForURL,cleanupOutdatedCaches} from 'workbox-precaching';
import {registerRoute,NavigationRoute} from 'workbox-routing';
declare const __APP_BUILD__:string;
declare const self:ServiceWorkerGlobalScope & {__WB_MANIFEST:Array<{url:string;revision?:string|null}>};
const resources=self.__WB_MANIFEST;
const required=[...new Set(resources.map(resource=>typeof resource==='string'?resource:resource.url))];
precacheAndRoute(resources);
cleanupOutdatedCaches();
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html')));
clientsClaim();
self.addEventListener('message',event=>{
 if(event.data?.type==='SKIP_WAITING'){event.waitUntil(self.skipWaiting());return;}
 if(event.data?.type!=='VERIFY_OFFLINE'||!event.ports[0])return;
 event.waitUntil((async()=>{
   try{
     const cache=await caches.open(cacheNames.precache),missing:string[]=[];
     for(const url of required){const key=getCacheKeyForURL(new URL(url,self.location.href).href);if(!key||!await cache.match(key))missing.push(url);}
     event.ports[0].postMessage({build:__APP_BUILD__,total:required.length,missing});
   }catch{event.ports[0].postMessage({build:__APP_BUILD__,error:true});}
 })());
});
