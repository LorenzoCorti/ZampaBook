/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
'use strict';
importScripts('./version.js');
const VERSION=ZB_RELEASE.versionName;
const CACHE=`zampabook-${ZB_RELEASE.versionCode}-${ZB_RELEASE.build}`;
const FILES=['./version.js','./changelog.json','./changelog.js','./index.html','./style.css','./theme.js','./app.js','./booklet.js','./backup.js','./storage.js','./license.js','./weights.js','./pdf.js','./pwa.js','./native.js','./android-updates.js','./notifications.js','./agenda.js','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable.png'];
// Scarica tutti i file prima di rendere disponibile l'aggiornamento.
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'}))))));
self.addEventListener('message',e=>{
  if(e.data?.type==='GET_VERSION')e.waitUntil((async()=>{let notes=[];try{notes=await (await (await caches.open(CACHE)).match('./changelog.json')).json()}catch(_){}e.ports[0]?.postMessage({version:VERSION,versionCode:ZB_RELEASE.versionCode,notes})})());
  if(e.data?.type==='SKIP_WAITING')e.waitUntil(self.skipWaiting());
});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('zampabook-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;e.respondWith((async()=>{const c=await caches.open(CACHE);if(e.request.mode==='navigate')return (await c.match('./index.html'))||fetch(e.request);return (await c.match(e.request))||fetch(e.request)})())});
