const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=(dir,f)=>fs.readFileSync(path.join(dir,f),'utf8');
test('common builds preserve version and isolate service worker',async()=>{
  const {buildWeb,readVersion}=await import('../scripts/build-web.mjs');
  const p=buildWeb('pwa'),a=buildWeb('android'),v=readVersion();
  for(const result of [p,a]){
    const context=vm.createContext({});
    vm.runInContext(read(result.dest,'version.js'),context);
    assert.equal(vm.runInContext('ZB_RELEASE.versionCode',context),v.versionCode);
    assert.equal(vm.runInContext('ZB_RELEASE.versionName',context),v.versionName);
    assert.match(read(result.dest,'index.html'),/version\.js/);
    for(const f of ['app.js','booklet.js','backup.js','storage.js','pdf.js','native.js','android-updates.js','notifications.js','agenda.js'])assert.equal(read(result.dest,f),read(root,f));
  }
  assert.ok(!fs.existsSync(path.join(a.dest,'sw.js')));
  const sw=read(p.dest,'sw.js');
  assert.match(sw,/importScripts\('\.\/version\.js'\)/);
  assert.match(sw,/ZB_RELEASE\.build/);
  for(const [,f] of sw.matchAll(/'\.\/([^']+)'/g))assert.ok(fs.existsSync(path.join(p.dest,f)),f);
  assert.equal(buildWeb('pwa').version.build,p.version.build);
  assert.equal(JSON.parse(read(root,'capacitor.config.json')).appId,'com.zampabook.app');
});
