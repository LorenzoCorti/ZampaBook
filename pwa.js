/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
'use strict';
let installPrompt=null, offlineReady=false;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function updatePwa(){if(ZBNative.active()){document.querySelector('#pwa-status').textContent='App Android · Offline disponibile';document.querySelector('#install-app').hidden=true;return}const box=document.querySelector('#pwa-status');if(!box)return;box.textContent=(!isSecureContext?'HTTPS necessario':offlineReady?'Offline pronto':'Preparazione offline…')+' · '+(navigator.onLine?'Online':'Offline')+(standalone()?' · Installata':''); const b=document.querySelector('#install-app');if(b)b.hidden=standalone();}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;updatePwa()});
window.addEventListener('appinstalled',()=>{installPrompt=null;updatePwa()});
window.addEventListener('online',updatePwa);window.addEventListener('offline',updatePwa);
window.addEventListener('DOMContentLoaded',()=>{updatePwa();document.querySelector('#update-status').textContent=`Versione ${ZB_RELEASE.versionName}`;if(ZBNative.active()){ZBAndroidUpdates.setup();return}document.querySelector('#install-app').addEventListener('click',async()=>{if(installPrompt){const p=installPrompt;installPrompt=null;await p.prompt();updatePwa()}else{alert('iPhone: apri in Safari, Condividi → Aggiungi alla schermata Home (attiva Apri come app web se presente). Android: apri in Chrome, menu → Installa app / Aggiungi alla schermata Home. Usa un indirizzo HTTPS.')}});if(isSecureContext&&'serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{setupUpdates(reg);return navigator.serviceWorker.ready}).then(()=>{offlineReady=true;updatePwa()}).catch(()=>{document.querySelector('#pwa-status').textContent='Offline non disponibile: riprova online.'});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!navigator.serviceWorker.controller)return;updatePwa()})}});

// Aggiornamenti PWA: controllo automatico, attivazione su richiesta.
const ZB_VERSION=ZB_RELEASE.versionName;
function setupUpdates(reg){
  const box=document.querySelector('#update-box');
  const info=document.querySelector('#update-info');
  const apply=document.querySelector('#apply-update');
  const later=document.querySelector('#later-update');
  const check=document.querySelector('#check-update');
  const status=document.querySelector('#update-status');
  let dismissed=null, checking=false, applying=false, reloadRequired=false;
  let controller=navigator.serviceWorker.controller;
  const seen=new WeakSet();
  function offer(worker,force=false){
    if(!worker||(!controller&&!reg.active)||(!force&&dismissed===worker)||applying||reloadRequired)return;
    box.hidden=false;apply.disabled=false;later.hidden=false;ZBChangelog.show([]);
    info.textContent='Nuova versione disponibile. Salva eventuali modifiche prima di aggiornare.';
    status.textContent='Aggiornamento disponibile';
    const channel=new MessageChannel();
    const timer=setTimeout(()=>channel.port1.close(),2000);
    channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();if(reg.waiting===worker&&!reloadRequired&&!applying&&e.data?.version){ZBChangelog.show(ZBChangelog.between(e.data.notes,ZB_RELEASE.versionCode,e.data.versionCode));info.textContent=`Nuova versione ${e.data.version} disponibile (attuale ${ZB_VERSION}). Salva eventuali modifiche prima di aggiornare.`}};
    try{worker.postMessage({type:'GET_VERSION'},[channel.port2])}catch(e){clearTimeout(timer);channel.port1.close()}
  }
  function watch(worker){if(!worker||seen.has(worker))return;seen.add(worker);worker.addEventListener('statechange',()=>{if(worker.state==='installed')offer(reg.waiting||worker);if(worker.state==='redundant'&&!reg.waiting)status.textContent='Installazione non riuscita. Riprova online.'});if(worker.state==='installed')offer(reg.waiting||worker)}
  reg.addEventListener('updatefound',()=>watch(reg.installing));watch(reg.installing);offer(reg.waiting);
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    const next=navigator.serviceWorker.controller;
    if(!next)return;
    const previous=controller;controller=next;
    if(applying){location.reload();return}
    if(previous&&previous!==next){reloadRequired=true;ZBChangelog.show([]);box.hidden=false;later.hidden=true;apply.disabled=false;info.textContent='Aggiornamento attivato. Salva eventuali modifiche e ricarica ZampaBook.';apply.textContent='Ricarica app';status.textContent='Ricarica necessaria'}
  });
  apply.addEventListener('click',()=>{
    if(!confirm('Hai salvato tutte le modifiche in corso? ZampaBook verrà ricaricato. Il database locale non verrà cancellato.'))return;
    if(reloadRequired){location.reload();return}
    const worker=reg.waiting;if(!worker){status.textContent='Aggiornamento non ancora pronto. Riprova.';return}
    applying=true;apply.disabled=true;later.hidden=true;info.textContent='Aggiornamento in corso…';
    try{worker.postMessage({type:'SKIP_WAITING'})}catch(e){applying=false;apply.disabled=false;later.hidden=false;info.textContent='Aggiornamento non riuscito. Riprova.';return}
    setTimeout(()=>{if(applying){applying=false;apply.disabled=false;later.hidden=false;info.textContent='Aggiornamento non ancora completato. Riprova o riapri l’app.'}},15000);
  });
  later.addEventListener('click',()=>{dismissed=reg.waiting;box.hidden=true});
  async function checkUpdates(manual=false){
    if(reloadRequired){box.hidden=false;return}
    if(reg.waiting){offer(reg.waiting,manual);return}
    if(checking||applying)return;
    if(!navigator.onLine){if(manual)status.textContent='Connessione necessaria per verificare aggiornamenti.';return}
    checking=true;if(manual)status.textContent='Verifica aggiornamenti…';
    try{await reg.update();watch(reg.installing);if(reg.waiting)offer(reg.waiting,manual);else if(manual)status.textContent=reg.installing?'Download aggiornamento…':'Nessun aggiornamento disponibile.'}catch(e){if(manual)status.textContent='Verifica non riuscita. Riprova online.'}finally{checking=false}
  }
  check.addEventListener('click',()=>checkUpdates(true));
  window.addEventListener('online',()=>checkUpdates());
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdates()});
  setInterval(()=>{if(!document.hidden)checkUpdates()},300000);
  checkUpdates();
}
