# ZampaBook 0.14 – aggiornamenti Android

## Installazione iniziale
Caricare tutto il contenuto dello ZIP sul branch `android-dev` (anche `.github/workflows/android.yml` e `.gitignore`). Non modificare `main`, che continua a ospitare la PWA. Il push compila l'APK release firmato con i tre Secrets esistenti: `ZB_KEYSTORE_BASE64`, `ZB_KEYSTORE_PASSWORD`, `ZB_KEY_ALIAS`. Scaricare l'artifact in Actions ed estrarre `ZampaBook-android-14.apk`. Installarlo sopra la 0.13 release con la stessa firma, senza disinstallare. Esportare prima un backup JSON; la 0.13 debug potrebbe avere una firma incompatibile.

## Pubblicazione
Dopo il collaudo, creare una GitHub Release pubblica (non bozza e non pre-release) con tag `android-v14`, target `android-dev` (idealmente il commit della build), titolo `ZampaBook Android 0.14`, note da `ANDROID-CHANGELOG.md` e asset `ZampaBook-android-14.apk` estratto dall'artifact. Non sovrascrivere una versione già distribuita. Il workflow offre anche l'opzione `publish` su Run workflow, se GitHub rende disponibile il workflow_dispatch (il workflow deve esistere anche sul branch predefinito per il dispatch). Altrimenti usare la pubblicazione manuale, senza modificare main. Il push da solo non pubblica una release.

## Versioni successive
Aggiornare `android-version.json` (versionCode crescente, versionName leggibile), package.json e i testi della versione web in index.html, app.js, pwa.js, sw.js; aggiornare ANDROID-CHANGELOG.md. Lo script usa android-version.json per Gradle. Per esempio 0.15 / 15 -> tag android-v15 e asset ZampaBook-android-15.apk. La versione installata è letta dal package Android, non dal testo della UI. Il controllo cerca release stabili Android e seleziona il versionCode maggiore. Verifica all'avvio, al ritorno in primo piano e ogni 30 minuti mentre l'app è visibile, con intervallo minimo automatico 5 minuti; il pulsante manuale ignora tale intervallo. Nessun servizio in background o push notification. In assenza di Internet il database resta utilizzabile; il controllo può fallire per limiti API o connettività.

Il download avviene nel browser esterno, su URL HTTPS GitHub costruito dal plugin nativo. L'utente apre il file scaricato, autorizza la fonte se richiesto e conferma l'installazione. Android verifica la firma e impedisce aggiornamenti con certificato incompatibile; l'app non verifica autonomamente il contenuto APK prima del download. Non disinstallare in caso di errore. Package ID com.zampabook.app, origine https://localhost e schema IndexedDB restano invariati. Nessun permesso di installazione APK aggiunto all'app. Non pubblicare la chiave o la password. Conservare una copia sicura di entrambe.

## Collaudo
1. Installare 0.14 release sopra 0.13 release; verificare pet, foto, libretto, pesate, backup e funzionamento offline.
2. Pubblicare 0.14 con il tag corretto; verificare che 0.14 non segnali un aggiornamento a se stessa.
3. Preparare una vera build successiva (versionCode 15), pubblicarla solo dopo collaudo; aprire 0.14, premere Verifica aggiornamenti, scaricare e installare, controllare dati e versione. Non usare un APK 14 rinominato come 15.
4. Provare assenza di rete, ripristino rete, rinvio e controllo manuale, release PWA non riconosciute, firma incompatibile.

## Verifiche svolte
`node --test tests/android-updates.test.cjs` e controllo sintassi JavaScript. Compilazione Gradle, bridge Java, API GitHub da WebView e aggiornamento reale da provare in Actions e su Android. Non è incluso un APK compilato. Per build locale: Node 22+, JDK 21, SDK 36; npm install, npm run android:prepare, quindi Gradle. Il progetto Android è generato. Conservare il lockfile npm dopo build riuscita. Prima della distribuzione pubblica verificare licenze e requisiti Android di verifica sviluppatore.
