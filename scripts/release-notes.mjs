import {readFileSync} from 'node:fs';
import {readVersion,root} from './build-web.mjs';
import {resolve} from 'node:path';
const v=readVersion(), entries=JSON.parse(readFileSync(resolve(root,'changelog.json'),'utf8'));
if(!entries.some(e=>e.versionCode===v.versionCode&&e.versionName===v.versionName&&e.notes.length))throw Error('Note della versione mancanti');
console.log(entries.filter(e=>e.versionCode<=v.versionCode).sort((a,b)=>b.versionCode-a.versionCode).map(e=>`## ZampaBook ${e.versionName}\n${e.notes.map(n=>'- '+n).join('\n')}`).join('\n\n'));
