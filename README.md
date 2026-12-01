# Quizzone

Un quiz a squadre o tuttə contro tuttə per far conoscere Banca Etica e la finanza etica. Una persona conduce dal portatile collegato a un proiettore. Si risponde ad alzata di mano oppure dal telefono, senza registrarsi. Cinque livelli su tre mazzi di domande: le domande sono le stesse, cambiano le regole. I cinque livelli sono un omaggio a un gioco dei primi anni Novanta molto conosciuto dai millennial. Una partita dura circa un'ora. È ispirato a «A scuola di finanza», il quiz sulla finanza del Festival di Internazionale a Ferrara del 1 Ottobre 2016, condotto da Massimo Cirri e Sara Zambotti di Caterpillar (Rai Radio 2) con Ugo Biggeri, allora presidente di Banca Etica. Nasce fra le socie e i soci di Banca Etica di Padova (GIT Padova) e lo può usare qualsiasi gruppo, in qualsiasi serata.

Il tabellone è una pagina HTML: si apre con un doppio clic in qualsiasi browser e funziona senza internet. Solo il voto dal telefono ha bisogno della rete, perché passa da un piccolo server.

Quizzone versione 0.1, di Fabio Temporiti.

## Cosa c'è

| Livello | Domande | Tempo | Sbagliata | In due parole |
|---|---|---|---|---|
| Tranquillo | 15 facili | 90 secondi | 0 | nessuno va a fondo |
| Facile | 15 facili | 60 secondi | −1 | sono qui per imparare |
| Medio | 15 medie e facili | 60 secondi | −1 | fatemi sudare |
| Difficile | 30 di tutti i mazzi | 45 secondi | −1 | benvenutə nel mondo reale |
| Incubo | 30 di tutti i mazzi | 30 secondi | −2 | lasciate ogni speranza |

- **Giusta +1**, nessuna risposta 0. A squadre chi conduce ha il pulsante «+30 secondi», una volta per domanda, tranne a Incubo.
- **Incubo** chiede conferma prima di cominciare, cambia il fondo in nero e rosso, la barra del tempo è una miccia che brucia e a ogni risposta sbagliata ride un mostro, ogni volta diverso. Le domande che nessuno azzecca tornano più avanti nella partita.
- **In ogni partita** ci sono sempre le domande di base, fra cui Banca Etica, il voto capitario, i GIT, Fondazione Finanza Etica, FEBEA e GABV, e almeno tre sul Report d'impatto.
- **Fonti**: accanto a ogni spiegazione c'è un codice QR che porta alla pagina da cui viene il dato. Lo inquadra il telefono di chi gioca.
- **Classifica** dopo ogni domanda, in colonne lette dall'alto in basso: tante quante servono perché tutti stiano nello schermo, al massimo quattro.
- **Chi arriva tardi** si aggiunge in qualsiasi momento e parte da 0. Se la pagina si ricarica a metà partita, si riprende da dov'era.
- **Fondo chiaro o blu**, suoni, pulsante «Schermo intero».

## Come scaricarlo

Serve tutta la cartella, perché il tabellone condivide grafica, dati e codici QR con i suoi file.

1. In questa pagina premi il pulsante verde **Code**, poi **Download ZIP**. Il file .zip si salva nella cartella dei download.
2. Estrai lo .zip: ottieni una cartella con dentro `quizzone.html` e gli altri file. Non spostare i file fuori dalla cartella.
3. Mettila dove resterà, per esempio nei documenti o sul desktop del computer che userai in sala, prima della serata e non durante.

Chi usa git può fare `git clone` del repository.

## Come si usa

