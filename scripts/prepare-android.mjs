/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
import { mkdirSync, rmSync, copyFileSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const files = ['index.html','style.css','theme.js','app.js','backup.js','storage.js','license.js','weights.js','pdf.js','pwa.js','native.js','android-updates.js','manifest.json','icon-192.png','icon-512.png','icon-maskable.png','LICENSE','COPYRIGHT.md'];
rmSync('www',{recursive:true,force:true}); mkdirSync('www');
for(const f of files) copyFileSync(f,`www/${f}`);
const cli = resolve('node_modules/@capacitor/cli/bin/capacitor');
function cap(...args){const result=spawnSync(process.execPath,[cli,...args],{stdio:'inherit'});if(result.status!==0)throw Error(`Capacitor ${args.join(' ')} non riuscito`);}
if(!existsSync('android/app/build.gradle'))cap('add','android');
const java='android/app/src/main/java/com/zampabook/app'; mkdirSync(java,{recursive:true});
copyFileSync('native/ZampaFilesPlugin.java',`${java}/ZampaFilesPlugin.java`);
copyFileSync('native/ZampaUpdatesPlugin.java',`${java}/ZampaUpdatesPlugin.java`);
writeFileSync(`${java}/MainActivity.java`, `package com.zampabook.app;\nimport android.os.Bundle;\nimport com.getcapacitor.BridgeActivity;\npublic class MainActivity extends BridgeActivity {\n @Override public void onCreate(Bundle savedInstanceState) { registerPlugin(ZampaFilesPlugin.class); registerPlugin(ZampaUpdatesPlugin.class); super.onCreate(savedInstanceState); }\n}\n`);
const manifest='android/app/src/main/AndroidManifest.xml';
let xml=readFileSync(manifest,'utf8').replace(/android:icon="[^"]+"/,'android:icon="@drawable/zampabook_icon"').replace(/android:roundIcon="[^"]+"/,'android:roundIcon="@drawable/zampabook_icon"');
writeFileSync(manifest,xml);
mkdirSync('android/app/src/main/res/drawable',{recursive:true});copyFileSync('icon-512.png','android/app/src/main/res/drawable/zampabook_icon.png');
// Il FileProvider è quello standard di Capacitor; condividiamo solo la cartella dedicata.
writeFileSync('android/app/src/main/res/xml/file_paths.xml','<?xml version="1.0" encoding="utf-8"?>\n<paths xmlns:android="http://schemas.android.com/apk/res/android"><cache-path name="zampabook_share" path="zampabook-share/" /></paths>\n');
const gradle='android/app/build.gradle';let g=readFileSync(gradle,'utf8');
if(!/versionCode\s+\d+/.test(g)||!/versionName\s+['"][^'"]+['"]/.test(g))throw Error('Versione Gradle non riconosciuta');
const v=JSON.parse(readFileSync('android-version.json','utf8'));
if(!Number.isInteger(v.versionCode)||v.versionCode<1||v.versionCode>2100000000||!/^\d+\.\d+(\.\d+)?$/.test(v.versionName))throw Error('Versione Android non valida');
g=g.replace(/versionCode\s+\d+/,`versionCode ${v.versionCode}`).replace(/versionName\s+['"][^'"]+['"]/,`versionName "${v.versionName}"`);writeFileSync(gradle,g);
cap('sync','android');
