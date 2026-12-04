/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
'use strict';
const ZBNative = (() => {
  const active = () => window.Capacitor?.getPlatform?.() === 'android' && window.Capacitor?.isNativePlatform?.() === true;
  async function exportFile(file, share) {
    const plugin = window.Capacitor?.Plugins?.ZampaFiles;
    if (!active() || !plugin) throw Error('Gestione file Android non disponibile.');
    const url = await new Promise((resolve,reject) => {const r = new FileReader(); r.onload=()=>resolve(r.result); r.onerror=()=>reject(r.error); r.readAsDataURL(file);});
    const result = await plugin[share?'share':'save']({name:file.name,mime:file.type,data:url.split(',')[1]});
    return result.completed === true;
  }
  return {active, exportFile};
})();
