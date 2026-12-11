/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
import {readFileSync,writeFileSync,mkdirSync,rmSync,copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
export const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
export function readVersion(){
  const v=JSON.parse(readFileSync(resolve(root,'android-version.json'),'utf8'));
  if(!Number.isInteger(v.versionCode)||v.versionCode<1||v.versionCode>2100000000||typeof v.versionName!=='string'||!/^\d+\.\d+(\.\d+)?$/.test(v.versionName))throw Error('Versione non valida');
  return v;
}
const common=['index.html','changelog.json','changelog.js','style.css','theme.js','app.js','booklet.js','backup.js','storage.js','license.js','weights.js','pdf.js','pwa.js','native.js','android-updates.js','notifications.js','agenda.js','manifest.json','icon-192.png','icon-512.png','icon-maskable.png','LICENSE','COPYRIGHT.md'];
export function buildWeb(platform){
  if(!['pwa','android'].includes(platform))throw Error('Piattaforma non valida');
  const dest=resolve(root,platform==='pwa'?'dist/pwa':'www');
  const files=platform==='pwa'?[...common,'sw.js']:common;
  const v=readVersion();
  const hash=createHash('sha256');
  for(const f of files)hash.update(f+'\0').update(readFileSync(resolve(root,f)));
  hash.update(JSON.stringify(v));
  const version={...v,build:hash.digest('hex').slice(0,20)};
  rmSync(dest,{recursive:true,force:true}); mkdirSync(dest,{recursive:true});
  for(const f of files)copyFileSync(resolve(root,f),resolve(dest,f));
  writeFileSync(resolve(dest,'version.js'),`/* Generated; do not edit. */\nconst ZB_RELEASE = Object.freeze(${JSON.stringify(version)});\n`);
  if(platform==='pwa')writeFileSync(resolve(dest,'.nojekyll'),'');
  return {dest,version};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(buildWeb(process.argv[2]||'pwa'));