1. **Apri `quizzone.html` con un doppio clic.** Si apre nel browser (Chrome, Chromium, Edge, Firefox o Safari). Non serve installare nulla.
2. **Collega il proiettore** e duplica lo schermo, poi metti lo schermo intero con F11 oppure dal pannello di servizio.
3. **Schermata iniziale**: come si risponde (alzata di mano oppure telefono), chi gioca (tuttə contro tuttə oppure squadre), i nomi, il livello. Almeno due nomi. Sopra 24 persone o 6 squadre compare un avviso: si gioca lo stesso, ma la classifica scorre.
4. **Ad alzata di mano**: chi conduce tocca la risposta detta, poi il nome di chi l'ha data. Se è sbagliata può rispondere un'altra mano. «Svela la risposta» chiude la domanda, «Nessuno risponde» la chiude senza punti.
5. **Dal telefono**: accanto a ogni nome compaiono un codice e il suo QR, e ognuno inquadra il suo con la fotocamera del telefono. Niente da installare, niente nome da scrivere. La domanda si chiude quando hanno votato tutti, allo scadere del tempo o con «Chiudi la domanda». Se la rete cade, «Passa ad alzata di mano» tiene i punti fatti fino a lì.
6. **Dopo ogni domanda** la risposta giusta con la spiegazione, poi la classifica e «Avanti». All'ultima domanda la classifica finale.
7. **Pannello di servizio**: doppio tocco sul nome «Quizzone» in alto a sinistra, oppure tenuto premuto due secondi. Da lì si scaricano la classifica e lo storico della partita in .csv, si spengono i suoni, si mette lo schermo intero, si cancella la partita salvata.

**I dati restano nel browser di quel computer** e non vanno da nessuna parte. La partita in corso si ritrova riaprendo **lo stesso file con lo stesso browser**: non si ritrova con un altro browser, se sposti o rinomini la cartella, o in una finestra privata. Con il voto dal telefono il server vede solo codici e voti, mai i nomi.

Livelli e istruzioni sono anche in `manuale-quizzone.pdf`, una pagina da stampare e tenere accanto al portatile.

## Chi l'ha fatto

Sono Fabio Temporiti, persona socia di Banca Etica, dove ho ricoperto vari ruoli. Sono attivo nei GIT dal 2012: sono stato persona Comunicatrice del GIT e persona Animatrice di Soci in Rete. Dal 27 Marzo 2013 sono persona Valutatrice Sociale e dal 2014 porto «i Giochi delle Banche» nelle scuole e non solo. Dal 2021 sono coordinatorə del GIT di Padova e dal 22 Novembre 2023 sono iscritto con il numero 18 all'Albo delle persone educatrici critiche alla finanza di Fondazione Finanza Etica. Ho fatto il Quizzone a partire da questa esperienza, e dal ricordo di quel pomeriggio a Ferrara, perché una serata fra persone socie sia anche un posto dove si gioca.

Non è un materiale ufficiale di Banca Etica: numeri e fatti vengono dalle fonti pubbliche indicate accanto a ciascuno.

## File

| File | A cosa serve |
|---|---|
| `quizzone.html` | Il tabellone di chi conduce, da aprire in sala |
| `vota.html` | La pagina del telefono, servita dal server del voto |
| `domande.js` | Tutti i contenuti: livelli, testi, domande con la fonte di ciascuna |
| `quizzone.js`, `quizzone.css` | Schermate, partita e grafica del tabellone |
| `logica-quizzone.js` | Mazzo, risposte, punti e classifica: funzioni pure, provate in Node |
| `rete.js` | Le chiamate al server del voto |
| `comune.css`, `comune.js`, `logica.js` | Grafica e logica in comune con i giochi da banchetto |
| `risorse/` | Icone dei livelli, mostri, caratteri Gabarito e Metal Mania, codici QR |
| `worker/` | Il server del voto dal telefono: Worker Cloudflare, database, script di pubblicazione |
| `prova.js` | Controlli sui contenuti e sulla logica |
| `manuale-quizzone.pdf` | Il manuale di una pagina per chi conduce, da stampare |

## Per chi vuole modificare il Quizzone

**Nome o logo in alto a sinistra.** In cima a `domande.js`, `CONFIG.logo` è `null` e in alto compare il nome scritto in `TEXT.nav.brand`. Per mettere il logo del proprio gruppo: due file SVG (uno per il fondo chiaro, uno per il fondo blu) e il testo alternativo, `{ light: 'risorse/logo.svg', dark: 'risorse/logo-bianco.svg', alt: 'Nome del gruppo' }`.

