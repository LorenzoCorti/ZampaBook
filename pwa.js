/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
'use strict';
let installPrompt=null, offlineReady=false;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function updatePwa(){const box=document.querySelector('#pwa-status');if(!box)return;box.textContent=(!isSecureContext?'HTTPS necessario':offlineReady?'Offline pronto':'Preparazione offline…')+' · '+(navigator.onLine?'Online':'Offline')+(standalone()?' · Installata':''); const b=document.querySelector('#install-app');if(b)b.hidden=standalone();}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;updatePwa()});
window.addEventListener('appinstalled',()=>{installPrompt=null;updatePwa()});
window.addEventListener('online',updatePwa);window.addEventListener('offline',updatePwa);
window.addEventListener('DOMContentLoaded',()=>{updatePwa();document.querySelector('#install-app').addEventListener('click',async()=>{if(installPrompt){const p=installPrompt;installPrompt=null;await p.prompt();updatePwa()}else{alert('iPhone: apri in Safari, Condividi → Aggiungi alla schermata Home (attiva Apri come app web se presente). Android: apri in Chrome, menu → Installa app / Aggiungi alla schermata Home. Usa un indirizzo HTTPS.')}});if(isSecureContext&&'serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{offlineReady=true;updatePwa()}).catch(()=>{document.querySelector('#pwa-status').textContent='Offline non disponibile: riprova online.'});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!navigator.serviceWorker.controller)return;updatePwa()})}});
