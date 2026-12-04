# Copyright e proprietà intellettuale

Copyright © 2026 — ZampaBook. Tutti i diritti riservati, nei limiti dei diritti effettivamente spettanti ai rispettivi titolari.

**Titolare:** i sorgenti V0.7 non contengono un nominativo verificabile del titolare. Il titolare è il soggetto (o i soggetti) legittimato a concedere i diritti; il nome deve essere confermato prima della pubblicazione definitiva. Il nome del progetto non identifica automaticamente una persona giuridica, né l'account GitHub dimostra la titolarità. Richieste di autorizzazione tramite il repository ufficiale.

ZampaBook è software proprietario, gratuito per uso personale non commerciale, con sorgenti consultabili. Non è open source. Si applica la [licenza](LICENSE), fatti salvi i diritti previsti dalla legge e dalle condizioni di GitHub, inclusi i fork consentiti dalla piattaforma.

Nome, logo, grafica e codice originale sono riservati nella misura in cui sono tutelabili. Non si dichiara alcuna registrazione di marchio. I dati e le fotografie degli utenti restano soggetti ai diritti dei rispettivi titolari e non sono oggetto della licenza del software.

## Inventario delle risorse e dipendenze

- HTML, CSS, JavaScript: nessun pacchetto, CDN o libreria esterna rilevato nei sorgenti V0.7. Il generatore PDF e il grafico sono implementati direttamente nel codice.
- API web native (IndexedDB, Canvas, Service Worker, Web Share): nessuna libreria redistribuita.
- Font di sistema ed emoji: visualizzati dal sistema operativo/browser, nessun file font incluso. Il PDF fa riferimento a Helvetica e Helvetica-Bold standard PDF, senza incorporare file font.
- `icon-192.png`, `icon-512.png`, `icon-maskable.png`: risorse già incluse nella V0.7, senza attribuzione o documentazione di provenienza nell'archivio. Confermare origine e diritti prima della pubblicazione; non si presume una licenza di terzi né una titolarità esclusiva.
- Nessuna incompatibilità di licenza individuata nell'inventario statico; la provenienza del codice e delle immagini non è certificabile dal solo archivio. Eventuali risorse di terze parti restano soggette alle proprie condizioni.

Il progetto è stato sviluppato con assistenza AI: l'assegnazione contrattuale dell'output non garantisce esclusività, originalità tutelabile o assenza di diritti altrui. Verificare contributi umani, eventuali materiali preesistenti e titolarità. La licenza personalizzata è una bozza da sottoporre a verifica legale.

## Dipendenze Android V0.13

Capacitor core, Android e CLI (8.0.0) sono dipendenze di terze parti distribuite con licenza MIT, non applicata al codice originale ZampaBook. Riferimento: https://github.com/ionic-team/capacitor/blob/main/LICENSE. Le dipendenze Android e npm transitive mantengono le proprie licenze; gli inventari sono generati dalla CI. Prima della distribuzione pubblica dell’APK occorre verificare e includere i testi e le attribuzioni richiesti, oltre a confermare i diritti sulle icone. La verifica completa delle dipendenze non è stata possibile senza installazione npm/Gradle.
