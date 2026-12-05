/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
'use strict';
const ZBNotifications = (() => {
  const KEY='zampabook.notifications.v1', CHANNEL='health-reminders', TEST=2147483647;
  const defaults={enabled:false,vaccines:true,parasites:true,appointments:true,days:[7,1,0],time:'09:00'};
  function normalize(p={}) {return {enabled:p.enabled===true,vaccines:p.vaccines!==false,parasites:p.parasites!==false,appointments:p.appointments!==false,days:Array.isArray(p.days)?[30,7,1,0].filter(x=>p.days.includes(x)):[...defaults.days],time:/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(p.time)?p.time:defaults.time};}
  function prefs(){try{return normalize(JSON.parse(localStorage.getItem(KEY)||'{}')||{})}catch{return normalize()}}
  function store(p){localStorage.setItem(KEY,JSON.stringify(normalize(p)));}
  function idFor(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0)%2147483645+1;}
  function plan(dogs,p,now,pending){
    p=normalize(p);if(!p.enabled)return [];
    const result=[],used=new Set();
    for(const d of [...dogs].sort((a,b)=>a.id.localeCompare(b.id)))for(const x of [...pending(d),...(d.events||[]).filter(x=>!x.done).map(x=>({...x,kind:"Appuntamento",next:x.day}))].sort((a,b)=>a.id.localeCompare(b.id))){
      if(x.kind==='Vaccinazione'?!p.vaccines:x.kind==='Antiparassitario'?!p.parasites:x.kind==='Appuntamento'?!p.appointments:true)continue;
      if(!/^\d{4}-\d{2}-\d{2}$/.test(x.next))continue;
      const due=new Date(x.next+'T'+(x.kind==='Appuntamento'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(x.time||'')?x.time:p.time)+':00');if(!Number.isFinite(+due))continue;
      const [y,m,day]=x.next.split('-').map(Number);if(due.getFullYear()!==y||due.getMonth()!==m-1||due.getDate()!==day)continue;
      for(const days of p.days){const at=new Date(due);at.setDate(at.getDate()-days);if(at<=now)continue;
        const title=x.kind+' · '+d.name,subject=x.kind==='Appuntamento'?'appuntamento':'richiamo',body=x.title+(days===0?` — ${subject} previsto oggi.`:` — ${subject} previsto tra ${days} ${days===1?'giorno':'giorni'}.`);
        const extra={petId:d.id,kind:x.kind,...(x.kind==='Appuntamento'?{eventId:x.id}:{healthId:x.id})};let id=idFor(JSON.stringify([extra,title,body,at.toISOString()]));while(used.has(id))id=id===2147483645?1:id+1;used.add(id);
        result.push({id,title,body,channelId:CHANNEL,schedule:{at:at.toISOString(),allowWhileIdle:true},isExactNotification:false,extra});
      }
    }
    return result.sort((a,b)=>a.schedule.at.localeCompare(b.schedule.at)||a.id-b.id);
  }
  const active=()=>typeof ZBNative!=='undefined'&&ZBNative.active();
  const plugin=()=>{const p=window.Capacitor?.Plugins?.LocalNotifications;if(!active()||!p)throw Error('Notifiche Android non disponibili.');return p;};
  let queue=Promise.resolve(),status='Non ancora verificate.';
  const serial=fn=>{const task=queue.then(fn);queue=task.catch(()=>{});return task;};
  async function permission(request=false){const n=plugin();let r=await n.checkPermissions();if(request&&r.display!=='granted')r=await n.requestPermissions();return r.display==='granted';}
  async function channel(n){await n.createChannel({id:CHANNEL,name:'Promemoria sanitari',description:'Vaccinazioni, antiparassitari e appuntamenti',importance:4,visibility:0});}
  function sync(dogs,pending){if(!active())return Promise.resolve();return serial(async()=>{
    const n=plugin(),p=prefs(),allowed=await permission();const desired=allowed?plan(dogs,p,new Date(),pending):[];
    const current=(await n.getPending()).notifications||[],ids=new Set(desired.map(x=>x.id));
    // Il plugin è riservato ai promemoria di ZampaBook; preservare la notifica di prova solo se attivi.
    const stale=current.filter(x=>!ids.has(x.id)&&(x.id!==TEST||!p.enabled||!allowed)).map(x=>({id:x.id}));
    if(stale.length)await n.cancel({notifications:stale});
    if(!p.enabled||!allowed){status=p.enabled?'Permesso Android non concesso.':'Notifiche disattivate.';return;}
    await channel(n);const existing=new Set(current.map(x=>x.id));const missing=desired.filter(x=>!existing.has(x.id));
    if(missing.length)await n.schedule({notifications:missing});status=`${desired.length} promemoria futuri programmati.`;
  }).catch(e=>{status='Programmazione non riuscita: '+e.message;console.warn('ZampaBook notifiche',e);});}
  async function test(){return serial(async()=>{if(!prefs().enabled||!await permission(true))throw Error('Abilita le notifiche e concedi il permesso Android.');const n=plugin();await channel(n);await n.cancel({notifications:[{id:TEST}]});await n.schedule({notifications:[{id:TEST,title:'ZampaBook',body:'Notifica di prova: i promemoria sono attivi.',channelId:CHANNEL,schedule:{at:new Date(Date.now()+10000).toISOString(),allowWhileIdle:true},isExactNotification:false}]});});}
  function listen(callback){if(active())return plugin().addListener('localNotificationActionPerformed',e=>callback(e.notification?.extra));}
  return {normalize,plan,prefs,store,active,permission,sync,test,listen,status:()=>status};
})();
if(typeof module!=='undefined')module.exports=ZBNotifications;
