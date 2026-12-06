# ZampaBook — libretto sanitario per pet
PWA italiana, senza backend, account o dipendenze esterne. Dati locali IndexedDB, foto JPEG ridimensionate. Non sostituisce il libretto ufficiale.

## Pubblicazione HTTPS (consigliata per il primo test)
1. Estrai lo ZIP. Apri https://app.netlify.com/drop e accedi con un account hosting se richiesto.
2. Trascina la cartella ZampaBook (quella che contiene index.html) nel servizio di deploy statico. In alternativa usa GitHub Pages o un altro hosting statico HTTPS.
3. Apri l'URL HTTPS assegnato, aspetta “Offline pronto” e verifica che la home sia visibile. Condividi lo stesso URL con gli amici. Non caricare backup o dati personali sull'hosting.
4. iPhone: apri Safari, Condividi > Aggiungi alla schermata Home; se presente attiva Apri come app web. Android: apri Chrome, usa Installa app oppure il menu del browser. Il pulsante interno mostra le istruzioni quando il prompt nativo non è disponibile.
5. Avvia dall'icona e verifica offline in modalità aereo. Conserva lo stesso URL/origine per gli aggiornamenti; cambiando dominio il database non viene trasferito automaticamente.

## Prova locale PC
Nella cartella ZampaBook esegui `python -m http.server 8000`; visita http://localhost:8000. Non usare file:// o l'indirizzo IP HTTP del PC per il test offline sul telefono: occorre HTTPS (localhost vale solo sul dispositivo che esegue il server).

## Collaudo beta (da eseguire su iPhone e Android)
- Installa e avvia dalla schermata Home. Verifica stato Offline pronto.
- Crea un primo pet e un secondo pet di specie diversa, modifica anagrafica, foto e microchip; cambia profilo.
- Aggiungi fotografie del libretto da fotocamera e galleria; verifica leggibilità.
- Crea, modifica, completa e cancella appuntamenti; aggiungi una nota sanitaria.
- Registra una vaccinazione e un antiparassitario; imposta un richiamo scaduto e verifica l'avviso nella Home.
- Chiudi e riapri, attiva modalità aereo, ripeti lettura e inserimento dati. Riavvia l'app e verifica persistenza.
- Esporta backup, salva in File/Download e verifica importazione, anche di un backup V0.1. Usa dati fittizi. Verifica che il ripristino sostituisca i dati solo dopo conferma.
- Verifica aggiornamento dalla V0.1 sullo stesso dominio dopo chiusura di tutte le finestre dell'app.

## Limitazioni
Promemoria visibili nell'app, non notifiche programmate a app chiusa. I richiami sono date inserite dall'utente, non indicazioni mediche automatiche; le registrazioni storiche con richiami scaduti possono richiedere verifica manuale. Nessuna sincronizzazione. Backup JSON non cifrati; la cancellazione dei dati del browser o la rimozione dell'app può eliminare il database. Le foto HEIC dipendono dal browser. APK Android di test generabile tramite GitHub Actions; vedere ANDROID.md. Per aggiornamenti incrementare CACHE in sw.js.

## Verifiche svolte
Sintassi JavaScript e integrità dei riferimenti al manifest/cache controllate. Il test Chromium in ambiente di sviluppo non ha potuto navigare verso localhost (ERR_BLOCKED_BY_ADMINISTRATOR). Nessun test su telefoni fisici eseguito.

## V0.3
Sezioni separate vaccinazioni e antiparassitari; modifica, rinnovo, lotto, veterinario, categoria e riepilogo scadenze. Le registrazioni precedenti restano compatibili. Le scadenze sono visibili in app, senza notifiche a app chiusa. Aggiornare sullo stesso dominio e chiudere tutte le finestre della PWA per attivare il nuovo service worker.

## V0.4 — Agenda e backup completo
L’agenda del pet selezionato mostra appuntamenti e richiami non rinnovati in ordine di data, senza duplicare i dati. Il rinnovo si registra dalla stessa agenda. I richiami sono visibili solo nell’app.
Altro > Backup completo: Salva backup scarica un JSON completo; Condividi / invia via email usa il menu di condivisione nativo quando supportato, altrimenti scarica il file da allegare manualmente. Nessun invio automatico. Il file include le fotografie e tutti i pet. Il formato è versionato e l’importazione accetta anche i vecchi JSON. Il ripristino sostituisce i dati dopo conferma; esportare prima i dati correnti. Il file non è cifrato. Per aggiornare, mantenere lo stesso URL e chiudere tutte le finestre della PWA.

## V0.5
- Storico del peso per pet, grafico temporale, modifica/eliminazione, note e aggiornamento del peso del profilo. Il peso V0.4 senza data resta visibile senza inventare una pesata.
- Libretto: PDF A4 generato localmente senza rete, con anagrafica, pesate, prevenzione, appuntamenti, diario e fotografie. Salvataggio e condivisione tramite menu nativo quando disponibile (altrimenti download).
- Backup JSON include automaticamente le pesate; i backup precedenti restano importabili. Il PDF è una copia leggibile, non un backup ripristinabile.
- Aggiornare sullo stesso indirizzo HTTPS; chiudere tutte le finestre dell'app e riaprire per attivare il nuovo service worker. Esportare un backup prima di aggiornare.

