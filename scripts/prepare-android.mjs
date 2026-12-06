/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
import { mkdirSync, rmSync, copyFileSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { buildWeb, readVersion } from './build-web.mjs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), '..'));
buildWeb('android');
const cli = resolve('node_modules/@capacitor/cli/bin/capacitor');
function cap(...args){const result=spawnSync(process.execPath,[cli,...args],{stdio:'inherit'});if(result.status!==0)throw Error(`Capacitor ${args.join(' ')} non riuscito`);}
if(!existsSync('android/app/build.gradle'))cap('add','android');
const java='android/app/src/main/java/com/zampabook/app'; mkdirSync(java,{recursive:true});
copyFileSync('native/ZampaFilesPlugin.java',`${java}/ZampaFilesPlugin.java`);
copyFileSync('native/ZampaUpdatesPlugin.java',`${java}/ZampaUpdatesPlugin.java`);
writeFileSync(`${java}/MainActivity.java`, `package com.zampabook.app;\nimport android.os.Bundle;\nimport com.getcapacitor.BridgeActivity;\npublic class MainActivity extends BridgeActivity {\n @Override public void onCreate(Bundle savedInstanceState) { registerPlugin(ZampaFilesPlugin.class); registerPlugin(ZampaUpdatesPlugin.class); super.onCreate(savedInstanceState); }\n}\n`);
const manifest='android/app/src/main/AndroidManifest.xml';
let xml=readFileSync(manifest,'utf8').replace(/android:icon="[^"]+"/,'android:icon="@drawable/zampabook_icon"').replace(/android:roundIcon="[^"]+"/,'android:roundIcon="@drawable/zampabook_icon"');
if(!xml.includes('android.permission.POST_NOTIFICATIONS'))xml=xml.replace('</manifest>','    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n</manifest>');
// Visibilità mirata delle sole app di localizzazione supportate (Android 11+).
const trackerPackages=['com.google.android.apps.adm','com.samsung.android.app.find','com.tractive.android.gps'];
const missingPackages=trackerPackages.filter(p=>!xml.includes(`android:name="${p}"`));
if(missingPackages.length){
  const entries=missingPackages.map(p=>`        <package android:name="${p}" />`).join('\n');
  if(/<\/queries>/.test(xml))xml=xml.replace('</queries>',`${entries}\n    </queries>`);
  else if(/<queries\s*\/>/.test(xml))xml=xml.replace(/<queries\s*\/>/,`<queries>\n${entries}\n    </queries>`);
  else xml=xml.replace('</manifest>',`    <queries>\n${entries}\n    </queries>\n</manifest>`);
}
writeFileSync(manifest,xml);
mkdirSync('android/app/src/main/res/drawable',{recursive:true});copyFileSync('icon-512.png','android/app/src/main/res/drawable/zampabook_icon.png');
// Il FileProvider è quello standard di Capacitor; condividiamo solo la cartella dedicata.
writeFileSync('android/app/src/main/res/xml/file_paths.xml','<?xml version="1.0" encoding="utf-8"?>\n<paths xmlns:android="http://schemas.android.com/apk/res/android"><cache-path name="zampabook_share" path="zampabook-share/" /></paths>\n');
const gradle='android/app/build.gradle';let g=readFileSync(gradle,'utf8');
if(!/versionCode\s+\d+/.test(g)||!/versionName\s+['"][^'"]+['"]/.test(g))throw Error('Versione Gradle non riconosciuta');
const v=readVersion();
g=g.replace(/versionCode\s+\d+/,`versionCode ${v.versionCode}`).replace(/versionName\s+['"][^'"]+['"]/,`versionName "${v.versionName}"`);writeFileSync(gradle,g);
cap('sync','android');
