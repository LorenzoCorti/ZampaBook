/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
'use strict';
// Metadati locali separati dal libretto e dal formato di esportazione.
const BACKUP_KEY='backup-status';
const backupDefaults=()=>({revision:0,backedRevision:null,lastBackup:null,interval:7});
let backupStatus=backupDefaults();
function backupRead(){return new Promise((ok,no)=>{const t=db.transaction('data'),s=t.objectStore('data'),data=s.get('state'),meta=s.get(BACKUP_KEY);t.oncomplete=()=>ok({data:data.result,meta:{...backupDefaults(),...meta.result}});t.onabort=()=>no(t.error)})}
// Aggiorna i metadati in una transazione, senza sovrascrivere il contatore corrente.
function backupMetaUpdate(update){return new Promise((ok,no)=>{const t=db.transaction('data','readwrite'),s=t.objectStore('data'),r=s.get(BACKUP_KEY);let next;r.onsuccess=()=>{next=update({...backupDefaults(),...r.result});s.put(next,BACKUP_KEY)};t.oncomplete=()=>{backupStatus=next;ok(next)};t.onabort=()=>no(t.error)})}
function backupDirty(m=backupStatus){return m.backedRevision===null||m.revision!==m.backedRevision}
function backupDue(m=backupStatus,now=Date.now()){return m.interval>0&&backupDirty(m)&&(!m.lastBackup||now-Date.parse(m.lastBackup)>=m.interval*86400000)}
function backupDate(m=backupStatus){return m.lastBackup?new Date(m.lastBackup).toLocaleString('it-IT'):'Mai esportato'}
function backupPanel(){const m=backupStatus;return `<div class="panel"><h3>Protezione dei dati</h3>${ZBStorage.panel()}<p>Ultima esportazione backup: ${esc(backupDate(m))}</p><p>${m.backedRevision===null?'Nessun backup esportato.':backupDirty(m)?`${m.revision-m.backedRevision} salvataggi con modifiche dopo il backup.`:'Nessuna modifica sanitaria dopo l’ultima esportazione.'}</p><label for="backupinterval">Promemoria backup</label><select id="backupinterval">${[[1,'Ogni giorno'],[7,'Ogni settimana'],[15,'Ogni 15 giorni'],[30,'Ogni mese'],[0,'Disattivato']].map(([n,label])=>`<option value="${n}" ${m.interval===n?'selected':''}>${label}</option>`).join('')}</select><p><small>Avvisi nella Home, solo se manca una copia aggiornata. L’esportazione non garantisce che il file sia stato conservato: salvalo in File o invialo per email. ${ZBNative.active()?'Cancellare i dati dell’app o disinstallarla può eliminare il database.':'Cancellare i dati del browser può eliminare il database.'}</small></p></div>`}
function backupReminder(){return state.dogs.length&&backupDue()?`<div class="notice backup-reminder"><strong>Proteggi i dati dei tuoi pet</strong><p>${backupStatus.lastBackup?'È il momento di aggiornare il backup.':'Non hai ancora esportato un backup.'}</p>${btn('go:settings','Gestisci backup','alt')}</div>`:''}
// Il file mantiene esattamente il formato V1 precedente.
async function exportTrackedBackup(share){
  const snapshot=await backupRead();
  snapshot.data?.dogs.forEach(normalizePet);
  if(JSON.stringify(snapshot.data?.dogs||[])!==JSON.stringify(state.dogs))throw Error('Modifiche non ancora salvate. Riprova dopo il salvataggio.');
  const file=backupFile(snapshot.data||state);
  let shared=false;
  if(ZBNative.active()){if(!await ZBNative.exportFile(file,share))return;shared=share;}
  else if(share&&navigator.share&&navigator.canShare?.({files:[file]})){
    try{await navigator.share({files:[file],title:'Backup ZampaBook'});shared=true}catch(e){if(e.name==='AbortError')return;}
  }
  if(!shared&&!ZBNative.active())downloadBackup(file);
  // Registra l’esportazione avviata o la condivisione completata, senza conferma.
  await backupMetaUpdate(m=>m.backedRevision!==null&&m.backedRevision>snapshot.meta.revision?m:{...m,backedRevision:snapshot.meta.revision,lastBackup:new Date().toISOString()});
  notice=ZBNative.active()?(shared?'Menu di condivisione aperto.':'Backup salvato.'):shared?'Backup condiviso.':'Download del backup avviato.';
  render();
}