## V0.6 — Multi-specie
- Interfaccia generica Pet; specie obbligatoria con suggerimenti e testo libero, razza facoltativa. Specie visibile nel profilo e nel PDF.
- I profili e backup precedenti senza specie vengono riconosciuti come Cane. I nomi interni dogs e la struttura IndexedDB/backup restano invariati per compatibilità.
- Pubblicare sullo stesso URL GitHub Pages; esportare prima un backup e chiudere tutte le finestre prima di riaprire. Provare due specie, importare un vecchio backup e verificare il PDF.

## V0.7 — Primo avvio senza demo
- Rimosso il pulsante demo e la creazione del profilo dimostrativo. Il primo avvio propone solo Aggiungi pet. I profili già salvati non vengono eliminati.
- Cache PWA aggiornata; database e formato backup invariati.

## V0.8 — Licenza e informazioni
- Licenza proprietaria gratuita per uso personale non commerciale; non open source.
- [LICENSE](LICENSE) (inglese), [COPYRIGHT.md](COPYRIGHT.md) e inventario risorse. Fork consentiti nei limiti delle condizioni GitHub.
- Altro > Informazioni su ZampaBook > Condizioni di licenza: testo integrale disponibile offline.
- Il titolare non è nominato perché non verificato nei sorgenti; confermare il nominativo e i diritti sulle icone prima della pubblicazione definitiva. Bozza da verificare legalmente.
- Database, backup e funzionalità sanitarie invariati.

## Licenza
Copyright © 2026 — ZampaBook. Tutti i diritti riservati. Uso personale non commerciale gratuito. La pubblicazione dei sorgenti non concede una licenza open source. Ridistribuzione, pubblicazione di copie o modifiche e sfruttamento commerciale richiedono autorizzazione, salvo i diritti inderogabili e quelli previsti dalle condizioni GitHub. I dati degli utenti sono esclusi dalla licenza. Vedere [LICENSE](LICENSE) e [COPYRIGHT.md](COPYRIGHT.md).

## V0.9 — Aggiornamenti PWA
- Controllo all’avvio, al ritorno in primo piano, al ritorno online e ogni cinque minuti mentre la pagina è visibile. Pulsante Verifica aggiornamenti.
- Il nuovo service worker scarica tutti gli asset prima di essere proposto; Aggiorna ora attiva il worker e ricarica la pagina dopo conferma. Più tardi rinvia l’avviso nella sessione. Se tutte le finestre vengono chiuse, il browser può attivare automaticamente il worker in attesa.
- Salvare le modifiche in corso prima di ricaricare. Nessuna cancellazione di IndexedDB; il backup resta consigliato. La V0.8 non contiene il nuovo avviso: per il primo passaggio chiudere tutte le finestre e riaprire online sullo stesso URL.
- Per le prossime release aggiornare VERSION e CACHE in sw.js, ZB_VERSION in pwa.js, le versioni visibili in app.js/index.html e l’elenco FILES se necessario. Pubblicare tutti i file insieme.
- Collaudo: con V0.9 aperta pubblicare una release successiva di prova, verificare avviso, rinvio, attivazione, conservazione del pet e riapertura offline. Ripetere su iPhone e Android.

## V0.10.1 — Backup intelligente
Metadati separati nello stesso store IndexedDB, aggiornati atomicamente con il libretto. Conteggio dei salvataggi che modificano i pet (non della selezione del pet). Registrazione automatica dopo avvio del download o completamento della condivisione; non certifica la presenza del file. Una condivisione annullata non aggiorna i metadati. Promemoria Home per backup mancante o modificato, intervallo 1/7/15/30 giorni o disattivato. Backup JSON V1 invariato. Nessun backup automatico né notifica a app chiusa. Verificare su telefono download, condivisione annullata e ripristino.

## V0.11.1 — Tema scuro
Il tema segue automaticamente le impostazioni del dispositivo, anche quando cambiano durante l’utilizzo. Non è presente alcuna selezione manuale; eventuali preferenze precedenti sono ignorate. La modalità scura utilizza superfici antracite e grigio neutro. Il grafico del peso segue il tema; i PDF restano chiari. Il tema funziona offline dopo il completamento della cache. Collaudare su iPhone e Android anche il cambio tema di sistema.

## V0.12 — Archiviazione persistente
- Richiede automaticamente la persistenza dell’origine tramite Storage API, verifica l’esito reale e riprova al primo gesto dell’utente se necessario; ulteriori tentativi al ritorno in primo piano, al massimo ogni 24 ore nella stessa sessione, o dopo installazione.
- Altro > Protezione dei dati mostra lo stato, la modalità standalone e le stime di utilizzo/quota residua dell’origine (non della memoria fisica del telefono).
- Nessuna modifica allo schema IndexedDB, ai backup o ai dati. La persistenza non impedisce la cancellazione esplicita dei dati del sito; mantenere backup esterni.
- Collaudo su telefono: aggiornare dalla V0.11.1, aprire Altro, verificare stato e stime; riaprire dall’icona e offline, controllare dati e backup. Non cancellare i dati del browser per aggiornare.