**Contenuti.** Tutto sta in `domande.js`: livelli, punti, secondi, testi e l'archivio delle domande. Ogni domanda ha tre risposte, l'indice della giusta (`right`, che cambia da domanda a domanda), la spiegazione, il livello, il tema e, se ha un numero che cambia ogni anno, l'anno del Report. Il campo `origine` serve solo a comporre i mazzi e non compare mai a schermo. Dopo una modifica:

```
node prova.js        # deve stampare «ok»
```

## Il server del voto dal telefono

Il voto dal telefono passa da un piccolo server, perché i telefoni e il tabellone devono parlarsi. Il codice è in `worker/`: un Worker Cloudflare (`worker.js`) con un database D1 (`schema.sql`) che tiene stanze, codici e voti, mai i nomi, e serve la pagina del telefono `vota.html`. Chi conduce apre una stanza dal tabellone e conia un codice monouso per ogni nome. Ogni telefono vota con il suo codice, un voto per domanda. Le stanze si cancellano dopo 24 ore.

Sta nel piano gratuito di Cloudflare: 100.000 richieste al giorno. Un telefono ne fa una ogni 2 secondi fino a 25 telefoni, ogni 4 fino a 50, ogni 6 oltre: regge circa 90 telefoni per partita, circa due partite al giorno.

Il tabellone scaricato da qui punta al server di chi ha fatto il gioco. Per averne uno proprio, gratuito, servono un account Cloudflare e Node.js:

1. **Accedi a Cloudflare** dal terminale, nella cartella `worker/`: `npx wrangler@4 login` apre il browser e chiede il permesso.
2. **Crea il database**: `npx wrangler@4 d1 create quizzone`. Il comando stampa un `database_id`: copialo in `worker/wrangler.toml` al posto di quello che c'è.
3. **Pubblica**: `bash worker/aggiorna.sh` copia `vota.html`, applica lo schema al database e pubblica il Worker. Alla fine stampa l'indirizzo, del tipo `https://quizzone-voti.nome.workers.dev`.
4. **Scrivi l'indirizzo** in `CONFIG.server` dentro `domande.js`. Da quel momento i QR dei telefoni portano al tuo server.
5. **Prova**: `bash worker/prova-worker.sh https://il-tuo-indirizzo` prova l'API con `curl` (stanza, codice, voto, voti rifiutati). Oppure apri il tabellone, scegli «telefono» e inquadra un codice.

Dopo ogni modifica a `vota.html` o a `worker/` si ripete il passo 3. Per provare in locale senza pubblicare, dentro `worker/`:

```
mkdir -p public && cp ../vota.html public/
npx wrangler@4 d1 execute quizzone --local --file=schema.sql
npx wrangler@4 dev --port 8787
```

e il tabellone si apre come `quizzone.html?server=http://localhost:8787`.

## Licenza

| Parte | Licenza |
|---|---|
| Codice: HTML, CSS, JavaScript, Worker | [EUPL 1.2](LICENSE) |
| Testi delle domande e delle spiegazioni in `domande.js`, le icone e i mostri in `risorse/`, il manuale in PDF e questo README | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.it) |
| Caratteri Gabarito e Metal Mania, in `risorse/` | [SIL Open Font License 1.1](risorse/Gabarito-OFL.txt), [testo per Metal Mania](risorse/MetalMania-OFL.txt) |
| `risorse/qrcode.js` | [MIT](risorse/qrcode-LICENSE.txt), di Kazuhiko Arase |
| Domande e battute riprese da «A scuola di finanza» (Ferrara, 1 Ottobre 2016), segnate in `domande.js` con `origine: 'ferrara2016'` | di chi le ha scritte, fuori dalla CC BY-SA |
| Numeri e fatti citati | delle fonti indicate accanto a ciascuno |

Il file `LICENSE` riporta il testo inglese della EUPL 1.2. Tutte le versioni linguistiche hanno lo stesso valore: il testo ufficiale in italiano è sul sito della Commissione europea, [Interoperable Europe](https://interoperable-europe.ec.europa.eu/collection/eupl/eupl-text-eupl-12).

Copyright 2026 Fabio Temporiti.
