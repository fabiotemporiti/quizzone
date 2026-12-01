/* Copyright 2026 Fabio Temporiti
   SPDX-License-Identifier: EUPL-1.2 (la struttura) AND CC-BY-SA-4.0 (i testi scritti per il quiz)
   Numeri e storie restano delle fonti citate accanto a ciascuno.
   Le domande con origine 'ferrara2016' riprendono domande e battute di «A scuola di finanza» (Festival di
   Internazionale a Ferrara, 1 Ottobre 2016): restano di chi le ha scritte e non rientrano nella CC BY-SA. */
/* Contenuti del Quizzone: configurazione, livelli, testi dell'interfaccia e l'archivio delle domande.
   Si corregge tutto qui, senza toccare il resto. Dopo una modifica: node prova.js (deve stampare «ok»).
   Il campo `origine` dice da dove viene una domanda e NON compare mai a schermo. */
(function (root) {
  'use strict';

  function src(label, url) { return { label: label, url: url }; }
  var SITO = 'https://www.bancaetica.it/';
  var RI = src('Banca Etica, Report di impatto 2026 (dati 2025)', SITO + 'report-impatto-2026/#/it');
  var NUMERI = src('bancaetica.it, «I nostri numeri» (dati al 31 Agosto 2026)', SITO + 'i-nostri-numeri/');
  var POLITICA = src('bancaetica.it, «La politica del credito»', SITO + 'politica-del-credito/');
  var ASSEMBLEA = src('bancaetica.it, «Cos’è l’Assemblea»', SITO + 'assemblea-soci/');
  var STORIA = src('bancaetica.it, «La nostra storia»', SITO + 'la-nostra-storia/');
  var GRUPPO = src('bancaetica.it, «Gruppo Banca Etica»', SITO + 'gruppo-banca-etica/');
  var FINANZIAMENTI = src('bancaetica.it, «Finanziamenti»', SITO + 'finanziamenti/');
  var GITS = src('bancaetica.it, «I GIT»', SITO + 'gits/');
  var FRANCHIN = src('bancaetica.it, «Fondazione Franchin Onlus»', SITO + 'fondazione-franchin-onlus/');
  /* 9º Rapporto FFE e ZeroArmi 2025: il link porta alla pagina del rapporto sul sito della Fondazione; nell'etichetta la pagina del PDF. */
  function ffe(pag) { return src('Fondazione Finanza Etica, 9º Rapporto sulla finanza etica in Europa (bilanci 2024), ' + pag, 'https://finanzaetica.info/landing/nono-rapporto-sulla-finanza-etica-e-sostenibile-in-europa/'); }
  function zeroarmi(pag) { return src('Fondazione Finanza Etica e Rete Italiana Pace e Disarmo, ZeroArmi 2025, ' + pag, 'https://finanzaetica.info/report-zeroarmi-2025/'); }
  var FEBEA = src('febea.org', 'https://febea.org/');
  var GABV = src('gabv.org', 'https://www.gabv.org/');
  var SFC = src('shareholdersforchange.eu', 'https://www.shareholdersforchange.eu/');

  /* BZ: stesso nome del banchetto, perché comune.js cerca i testi in BZ.TEXT. */
  root.BZ = {
    CONFIG: {
      logo: null,                                              // in alto a sinistra: null = il nome in TEXT.nav.brand; oppure { light, dark, alt } con due file SVG
      proroga: 30,                                            // secondi che chi conduce può aggiungere, una volta per domanda, a squadre
      minImpatto: 3,                                           // domande sul Report d'impatto in ogni partita
      server: 'https://quizzone-voti.fabiotemporiti.workers.dev',  // il Worker del voto dal telefono (worker/)
      consiglio: { persone: 24, squadre: 6 }                   // oltre, la classifica scorre su un proiettore 16:9 (solo un avviso)
    },

    /* Cinque livelli di gioco su tre mazzi di domande (facile, medio, difficile): le domande sono le stesse,
       cambiano le regole. `pesca`: da quali mazzi si prende, in ordine, dal più duro al più facile. `secondi`: la barra
       del tempo (nessun orologio generale). `punti`: giusta, sbagliata, nessuna risposta. `proroga`: se a squadre chi
       conduce può aggiungere CONFIG.proroga secondi. `ritorno`: le domande che nessuno azzecca rientrano nel mazzo.
       `conferma` e `regole`: la domanda da fare prima di cominciare e la riga che spiega. */
    LIVELLI: [
      { id: 'tranquillo', nome: 'Tranquillo', sotto: 'Nessuno va a fondo', icona: 'salvagente', domande: 15, pesca: ['facile'],
        secondi: 90, punti: { giusta: 1, sbagliata: 0, nessuna: 0 }, proroga: true },
      { id: 'facile', nome: 'Facile', sotto: 'Sono qui per imparare', icona: 'amaca', domande: 15, pesca: ['facile'],
        secondi: 60, punti: { giusta: 1, sbagliata: -1, nessuna: 0 }, proroga: true },
      { id: 'medio', nome: 'Medio', sotto: 'Fatemi sudare', icona: 'sentiero', domande: 15, pesca: ['medio', 'facile'],
        secondi: 60, punti: { giusta: 1, sbagliata: -1, nessuna: 0 }, proroga: true },
      { id: 'difficile', nome: 'Difficile', sotto: 'Benvenutə nel mondo reale', icona: 'tempesta', domande: 30, pesca: ['difficile', 'medio', 'facile'],
        secondi: 45, punti: { giusta: 1, sbagliata: -1, nessuna: 0 }, proroga: true },
      { id: 'incubo', nome: 'Incubo', sotto: 'Lasciate ogni speranza', icona: 'teschio', domande: 30, pesca: ['difficile', 'medio', 'facile'],
        secondi: 30, punti: { giusta: 1, sbagliata: -2, nessuna: 0 }, proroga: false, ritorno: true,
        mostri: ['palla-rossa', 'diavoletto', 'rosa', 'caprone', 'panzuto'],   // in risorse/mostri/: uno a caso ride a ogni risposta sbagliata
        conferma: 'Voi ch’intrate: sicurə?', regole: 'Mezzo minuto a domanda, sbagliare costa doppio e le domande che nessuno azzecca tornano.' }
    ],

    TEXT: {
      nav: { brand: 'Quizzone', otherGames: '', close: 'Chiudi', next: 'Avanti', themeLight: 'Fondo chiaro', themeDark: 'Fondo blu', scan: 'Inquadra il codice per leggerla' },
      service: {
        title: 'Pannello di servizio',
        totals: 'Eventi registrati: {n}',
        history: 'Scarica lo storico (CSV)',
        results: 'Scarica la classifica (CSV)',
        clear: 'Svuota lo storico',
        clearConfirm: 'Tocca di nuovo per svuotare',
        reset: 'Cancella la partita salvata',
        resetConfirm: 'Tocca di nuovo per cancellare',
        sounds: 'Suoni',
        fullscreen: 'Schermo intero'
      },
      setup: {
        title: 'Quizzone',
        subtitle: 'Un quiz per conoscere Banca Etica e la finanza etica.',
        voto: 'Come si risponde?', mano: 'Alzata di mano', telefono: 'Dal telefono',
        gruppo: 'Chi gioca?', persone: 'Tuttə contro tuttə', squadre: 'A squadre',
        livello: 'Livello',
        nome: 'Nome', nomeSquadra: 'Nome della squadra', aggiungi: 'Aggiungi', via: 'Si comincia',
        doppio: 'C’è già', riprendi: 'Riprendi la partita di prima',
        collego: 'Apro la stanza…', stanza: 'Stanza {id}: ognuno inquadra il suo codice',
        senzaRete: 'Niente rete: si gioca ad alzata di mano',
        consiglio: 'Più di {n}: la classifica si legge peggio',
        si: 'Sì, si entra', no: 'No'
      },
      gioco: {
        progresso: 'Domanda {n} di {total}',
        proroga: '+{n} secondi', ritornata: 'è già passata di qui', tornera: 'nessuno l’ha azzeccata: tornerà', risata: 'AH AH AH!',
        chi: 'Chi ha risposto?', chiSquadra: 'Quale squadra?',
        nessuno: 'Nessuno risponde', svela: 'Svela la risposta', svelata: 'La risposta giusta',
        classifica: 'Classifica', avanti: 'Avanti', fine: 'Classifica finale', tempo: 'Tempo scaduto',
        votati: 'hanno votato {n} su {total}', chiudi: 'Chiudi la domanda', passaMano: 'Passa ad alzata di mano',
        reteAssente: 'La rete non risponde: riprova, oppure passa ad alzata di mano',
        aggiungiTardi: 'Aggiungi', nuovaPartita: 'Nuova partita', codici: 'Codici'
      }
    },

    /* Ogni domanda: tre risposte, `right` è l'indice della giusta (varia da domanda a domanda),
       `why` la spiegazione che compare dopo. `livello`: il mazzo, facile | medio | difficile (i livelli di gioco sono cinque, vedi LIVELLI).
       `tema`: banca | gruppo | europa | mondo | finanza | impatto. `origine` (mai mostrata):
       banchetto | ferrara2016 | ferrara2018 | radio | nuova. `nocciolo: true` esce sempre.
       `anno`: il numero vale per quell'edizione del Report, da aggiornare. */
    DOMANDE: [
      /* --- Il nocciolo: escono sempre --- */
      { id: 'banca-etica', q: 'Che cos’è Banca Etica?',
        answers: ['Una banca online che regala un tostapane a chi apre il conto', 'Una banca cooperativa che presta solo a progetti con un impatto sociale o ambientale positivo', 'Una fondazione che distribuisce beneficenza'], right: 1,
        why: 'È nata nel 1999 dall’idea di un gruppo di organizzazioni del terzo settore: una banca vera, cooperativa, che usa il risparmio per finanziare solo chi produce valore sociale e ambientale.',
        source: STORIA, livello: 'facile', tema: 'banca', origine: 'nuova', nocciolo: true },
      { id: 'una-testa', q: 'In Banca Etica chi ha più azioni ha più voti?',
        answers: ['Sì, come in ogni banca', 'Sì, ma al massimo dieci voti', 'No: una testa, un voto'], right: 2,
        why: 'Vale il voto capitario: ogni persona socia ha un solo voto, qualunque sia il numero delle sue azioni.',
        source: ASSEMBLEA, livello: 'facile', tema: 'banca', origine: 'banchetto', nocciolo: true },
      { id: 'git', q: 'Che cos’è un GIT?',
        answers: ['Un tipo di conto corrente', 'Un gruppo di socie e soci attivi sul territorio', 'Una commissione sui bonifici'], right: 1,
        why: 'Gruppo di Iniziativa Territoriale: socie e soci che portano la finanza etica nella loro zona.',
        source: GITS, livello: 'facile', tema: 'banca', origine: 'banchetto', nocciolo: true },
      { id: 'fondazione-cosa', q: 'Che cosa fa la Fondazione Finanza Etica?',
        answers: ['Concede mutui per la casa', 'Promuove i valori della finanza etica', 'Vende polizze assicurative'], right: 1,
        why: 'Dal 2003 promuove e diffonde i valori della finanza etica, dell’economia sociale e della sostenibilità. Il suo sito è finanzaetica.info.',
        source: GRUPPO, livello: 'facile', tema: 'gruppo', origine: 'banchetto', nocciolo: true },
      { id: 'febea', q: 'Che cos’è la FEBEA?',
        answers: ['La federazione europea delle banche etiche e alternative, di cui Banca Etica è socia fondatrice', 'Una febbre che prende chi legge l’estratto conto', 'La fiera delle banche di Bruxelles'], right: 0,
        why: 'Fédération Européenne de Finances et Banques Ethiques et Alternatives: nata nel 2001 a Bruxelles, riunisce banche e finanziarie etiche di tutta Europa. Banca Etica è tra le realtà fondatrici.',
        source: FEBEA, livello: 'facile', tema: 'europa', origine: 'nuova', nocciolo: true },
      { id: 'gabv', q: 'Che cos’è la GABV?',
        answers: ['Un gruppo di acquisto di buoni vacanza', 'La Global Alliance for Banking on Values: banche di tutto il mondo che mettono persone e pianeta prima del profitto', 'La Grande Assemblea delle Banche Virtuose, una serie tv'], right: 1,
        why: 'Nata nel 2009, riunisce banche indipendenti di tutti i continenti che finanziano l’economia reale e misurano il loro impatto. Banca Etica ne fa parte.',
        source: GABV, livello: 'facile', tema: 'mondo', origine: 'nuova', nocciolo: true },

      /* --- La banca e il gruppo --- */
      { id: 'prima-filiale', q: 'In quale città ha aperto la prima filiale di Banca Etica?',
        answers: ['Milano', 'Padova', 'Bologna'], right: 1,
        why: 'A Padova, l’8 Marzo 1999. La sede della banca è ancora qui, in via Tommaseo.',
        source: STORIA, livello: 'facile', tema: 'banca', origine: 'banchetto' },
      { id: 'quanti-soci', q: 'Quante sono le socie e i soci di Banca Etica?',
        answers: ['Più di 50.000', 'Circa 5.000', 'Circa 500'], right: 0,
        why: 'Sono 50.794, al 31 Agosto 2026.',
        source: NUMERI, livello: 'facile', tema: 'banca', origine: 'banchetto', anno: 2026 },
      { id: 'di-chi', q: 'A chi appartiene Banca Etica?',
        answers: ['A un grande gruppo bancario', 'Alle sue socie e ai suoi soci', 'Allo Stato'], right: 1,
        why: 'È una cooperativa indipendente, di proprietà delle persone e delle organizzazioni socie.',
        source: GRUPPO, livello: 'facile', tema: 'banca', origine: 'banchetto' },
      { id: 'spagna', q: 'Banca Etica lavora anche fuori dall’Italia?',
        answers: ['Sì, in Francia', 'No, solo in Italia', 'Sì, in Spagna'], right: 2,
        why: 'In Spagna si chiama Fiare Banca Etica e ha succursali a Bilbao, Barcellona e Madrid.',
        source: GRUPPO, livello: 'facile', tema: 'gruppo', origine: 'banchetto' },
      { id: 'elenco-pubblico', q: 'Puoi sapere a chi presta i soldi Banca Etica?',
        answers: ['Sì, l’elenco è pubblico', 'No, è segreto bancario', 'Solo le persone socie'], right: 0,
        why: 'È l’unica banca in Italia che pubblica online i finanziamenti a organizzazioni e imprese.',
        source: FINANZIAMENTI, livello: 'medio', tema: 'banca', origine: 'banchetto' },
      { id: 'etica-sgr', q: 'Che cosa fa Etica Sgr, società del gruppo Banca Etica?',
        answers: ['Vende assicurazioni', 'Gestisce carte di credito', 'Propone solo fondi di investimento etici'], right: 2,
        why: 'È la società di gestione del risparmio del gruppo: l’unica in Italia che colloca soltanto fondi comuni di investimento etici.',
        source: GRUPPO, livello: 'facile', tema: 'gruppo', origine: 'banchetto' },
      { id: 'valori-cosa', q: 'Che cos’è Valori.it?',
        answers: ['La testata della Fondazione Finanza Etica', 'Un fondo di investimento', 'Il portale dei conti correnti'], right: 0,
        why: 'È la testata specialistica curata dalla Fondazione Finanza Etica. Si legge su valori.it.',
        source: GRUPPO, livello: 'facile', tema: 'gruppo', origine: 'banchetto' },
      { id: 'sfc', q: 'Che cos’è Shareholders for Change?',
        answers: ['Un gruppo Telegram di chi vuole cambiare banca', 'Una campagna per cambiare gli spiccioli in banconote', 'Una rete europea di realtà che investono e usano le proprie azioni per far cambiare rotta alle grandi aziende'], right: 2,
        why: 'Nata nel 2017 con la Fondazione Finanza Etica tra i promotori: le organizzazioni socie vanno nelle assemblee delle società quotate e fanno domande scomode su clima, diritti e tasse. Si chiama azionariato critico.',
        source: SFC, livello: 'facile', tema: 'europa', origine: 'nuova' },
      { id: 'interesse-collettivo', q: 'Che cos’è l’interesse collettivo?',
        answers: ['Il TAN meno il TAEG attualizzato', 'L’interesse più alto è quello di tutti', 'La somma degli interessi attivi che si possono ricavare da un capitale'], right: 1,
        why: '«L’interesse più alto è quello di tutti» è lo slogan storico di Banca Etica: il risparmio come bene comune, non solo rendimento.',
        livello: 'medio', tema: 'banca', origine: 'ferrara2016' },

      /* --- Europa e confronto con le altre banche --- */
      { id: 'fondazione-rapporto', q: 'Chi pubblica il Rapporto sulla finanza etica in Europa?',
        answers: ['La Banca centrale europea', 'L’Istat', 'La Fondazione Finanza Etica'], right: 2,
        why: 'È arrivato alla nona edizione e confronta le banche etiche con le grandi banche europee. Si scarica da finanzaetica.info.',
        source: ffe('p. 5'), livello: 'medio', tema: 'europa', origine: 'banchetto' },
      { id: 'impatto-crediti', q: 'Quanta parte dei prestiti delle banche etiche europee ha un impatto sociale o ambientale positivo?',
        answers: ['Il 50%', 'Il 98%', 'Il 18%'], right: 1,
        why: 'Il 98,36%, nel 2024. Nelle grandi banche europee è il 18,47%.',
        source: ffe('p. 24'), livello: 'medio', tema: 'europa', origine: 'banchetto', anno: 2024 },
      { id: 'chi-restituisce', q: 'Dove i prestiti vengono ripagati più spesso?',
        answers: ['Nelle grandi banche', 'È uguale', 'Nelle banche etiche'], right: 2,
        why: 'Nelle banche etiche europee i prestiti che non vengono ripagati, cioè i «crediti deteriorati», sono il 2,11% del totale, nelle grandi banche il 2,28%.',
        source: ffe('p. 11'), livello: 'medio', tema: 'europa', origine: 'banchetto', anno: 2024 },
      { id: 'solidita', q: 'In proporzione ai rischi, chi ha più capitale per reggere le perdite?',
        answers: ['Le grandi banche europee', 'Le banche etiche', 'Nessuna: sono sotto il minimo'], right: 1,
        why: 'Le banche etiche, di poco: 18,65% contro 17,33% (il «Tier 1 ratio», 2024). Il minimo richiesto è l’11%.',
        source: ffe('p. 9'), livello: 'medio', tema: 'europa', origine: 'banchetto', anno: 2024 },
      { id: 'rendimento-attivi', q: 'In rapporto a tutto ciò che hanno in bilancio, chi ha guadagnato di più nel 2024?',
        answers: ['Le grandi banche europee', 'Nessuna: erano in perdita', 'Le banche etiche'], right: 2,
        why: 'Le banche etiche: 0,73% contro 0,67% (il «ROA»). Succede quasi sempre da dieci anni.',
        source: ffe('p. 18'), livello: 'difficile', tema: 'europa', origine: 'banchetto', anno: 2024 },
      { id: 'tassi-alti', q: 'Che cosa hanno fatto molte banche etiche con i guadagni dei tassi alti?',
        answers: ['Più dividendi a chi ha le azioni', 'Assunzioni e condizioni migliori alla clientela', 'Hanno comprato altre banche'], right: 1,
        why: 'Nel 2022-2024: personale, filiali, depositi pagati meglio. Le grandi banche ne hanno dato una parte significativa a chi ha le azioni.',
        source: ffe('p. 17'), livello: 'medio', tema: 'europa', origine: 'banchetto' },
      { id: 'co2-finanziata', q: 'Quanta CO₂ «finanziano» le banche etiche, rispetto alle grandi banche?',
        answers: ['Più o meno la stessa', 'Il doppio', 'Meno della metà'], right: 2,
        why: 'Meno della metà, con prestiti e investimenti: 974,21 tonnellate di CO₂ equivalente per persona dipendente, contro 2.249,96.',
        source: ffe('p. 21'), livello: 'medio', tema: 'europa', origine: 'banchetto', anno: 2024 },
      { id: 'divario-genere', q: 'Nelle banche etiche europee, di quanto guadagnano in media gli uomini più delle donne?',
        answers: ['Il 29%', 'L’8%', 'Il 50%'], right: 1,
        why: 'L’8%. Nelle grandi banche europee il divario sale al 29%.',
        source: ffe('p. 22'), livello: 'medio', tema: 'europa', origine: 'banchetto', anno: 2024 },
      { id: 'economia-sociale', q: 'Quante persone lavorano nell’economia sociale dell’Unione europea (cooperative, associazioni, fondazioni…)?',
        answers: ['Circa un milione', 'Circa 100 mila', 'Più di 11 milioni'], right: 2,
        why: 'Più di 11,5 milioni, in oltre 4,3 milioni di organizzazioni. Ma fatica ad avere credito e capitale.',
        source: ffe('pp. 5 e 37'), livello: 'difficile', tema: 'europa', origine: 'banchetto' },

      /* --- Che cosa finanzia e che cosa no --- */
      { id: 'armi', q: 'Quanti euro presta Banca Etica a chi produce armi?',
        answers: ['Zero', 'Pochi, e solo per la difesa', 'Dipende dall’anno'], right: 0,
        why: 'Produzione e commercio di armi sono esclusi dal credito di Banca Etica, come il gioco d’azzardo e gli allevamenti intensivi.',
        source: POLITICA, livello: 'facile', tema: 'finanza', origine: 'banchetto' },
      { id: 'zeroarmi-cosa', q: 'Che cos’è ZeroArmi?',
        answers: ['Un fondo per la difesa europea', 'Una valutazione delle banche italiane sulle armi', 'Una legge sull’export di armi'], right: 1,
        why: 'Lo curano la Fondazione Finanza Etica e la Rete Italiana Pace e Disarmo. L’edizione 2025 valuta 24 gruppi bancari italiani.',
        source: zeroarmi('pp. 3-5'), livello: 'facile', tema: 'finanza', origine: 'banchetto' },
      { id: 'zeroarmi-escluse', q: 'Dei 24 gruppi bancari valutati da ZeroArmi, quanti escludono del tutto le armi?',
        answers: ['Circa la metà', 'Tutti', 'Uno solo'], right: 2,
        why: 'Solo il Gruppo Banca Etica esclude ogni tipo di armamento, senza eccezioni: punteggio 0, su una scala da 0 a 75.',
        source: zeroarmi('pp. 6, 7 e 62'), livello: 'medio', tema: 'finanza', origine: 'banchetto', anno: 2025 },
      { id: 'zeroarmi-silenzio', q: 'Quante delle 24 banche valutate da ZeroArmi non hanno risposto né dato informazioni?',
        answers: ['Nessuna', '8, una su tre', 'Tutte tranne una'], right: 1,
        why: 'Otto su 24, il 33%. Le altre 16 si sono confrontate con chi le valutava.',
        source: zeroarmi('pp. 3 e 12'), livello: 'difficile', tema: 'finanza', origine: 'banchetto', anno: 2025 },
      { id: 'export-armi', q: 'Quanto valevano nel 2024 le autorizzazioni a esportare armi italiane?',
        answers: ['Circa 760 milioni di euro', 'Circa 76 miliardi di euro', 'Oltre 7,6 miliardi di euro'], right: 2,
        why: 'Il 35% in più dei circa 5,3 miliardi del 2023: l’Italia è al sesto posto tra i maggiori esportatori al mondo.',
        source: zeroarmi('p. 13'), livello: 'difficile', tema: 'finanza', origine: 'banchetto', anno: 2024 },
      { id: 'spesa-militare', q: 'Quanto è stata la spesa militare mondiale nel 2024?',
        answers: ['271 miliardi di dollari', '2.718 miliardi di dollari', '27 miliardi di dollari'], right: 1,
        why: 'Un record: il 9,4% in più del 2023. Cresce da dieci anni di fila (dati SIPRI).',
        source: zeroarmi('p. 12'), livello: 'medio', tema: 'mondo', origine: 'banchetto', anno: 2024 },
      { id: 'fondi-verdi', q: 'Quanto hanno investito nel 2025 nelle industrie delle armi i fondi «verdi» (ESG)?',
        answers: ['Niente: è vietato', 'Circa 5 milioni di euro', 'Quasi 50 miliardi di euro'], right: 2,
        why: 'Lo dice uno studio di IRPI Media citato da ZeroArmi: dal 2021 i fondi ESG investono nelle armi sempre di più.',
        source: zeroarmi('p. 15'), livello: 'difficile', tema: 'finanza', origine: 'banchetto', anno: 2025 },
      { id: 'non-finanzia', q: 'Quale di questi settori Banca Etica non finanzia?',
        answers: ['L’agricoltura biologica', 'Gli allevamenti intensivi', 'Il turismo responsabile'], right: 1,
        why: 'Gli allevamenti intensivi sono tra le attività escluse dal credito, perché dannose per le persone e per l’ambiente.',
        source: POLITICA, livello: 'facile', tema: 'finanza', origine: 'banchetto' },
      { id: 'fossili', q: 'Quanto presta Banca Etica a petrolio, gas e carbone?',
        answers: ['Il 5% dei crediti', 'Solo al gas', 'Niente'], right: 2,
        why: 'Banca Etica non investe nelle fonti fossili. Al contrasto del cambiamento climatico, nel 2025, sono andati 100,3 milioni.',
        source: RI, livello: 'facile', tema: 'finanza', origine: 'banchetto' },

      /* --- Il Report d'impatto: generali (valgono ogni anno) --- */
      { id: 'report-cosa', q: 'Che cos’è il Report d’impatto di Banca Etica?',
        answers: ['Il bilancio con gli utili della banca', 'Il racconto in cifre di che cosa hanno fatto le organizzazioni finanziate', 'La lista delle filiali con gli orari'], right: 1,
        why: 'Ogni anno misura l’effetto sociale e ambientale del credito: posti di lavoro, CO₂ evitata, persone accolte, ettari coltivati.',
        source: RI, livello: 'facile', tema: 'impatto', origine: 'nuova' },
      { id: 'report-a-chi', q: 'A chi presta soldi Banca Etica?',
        answers: ['A chiunque abbia un buon reddito', 'Soprattutto a grandi aziende quotate', 'Solo a progetti con un impatto sociale o ambientale positivo'], right: 2,
        why: 'È l’unica banca cooperativa in Italia e Spagna che finanzia esclusivamente progetti con impatto positivo. Il Report lo verifica area per area.',
        source: RI, livello: 'facile', tema: 'impatto', origine: 'nuova' },
      { id: 'report-aree', q: 'Il Report d’impatto divide i finanziamenti in «aree d’impatto». Quale di queste esiste davvero?',
        answers: ['Trading ad alta frequenza', 'Accoglienza migranti', 'Criptovalute etiche'], right: 1,
        why: 'Le aree sono una ventina: assistenza sociale, diritto alla casa, salute, cultura, clima, economia circolare, accoglienza migranti, commercio equo, cooperazione internazionale, diritti e legalità, imprenditoria femminile…',
        source: RI, livello: 'medio', tema: 'impatto', origine: 'nuova' },
      { id: 'report-chi-finanzia', q: 'Chi sono, di solito, le organizzazioni che Banca Etica finanzia di più nel sociale?',
        answers: ['Cooperative sociali e associazioni', 'Fondi di investimento', 'Società immobiliari'], right: 0,
        why: 'Nell’assistenza sociale le cooperative sociali ricevono più della metà dei nuovi finanziamenti, le associazioni circa un quarto.',
        source: RI, livello: 'medio', tema: 'impatto', origine: 'nuova' },
      { id: 'report-co2-ordine', q: 'Ogni anno le organizzazioni finanziate da Banca Etica evitano emissioni di CO₂. Di che ordine di grandezza?',
        answers: ['Qualche tonnellata: quanto una gita in pullman', 'Milioni di tonnellate', 'Decine di migliaia di tonnellate'], right: 2,
        why: 'Nel 2025 sono state 22.482 tonnellate, quanto quasi sette turbine eoliche in funzione per un anno.',
        source: RI, livello: 'medio', tema: 'impatto', origine: 'nuova' },
      { id: 'wbo', q: 'Che cos’è un «workers buyout»?',
        answers: ['Uno sciopero a oltranza', 'Un premio di produzione', 'Chi lavora rileva l’azienda in crisi'], right: 2,
        why: 'È successo alla Screensud di Acerra, oggi cooperativa. Nel 2025 Banca Etica ha destinato 8,4 milioni a operazioni così.',
        source: RI, livello: 'medio', tema: 'impatto', origine: 'banchetto' },
      { id: 'franchin', q: 'Di che cosa si occupa la Fondazione Franchin Simon di Montagnana, finanziata da Banca Etica?',
        answers: ['Case per persone con disabilità', 'Una squadra di calcio', 'Un centro commerciale'], right: 0,
        why: 'Gestisce comunità alloggio e servizi per circa 80 persone con disabilità.',
        source: FRANCHIN, livello: 'medio', tema: 'impatto', origine: 'banchetto' },
      { id: 'report-mutui-consap', q: 'Quante persone finanziate da Banca Etica hanno avuto un mutuo agevolato per la prima casa?',
        answers: ['Nessuna: Banca Etica non fa mutui', 'Centinaia ogni anno, tramite il fondo Consap', 'Solo chi è persona socia da dieci anni'], right: 1,
        why: 'Nel 2025 sono state 384 persone e famiglie, dentro l’area «diritto alla casa».',
        source: RI, livello: 'difficile', tema: 'impatto', origine: 'nuova' },
      { id: 'report-antiusura', q: 'Che cos’è il fondo antiusura di Banca Etica?',
        answers: ['Microcrediti a chi rischia di finire nelle mani dell’usura', 'Un fondo che investe nei prestiti a tasso alto', 'Una raccolta firme contro l’usura'], right: 0,
        why: 'Nel 2025 ne hanno beneficiato 70 persone, nell’area «diritti e legalità», che finanzia anche la gestione di beni confiscati alle mafie.',
        source: RI, livello: 'difficile', tema: 'impatto', origine: 'nuova' },

      /* --- Il Report d'impatto: con l'anno (dati 2025, Report 2026) --- */
      { id: 'co2', q: 'Quanta CO₂ hanno evitato nel 2025 i progetti per il clima finanziati da Banca Etica?',
        answers: ['Più di 22.000 tonnellate', 'Circa 2.000 tonnellate', 'Circa 200 tonnellate'], right: 0,
        why: 'Sono 22.482 tonnellate: quanto evitano quasi sette turbine eoliche in funzione per un anno.',
        source: RI, livello: 'facile', tema: 'impatto', origine: 'banchetto', anno: 2025 },
      { id: 'posti-lavoro', q: 'Quanti posti di lavoro sono nati nel 2025 grazie ai finanziamenti di Banca Etica?',
        answers: ['178', '1.786', '17'], right: 1,
        why: 'Li hanno creati 295 organizzazioni finanziate, in Italia e in Spagna.',
        source: RI, livello: 'facile', tema: 'impatto', origine: 'banchetto', anno: 2025 },
      { id: 'imprese-femminili', q: 'Quante imprese femminili ha finanziato Banca Etica nel 2025?',
        answers: ['47', '7', '407'], right: 2,
        why: 'Sono più di una su quattro tra le organizzazioni e le imprese finanziate nell’anno.',
        source: RI, livello: 'facile', tema: 'impatto', origine: 'banchetto', anno: 2025 },
      { id: 'report-migranti', q: 'Quante persone migranti hanno accolto nel 2025 le organizzazioni finanziate da Banca Etica?',
        answers: ['Circa 800', 'Circa 80', 'Più di 8.000, il 5% delle richieste d’asilo in Italia nel 2024'], right: 2,
        why: '135 organizzazioni, 52,2 milioni di finanziamenti. Il confronto è con i dati UNHCR.',
        source: RI, livello: 'medio', tema: 'impatto', origine: 'nuova', anno: 2025 },
      { id: 'report-ettari', q: 'Quanta terra hanno preservato nel 2025 le organizzazioni finanziate nell’economia circolare e tutela dell’ambiente?',
        answers: ['47 mila ettari, come 66 mila campi da calcio', '470 ettari, come un parco cittadino', '4,7 ettari, come un cortile grande'], right: 0,
        why: 'Hanno anche riciclato oltre 21 mila tonnellate di rifiuti e gestito 511 iniziative di tutela ambientale.',
        source: RI, livello: 'medio', tema: 'impatto', origine: 'nuova', anno: 2025 },
      { id: 'report-alloggi', q: 'Quante persone hanno trovato alloggio nel 2025 grazie alle organizzazioni di housing sociale finanziate da Banca Etica?',
        answers: ['170, in 69 alloggi', '1.702, in 690 alloggi', '17, in un condominio'], right: 1,
        why: '81 milioni all’area «diritto alla casa». Tra le storie, Homes4All a Torino recupera case vuote.',
        source: RI, livello: 'medio', tema: 'impatto', origine: 'nuova', anno: 2025 },
      { id: 'report-area-top', q: 'Qual è l’area a cui Banca Etica ha dato più finanziamenti nuovi nel 2025?',
        answers: ['Sport, 2,7 milioni', 'Commercio equo e solidale, 5,2 milioni', 'Assistenza sociale, 128,4 milioni'], right: 2,
        why: 'Seguono il contrasto al cambiamento climatico (100,3) e il diritto alla casa (81).',
        source: RI, livello: 'medio', tema: 'impatto', origine: 'nuova', anno: 2025 },
      { id: 'report-bio', q: 'Quanti ettari sono stati coltivati a biologico nel 2025 dalle aziende agricole finanziate?',
        answers: ['Quasi 457', 'Quasi 45', 'Quasi 4.570'], right: 0,
        why: 'Con 61 milioni di euro di vendite di prodotti bio e di filiera corta. 33,4 milioni all’area.',
        source: RI, livello: 'difficile', tema: 'impatto', origine: 'nuova', anno: 2025 },
      { id: 'report-cooperazione', q: 'Quante persone hanno raggiunto nel 2025 i progetti di cooperazione internazionale finanziati da Banca Etica?',
        answers: ['Quasi 57 mila', 'Quasi 571 mila', 'Quasi 5.700'], right: 1,
        why: '154 progetti gestiti da 22 organizzazioni. 15,1 milioni all’area.',
        source: RI, livello: 'difficile', tema: 'impatto', origine: 'nuova', anno: 2025 },
      { id: 'report-beni-confiscati', q: 'Quanti beni confiscati alle mafie gestivano nel 2025 le organizzazioni finanziate da Banca Etica?',
        answers: ['140', 'Nessuno: la legge lo vieta alle banche', '14'], right: 2,
        why: 'Nell’area «diritti e legalità»: 300 vittime di racket e usura supportate, 33.775 persone con servizi di tutela, 114 campagne.',
        source: RI, livello: 'difficile', tema: 'impatto', origine: 'nuova', anno: 2025 },
      { id: 'report-formazione', q: 'Quante persone hanno seguito corsi di formazione nel 2025 grazie alle organizzazioni di istruzione e ricerca finanziate?',
        answers: ['Oltre 11 mila, con 134 progetti di ricerca', 'Oltre 1.100', 'Oltre 110'], right: 0,
        why: '28,8 milioni all’area. Tra le storie, lo studentato sociale di Verona da 74 posti letto.',
        source: RI, livello: 'difficile', tema: 'impatto', origine: 'nuova', anno: 2025 },

      /* --- Finanza: come funzionano le cose --- */
      { id: 'funzione-sociale', q: 'Qual è la funzione sociale delle banche?',
        answers: ['Non esiste', 'Far girare l’economia raccogliendo il risparmio e prestandolo', 'Aiutare le persone e le imprese in difficoltà'], right: 1,
        why: 'Le banche anticipano oggi quello che persone e imprese guadagneranno domani. I soldi in banca non stanno mai fermi: la differenza la fa a chi vengono prestati.',
        livello: 'medio', tema: 'finanza', origine: 'ferrara2016' },
      { id: 'anatocismo', q: 'Che cos’è l’anatocismo?',
        answers: ['Un’eccezione che certifica un notaio o un esorcista', 'Ho un debito con la banca e mi fanno pagare interessi sugli interessi che già devo', 'Una malattia professionale di chi scommette sull’Anatolia'], right: 1,
        why: 'Interessi calcolati sugli interessi già dovuti, a ogni ricalcolo della rata. Banca Etica non l’ha mai praticato. In Italia regole chiare solo dal 2016.',
        livello: 'medio', tema: 'finanza', origine: 'ferrara2016' },
      { id: 'bail-in', q: 'Che cosa si intende per bail-in?',
        answers: ['Se una banca è in difficoltà non paga più lo Stato: pagano azionisti, obbligazionisti e chi ha più di 100 mila euro sul conto', 'La versione inglese di «Bailando», tormentone del 1997', 'Un intercalare ligure: «è fallita la mia banca e, bail-in, sul conto avevo molto meno di 100 mila euro»'], right: 0,
        why: 'Dal 2016 in Europa una banca che fallisce viene salvata prima di tutto con i soldi di chi ci ha investito. La soglia dei 100 mila euro vale per ogni conto.',
        livello: 'medio', tema: 'finanza', origine: 'ferrara2016' },
      { id: 'quantitative-easing', q: 'Che cos’è il quantitative easing?',
        answers: ['Un paese del sud Europa va a Berlino e ottiene meno compiti per casa', 'Una famosa canzone di Lionel Richie', 'La Banca centrale europea inonda i mercati di liquidità e abbassa i tassi, sperando che ricrescano PIL, occupazione e inflazione'], right: 2,
        why: 'La BCE compra titoli e immette denaro nel sistema per far ripartire l’economia: tra il 2015 e il 2018 fino a 80 miliardi al mese, finiti soprattutto alle banche.',
        livello: 'difficile', tema: 'finanza', origine: 'ferrara2016' },
      { id: 'postergazione', q: 'Che cos’è la postergazione?',
        answers: ['Un’app per rimandare le rate all’infinito', 'La rinuncia della banca a una garanzia, senza rinunciare al credito', 'L’affissione abusiva di manifesti elettorali'], right: 1,
        why: 'La banca lascia il prestito ma rinuncia a una garanzia: un’ipoteca, la firma dei genitori. In italiano si direbbe «rinuncia al pegno».',
        livello: 'difficile', tema: 'finanza', origine: 'ferrara2016' },
      { id: 'tassa-005', q: 'Che cosa rappresenta la cifra 0,05%?',
        answers: ['Le tasse pagate dalle multinazionali in Europa («così tanto?», direbbero loro)', 'Una tassa sulle transazioni finanziarie che frenerebbe la speculazione, bloccata da anni dalle lobby', 'La percentuale di scrupoli di un trader medio della City'], right: 1,
        why: 'È l’aliquota proposta dalla campagna «005», sull’idea di James Tobin. Le transazioni finanziarie valgono venti volte il PIL mondiale e sono tassate quasi zero.',
        livello: 'difficile', tema: 'finanza', origine: 'ferrara2016' },
      { id: 'trilioni', q: 'Quanti sono 22,7 trilioni di dollari?',
        answers: ['Tanti, obiettivamente non si può dire il contrario', 'Più di tre ettari cubici del deposito di zio Paperone', 'Il costo stimato della crisi finanziaria per l’economia e le famiglie americane'], right: 2,
        why: 'Stima della Roosevelt Foundation sul costo della crisi cominciata nel 2007 per i soli Stati Uniti: circa un terzo del PIL mondiale.',
        livello: 'difficile', tema: 'finanza', origine: 'ferrara2016' },
      { id: 'allo-scoperto', q: 'Vendere un titolo allo scoperto: che cosa significa?',
        answers: ['È l’attività tipica dell’estate nelle piazze', 'Vendere qualcosa che non ho, sperando di ricomprarlo a meno: tanto chi vuoi che mi scopra', '«Mi incarta due triglie?»'], right: 1,
        why: 'Si vende un titolo preso in prestito e lo si ricompra più tardi, sperando che il prezzo sia sceso: come noleggiare un’auto, venderla e ricomprarla prima di restituirla.',
        livello: 'difficile', tema: 'finanza', origine: 'ferrara2016' },
      { id: 'panama-papers', q: 'Che cosa sono i Panama Papers?',
        answers: ['Nuovi modelli di copricapo e costumi da surf, un must per la prossima estate', 'Rarissimi facoceri dei paradisi tropicali', 'Un’inchiesta giornalistica internazionale che ha svelato quanto poco si fa contro i paradisi fiscali'], right: 2,
        why: 'Nel 2016 undici milioni di documenti hanno mostrato il giro dei paradisi fiscali: 30 mila miliardi di dollari, il doppio del PIL degli Stati Uniti. E i soldi, spesso, non stanno a Panama.',
        livello: 'difficile', tema: 'finanza', origine: 'ferrara2016' }
    ]
  };
}(typeof window !== 'undefined' ? window : globalThis));

if (typeof module !== 'undefined') module.exports = globalThis.BZ;
