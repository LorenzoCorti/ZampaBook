const {test}=require('node:test');const assert=require('node:assert/strict');const N=require('../notifications.js');
const now=new Date(2026,11,4,8),p={enabled:true,days:[7,1,0],time:'09:00'};
const record={id:'a',kind:'Vaccinazione',title:'Richiamo',next:'2026-12-11'};
const dogs=[{id:'pet1',name:'Benny',health:[record]}];const pending=d=>d.health;
test('three future local reminders, unique stable ids',()=>{const a=N.plan(dogs,p,now,pending);assert.equal(a.length,3);assert.equal(new Set(a.map(x=>x.id)).size,3);assert.deepEqual(a,N.plan(dogs,p,now,pending));assert.equal(new Date(a[0].schedule.at).getHours(),9);assert.equal(a[0].extra.petId,'pet1');assert.equal(a[0].isExactNotification,false)});
test('disabled, filtered and renewed reminders disappear',()=>{assert.equal(N.plan(dogs,{...p,enabled:false},now,pending).length,0);assert.equal(N.plan(dogs,{...p,vaccines:false},now,pending).length,0);assert.equal(N.plan(dogs,p,now,()=>[]).length,0)});
test('past reminders not rescheduled, invalid dates ignored',()=>{assert.equal(N.plan(dogs,p,new Date(2026,11,10,10),pending).length,1);assert.equal(N.plan([{...dogs[0],health:[{...record,next:'2026-02-31'}]}],p,now,pending).length,0)});
test('changed dates and names change notification identifiers',()=>{const ids=new Set(N.plan(dogs,p,now,pending).map(x=>x.id));assert.ok(N.plan([{...dogs[0],name:'Altro'}],p,now,pending).every(x=>!ids.has(x.id)));assert.ok(N.plan([{...dogs[0],health:[{...record,next:'2026-12-12'}]}],p,now,pending).every(x=>!ids.has(x.id)))});
test('all pets and antiparasitic preferences',()=>{const d=[...dogs,{id:'pet2',name:'Mia',health:[{...record,kind:'Antiparassitario'}]}];assert.equal(N.plan(d,p,now,pending).length,6);assert.equal(N.plan(d,{...p,parasites:false},now,pending).length,3)});
