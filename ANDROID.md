# ZampaBook 0.13 – prima beta Android

La PWA resta nella root, con lo stesso URL e lo stesso IndexedDB. Android usa Capacitor 8.0.0 con asset incorporati (nessun server remoto), package ID `com.zampabook.app`, versionCode 13. Il database IndexedDB della WebView è separato da Chrome; non è ancora SQLite. Importare un backup JSON esportato dalla PWA per trasferire i dati. La cancellazione dei dati dell'app o la disinstallazione può eliminarli.

## GitHub Actions (senza Android Studio)

1. Caricare tutti i file nuovi e modificati, mantenendo i percorsi, in un solo commit sul branch main. La cartella nascosta `.github/workflows` è indispensabile: se il caricamento web non la conserva, creare il file con Add file > Create new file, nome `.github/workflows/android.yml`, incollando il contenuto. Creare analogamente `scripts/prepare-android.mjs` e `native/ZampaFilesPlugin.java` se necessario.
2. In Actions scegliere **ZampaBook Android APK**. Il commit avvia la compilazione automaticamente; in alternativa usare Run workflow > main.
3. Se la compilazione riesce, aprire il run e scaricare l'artifact **ZampaBook-Android-0.13**. Estrarre lo ZIP dell'artifact, che contiene `ZampaBook-0.13-debug.apk` e gli inventari delle dipendenze.
4. Sul telefono aprire l'APK, autorizzando se necessario l'installazione da quella specifica fonte. Disattivare tale autorizzazione dopo il test. Il debug APK è per collaudo, non per pubblicazione definitiva.
5. Dopo aver verificato licenze e firma, si può allegare manualmente l'APK a una Release GitHub per evitare che i tester debbano accedere agli artifact di Actions (che richiedono login e hanno scadenza). Nessuna Release è creata automaticamente.

## Firma per aggiornamenti

Senza una chiave stabile, i runner possono firmare ogni build con una chiave debug diversa: Android rifiuterà l'aggiornamento in-place. Non disinstallare prima di esportare il backup. Prima di distribuire ai tester in modo continuativo, impostare una chiave debug dedicata e conservata privatamente, oppure progettare una firma release. Per la sola beta, generare con Java `keytool -genkeypair -keystore debug.keystore -storepass android -keypass android -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=ZampaBook Test"`; codificare il file in base64 e inserirlo nel secret Actions `ZB_DEBUG_KEYSTORE_BASE64` (Settings > Secrets and variables > Actions). Non pubblicare mai il file o il base64. La password standard è adatta esclusivamente alla chiave di test, non alla release. Non usare questa chiave per produzione.

## Compilazione locale (facoltativa)

Node 22+, JDK 21, Android SDK 36, Android Studio compatibile con Capacitor 8. Eseguire `npm install`, `npm run android:prepare`, `npm run android:open`. Oppure dalla directory android usare `gradlew.bat assembleDebug` su Windows. La cartella android viene generata, non è inclusa nello ZIP; lo script ricopia gli asset e applica il bridge, icona e versione. Non modificare direttamente i file generati senza riportare le modifiche nello script o nei sorgenti native. `package-lock.json` è generato alla prima installazione: dopo la prima build riuscita conservarlo e passare a npm ci per riproducibilità.

## Collaudo

- Avvio in modalità aereo; creazione pet; salvataggio e riapertura, cancellazione dei soli dati Chrome (non quelli ZampaBook).
- Foto da galleria/fotocamera, importazione JSON, esportazione JSON/PDF nel selettore Android e condivisione via email. Il menu condivisione non certifica l'invio effettivo; il backup è non cifrato. File condivisi temporaneamente nella cache privata, eliminabili dal sistema.
- Tema di sistema, navigazione e barre Android, tasto indietro, tastiera, permessi, dati dopo aggiornamento con stessa firma.
- PWA: aggiornamento V0.12 → V0.13, offline, backup, PDF, persistenza; nessuna modifica alle impostazioni Pages.

## Limiti della prima beta

Nessun APK precompilato, nessuna pubblicazione sul Play Store, nessuna sincronizzazione e nessun aggiornamento PWA dentro Android. Nessuna notifica nativa ancora. La selezione delle foto e l'interfaccia edge-to-edge richiedono test su dispositivo. La build e il bridge Java non sono stati compilati nell'ambiente di preparazione, che non accede al registro npm e non dispone dell'SDK. Dipendenze dirette fissate alla versione 8.0.0; inventario transitivo e obblighi di redistribuzione da verificare prima di pubblicare l'APK. Documentazione: https://capacitorjs.com/docs/v8/getting-started/environment-setup e https://capacitorjs.com/docs/android.
