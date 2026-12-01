'use strict';
/* Copyright 2026 Fabio Temporiti
   SPDX-License-Identifier: EUPL-1.2 */
/* Funzioni pure del Quizzone: mazzo, risposte mescolate, partecipanti, punti, classifica.
   Niente DOM, niente rete: si provano in Node con prova.js. */
var base = typeof module !== 'undefined' ? require('./logica.js') : window.BZLogic;

/* Il mazzo di una partita: tutte le domande `nocciolo`, almeno `config.minImpatto` di tema `impatto`,
   poi si riempie fino a `livello.domande` pescando prima dal livello stesso e poi dai più facili
   (l'ordine di `livello.pesca`). Mai due volte la stessa domanda; se l'archivio non basta si gioca
   con quel che c'è. Alla fine si mescola tutto, così il nocciolo non esce sempre per primo. */
function componiMazzo(domande, livello, config, random) {
  var rng = random || Math.random;
  var pool = domande.filter(function (d) { return livello.pesca.indexOf(d.livello) !== -1; });
  var scelte = pool.filter(function (d) { return d.nocciolo; });
  function manca(d) { return scelte.indexOf(d) === -1; }
  function prendi(candidati, quante) {
    scelte = scelte.concat(base.shuffle(candidati.filter(manca), rng).slice(0, Math.max(0, quante)));
  }
  var impatto = scelte.filter(function (d) { return d.tema === 'impatto'; }).length;
  prendi(pool.filter(function (d) { return d.tema === 'impatto'; }), (config.minImpatto || 0) - impatto);
  livello.pesca.forEach(function (tier) {
    prendi(pool.filter(function (d) { return d.livello === tier; }), livello.domande - scelte.length);
  });
  return base.shuffle(scelte.slice(0, livello.domande), rng);
}

/* Le tre risposte in ordine casuale, ognuna con la bandierina `giusta`. */
function mescolaRisposte(domanda, random) {
  return base.shuffle(domanda.answers.map(function (testo, i) { return { testo: testo, giusta: i === domanda.right }; }), random);
}

/* Un nome nuovo: spazi ripuliti, non vuoto, non già presente (maiuscole a parte).
   Torna la lista nuova, oppure null se il nome non va. L'id segue l'ordine di inserimento. */
function aggiungiPartecipante(lista, nome) {
  var pulito = String(nome || '').trim().replace(/\s+/g, ' ');
  if (!pulito) return null;
  var doppio = lista.some(function (p) { return p.nome.toLowerCase() === pulito.toLowerCase(); });
  if (doppio) return null;
  return lista.concat([{ id: 'p' + lista.length, nome: pulito, punti: 0, ordine: lista.length }]);
}

/* `config` è il livello di gioco: porta i suoi `punti`. */
function punti(esito, config) {
  return esito === 'giusta' ? config.punti.giusta : esito === 'sbagliata' ? config.punti.sbagliata : config.punti.nessuna;
}

/* Secondi per la domanda: quelli del livello, più la proroga se è stata chiesta e il livello la ammette. */
function secondi(livello, config, prorogata) {
  return livello.secondi + (prorogata && livello.proroga ? config.proroga : 0);
}

/* Ritorno (Incubo): la domanda in posizione `corrente` rientra nel mazzo (lista di id) almeno due posti più
   avanti, al massimo in coda, così non esce subito dopo. Una domanda torna una volta sola: se nel mazzo c'è
   già due volte, torna lo stesso mazzo. Non modifica la lista di partenza. */
function rimetti(mazzo, corrente, random) {
  var rng = random || Math.random;
  var id = mazzo[corrente];
  if (mazzo.filter(function (x) { return x === id; }).length > 1) return mazzo;
  var primo = Math.min(corrente + 2, mazzo.length);
  var dove = primo + Math.floor(rng() * (mazzo.length - primo + 1));
  return mazzo.slice(0, dove).concat([id], mazzo.slice(dove));
}

/* Somma `delta` ai punti di un partecipante; torna una lista nuova. */
function assegna(lista, id, delta) {
  return lista.map(function (p) { return p.id === id ? Object.assign({}, p, { punti: p.punti + delta }) : p; });
}

/* Dal più forte; a parità, chi è stato inserito prima. La posizione è condivisa a pari merito (1, 2, 2). */
function classifica(lista) {
  var ordinata = lista.slice().sort(function (a, b) { return b.punti - a.punti || a.ordine - b.ordine; });
  var righe = [];
  ordinata.forEach(function (p, i) {
    var prima = righe[i - 1];
    righe.push({ id: p.id, nome: p.nome, punti: p.punti, posizione: prima && prima.punti === p.punti ? prima.posizione : i + 1 });
  });
  return righe;
}

/* Voto dal telefono: da (indice scelto, risposte mescolate) all'esito. Niente voto, o indice strano = 'nessuna'. */
function esitoVoto(scelta, risposte) {
  var r = scelta === null || scelta === undefined ? null : risposte[scelta];
  if (!r) return 'nessuna';
  return r.giusta ? 'giusta' : 'sbagliata';
}

/* Colonne della classifica, lette dall'alto in basso: quante servono perché `n` nomi stiano nelle `righe`
   che entrano nello schermo, ma mai più di `larghe` (quante ne entrano in larghezza senza tagliare i nomi)
   né di quattro. Righe e larghezza le misura il tabellone. Oltre, si scorre. */
function colonne(n, righe, larghe) { return Math.max(1, Math.min(4, larghe === undefined ? 4 : larghe, Math.ceil(n / Math.max(1, righe)))); }

var api = { componiMazzo: componiMazzo, mescolaRisposte: mescolaRisposte, aggiungiPartecipante: aggiungiPartecipante, punti: punti, secondi: secondi, rimetti: rimetti, assegna: assegna, classifica: classifica, colonne: colonne, esitoVoto: esitoVoto };
if (typeof module !== 'undefined') module.exports = api;
if (typeof window !== 'undefined') window.QZLogic = api;