## V0.13 — Prima integrazione Android

La PWA non cambia indirizzo. Capacitor incorpora i sorgenti locali in un APK; IndexedDB è separato dal browser. Il bridge Android gestisce salvataggio e condivisione JSON/PDF. Vedere [ANDROID.md](ANDROID.md) per compilazione, firma, distribuzione e limiti.

## V0.14 — Aggiornamenti Android

Sul branch `android-dev`, build Release con firma permanente e verifica APK. Controllo aggiornamenti da GitHub Releases e apertura del download nel browser. I dati locali restano nello stesso IndexedDB. Vedere `ANDROID.md` per pubblicazione, convenzione tag e collaudo. Il branch `main` non deve essere modificato per questo rilascio.

## V0.15 — Collaudo aggiornamento Android

Incremento di versione per verificare il passaggio da 0.14 senza modificare database o funzionalità.

## V0.16 — Sorgenti unificati

PWA e APK sono generati dagli stessi sorgenti sul branch `main`. Versione comune in `android-version.json`, build web in `dist/pwa`, build Capacitor in `www`. La pubblicazione Android resta esplicita, mentre GitHub Pages usa un workflow dedicato. Per la migrazione e i rilasci vedere [ANDROID.md](ANDROID.md).

### V0.17 — Notifiche sanitarie Android
Le notifiche locali sono facoltative: Altro → Notifiche sanitarie. La PWA conserva i promemoria interni già esistenti, senza Web Push. Consultare ANDROID.md per limiti e collaudo.

### V0.18 — Agenda globale
L'Agenda mantiene gli appuntamenti personalizzati esistenti e aggrega i richiami sanitari di tutti i pet senza copie nel database. È possibile filtrare per pet, tipo e stato, navigare il calendario mensile e scegliere il pet quando si crea un appuntamento. Le scadenze sanitarie si modificano tramite la registrazione originale. L'esportazione ICS è per singolo evento e non sincronizza modifiche successive. Su Android i promemoria appuntamenti seguono gli anticipi configurati e l'orario dell'appuntamento, se presente; la consegna può essere ritardata dal sistema. Le notifiche web push non sono incluse.

## Agenda V0.19
L'accesso dalla barra di navigazione ripristina la vista mensile sul giorno corrente, senza filtri. I punti nel calendario rappresentano gli eventi disponibili; selezionando un giorno si vedono i dettagli. Il pulsante Filtri apre un pannello dal basso; il filtro per pet compare solo con più animali. La vista elenco mostra gli eventi del mese selezionato. Toccare una riga per espandere note e azioni. Gli appuntamenti e i richiami sanitari mantengono le regole originali; nessuna modifica al database o ai promemoria.

### Note di versione
Per ogni nuova versione aggiungere una voce a `changelog.json` con `versionCode`, `versionName` e `notes` (testi brevi per l'utente). Le note sono incluse nelle build e nella cache offline PWA; il service worker in attesa comunica le proprie note alla versione installata. Il workflow Android genera `ANDROID-CHANGELOG.md` da questo file al momento della pubblicazione. Per generarlo localmente: `node scripts/release-notes.mjs > ANDROID-CHANGELOG.md`. Le versioni PWA precedenti alla 0.20 non possono mostrare le nuove note prima del primo aggiornamento.

## Interfaccia V0.21
Icone SVG locali definite in `app.js`, con colore ereditato dal tema. Il logo originale rimane nei file PNG. La sezione Ultime novità mostra solo la versione installata; il changelog completo resta disponibile per gli aggiornamenti cumulativi e le release GitHub.

## Interfaccia V0.22
Nel solo tema scuro, il verde salvia (#91B5A1) evidenzia le icone funzionali, le azioni principali e le selezioni. Sfondi, riquadri, testi ordinari e colori di avviso restano neutri o invariati. Il tema chiaro e il logo non cambiano.

## Scheda pet e localizzazione (V0.23)
Da I miei pet o dalla Home, aprire Visualizza scheda per consultare i dati anagrafici e copiare il microchip. I collegamenti sanitari utilizzano il pet selezionato. L'agenda aperta dalla scheda filtra quel pet; dalla navigazione principale mostra tutti i pet.
Localizzazione consente più servizi per pet, salvati nel backup esistente. Apple Dov’è usa il collegamento nativo iOS; Nell’APK Android Google Find Hub, Samsung Find e Tractive vengono avviati tramite il package nativo, con ripiego sui collegamenti HTTPS ufficiali; nella PWA rimangono i collegamenti web. I servizi incompatibili rimangono salvati ma non apribili sul dispositivo corrente. Gli URL personalizzati devono essere HTTPS. Non viene letta la posizione dei tracker. L'apertura effettiva va verificata sui dispositivi reali. La scheda di emergenza non è ancora implementata.
