# ZampaBook – build unificata PWA e Android (da V0.16)

## Migrazione una tantum

Prima di procedere esportare un backup JSON sia dalla PWA sia dall'APK. Conservare il branch android-dev e le vecchie release; non cancellare tag. L'archivio V0.16 deriva dalla V0.15 e dalla PWA V0.12 (snapshot disponibili, non verifica del repository remoto). Se esistono modifiche successive, integrarle prima del caricamento.

1. Caricare il contenuto dello ZIP sul branch **main**, conservando anche `.github/workflows/android.yml`, `.github/workflows/pages.yml` e `.gitignore`. Non caricare `www/`, `dist/`, `android/`, `node_modules/` o chiavi private.
2. In Settings → Pages → Build and deployment → Source scegliere **GitHub Actions**. Se il primo job PWA è partito prima di questa impostazione, avviare nuovamente ZampaBook PWA su main. Verificare che GitHub Pages mantenga l'URL `https://lorenzocorti.github.io/ZampaBook/`.
3. Verificare entrambi i workflow in Actions. Installare il nuovo APK firmato sopra la 0.15 senza disinstallarla e controllare il database. Nella PWA attendere l'avviso del service worker e applicare l'aggiornamento; verificare i dati e l'avvio offline.
4. Solo dopo il collaudo, Actions → ZampaBook Android APK → Run workflow → main → selezionare `publish` → Run workflow. Se già pubblicato, non ripetere con lo stesso codice.
5. Mantenere android-dev come archivio storico; le nuove modifiche vanno solo su main.

## Versionamento e pubblicazione

`android-version.json` è la sorgente della versione per entrambe le build (`versionName` e `versionCode`, strettamente crescente per le pubblicazioni APK). Modificare anche `ANDROID-CHANGELOG.md` per le note pubbliche. Non modificare la versione in HTML, JavaScript o Gradle. `version.js` in radice è solo una copia di transizione per il primo caricamento da branch: le build la rigenerano sempre in output; dopo la migrazione usare GitHub Actions per Pages (non Deploy from a branch). Per sviluppo locale: `npm run pwa:build` e servire `dist/pwa` tramite un server HTTP locale; Android: `npm install`, `npm run android:prepare`.

- Ogni push su main produce la PWA e l'artifact APK firmato; **non** crea automaticamente una release APK pubblica.
- Il workflow Android manuale con publish attivo ricompila, firma, verifica e pubblica il tag `android-v<versionCode>` e l'asset `ZampaBook-android-<versionCode>.apk`. Non modifica release/tag già esistenti. Il titolo e le note sono leggibili dall'app. Link pubblico alla lista: https://github.com/LorenzoCorti/ZampaBook/releases
- Il workflow PWA pubblica soltanto l'output web `dist/pwa`; Capacitor incorpora `www/` senza service worker. Entrambi sono generati dalla stessa lista di file e con la stessa versione. Il Service Worker usa un identificatore di build derivato dai contenuti, oltre al versionCode, per isolare le cache.

## Firma e dati

Non cambiare `com.zampabook.app`, origine `https://localhost`, chiave PKCS12 o i tre Secrets esistenti `ZB_KEYSTORE_BASE64`, `ZB_KEYSTORE_PASSWORD`, `ZB_KEY_ALIAS`. Mai pubblicare la chiave o la password. Il database IndexedDB `ZampaBook`, store `data`, schema 1 e backup JSON formato 1 restano invariati. PWA e Android mantengono database separati; non esiste sincronizzazione. La disinstallazione o cancellazione dei dati può eliminare il database. Conservare backup esterni.

## Aggiornamenti Android

Il plugin nativo legge la versione dal package, l'app controlla le release pubbliche stabili con tag Android e nome asset esatto, seleziona il codice massimo maggiore dell'installato. Controllo all'avvio, al ritorno in primo piano e ogni 30 minuti con app visibile (intervallo minimo automatico 5 minuti), oltre al controllo manuale. Nessun servizio in background o push notification. Il browser scarica l'APK, Android verifica la firma durante l'installazione e richiede conferma. In assenza di Internet il database resta utilizzabile.

## Test

`npm test` verifica la selezione delle release e la generazione delle due build. La compilazione Java/Gradle, la pubblicazione GitHub Pages e la conservazione dei dati vanno verificate su GitHub e su dispositivi reali prima di distribuire la release.

## Notifiche locali (0.17)
Da Altro → Notifiche sanitarie, abilitare e salvare per chiedere il consenso Android. Configurare categorie, anticipo e orario indicativo. Le preferenze sono locali al dispositivo, non incluse nel backup JSON. I promemoria futuri vengono riconciliati dopo ogni salvataggio riuscito, importazione e ritorno in primo piano. Nessun server, nessuna sveglia esatta richiesta; Android può ritardare la consegna, bloccarla dopo arresto forzato o per impostazioni energetiche. Verificare anche dopo riavvio e aggiornamento APK. La PWA non programma notifiche di sistema. Non usare come unico promemoria per terapie critiche.
