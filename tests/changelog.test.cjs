const {test}=require('node:test');const assert=require('node:assert/strict');const c=require('../changelog.js');const entries=require('../changelog.json');
test('notes include skipped releases, exclude installed and future versions',()=>{assert.deepEqual(c.between(entries,18,20).map(e=>e.versionCode),[20,19]);assert.deepEqual(c.between(entries,19,20).map(e=>e.versionCode),[20]);assert.deepEqual(c.between(entries,20,20),[]);assert.match(c.format(c.between(entries,19,20)),/Versione 0.20/)});
test('Android release notes omit versions already installed and retain legacy notes',()=>{const notes='## ZampaBook 0.20\n- Nuovo\n\n## ZampaBook 0.19\n- Vecchio';assert.equal(c.androidNotes(notes,'0.19'),'Versione 0.20\n- Nuovo');assert.match(c.androidNotes(notes,'0.9'),/Versione 0.19/);assert.equal(c.androidNotes('Note precedenti','0.19'),'Note precedenti')});
test('installed version notes only, including after skipping releases',async()=>{
 const vm=require('node:vm'),fs=require('node:fs');
 const el={textContent:''};const ctx=vm.createContext({document:{getElementById:()=>el},fetch:async()=>({ok:true,json:async()=>entries}),ZB_RELEASE:{versionCode:21}});
 vm.runInContext(fs.readFileSync(require.resolve('../changelog.js'),'utf8'),ctx);
 await vm.runInContext('ZBChangelog.history()',ctx);
 assert.match(el.textContent,/Versione 0.21/);assert.doesNotMatch(el.textContent,/Versione 0.20|Versione 0.19/);
 assert.deepEqual(c.between(entries,19,21).map(e=>e.versionCode),[21,20]);
});
