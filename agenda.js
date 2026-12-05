/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
'use strict';
const ZBAgenda=(()=>{
  const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  function collect(pets,items){return pets.flatMap(p=>items(p).map(x=>({...x,petId:p.id,petName:p.name}))).sort((a,b)=>(a.day+(a.time||'')).localeCompare(b.day+(b.time||''))||a.petId.localeCompare(b.petId));}
  function filter(items,pet,kind,status,today){return items.filter(x=>(!pet||x.petId===pet)&&(!kind||(kind==='event'?x.source==='event':x.source==='health'&&x.kind===kind))&&(!status||(status==='done'?x.done:status==='late'?!x.done&&x.day<today:!x.done)));}
  function monthDays(month){const [y,m]=month.split('-').map(Number),first=new Date(y,m-1,1),offset=(first.getDay()+6)%7,n=new Date(y,m,0).getDate();return [...Array(offset).fill(''),...Array.from({length:n},(_,i)=>dateKey(new Date(y,m-1,i+1)))];}
  function shift(month,n){const [y,m]=month.split('-').map(Number);return dateKey(new Date(y,m-1+n,1)).slice(0,7);}
  const escapeIcs=s=>String(s??'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
  function fold(line){const enc=new TextEncoder();let out='',n=0;for(const c of line){const bytes=enc.encode(c).length;if(n+bytes>75){out+='\r\n ';n=1;}out+=c;n+=bytes;}return out;}
  function ics(x,now=new Date()){
    const day=x.day.replace(/-/g,''),hasTime=/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(x.time||'');
    const stamp=now.toISOString().replace(/[-:]|\.\d{3}/g,'');
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ZampaBook//Agenda//IT','CALSCALE:GREGORIAN','BEGIN:VEVENT',`UID:${escapeIcs(x.petId+'-'+x.source+'-'+x.id)}@zampabook`,`DTSTAMP:${stamp}`,hasTime?`DTSTART:${day}T${x.time.replace(':','')}00`:`DTSTART;VALUE=DATE:${day}`,`SUMMARY:${escapeIcs(x.petName+' - '+x.title)}`,`DESCRIPTION:${escapeIcs(x.note||x.category||'')}`,'END:VEVENT','END:VCALENDAR'];return lines.map(fold).join('\r\n')+'\r\n';
  }
  return {dateKey,collect,filter,monthDays,shift,ics};
})();
if(typeof module!=='undefined')module.exports=ZBAgenda;
