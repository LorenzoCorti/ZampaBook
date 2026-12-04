/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
'use strict';
// La persistenza riguarda l'origine web, non modifica IndexedDB.
const ZBStorage = (() => {
  let status = 'checking', usage = null, quota = null;
  let running = null, lastAttempt = null, lastRefresh = null;
  const retryMs = 24 * 60 * 60 * 1000;
  const refreshMs = 60 * 1000;

  function installed() {
    return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  }
  function formatBytes(value) {
    if (!Number.isFinite(value) || value < 0) return 'Non disponibile';
    if (value === 0) return '0 B';
    const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB'];
    const unit = Math.min(units.length - 1, Math.max(0, Math.floor(Math.log(value) / Math.log(1024))));
    return new Intl.NumberFormat('it-IT', {maximumFractionDigits: 1}).format(value / 1024 ** unit) + ' ' + units[unit];
  }
  function content() {
    if(ZBNative.active())return `<p>Modalità: <strong>App Android</strong></p><p><small>Database IndexedDB nello spazio privato dell’app, separato da Chrome. La disinstallazione o la cancellazione dei dati dell’app può eliminarlo. Conserva un backup esterno.</small></p>`;
    const labels = {checking:'Verifica in corso…', granted:'Attiva', denied:'Non concessa', unsupported:'Non supportata', error:'Verifica non riuscita'};
    const messages = {
      checking:'Verifica della protezione locale in corso.',
      granted:'Il browser ha concesso la protezione dalla normale eliminazione automatica dei dati.',
      denied:'Il browser non ha concesso la persistenza. I dati restano utilizzabili, ma possono essere rimossi automaticamente.',
      unsupported:'Questo ambiente non espone le API necessarie per richiedere o verificare la persistenza.',
      error:'Non è stato possibile verificare la persistenza. L’app riproverà automaticamente.'
    };
    const available = Number.isFinite(usage) && Number.isFinite(quota) ? Math.max(0, quota - usage) : null;
    return `<p>Archiviazione persistente: <strong>${labels[status]}</strong></p><p>Modalità: ${installed()?'App installata (standalone)':'Browser'}</p><p>Spazio utilizzato dall’origine: ${formatBytes(usage)}<br>Quota residua stimata: ${formatBytes(available)}</p><p><small>${messages[status]} Le stime includono anche la cache e gli eventuali altri dati della stessa origine. La cancellazione volontaria dei dati del sito può eliminare il database anche con persistenza attiva. Conserva un backup esterno.</small></p>`;
  }
  function paint() {
    const panel = document.querySelector('#storage-status');
    if (panel) panel.innerHTML = content();
  }
  async function inspect(forceRequest) {
    const storage = navigator.storage;
    if (!isSecureContext || !storage || typeof storage.persisted !== 'function') {
      status = 'unsupported';
    } else {
      try {
        let granted = await storage.persisted();
        if (!granted && typeof storage.persist === 'function' && (forceRequest || lastAttempt === null || Date.now() - lastAttempt >= retryMs)) {
          lastAttempt = Date.now();
          await storage.persist();
          granted = await storage.persisted();
        }
        status = granted ? 'granted' : typeof storage.persist === 'function' ? 'denied' : 'unsupported';
      } catch (_) { status = 'error'; }
    }
    usage = quota = null;
    if (storage && typeof storage.estimate === 'function') {
      try {
        const estimate = await storage.estimate();
        usage = Number.isFinite(estimate.usage) ? estimate.usage : null;
        quota = Number.isFinite(estimate.quota) ? estimate.quota : null;
      } catch (_) { /* La stima è facoltativa. */ }
    }
  }
  function refresh(forceRequest = false, forceRefresh = false) {
    if(ZBNative.active())return Promise.resolve();
    if (running) return running;
    if (!forceRequest && !forceRefresh && lastRefresh !== null && Date.now() - lastRefresh < refreshMs) return Promise.resolve();
    running = inspect(forceRequest).finally(() => {lastRefresh = Date.now(); running = null; paint();});
    return running;
  }
  // Un primo tentativo durante l'avvio; se necessario riprova al primo gesto
  // dell'utente, poi al ritorno in primo piano (con intervallo anti-ripetizione).
  function start() {
    if(ZBNative.active())return;
    refresh();
    function firstGesture() {
      if (running) return; // conserva il listener fino a quando il controllo termina
      document.removeEventListener('click', firstGesture, true);
      if (status !== 'granted' && status !== 'unsupported') refresh(true);
    }
    document.addEventListener('click', firstGesture, true);
    document.addEventListener('visibilitychange', () => {if (!document.hidden) refresh();});
    window.addEventListener('appinstalled', () => refresh(true));
  }
  return {start, refresh, panel: () => `<div id="storage-status" aria-live="polite">${content()}</div>`};
})();
