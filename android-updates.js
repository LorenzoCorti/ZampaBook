/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
'use strict';
const ZBAndroidUpdates = (() => {
  const repo = 'LorenzoCorti/ZampaBook';
  const api = `https://api.github.com/repos/${repo}/releases`;
  const base = `https://github.com/${repo}/releases/download/`;
  function select(releases, installed) {
    if (!Array.isArray(releases)) throw Error('Risposta GitHub non valida');
    return releases.flatMap(r => {
      const m = /^android-v([1-9]\d*)$/.exec(r?.tag_name || '');
      if (!m || r.draft || r.prerelease) return [];
      const code = Number(m[1]);
      if (!Number.isSafeInteger(code) || code <= installed || code > 2100000000) return [];
      const name = `ZampaBook-android-${code}.apk`;
      const url = `${base}${r.tag_name}/${name}`;
      if (!r.assets?.some(a => a.name === name && a.state === 'uploaded' && a.size > 0 && a.browser_download_url === url)) return [];
      return [{code, url, title: String(r.name || r.tag_name), notes: String(r.body || '')}];
    }).sort((a,b) => b.code-a.code)[0] || null;
  }
  async function setup() {
    const $ = id => document.getElementById(id);
    const status = $('update-status'), box = $('update-box'), info = $('update-info');
    const check = $('check-update'), apply = $('apply-update'), later = $('later-update');
    const plugin = window.Capacitor?.Plugins?.ZampaUpdates;
    let installed, candidate, dismissed, checking = false, last = 0;
    check.hidden = false;
    try { installed = await plugin.version(); } catch (_) { status.textContent = 'Gestione aggiornamenti non disponibile.'; check.disabled = true; return; }
    const version = `Versione ${installed.name}`;
    status.textContent = version;
    async function refresh(manual = false) {
      if (checking || (!manual && Date.now()-last < 300000)) return;
      if (!navigator.onLine) { if (manual) status.textContent = `${version} · Connessione necessaria`; return; }
      checking = true; last = Date.now(); check.disabled = true;
      if (manual) status.textContent = `${version} · Verifica…`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const all = [];
        for (let page=1; page<=10; page++) {
          const response = await fetch(`${api}?per_page=100&page=${page}`, {signal:controller.signal, cache:'no-store', headers:{Accept:'application/vnd.github+json'}});
          if (!response.ok) throw Error(`GitHub ${response.status}`);
          const rows = await response.json();
          if (!Array.isArray(rows)) throw Error('Risposta non valida');
          all.push(...rows);
          if (rows.length<100) break;
          if (page===10) throw Error('Troppe release');
        }
        candidate = select(all, Number(installed.code));
        status.textContent = candidate ? `${version} · Aggiornamento disponibile` : `${version} · Nessun aggiornamento disponibile`;
        box.hidden = !candidate || (!manual && dismissed===candidate.code);
        if (candidate) {
          info.textContent = `${candidate.title}\nVersione installata: ${installed.name}\nSalva le modifiche prima di aggiornare.`;
          ZBChangelog.show(ZBChangelog.androidNotes(candidate.notes, installed.name));
          apply.textContent = 'Scarica aggiornamento';
        }
      } catch (_) { candidate = null; box.hidden = true; status.textContent = `${version} · Verifica non riuscita. Riprova online.`; }
      finally { clearTimeout(timeout); checking = false; check.disabled = false; }
    }
    check.addEventListener('click', () => refresh(true));
    later.addEventListener('click', () => { dismissed = candidate?.code; box.hidden = true; });
    apply.addEventListener('click', async () => {
      if (!candidate || !confirm('Hai salvato tutte le modifiche? Aprire il browser per scaricare il nuovo APK? Apri il file scaricato e conferma l’aggiornamento senza disinstallare ZampaBook.')) return;
      apply.disabled = true;
      try { await plugin.openDownload({code:candidate.code}); status.textContent = 'Apri l’APK scaricato nel browser per aggiornare.'; }
      catch (_) { status.textContent = 'Impossibile aprire il download. Riprova.'; }
      finally { apply.disabled = false; }
    });
    window.addEventListener('online', () => refresh());
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
    setInterval(() => { if (!document.hidden) refresh(); }, 1800000);
    refresh();
  }
  return {select, setup};
})();
if (typeof module !== 'undefined') module.exports = ZBAndroidUpdates;
