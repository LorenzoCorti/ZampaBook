/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
'use strict';
const ZBChangelog=(()=>{
  function between(entries,from,to){return (Array.isArray(entries)?entries:[]).filter(e=>Number.isInteger(e.versionCode)&&e.versionCode>from&&e.versionCode<=to&&Array.isArray(e.notes)).sort((a,b)=>b.versionCode-a.versionCode)}
  function format(entries){return entries.map(e=>`Versione ${e.versionName}\n${e.notes.map(n=>'• '+n).join('\n')}`).join('\n\n')}
  function show(entries){const el=document.getElementById('update-notes');el.textContent=typeof entries==='string'?entries:format(entries);el.hidden=!el.textContent;}
  async function history(){const el=document.getElementById('release-history');if(!el)return;try{const r=await fetch('./changelog.json');if(!r.ok)throw Error();el.textContent=format(between(await r.json(),ZB_RELEASE.versionCode-1,ZB_RELEASE.versionCode))||'Nessuna nota disponibile.'}catch(_){el.textContent='Note di versione non disponibili.'}}
  function androidNotes(notes,installedName){return notes.split(/(?=^## ZampaBook \d+\.\d+)/m).filter(part=>{const m=/^## ZampaBook (\d+\.\d+(?:\.\d+)?)/.exec(part);if(!m)return true;const compare=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};return compare(m[1],installedName)>0}).join('').replace(/^## ZampaBook /gm,'Versione ').trim()}
  return {between,format,show,history,androidNotes};
})();
if(typeof module!=='undefined')module.exports=ZBChangelog;
